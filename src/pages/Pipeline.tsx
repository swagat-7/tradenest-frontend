import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Plus, MoreHorizontal, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";

/* ---------------- INITIAL DATA ---------------- */

const initialStages = [
  { id: "lead", name: "Lead", color: "bg-info", deals: [] },
  { id: "qualified", name: "Qualified", color: "bg-chart-4", deals: [] },
  { id: "proposal", name: "Proposal", color: "bg-warning", deals: [] },
  { id: "negotiation", name: "Negotiation", color: "bg-chart-2", deals: [] },
  { id: "won", name: "Won", color: "bg-success", deals: [] },
];

/* ---------------- COMPONENT ---------------- */

interface Deal {
  id: string;
  company: string;
  value: number | string;
  contact?: string;
  stage: string;
  daysInStage?: number;
  probability?: number;
}

const Pipeline = () => {
  const [stages, setStages] = useState(initialStages);
  const [draggedDeal, setDraggedDeal] = useState<Deal | null>(null);

  const [addOpen, setAddOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const [currentStage, setCurrentStage] = useState("lead");
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);

  const [form, setForm] = useState({
    company: "",
    value: "",
    contact: "",
    daysInStage: "",
    probability: "",
  });

  /* -------- FETCH DEALS -------- */
  const fetchDeals = async () => {
    try {
      const res = await fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/deals`);
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();

      // Map flat deals to stages
      const newStages = initialStages.map(stage => ({
        ...stage,
        deals: data.filter((d: Deal) => d.stage === stage.id).map((d: Deal) => ({
          ...d,
          // Format value for display
          value: typeof d.value === 'number' ? `$${d.value.toLocaleString()}` : d.value
        }))
      }));
      setStages(newStages);
    } catch (error) {
      console.error("Error fetching deals:", error);
    }
  };

  useEffect(() => {
    fetchDeals();
  }, []);

  /* -------- PIPELINE TOTAL -------- */
  const totalValue = stages.reduce(
    (acc, s) =>
      acc +
      s.deals.reduce(
        (sum, d) => sum + Number(String(d.value).replace(/[$,]/g, "")),
        0
      ),
    0
  );

  /* -------- ADD DEAL -------- */
  const handleAddDeal = async () => {
    if (!form.company || !form.value) return;

    try {
      const payload = {
        ...form,
        stage: currentStage,
        // Ensure these are strings or numbers as expected by backend parser
        daysInStage: form.daysInStage,
        probability: form.probability
      };

      await fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/deals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      fetchDeals();
      setForm({
        company: "",
        value: "",
        contact: "",
        daysInStage: "",
        probability: "",
      });
      setAddOpen(false);
    } catch (error) {
      console.error("Error adding deal:", error);
    }
  };

  /* -------- DELETE DEAL -------- */
  const handleDeleteDeal = async () => {
    if (!selectedDeal) return;
    try {
      await fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/deals/${selectedDeal.id}`, {
        method: "DELETE"
      });
      fetchDeals();
      setDeleteOpen(false);
    } catch (error) {
      console.error("Error deleting deal:", error);
    }
  };

  /* -------- DROP -------- */
  const handleDrop = async (stageId: string) => {
    if (!draggedDeal) return;

    // Optimistic update
    setStages((prev) => {
      const removed = prev.map((s) => ({
        ...s,
        deals: s.deals.filter((d) => d.id !== draggedDeal.id),
      }));
      return removed.map((s) =>
        s.id === stageId
          ? { ...s, deals: [...s.deals, { ...draggedDeal, stage: stageId }] }
          : s
      );
    });

    try {
      await fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/deals/${draggedDeal.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage: stageId })
      });
      setDraggedDeal(null);
      // Ideally fetchDeals() to sync but optimistic is usually fine
    } catch (error) {
      console.error("Error moving deal:", error);
      fetchDeals(); // Revert on error
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 h-full flex flex-col">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Sales Pipeline</h1>
            <p className="text-muted-foreground">
              Track deals through your sales process
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Pipeline Value</p>
              <p className="text-2xl font-bold">
                ${totalValue.toLocaleString()}
              </p>
            </div>
            <Button
              className="gap-2"
              onClick={() => {
                setCurrentStage("lead");
                setAddOpen(true);
              }}
            >
              <Plus className="w-4 h-4" />
              Add Deal
            </Button>
          </div>
        </div>

        {/* Kanban */}
        <div className="flex-1 overflow-x-auto">
          <div className="flex gap-4 h-full min-w-max pb-4">
            {stages.map((stage) => {
              const stageValue = stage.deals.reduce(
                (s, d) => s + Number(String(d.value).replace(/[$,]/g, "")),
                0
              );

              return (
                <div
                  key={stage.id}
                  className="flex flex-col w-72 bg-muted/30 rounded-xl border"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDrop(stage.id)}
                >
                  {/* Stage Header */}
                  <div className="p-4 border-b">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={cn("w-3 h-3 rounded-full", stage.color)} />
                        <span className="font-semibold">{stage.name}</span>
                        <Badge variant="secondary" className="text-xs">
                          {stage.deals.length}
                        </Badge>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setCurrentStage(stage.id);
                          setAddOpen(true);
                        }}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      ${stageValue.toLocaleString()}
                    </p>
                  </div>

                  {/* Deals */}
                  <div className="flex-1 p-3 space-y-3 overflow-y-auto">
                    {stage.deals.map((deal) => (
                      <div
                        key={deal.id}
                        draggable
                        onDragStart={() => setDraggedDeal(deal)}
                        className="bg-card rounded-lg border p-4 shadow-sm cursor-grab"
                      >
                        <div className="flex justify-between mb-2">
                          <div>
                            <p className="font-medium">{deal.company}</p>
                            <p className="font-bold text-primary">{deal.value}</p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setSelectedDeal(deal);
                              setDeleteOpen(true);
                            }}
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Calendar className="w-3 h-3" />
                          {deal.daysInStage}d · {deal.probability}%
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ADD DEAL DIALOG */}
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Deal</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <Input placeholder="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
              <Input placeholder="Deal Value" type="number" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} />
              <Input placeholder="Contact" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} />
              <Input placeholder="Days in Stage" type="number" value={form.daysInStage} onChange={(e) => setForm({ ...form, daysInStage: e.target.value })} />
              <Input placeholder="Probability %" type="number" value={form.probability} onChange={(e) => setForm({ ...form, probability: e.target.value })} />
            </div>
            <Button onClick={handleAddDeal}>Add</Button>
          </DialogContent>
        </Dialog>

        {/* DELETE DIALOG */}
        <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this deal?</AlertDialogTitle>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive"
                onClick={handleDeleteDeal}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

      </div>
    </DashboardLayout>
  );
};

export default Pipeline;
