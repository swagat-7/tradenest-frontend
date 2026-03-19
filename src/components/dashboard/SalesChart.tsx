import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Button } from "@/components/ui/button";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";

const ranges = ["1H", "1D", "1W", "1M", "1Y"];

interface RawDataPoint {
  time: string | Date;
  revenue?: number;
}

export const SalesChart = ({ rawData = [] }: { rawData?: RawDataPoint[] }) => {
  const [activeRange, setActiveRange] = useState("1M");

  const filterByRange = (data: RawDataPoint[], range: string) => {
    const now = Date.now();

    const filtered = data
      .map(d => ({ ...d, time: new Date(d.time) }))
      .filter((d) => {
        const diff = now - d.time.getTime();

        if (range === "1H") return diff <= 60 * 60 * 1000;
        if (range === "1D") return diff <= 24 * 60 * 60 * 1000;
        if (range === "1W") return diff <= 7 * 24 * 60 * 60 * 1000;
        if (range === "1M") return diff <= 30 * 24 * 60 * 60 * 1000;
        if (range === "1Y") return diff <= 365 * 24 * 60 * 60 * 1000;
        return true;
      }).map(d => ({
        label: d.time.toLocaleDateString(),
        timestamp: d.time.getTime(),
        revenue: d.revenue,
      })).sort((a, b) => a.timestamp - b.timestamp);

    return filtered;
  };

  const chartData = useMemo(
    () => filterByRange(rawData, activeRange),
    [rawData, activeRange]
  );

  return (
    <div className="chart-container">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold">Revenue Trend</h3>
          <p className="text-sm text-muted-foreground">
            Time-based revenue performance
          </p>
        </div>
        <div className="flex gap-1 bg-secondary/50 p-1 rounded-lg">
          {ranges.map((r) => (
            <Button
              key={r}
              size="sm"
              variant="ghost"
              onClick={() => setActiveRange(r)}
              className={cn(
                "text-xs px-3",
                activeRange === r &&
                "bg-primary text-primary-foreground"
              )}
            >
              {r}
            </Button>
          ))}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={320}>
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopOpacity={0.4} />
              <stop offset="100%" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          <XAxis dataKey="label" />
          <YAxis tickFormatter={(v) => `$${v / 1000}k`} />
          <Tooltip />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="hsl(270 80% 60%)"
            fill="url(#rev)"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
