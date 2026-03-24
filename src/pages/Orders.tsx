import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Plus,
  MoreHorizontal,
  FileText,
  DollarSign,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Download,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMemo, useState, useEffect } from "react";

/* ---------------- DATA ---------------- */

type Status = "Paid" | "Pending" | "Overdue";

const initialOrders = [
  {
    id: "INV-2024-001",
    customer: "Acme Corporation",
    date: "Dec 18, 2024",
    amount: 12400,
    status: "Paid" as Status,
    items: 3,
  },
  {
    id: "INV-2024-002",
    customer: "Global Solutions Ltd",
    date: "Dec 17, 2024",
    amount: 8900,
    status: "Pending" as Status,
    items: 2,
  },
  {
    id: "INV-2024-003",
    customer: "Tech Innovators Inc",
    date: "Dec 15, 2024",
    amount: 24500,
    status: "Paid" as Status,
    items: 5,
  },
  {
    id: "INV-2024-004",
    customer: "DataFlow Systems",
    date: "Dec 12, 2024",
    amount: 6200,
    status: "Overdue" as Status,
    items: 1,
  },
];

const statusStyles = {
  Paid: "bg-success/10 text-success border-success/20",
  Pending: "bg-warning/10 text-warning border-warning/20",
  Overdue: "bg-destructive/10 text-destructive border-destructive/20",
};

interface Order {
  id: string;
  customer: string;
  date: string;
  amount: number;
  status: Status;
  items: number;
}

/* ---------------- COMPONENT ---------------- */

