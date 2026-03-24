import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  FileBarChart,
  Calendar,
  TrendingUp,
  Users,
  Package,
  DollarSign,
  Clock,
  Play,
  Plus,
  Printer,
  Trash2,
  Upload,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import React, { useRef, useState, useEffect } from "react";

/* -------------------- INITIAL DATA -------------------- */
const initialReports = [
  {
    id: 1,
    name: "Monthly Sales Summary",
    category: "Sales",
    frequency: "Monthly",
    lastRun: "Dec 18, 2024",
    icon: TrendingUp,
    iconColor: "bg-primary/10 text-primary",
    file: null as File | null,
  },
  {
    id: 2,
    name: "Customer Acquisition Report",
    category: "CRM",
    frequency: "Weekly",
    lastRun: "Dec 15, 2024",
    icon: Users,
    iconColor: "bg-success/10 text-success",
    file: null as File | null,
  },
];

const categoryColors = {
  Sales: "bg-primary/10 text-primary border-primary/20",
  CRM: "bg-success/10 text-success border-success/20",
  ERP: "bg-warning/10 text-warning border-warning/20",
  Finance: "bg-info/10 text-info border-info/20",
  Inventory: "bg-chart-4/10 text-chart-4 border-chart-4/20",
  HR: "bg-chart-5/10 text-chart-5 border-chart-5/20",
};

interface Report {
  id: string;
  name: string;
  category: string;
  frequency: string;
  lastRun: string;
  icon?: React.ComponentType<{ className?: string }>;
  iconColor?: string;
  file?: File | null;
}

