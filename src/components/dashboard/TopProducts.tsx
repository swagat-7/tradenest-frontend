import { Package, TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface TopProduct {
  name: string;
  category: string;
  units: number;
  revenue: string;
  change: number;
}

export function TopProducts({ products = [] }: { products?: TopProduct[] }) {
  return (
    <div className="chart-container animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Top Products</h3>
          <p className="text-sm text-muted-foreground">Best performing this month</p>
        </div>
        <button className="text-sm text-primary font-medium hover:text-primary/80 transition-colors">
          View all
        </button>
      </div>
      <div className="space-y-3">
        {products.map((product, index) => (
          <div
            key={product.name}
            className="flex items-center gap-4 p-3 rounded-xl bg-secondary/30 hover:bg-secondary/50 transition-all duration-200 group border border-transparent hover:border-primary/20"
          >
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-accent/10 text-primary group-hover:shadow-glow-sm transition-all">
              <Package className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-foreground truncate">{product.name}</p>
              <p className="text-sm text-muted-foreground">{product.category} · {product.units} units</p>
            </div>
            <div className="text-right">
              <p className="font-semibold text-foreground">{product.revenue}</p>
              <div className={cn(
                "flex items-center justify-end gap-1 text-sm",
                product.change >= 0 ? "text-success" : "text-destructive"
              )}>
                {product.change >= 0 ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                <span>{Math.abs(product.change)}%</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
