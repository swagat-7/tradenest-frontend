import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface KPICardProps {
  title: string;
  value: string;
  change: number;
  changeLabel: string;
  icon: LucideIcon;
  iconColor?: "primary" | "success" | "warning" | "info" | "accent";
  progress?: number;
  timeLabels?: { today: string; lastWeek: string; lastMonth: string };
}

const iconColorClasses = {
  primary: "bg-primary/20 text-primary shadow-glow-sm",
  success: "bg-success/20 text-success shadow-glow-success",
  warning: "bg-warning/20 text-warning",
  info: "bg-info/20 text-info",
  accent: "bg-accent/20 text-accent shadow-glow-sm",
};

const progressGradients = {
  primary: "from-primary via-accent to-neon-pink",
  success: "from-success via-emerald-400 to-teal-400",
  warning: "from-warning via-orange-400 to-red-400",
  info: "from-info via-cyan-400 to-blue-400",
  accent: "from-accent via-primary to-neon-indigo",
};

export function KPICard({ 
  title, 
  value, 
  change, 
  changeLabel, 
  icon: Icon, 
  iconColor = "primary",
  progress = 75,
  timeLabels
}: KPICardProps) {
  const isPositive = change >= 0;

  return (
    <div className="kpi-card animate-fade-in group">
      <div className="flex items-start justify-between mb-4">
        <div className={cn("p-3 rounded-xl transition-all duration-300 group-hover:scale-110", iconColorClasses[iconColor])}>
          <Icon className="w-5 h-5" />
        </div>
        <div className={cn(
          "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold",
          isPositive 
            ? "bg-success/10 text-success" 
            : "bg-destructive/10 text-destructive"
        )}>
          {isPositive ? (
            <TrendingUp className="w-3.5 h-3.5" />
          ) : (
            <TrendingDown className="w-3.5 h-3.5" />
          )}
          <span>{isPositive ? "+" : ""}{change}%</span>
        </div>
      </div>

      <div className="space-y-1 mb-4">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <p className="text-3xl font-bold tracking-tight gradient-text">{value}</p>
      </div>

      {/* Progress bar with gradient glow */}
      <div className="mb-4">
        <div className="h-2 bg-secondary/50 rounded-full overflow-hidden">
          <div
            className={cn(
              "h-full rounded-full bg-gradient-to-r transition-all duration-700",
              progressGradients[iconColor]
            )}
            style={{ 
              width: `${progress}%`,
              boxShadow: `0 0 12px hsl(var(--${iconColor === 'primary' ? 'primary' : iconColor}) / 0.5)`
            }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{changeLabel}</span>
        {timeLabels && (
          <div className="flex gap-3">
            <span className="text-muted-foreground">
              <span className="text-foreground font-medium">{timeLabels.today}</span> today
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
