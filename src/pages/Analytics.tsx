import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { Download } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useState } from "react";

/* ================= STATIC DATA (UNCHANGED) ================= */

const productRevenueData = [
  { name: "Enterprise Suite", revenue: 145200, units: 89 },
  { name: "Cloud Storage", revenue: 98400, units: 312 },
  { name: "Security Package", revenue: 76800, units: 156 },
  { name: "Analytics Dashboard", revenue: 62100, units: 78 },
  { name: "API Kit", revenue: 45600, units: 134 },
];

const conversionData = [
  { stage: "Leads", rate: 100, color: "hsl(199, 89%, 48%)" },
  { stage: "Qualified", rate: 63, color: "hsl(280, 68%, 60%)" },
  { stage: "Proposal", rate: 36, color: "hsl(38, 92%, 50%)" },
  { stage: "Negotiation", rate: 18, color: "hsl(160, 70%, 50%)" },
  { stage: "Won", rate: 11, color: "hsl(160, 84%, 39%)" },
];

const salespersonData = [
  { name: "Alex Johnson", deals: 24, revenue: 89400, target: 92 },
  { name: "Maria Garcia", deals: 18, revenue: 76200, target: 85 },
  { name: "James Wilson", deals: 21, revenue: 68900, target: 78 },
  { name: "Emily Chen", deals: 15, revenue: 54300, target: 64 },
  { name: "David Kim", deals: 12, revenue: 48700, target: 58 },
];

const monthlyTrend = [
  { month: "Jan", thisYear: 42000, lastYear: 38000 },
  { month: "Feb", thisYear: 48000, lastYear: 41000 },
  { month: "Mar", thisYear: 55000, lastYear: 45000 },
  { month: "Apr", thisYear: 52000, lastYear: 48000 },
  { month: "May", thisYear: 62000, lastYear: 52000 },
  { month: "Jun", thisYear: 71000, lastYear: 58000 },
];

/* ================= COMPONENT ================= */

const Analytics = () => {
  const [exportOpen, setExportOpen] = useState(false);

  /* ---------- CSV EXPORT HELPER ---------- */
  const exportCSV = (rows: (string | number)[][], fileName: string) => {
    const csv = rows.map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `${fileName}.csv`;
    a.click();

    URL.revokeObjectURL(url);
  };

  /* ---------- EXPORT HANDLER ---------- */
  const handleExportType = (type: string) => {
    let rows: (string | number)[][] = [];
    let fileName = "analytics";

    if (type === "product") {
      rows = [
        ["Product", "Revenue", "Units"],
        ...productRevenueData.map(p => [p.name, p.revenue, p.units]),
      ];
      fileName = "revenue_by_product";
    }

    if (type === "funnel") {
      rows = [
        ["Stage", "Conversion Rate (%)"],
        ...conversionData.map(c => [c.stage, c.rate]),
      ];
      fileName = "conversion_funnel";
    }

    if (type === "yoy") {
      rows = [
        ["Month", "This Year", "Last Year"],
        ...monthlyTrend.map(m => [m.month, m.thisYear, m.lastYear]),
      ];
      fileName = "year_over_year";
    }

    if (type === "team") {
      rows = [
        ["Salesperson", "Deals", "Revenue", "Target"],
        ...salespersonData.map(s => [s.name, s.deals, s.revenue, s.target]),
      ];
      fileName = "team_performance";
    }

    if (type === "all") {
      rows = [
        ["Revenue by Product"],
        ["Product", "Revenue", "Units"],
        ...productRevenueData.map(p => [p.name, p.revenue, p.units]),
        [],
        ["Conversion Funnel"],
        ["Stage", "Rate"],
        ...conversionData.map(c => [c.stage, c.rate]),
        [],
        ["Year over Year"],
        ["Month", "This Year", "Last Year"],
        ...monthlyTrend.map(m => [m.month, m.thisYear, m.lastYear]),
        [],
        ["Team Performance"],
        ["Name", "Deals", "Revenue", "Target"],
        ...salespersonData.map(s => [s.name, s.deals, s.revenue, s.target]),
      ];
      fileName = "full_analytics_report";
    }

    exportCSV(rows, fileName);
    setExportOpen(false);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">

        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
            <p className="text-muted-foreground">
              Deep dive into your sales performance metrics
            </p>
          </div>
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => setExportOpen(true)}
          >
            <Download className="w-4 h-4" />
            Export
          </Button>
        </div>

        {/* Charts Grid */}
        <div className="grid gap-6 lg:grid-cols-2">

          {/* Revenue by Product */}
          <div className="chart-container">
            <div className="mb-6">
              <h3 className="text-lg font-semibold">Revenue by Product</h3>
              <p className="text-sm text-muted-foreground">
                Product-wise revenue breakdown
              </p>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={productRevenueData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal vertical={false} />
                <XAxis type="number" tickFormatter={(v) => `$${v / 1000}k`} />
                <YAxis type="category" dataKey="name" width={100} />
                <Tooltip formatter={(v: number) => `$${v.toLocaleString()}`} />
                <Bar dataKey="revenue" fill="hsl(217, 91%, 50%)" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Conversion Funnel */}
          <div className="chart-container">
            <div className="mb-6">
              <h3 className="text-lg font-semibold">Conversion Funnel</h3>
              <p className="text-sm text-muted-foreground">
                Lead to customer conversion rates
              </p>
            </div>
            <div className="space-y-4">
              {conversionData.map((stage, index) => (
                <div key={stage.stage}>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm">{stage.stage}</span>
                    <span className="text-sm font-semibold">{stage.rate}%</span>
                  </div>
                  <div className="h-8 bg-secondary rounded-lg overflow-hidden">
                    <div
                      className="h-full rounded-lg"
                      style={{ width: `${stage.rate}%`, backgroundColor: stage.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Year over Year */}
          <div className="chart-container">
            <div className="mb-6">
              <h3 className="text-lg font-semibold">Year over Year</h3>
              <p className="text-sm text-muted-foreground">Revenue comparison</p>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip formatter={(v: number) => `$${v.toLocaleString()}`} />
                <Line dataKey="lastYear" stroke="#94a3b8" strokeDasharray="5 5" />
                <Line dataKey="thisYear" stroke="hsl(217, 91%, 50%)" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Team Performance */}
          <div className="chart-container">
            <div className="mb-6">
              <h3 className="text-lg font-semibold">Team Performance</h3>
              <p className="text-sm text-muted-foreground">
                Salesperson comparison by revenue
              </p>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={salespersonData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" angle={-20} textAnchor="end" height={60} />
                <YAxis tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip formatter={(v: number) => `$${v.toLocaleString()}`} />
                <Bar dataKey="revenue" fill="hsl(217, 91%, 50%)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Export Dialog */}
        <Dialog open={exportOpen} onOpenChange={setExportOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Export Analytics</DialogTitle>
            </DialogHeader>
            <div className="grid gap-2">
              <Button onClick={() => handleExportType("product")}>
                Revenue by Product
              </Button>
              <Button onClick={() => handleExportType("funnel")}>
                Conversion Funnel
              </Button>
              <Button onClick={() => handleExportType("yoy")}>
                Year over Year
              </Button>
              <Button onClick={() => handleExportType("team")}>
                Team Performance
              </Button>
              <Button variant="secondary" onClick={() => handleExportType("all")}>
                Export All
              </Button>
            </div>
          </DialogContent>
        </Dialog>

      </div>
    </DashboardLayout>
  );
};

export default Analytics;
