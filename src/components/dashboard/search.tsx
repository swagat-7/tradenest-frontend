import { useSearchParams, useNavigate } from "react-router-dom";

/* ---------------- TYPES ---------------- */
type Lead = { id: string; name: string; email: string };
type Customer = { id: string; name: string };
type Product = { id: string; name: string };
type Order = { id: string; orderNo: string };

type SearchResult =
  | { type: "Lead"; label: string; route: string }
  | { type: "Customer"; label: string; route: string }
  | { type: "Product"; label: string; route: string }
  | { type: "Order"; label: string; route: string };

/* ---------------- MOCK DATA (replace with API later) ---------------- */
const leads: Lead[] = [
  { id: 1, name: "TechStart Inc.", email: "tech@start.com" },
  { id: 2, name: "NextGen Labs", email: "next@labs.com" },
];

const customers: Customer[] = [
  { id: 1, name: "Acme Corp" },
  { id: 2, name: "Globex Ltd" },
];

const products: Product[] = [
  { id: 1, name: "CRM Subscription" },
  { id: 2, name: "ERP License" },
];

const orders: Order[] = [
  { id: 1, orderNo: "INV-002" },
  { id: 2, orderNo: "ORD-451" },
];

/* ---------------- GLOBAL SEARCH LOGIC ---------------- */
const globalSearch = (query: string): SearchResult[] => {
  if (!query) return [];

  const q = query.toLowerCase();
  const results: SearchResult[] = [];

  leads.forEach(l =>
    (l.name.toLowerCase().includes(q) ||
      l.email.toLowerCase().includes(q)) &&
    results.push({
      type: "Lead",
      label: l.name,
      route: `/leads/${l.id}`,
    })
  );

  customers.forEach(c =>
    c.name.toLowerCase().includes(q) &&
    results.push({
      type: "Customer",
      label: c.name,
      route: `/customers/${c.id}`,
    })
  );

  products.forEach(p =>
    p.name.toLowerCase().includes(q) &&
    results.push({
      type: "Product",
      label: p.name,
      route: `/products/${p.id}`,
    })
  );

  orders.forEach(o =>
    o.orderNo.toLowerCase().includes(q) &&
    results.push({
      type: "Order",
      label: o.orderNo,
      route: `/orders/${o.id}`,
    })
  );

  return results;
};

/* ---------------- PAGE ---------------- */
const SearchPage = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const query = params.get("q")?.trim() || "";
  const results = globalSearch(query);

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">
        Global Search
      </h1>

      <p className="text-muted-foreground">
        Showing results for:{" "}
        <span className="font-semibold text-primary">
          {query || "—"}
        </span>
      </p>

      {query && results.length === 0 && (
        <p className="text-muted-foreground">
          No results found
        </p>
      )}

      <div className="space-y-3">
        {results.map((item, index) => (
          <div
            key={index}
            onClick={() => navigate(item.route)}
            className="flex justify-between items-center p-4 rounded-lg border bg-card hover:bg-muted/40 cursor-pointer transition"
          >
            <div>
              <p className="font-medium">{item.label}</p>
              <p className="text-xs text-muted-foreground">
                {item.type}
              </p>
            </div>

            <span className="text-xs px-2 py-1 rounded bg-primary/10 text-primary">
              Open
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SearchPage;
