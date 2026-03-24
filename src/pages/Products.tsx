import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Search,
  Plus,
  Filter,
  Package,
  MoreHorizontal,
  AlertTriangle,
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
import { cn } from "@/lib/utils";
import { useMemo, useState, useEffect } from "react";

/* ---------------- CATEGORY & SKU LOGIC ---------------- */

const CATEGORY_PREFIX: Record<string, string> = {
  Software: "SFT",
  Storage: "STO",
  Security: "SEC",
  Analytics: "ANA",
  Developer: "DEV",
  Productivity: "PRO",
};

const CATEGORIES = Object.keys(CATEGORY_PREFIX);

/* ---------------- DATA ---------------- */

const initialProducts = [
  {
    id: 1,
    name: "Enterprise Suite Pro",
    sku: "SFT-001",
    category: "Software",
    price: 1299,
    stock: 89,
    maxStock: 100,
    revenue: 145200,
  },
  {
    id: 2,
    name: "Cloud Storage 500GB",
    sku: "STO-002",
    category: "Storage",
    price: 299,
    stock: 12,
    maxStock: 200,
    revenue: 98400,
  },
];

/* ---------------- HELPERS ---------------- */

const getStatus = (stock: number) => {
  if (stock === 0) return "Out of Stock";
  if (stock < 20) return "Low Stock";
  return "In Stock";
};

const statusStyles = {
  "In Stock": "bg-success/10 text-success border-success/20",
  "Low Stock": "bg-warning/10 text-warning border-warning/20",
  "Out of Stock": "bg-destructive/10 text-destructive border-destructive/20",
};

interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  maxStock: number;
  revenue?: number;
}

const generateSKU = (category: string, products: Product[]) => {
  const prefix = CATEGORY_PREFIX[category];
  const count = products.filter(p => p.category === category).length + 1;
  return `${prefix}-${String(count).padStart(3, "0")}`;
};

/* ---------------- COMPONENT ---------------- */

