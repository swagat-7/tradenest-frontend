import { cn } from "@/lib/utils";

interface PipelineStage {
  key: string;
  name: string;
  count: number;
  value: string;
  color: string;
  percentage?: number;
}

export function PipelineFunnel({ pipeline = [] }: { pipeline?: PipelineStage[] }) {
  return (
    <div className="chart-container animate-fade-in">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground">Sales Pipeline</h3>
        <p className="text-sm text-muted-foreground">Current funnel performance</p>
      </div>
      <div className="space-y-4">
        {pipeline.map((stage, index) => (
          <div key={stage.name} className="group">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-foreground">{stage.name}</span>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-muted-foreground">{stage.count} deals</span>
                <span className="font-semibold text-foreground">{stage.value}</span>
              </div>
            </div>
            <div className="relative h-10 bg-secondary/30 rounded-xl overflow-hidden">
              <div
                className={cn(
                  "absolute inset-y-0 left-0 rounded-xl bg-gradient-to-r transition-all duration-700 group-hover:opacity-90",
                  stage.color
                )}
                style={{
                  width: `${stage.percentage}%`,
                  boxShadow: index < 3
                    ? `0 0 20px hsl(var(--chart-${index + 1}) / 0.4)`
                    : `0 0 20px hsl(var(--success) / 0.4)`,
                  animationDelay: `${index * 100}ms`
                }}
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xs font-semibold text-white/90 drop-shadow-lg">
                    {stage.percentage}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-6 pt-4 border-t border-border/50">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Overall Conversion Rate</span>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold gradient-text">{pipeline.find(s => s.name === 'Won')?.percentage || 0}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
