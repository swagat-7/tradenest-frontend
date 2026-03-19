import { 
  UserPlus, 
  FileCheck, 
  DollarSign, 
  AlertCircle, 
  CheckCircle2,
  Clock,
  Sparkles
} from "lucide-react";
import { cn } from "@/lib/utils";

const activities = [
  {
    id: 1,
    type: "deal_won",
    title: "Deal closed with Acme Corp",
    description: "$45,000 - Enterprise Suite Pro",
    time: "2 minutes ago",
    icon: CheckCircle2,
    iconClass: "text-success bg-success/20",
  },
  {
    id: 2,
    type: "new_lead",
    title: "New lead from website",
    description: "TechStart Inc. requested a demo",
    time: "15 minutes ago",
    icon: UserPlus,
    iconClass: "text-primary bg-primary/20",
  },
  {
    id: 3,
    type: "invoice",
    title: "Invoice #INV-2024-089 paid",
    description: "Global Solutions Ltd - $12,400",
    time: "1 hour ago",
    icon: DollarSign,
    iconClass: "text-success bg-success/20",
  },
  {
    id: 4,
    type: "alert",
    title: "Low stock alert",
    description: "Cloud Storage 500GB - 12 units remaining",
    time: "2 hours ago",
    icon: AlertCircle,
    iconClass: "text-warning bg-warning/20",
  },
  {
    id: 5,
    type: "proposal",
    title: "Proposal sent to DataFlow Inc",
    description: "Security Package - $28,000",
    time: "3 hours ago",
    icon: FileCheck,
    iconClass: "text-info bg-info/20",
  },
  {
    id: 6,
    type: "insight",
    title: "AI Insight: Revenue spike detected",
    description: "Enterprise Suite Pro +24% this week",
    time: "4 hours ago",
    icon: Sparkles,
    iconClass: "text-accent bg-accent/20",
  },
];

export function RecentActivities() {
  return (
    <div className="chart-container animate-fade-in h-full">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Recent Activity</h3>
          <p className="text-sm text-muted-foreground">Latest updates & insights</p>
        </div>
        <button className="text-sm text-primary font-medium hover:text-primary/80 transition-colors">
          View all
        </button>
      </div>
      <div className="space-y-3">
        {activities.map((activity) => (
          <div
            key={activity.id}
            className="flex gap-3 p-3 rounded-xl bg-secondary/20 hover:bg-secondary/40 transition-all duration-200 border border-transparent hover:border-primary/10"
          >
            <div className={cn("flex-shrink-0 p-2.5 rounded-xl", activity.iconClass)}>
              <activity.icon className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm text-foreground">{activity.title}</p>
              <p className="text-sm text-muted-foreground truncate">{activity.description}</p>
            </div>
            <span className="text-xs text-muted-foreground whitespace-nowrap">{activity.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
