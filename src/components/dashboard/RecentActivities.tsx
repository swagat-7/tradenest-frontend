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

const getIconProps = (type: string) => {
  switch (type) {
    case 'deal_won': return { icon: CheckCircle2, iconClass: "text-success bg-success/20" };
    case 'new_lead': return { icon: UserPlus, iconClass: "text-primary bg-primary/20" };
    case 'invoice': return { icon: DollarSign, iconClass: "text-success bg-success/20" };
    case 'alert': return { icon: AlertCircle, iconClass: "text-warning bg-warning/20" };
    case 'proposal': return { icon: FileCheck, iconClass: "text-info bg-info/20" };
    case 'insight': return { icon: Sparkles, iconClass: "text-accent bg-accent/20" };
    default: return { icon: Clock, iconClass: "text-secondary bg-secondary/20" };
  }
};

interface Activity {
  id: string;
  type: string;
  title: string;
  description: string;
  time: string;
}

export function RecentActivities({ activities = [] }: { activities?: Activity[] }) {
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
        {activities.map((activity) => {
          const { icon: ActivityIcon, iconClass } = getIconProps(activity.type);
          return (
            <div
              key={activity.id}
              className="flex gap-3 p-3 rounded-xl bg-secondary/20 hover:bg-secondary/40 transition-all duration-200 border border-transparent hover:border-primary/10"
            >
              <div className={cn("flex-shrink-0 p-2.5 rounded-xl", iconClass)}>
                <ActivityIcon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-foreground">{activity.title}</p>
                <p className="text-sm text-muted-foreground truncate">{activity.description}</p>
              </div>
              <span className="text-xs text-muted-foreground whitespace-nowrap">{activity.time}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
