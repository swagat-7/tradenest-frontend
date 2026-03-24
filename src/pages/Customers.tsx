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
  DollarSign,
  ShoppingBag,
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
import { useMemo, useState, useEffect } from "react";

/* ---------------- DATA ---------------- */



const statusStyles = {
  Active: "bg-success/10 text-success border-success/20",
  Inactive: "bg-muted text-muted-foreground border-border",
};

/* ---------------- COMPONENT ---------------- */

interface Customer {
  id: string;
  name: string;
  contact: string;
  email: string;
  totalSpent: string;
  orders: number;
  lastOrder: string;
  status: string;
}

const Customers = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const fetchCustomers = async () => {
    try {
      const res = await fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/customers`);
      if (res.ok) {
        const data = await res.json();
        setCustomers(data);
      }
    } catch (error) {
      console.error("Error fetching customers:", error);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<null | "Active" | "Inactive">(null);

  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const [addOpen, setAddOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const [form, setForm] = useState({
    name: "",
    contact: "",
    email: "",
    totalSpent: "",
    orders: 0,
    lastOrder: "",
  });

  /* -------- SEARCH + FILTER -------- */
  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      const matchSearch =
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.contact.toLowerCase().includes(search.toLowerCase()) ||
        c.email.toLowerCase().includes(search.toLowerCase());

      const matchStatus = statusFilter ? c.status === statusFilter : true;

      return matchSearch && matchStatus;
    });
  }, [customers, search, statusFilter]);

  /* -------- TOTAL REVENUE (FIXED) -------- */
  const totalRevenue = useMemo(() => {
    return customers.reduce((sum, c) => {
      const amount = Number(
        String(c.totalSpent).replace(/[^0-9.-]+/g, "")
      );
      return sum + (isNaN(amount) ? 0 : amount);
    }, 0);
  }, [customers]);

  /* -------- ADD CUSTOMER -------- */
  const handleAddCustomer = async () => {
    if (
      !form.name ||
      !form.contact ||
      !form.email ||
      !form.totalSpent ||
      !form.orders ||
      !form.lastOrder
    )
      return;

    const newCustomer = {
      name: form.name,
      contact: form.contact,
      email: form.email,
      avatar: form.name.split(" ")[0].toLowerCase(),
      totalSpent: form.totalSpent,
      orders: form.orders,
      lastOrder: form.lastOrder,
      status: "Active",
    };

    try {
      await fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/customers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCustomer),
      });
      fetchCustomers();
    } catch (error) {
      console.error("Error adding customer:", error);
    }

    setForm({
      name: "",
      contact: "",
      email: "",
      totalSpent: "",
      orders: 0,
      lastOrder: "",
    });
    setAddOpen(false);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Customers</h1>
            <p className="text-muted-foreground">
              Manage your customer relationships and history
            </p>
          </div>
          <Button className="gap-2" onClick={() => setAddOpen(true)}>
            <Plus className="w-4 h-4" />
            Add Customer
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="kpi-card">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-primary/10 text-primary">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Customers</p>
                <p className="text-2xl font-bold">{customers.length}</p>
              </div>
            </div>
          </div>

          {/* ✅ TOTAL REVENUE FIX */}
          <div className="kpi-card">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-success/10 text-success">
                <DollarSign className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="text-2xl font-bold">
                  ${totalRevenue.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          <div className="kpi-card">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-info/10 text-info">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active Customers</p>
                <p className="text-2xl font-bold">
                  {customers.filter((c) => c.status === "Active").length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search customers..."
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button
            variant="outline"
            className="gap-2"
            onClick={() =>
              setStatusFilter((p) =>
                p === "Active" ? "Inactive" : p === "Inactive" ? null : "Active"
              )
            }
          >
            <Filter className="w-4 h-4" />
            Filter
          </Button>
        </div>

        {/* Customers Table */}
        <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="p-4 text-left">Customer</th>
                <th className="p-4">Total Spent</th>
                <th className="p-4">Orders</th>
                <th className="p-4">Last Order</th>
                <th className="p-4">Status</th>
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.map((customer) => (
                <tr
                  key={customer.id}
                  className="border-t hover:bg-muted/30"
                >
                  <td className="p-4">{customer.name}</td>
                  <td className="p-4">{customer.totalSpent}</td>
                  <td className="p-4">{customer.orders}</td>
                  <td className="p-4">{customer.lastOrder}</td>
                  <td className="p-4">
                    <Badge
                      className={
                        statusStyles[
                        customer.status as keyof typeof statusStyles
                        ]
                      }
                    >
                      {customer.status}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="z-50">
                        <DropdownMenuItem
                          onClick={() => {
                            setSelectedCustomer(customer);
                            setProfileOpen(true);
                          }}
                        >
                          View Profile
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            setSelectedCustomer(customer);
                            setOrdersOpen(true);
                          }}
                        >
                          Order History
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => {
                            setSelectedCustomer(customer);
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

        {/* Add Customer Dialog */}
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Customer</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <Input placeholder="Company Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <Input placeholder="Contact Person" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} />
              <Input placeholder="Email Address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <Input placeholder="Total Spent" value={form.totalSpent} onChange={(e) => setForm({ ...form, totalSpent: e.target.value })} />
              <Input type="number" placeholder="Orders" value={form.orders} onChange={(e) => setForm({ ...form, orders: Number(e.target.value) })} />
              <Input placeholder="Last Order Date" value={form.lastOrder} onChange={(e) => setForm({ ...form, lastOrder: e.target.value })} />
            </div>
            <Button onClick={handleAddCustomer}>Add</Button>
          </DialogContent>
        </Dialog>

        {/* Profile Dialog */}
        <Dialog open={profileOpen} onOpenChange={setProfileOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Customer Profile</DialogTitle>
            </DialogHeader>
            {selectedCustomer && (
              <div className="space-y-2 text-sm">
                <p><b>Name:</b> {selectedCustomer.name}</p>
                <p><b>Contact:</b> {selectedCustomer.contact}</p>
                <p><b>Email:</b> {selectedCustomer.email}</p>
                <p><b>Status:</b> {selectedCustomer.status}</p>
                <p><b>Total Spent:</b> {selectedCustomer.totalSpent}</p>
                <p><b>Orders:</b> {selectedCustomer.orders}</p>
                <p><b>Last Order:</b> {selectedCustomer.lastOrder}</p>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Order History Dialog */}
        <Dialog open={ordersOpen} onOpenChange={setOrdersOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Order History</DialogTitle>
            </DialogHeader>
            {selectedCustomer && (
              <p className="text-sm text-muted-foreground">
                {selectedCustomer.name} has placed {selectedCustomer.orders} orders.
              </p>
            )}
          </DialogContent>
        </Dialog>

        {/* Delete Dialog */}
        <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this customer?</AlertDialogTitle>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive"
                onClick={async () => {
                  try {
                    await fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/customers/${selectedCustomer.id}`, {
                      method: "DELETE",
                    });
                    fetchCustomers();
                    setDeleteOpen(false);
                  } catch (error) {
                    console.error("Error deleting customer:", error);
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

export default Customers;