const Orders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] =
    useState<"ALL" | Status>("ALL");

  const [dialogMode, setDialogMode] =
    useState<"create" | "view" | "edit" | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const [form, setForm] = useState({
    customer: "",
    amount: "",
    items: "",
    status: "Pending" as Status,
  });

  /* ---------------- FETCH ---------------- */
  const fetchOrders = async () => {
    try {
      const res = await fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/orders`);
      const data = await res.json();
      setOrders(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  /* -------- FILTER + SEARCH -------- */
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchSearch =
        o.customer.toLowerCase().includes(search.toLowerCase()) ||
        o.id.toLowerCase().includes(search.toLowerCase());

      if (filterStatus === "ALL") return matchSearch;
      return matchSearch && o.status === filterStatus;
    });
  }, [orders, search, filterStatus]);

  /* -------- KPIs -------- */
  const totalPaid = orders
    .filter((o) => o.status === "Paid")
    .reduce((s, o) => s + o.amount, 0);

  const totalPending = orders
    .filter((o) => o.status === "Pending")
    .reduce((s, o) => s + o.amount, 0);

  const overdueCount = orders.filter(
    (o) => o.status === "Overdue"
  ).length;

  /* -------- CREATE -------- */
  const handleCreateInvoice = async () => {
    if (!form.customer || !form.amount || !form.items) return;

    const payload = {
      customer: form.customer,
      date: new Date().toLocaleDateString(),
      amount: Number(form.amount),
      items: Number(form.items),
      status: form.status,
    };

    await fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    fetchOrders();
    setForm({ customer: "", amount: "", items: "", status: "Pending" });
    setDialogMode(null);
  };

  /* -------- EDIT -------- */
  const handleEditInvoice = async () => {
    const payload = {
      customer: form.customer,
      amount: Number(form.amount),
      items: Number(form.items),
      status: form.status,
    };
    await fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/orders/${selectedOrder.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    fetchOrders();
    setDialogMode(null);
  };

  /* -------- DOWNLOAD -------- */
  const handleDownloadInvoice = (order: Order) => {
    const rows = [
      ["Invoice ID", order.id],
      ["Customer", order.customer],
      ["Date", order.date],
      ["Items", order.items],
      ["Amount", `$${order.amount}`],
      ["Status", order.status],
    ];

    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `${order.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">

        {/* HEADER */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Orders & Invoices
            </h1>
            <p className="text-muted-foreground">
              Track orders, invoices, and payment status
            </p>
          </div>
          <Button
            className="gap-2"
            onClick={() => setDialogMode("create")}
          >
            <Plus className="w-4 h-4" />
            Create Invoice
          </Button>
        </div>

        {/* KPI CARDS */}
        <div className="grid gap-4 md:grid-cols-4">
          <div className="kpi-card">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-primary/10 text-primary">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Orders</p>
                <p className="text-2xl font-bold">{orders.length}</p>
              </div>
            </div>
          </div>

          <div className="kpi-card">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-success/10 text-success">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Paid</p>
                <p className="text-2xl font-bold">
                  ${totalPaid.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          <div className="kpi-card">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-warning/10 text-warning">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold">
                  ${totalPending.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          <div className="kpi-card">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-destructive/10 text-destructive">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Overdue</p>
                <p className="text-2xl font-bold">{overdueCount}</p>
              </div>
            </div>
          </div>
        </div>

        {/* SEARCH + FILTER */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search orders..."
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex gap-2">
            {(["ALL", "Paid", "Pending", "Overdue"] as const).map((s) => (
              <Badge
                key={s}
                variant="outline"
                className={`cursor-pointer ${s !== "ALL"
                  ? statusStyles[s as Status]
                  : ""
                  }`}
                onClick={() => setFilterStatus(s)}
              >
                {s}
              </Badge>
            ))}
          </div>
        </div>

        {/* TABLE */}
        <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="p-4 text-left">Invoice</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Date</th>
                <th className="p-4">Items</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-muted/30">
                  <td className="p-4 font-mono">{order.id}</td>
                  <td className="p-4">{order.customer}</td>
                  <td className="p-4 text-muted-foreground">{order.date}</td>
                  <td className="p-4">{order.items}</td>
                  <td className="p-4 font-semibold">
                    ${order.amount.toLocaleString()}
                  </td>
                  <td className="p-4">
                    <Badge
                      className={statusStyles[order.status]}
                    >
                      {order.status}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => {
                            setSelectedOrder(order);
                            setDialogMode("view");
                          }}
                        >
                          View Invoice
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            setSelectedOrder(order);
                            setForm({
                              customer: order.customer,
                              amount: String(order.amount),
                              items: String(order.items),
                              status: order.status,
                            });
                            setDialogMode("edit");
                          }}
                        >
                          Edit Invoice
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDownloadInvoice(order)}
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Download
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* CREATE / VIEW / EDIT DIALOG */}
        <Dialog
          open={dialogMode !== null}
          onOpenChange={() => setDialogMode(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {dialogMode === "create" && "Create Invoice"}
                {dialogMode === "view" && "Invoice Details"}
                {dialogMode === "edit" && "Edit Invoice"}
              </DialogTitle>
            </DialogHeader>

            {dialogMode === "view" && selectedOrder && (
              <div className="space-y-2 text-sm">
                <p><b>Invoice:</b> {selectedOrder.id}</p>
                <p><b>Customer:</b> {selectedOrder.customer}</p>
                <p><b>Date:</b> {selectedOrder.date}</p>
                <p><b>Items:</b> {selectedOrder.items}</p>
                <p><b>Amount:</b> ${selectedOrder.amount}</p>
                <p><b>Status:</b> {selectedOrder.status}</p>
              </div>
            )}

            {(dialogMode === "create" || dialogMode === "edit") && (
              <div className="space-y-3">
                <Input
                  placeholder="Customer Name"
                  value={form.customer}
                  onChange={(e) =>
                    setForm({ ...form, customer: e.target.value })
                  }
                />
                <Input
                  type="number"
                  placeholder="Amount"
                  value={form.amount}
                  onChange={(e) =>
                    setForm({ ...form, amount: e.target.value })
                  }
                />
                <Input
                  type="number"
                  placeholder="Items"
                  value={form.items}
                  onChange={(e) =>
                    setForm({ ...form, items: e.target.value })
                  }
                />

                <Select
                  value={form.status}
                  onValueChange={(v) =>
                    setForm({ ...form, status: v as Status })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Paid">Paid</SelectItem>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="Overdue">Overdue</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {dialogMode === "create" && (
              <Button onClick={handleCreateInvoice}>Create</Button>
            )}
            {dialogMode === "edit" && (
              <Button onClick={handleEditInvoice}>Save</Button>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default Orders;