const Products = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [filterMode, setFilterMode] = useState<"ALL" | "LOW" | "OUT">("ALL");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [mode, setMode] = useState<"add" | "edit" | "delete">("add");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [form, setForm] = useState<{
    name: string;
    sku: string;
    category: string;
    price: string;
    stock: string;
    maxStock: string;
  }>({
    name: "",
    sku: "",
    category: "Software",
    price: "",
    stock: "",
    maxStock: "",
  });

  /* ---------------- FETCH ---------------- */
  const fetchProducts = async () => {
    try {
      const res = await fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/products`);
      const data = await res.json();
      // Since revenue isn't tracked per product in DB yet, calculate it or default
      const extendedData = data.map((p: Product) => ({
        ...p,
        revenue: p.revenue || (p.price * (p.maxStock - p.stock)) // Mock revenue logic
      }));
      setProducts(extendedData);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  /* ---------------- FILTER ---------------- */
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku.toLowerCase().includes(search.toLowerCase());

      const status = getStatus(p.stock);
      if (filterMode === "LOW") return matchSearch && status === "Low Stock";
      if (filterMode === "OUT") return matchSearch && status === "Out of Stock";
      return matchSearch;
    });
  }, [products, search, filterMode]);

  /* ---------------- ADD ---------------- */
  const handleAddProduct = async () => {
    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
      maxStock: Number(form.maxStock),
    };
    await fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    fetchProducts();
    setDialogOpen(false);
  };

  /* ---------------- EDIT ---------------- */
  const handleSaveEdit = async () => {
    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
      maxStock: Number(form.maxStock),
    };
    await fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/products/${selectedProduct.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    fetchProducts();
    setDialogOpen(false);
  };

  /* ---------------- DELETE ---------------- */
  const handleDelete = async () => {
    await fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/products/${selectedProduct.id}`, {
      method: 'DELETE'
    });
    fetchProducts();
    setDialogOpen(false);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">

        {/* HEADER */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Products & Inventory</h1>
            <p className="text-muted-foreground">Manage products with smart SKU generation</p>
          </div>
          <Button
            className="gap-2"
            onClick={() => {
              const defaultCategory = "Software";
              setMode("add");
              setForm({
                name: "",
                category: defaultCategory,
                sku: generateSKU(defaultCategory, products),
                price: "",
                stock: "",
                maxStock: "",
              });
              setDialogOpen(true);
            }}
          >
            <Plus className="w-4 h-4" />
            Add Product
          </Button>
        </div>

        {/* SEARCH + FILTER */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button
            variant="outline"
            onClick={() =>
              setFilterMode(prev => prev === "ALL" ? "LOW" : prev === "LOW" ? "OUT" : "ALL")
            }
          >
            <Filter className="w-4 h-4" />
            {filterMode}
          </Button>
        </div>

        {/* TABLE */}
        <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="p-4 text-left">Product</th>
                <th className="p-4">SKU</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4">Status</th>
                <th className="p-4">Revenue</th>
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => {
                const status = getStatus(product.stock);
                return (
                  <tr key={product.id} className="hover:bg-muted/30">
                    <td className="p-4 font-medium">{product.name}</td>
                    <td className="p-4 font-mono text-sm">{product.sku}</td>
                    <td className="p-4">
                      <Badge variant="secondary">{product.category}</Badge>
                    </td>
                    <td className="p-4 font-semibold">${product.price}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-3 min-w-[120px]">
                        <Progress
                          value={(product.stock / product.maxStock) * 100}
                          className={cn(
                            "h-2 w-16",
                            product.stock === 0 && "[&>div]:bg-destructive",
                            product.stock < 20 && product.stock > 0 && "[&>div]:bg-warning"
                          )}
                        />
                        <span className="text-sm text-muted-foreground">
                          {product.stock}/{product.maxStock}
                        </span>
                      </div>
                    </td>
                    <td className="p-4">
                      <Badge className={statusStyles[status as keyof typeof statusStyles]}>
                        {status}
                      </Badge>
                    </td>
                    <td className="p-4 font-semibold text-success">
                      ${product.revenue.toLocaleString()}
                    </td>
                    <td className="p-4">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem
                            onClick={() => {
                              setMode("edit");
                              setSelectedProduct(product);
                              setForm(product);
                              setDialogOpen(true);
                            }}
                          >
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => {
                              setMode("delete");
                              setSelectedProduct(product);
                              setDialogOpen(true);
                            }}
                          >
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* DIALOG */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {mode === "add" && "Add Product"}
                {mode === "edit" && "Edit Product"}
                {mode === "delete" && "Delete Product"}
              </DialogTitle>
            </DialogHeader>

            {(mode === "add" || mode === "edit") && (
              <div className="space-y-3">
                <Input placeholder="Product Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />

                {/* CATEGORY SELECT */}
                <Select
                  value={form.category}
                  onValueChange={(value) => {
                    const newSKU = generateSKU(value, products);
                    setForm({ ...form, category: value, sku: newSKU });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {/* SKU (READ ONLY) */}
                <Input value={form.sku} disabled />

                <Input type="number" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
                <Input type="number" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
                <Input type="number" placeholder="Max Stock" value={form.maxStock} onChange={(e) => setForm({ ...form, maxStock: e.target.value })} />
              </div>
            )}

            {mode === "delete" && (
              <p className="text-sm text-muted-foreground">
                This product will be permanently deleted.
              </p>
            )}

            <Button
              onClick={() => {
                if (mode === "add") handleAddProduct();
                if (mode === "edit") handleSaveEdit();
                if (mode === "delete") handleDelete();
              }}
            >
              {mode === "delete" ? "Delete" : "Save"}
            </Button>
          </DialogContent>
        </Dialog>

      </div>
    </DashboardLayout>
  );
};

export default Products;