/* -------------------- COMPONENT -------------------- */
const Reports = () => {
  const [reports, setReports] = useState<Report[]>([]);

  const [createOpen, setCreateOpen] = useState(false);
  const [runOpen, setRunOpen] = useState(false);

  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [filePreview, setFilePreview] = useState<File | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const printRef = useRef<HTMLDivElement>(null);

  const [form, setForm] = useState({
    name: "",
    category: "Sales",
    frequency: "Monthly",
    file: null as File | null,
  });

  /* ---------------- FETCH REPORTS ---------------- */
  const fetchReports = async () => {
    try {
      const res = await fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/reports`);
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();

      const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
        Sales: TrendingUp,
        CRM: Users,
        ERP: Package,
        Finance: DollarSign,
        Inventory: Package,
        HR: Users,
      };

      const mappedReports = data.map((r: { id: string; name: string; category: string; frequency: string; lastRun: string | null }) => ({
        ...r,
        // Map icon based on category, default to TrendingUp
        icon: iconMap[r.category] || TrendingUp,
        iconColor: categoryColors[r.category as keyof typeof categoryColors] || "bg-primary/10 text-primary",
        lastRun: r.lastRun ? new Date(r.lastRun).toLocaleString() : "Not run yet",
        file: null // Files not persisted in this demo version
      }));

      setReports(mappedReports);
    } catch (error) {
      console.error("Error fetching reports:", error);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  /* ---------------- CREATE REPORT ---------------- */
  const handleCreateReport = async () => {
    if (!form.name) return;

    try {
      await fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/reports`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          category: form.category,
          frequency: form.frequency
        })
      });

      fetchReports();
      setForm({ name: "", category: "Sales", frequency: "Monthly", file: null });
      setCreateOpen(false);
    } catch (error) {
      console.error("Error creating report:", error);
    }
  };

  /* ---------------- RUN REPORT ---------------- */
  const handleRunReport = async (report: Report) => {
    const now = new Date().toLocaleString();

    // Optimistic update
    setReports((prev) =>
      prev.map((r) =>
        r.id === report.id ? { ...r, lastRun: now } : r
      )
    );

    setSelectedReport({ ...report, lastRun: now });

    try {
      await fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/reports/${report.id}/run`, {
        method: "PUT"
      });
    } catch (error) {
      console.error("Error running report:", error);
    }

    if (report.file) {
      const reader = new FileReader();

      if (report.file.type === "application/pdf") {
        reader.onload = () => setFilePreview(reader.result);
        reader.readAsDataURL(report.file);
      } else if (report.file.type.includes("csv")) {
        reader.onload = () => setFilePreview(reader.result);
        reader.readAsText(report.file);
      } else {
        setFilePreview(null);
      }
    } else {
      setFilePreview(null);
    }

    setRunOpen(true);
  };

  /* ---------------- DELETE FROM RUN ---------------- */
  const handleDeleteFromRun = () => {
    setReports((prev) =>
      prev.filter((r) => r.id !== selectedReport.id)
    );
    // Also delete from backend? The original code deleted it from the list.
    // Let's implement delete.
    if (selectedReport) {
      fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/reports/${selectedReport.id}`, { method: "DELETE" })
        .then(() => fetchReports())
        .catch(err => console.error(err));
    }

    setRunOpen(false);
    setSelectedReport(null);
  };

  /* ---------------- PRINT ---------------- */
  const handlePrint = () => window.print();

  return (
    <DashboardLayout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
            <p className="text-muted-foreground">
              Create, upload, and run business reports
            </p>
          </div>
          <Button className="gap-2" onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4" />
            Create Report
          </Button>
        </div>

        {/* Reports Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reports.map((report) => (
            <div key={report.id} className="bg-card rounded-xl border p-6">
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-xl ${report.iconColor}`}>
                  <report.icon className="w-5 h-5" />
                </div>
                <Badge
                  variant="outline"
                  className={categoryColors[report.category as keyof typeof categoryColors]}
                >
                  {report.category}
                </Badge>
              </div>

              <h3 className="font-semibold mb-2">{report.name}</h3>

              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                <div className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{report.lastRun}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{report.frequency}</span>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                className="w-full gap-2"
                onClick={() => handleRunReport(report)}
              >
                <Play className="w-4 h-4" />
                Run Report
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* CREATE REPORT DIALOG */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Report</DialogTitle>
          </DialogHeader>

          <div className="space-y-3">
            <Input
              placeholder="Report Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />

            <Select
              value={form.category}
              onValueChange={(v) => setForm({ ...form, category: v })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Sales">Sales</SelectItem>
                <SelectItem value="CRM">CRM</SelectItem>
                <SelectItem value="ERP">ERP</SelectItem>
                <SelectItem value="Finance">Finance</SelectItem>
                <SelectItem value="Inventory">Inventory</SelectItem>
                <SelectItem value="HR">HR</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={form.frequency}
              onValueChange={(v) => setForm({ ...form, frequency: v })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Daily">Daily</SelectItem>
                <SelectItem value="Weekly">Weekly</SelectItem>
                <SelectItem value="Monthly">Monthly</SelectItem>
                <SelectItem value="Quarterly">Quarterly</SelectItem>
                <SelectItem value="On Demand">On Demand</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              className="gap-2"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-4 h-4" />
              Upload PDF / CSV
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              hidden
              onChange={(e) =>
                setForm({ ...form, file: e.target.files?.[0] || null })
              }
            />
          </div>

          <Button onClick={handleCreateReport}>Create</Button>
        </DialogContent>
      </Dialog>

      {/* RUN REPORT PREVIEW (SCROLLABLE) */}
      <Dialog open={runOpen} onOpenChange={setRunOpen}>
        <DialogContent className="max-w-5xl">
          <DialogHeader className="flex flex-row justify-between items-center">
            <DialogTitle>Report Preview</DialogTitle>
            <Button
              variant="ghost"
              size="icon"
              className="text-destructive"
              onClick={handleDeleteFromRun}
            >
              <Trash2 className="w-5 h-5" />
            </Button>
          </DialogHeader>

          {/* 🔽 SCROLLABLE CONTAINER */}
          <div
            ref={printRef}
            className="bg-white text-black p-6 border rounded-lg max-h-[70vh] overflow-y-auto space-y-4"
          >
            <h2 className="text-xl font-bold">{selectedReport?.name}</h2>
            <p className="text-sm text-gray-600">
              Category: {selectedReport?.category} | Generated: {selectedReport?.lastRun}
            </p>

            {selectedReport?.file ? (
              selectedReport.file.type === "application/pdf" ? (
                <iframe
                  src={filePreview}
                  className="w-full h-[500px] border"
                />
              ) : selectedReport.file.type.includes("csv") ? (
                <pre className="text-sm whitespace-pre-wrap">
                  {filePreview}
                </pre>
              ) : (
                <p className="text-sm">
                  File uploaded: {selectedReport.file.name}
                </p>
              )
            ) : (
              <p className="text-sm">No file uploaded for this report.</p>
            )}
          </div>

          <Button variant="outline" className="gap-2" onClick={handlePrint}>
            <Printer className="w-4 h-4" />
            Print / Save as PDF
          </Button>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default Reports;
