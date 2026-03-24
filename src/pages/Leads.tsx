import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Search,
  Plus,
  Filter,
  MoreHorizontal,
  Mail,
  Building2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { cn } from "@/lib/utils";
import { useMemo, useState, useEffect } from "react";

/* ---------------- STATUS STYLES ---------------- */

const statusColors = {
  New: "bg-info/20 text-info border-info/30 shadow-[0_0_10px_hsl(200_80%_55%/0.3)]",
  Contacted:
    "bg-primary/20 text-primary border-primary/30 shadow-[0_0_10px_hsl(270_80%_60%/0.3)]",
  Qualified:
    "bg-warning/20 text-warning border-warning/30 shadow-[0_0_10px_hsl(45_90%_55%/0.3)]",
  Converted:
    "bg-success/20 text-success border-success/30 shadow-[0_0_10px_hsl(160_70%_45%/0.3)]",
};

type LeadStatus = keyof typeof statusColors;

interface Lead {
  id: string;
  name: string;
  email: string;
  company: string;
  phone?: string;
  value: string;
  source: string;
  assignedTo?: string;
  status: LeadStatus;
  avatar?: string;
}

/* ---------------- DATA ---------------- */



/* ---------------- COMPONENT ---------------- */

const Leads = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const fetchLeads = async () => {
    try {
      const res = await fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/leads`);
      if (res.ok) {
        const data = await res.json();
        setLeads(data);
      }
    } catch (error) {
      console.error("Error fetching leads:", error);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<LeadStatus | null>(null);

  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    phone: "",
    value: "",
    source: "",
    assignedTo: "",
    status: "New" as LeadStatus,
  });

  /* ---------------- SEARCH + FILTER ---------------- */
  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      const matchSearch =
        l.name.toLowerCase().includes(search.toLowerCase()) ||
        l.email.toLowerCase().includes(search.toLowerCase()) ||
        l.company.toLowerCase().includes(search.toLowerCase());

      const matchStatus = statusFilter ? l.status === statusFilter : true;
      return matchSearch && matchStatus;
    });
  }, [leads, search, statusFilter]);

  /* ---------------- ADD LEAD ---------------- */
  const handleAddLead = async () => {
    if (!form.name || !form.email || !form.company) return;

    const newLead = {
      ...form,
      avatar: form.name.split(" ")[0].toLowerCase(),
    };

    try {
      await fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newLead),
      });
      fetchLeads();
    } catch (error) {
      console.error("Error adding lead:", error);
    }

    setForm({
      name: "",
      email: "",
      company: "",
      phone: "",
      value: "",
      source: "",
      assignedTo: "",
      status: "New",
    });
    setAddOpen(false);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Leads</h1>
            <p className="text-muted-foreground">
              Manage and track your sales leads pipeline
            </p>
          </div>
          <Button
            className="gap-2 bg-gradient-to-r from-primary to-accent shadow-glow-sm"
            onClick={() => setAddOpen(true)}
          >
            <Plus className="w-4 h-4" />
            Add Lead
          </Button>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" />
            <Input
              placeholder="Search leads..."
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button variant="outline">
            <Filter className="w-4 h-4" />
          </Button>
          <div className="flex gap-2">
            {(Object.keys(statusColors) as LeadStatus[]).map((status) => (
              <Badge
                key={status}
                variant="outline"
                className={cn(
                  "cursor-pointer",
                  statusColors[status],
                  statusFilter === status && "ring-2 ring-primary"
                )}
                onClick={() =>
                  setStatusFilter((prev) => (prev === status ? null : status))
                }
              >
                {status}
              </Badge>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="chart-container overflow-hidden p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-secondary/30">
                <th className="p-4 text-left">Lead</th>
                <th className="p-4 text-left">Company</th>
                <th className="p-4 text-left">Status</th>
                <th className="p-4 text-left">Value</th>
                <th className="p-4 text-left">Source</th>
                <th className="p-4 text-left">Assigned To</th>
                <th className="p-4 w-12"></th>
              </tr>
            </thead>
            <tbody>
              {filteredLeads.map((lead) => (
                <tr key={lead.id} className="hover:bg-secondary/30">
                  <td className="p-4">
                    <div className="flex gap-3 items-center">
                      <Avatar>
                        <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${lead.avatar}`} />
                        <AvatarFallback>{lead.name[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{lead.name}</p>
                        <span className="text-sm flex gap-1">
                          <Mail className="w-3 h-3" />
                          {lead.email}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 flex items-center gap-2">
                    <Building2 className="w-4 h-4" />
                    {lead.company}
                  </td>
                  <td className="p-4">
                    <Badge className={statusColors[lead.status]}>
                      {lead.status}
                    </Badge>
                  </td>
                  <td className="p-4 font-semibold">{lead.value}</td>
                  <td className="p-4">{lead.source}</td>
                  <td className="p-4">{lead.assignedTo}</td>
                  <td className="p-4">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="z-50">
                        <DropdownMenuItem
                          onClick={() => {
                            setSelectedLead(lead);
                            setViewOpen(true);
                          }}
                        >
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            setSelectedLead({ ...lead });
                            setEditOpen(true);
                          }}
                        >
                          Edit Lead
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => {
                            setSelectedLead(lead);
                            setDeleteOpen(true);
                          }}
                        >
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ADD LEAD */}
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Lead</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <Input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <Input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <Input placeholder="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
              <Input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <Input placeholder="Deal Value" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} />
              <Input placeholder="Source" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} />
              <Input placeholder="Assigned To" value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })} />
            </div>
            <Button onClick={handleAddLead}>Add</Button>
          </DialogContent>
        </Dialog>

        {/* VIEW LEAD */}
        <Dialog open={viewOpen} onOpenChange={setViewOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Lead Details</DialogTitle>
            </DialogHeader>
            {selectedLead && (
              <div className="space-y-2 text-sm">
                <p><b>Name:</b> {selectedLead.name}</p>
                <p><b>Email:</b> {selectedLead.email}</p>
                <p><b>Company:</b> {selectedLead.company}</p>
                <p><b>Status:</b> {selectedLead.status}</p>
                <p><b>Value:</b> {selectedLead.value}</p>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* EDIT LEAD (WITH STATUS UPDATE) */}
        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Lead</DialogTitle>
            </DialogHeader>

            {selectedLead && (
              <div className="space-y-3">
                <Input
                  value={selectedLead.name}
                  onChange={(e) =>
                    setSelectedLead({ ...selectedLead, name: e.target.value })
                  }
                />
                <Input
                  value={selectedLead.company}
                  onChange={(e) =>
                    setSelectedLead({ ...selectedLead, company: e.target.value })
                  }
                />
                <Input
                  value={selectedLead.value}
                  onChange={(e) =>
                    setSelectedLead({ ...selectedLead, value: e.target.value })
                  }
                />

                {/* STATUS UPDATE */}
                <div className="flex gap-2 flex-wrap">
                  {(Object.keys(statusColors) as LeadStatus[]).map((status) => (
                    <Badge
                      key={status}
                      variant="outline"
                      className={cn(
                        "cursor-pointer",
                        statusColors[status],
                        selectedLead.status === status &&
                        "ring-2 ring-primary"
                      )}
                      onClick={() =>
                        setSelectedLead({ ...selectedLead, status })
                      }
                    >
                      {status}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <Button
              onClick={async () => {
                try {
                  await fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/leads/${selectedLead.id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(selectedLead),
                  });
                  fetchLeads();
                  setEditOpen(false);
                } catch (error) {
                  console.error("Error updating lead:", error);
                }
              }}
            >
              Save
            </Button>
          </DialogContent>
        </Dialog>

        {/* DELETE LEAD */}
        <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this lead?</AlertDialogTitle>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive"
                onClick={async () => {
                  try {
                    await fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/leads/${selectedLead.id}`, {
                      method: "DELETE",
                    });
                    fetchLeads();
                    setDeleteOpen(false);
                  } catch (error) {
                    console.error("Error deleting lead:", error);
                  }
                }}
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

export default Leads;
