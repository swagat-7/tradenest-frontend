import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface TopSalesperson {
  name: string;
  avatar: string;
  role: string;
  revenue: string;
  deals: number;
  target: number;
}

export function TopSalespersons({ salespersons = [] }: { salespersons?: TopSalesperson[] }) {
  return (
    <div className="chart-container animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Top Salespersons</h3>
          <p className="text-sm text-muted-foreground">Performance vs target</p>
        </div>
        <button className="text-sm text-primary font-medium hover:text-primary/80 transition-colors">
          View all
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border/50">
              <th className="table-header text-left pb-3">Sales Rep</th>
              <th className="table-header text-right pb-3">Revenue</th>
              <th className="table-header text-right pb-3">Deals</th>
              <th className="table-header text-left pb-3 pl-4 w-32">Target</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {salespersons.map((person) => (
              <tr key={person.name} className="group hover:bg-secondary/30 transition-colors">
                <td className="py-3">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-8 h-8 border border-primary/20">
                      <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${person.avatar}`} />
                      <AvatarFallback className="bg-primary/20 text-primary text-xs">{person.name.split(" ").map(n => n[0]).join("")}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-sm text-foreground">{person.name}</p>
                      <p className="text-xs text-muted-foreground">{person.role}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 text-right font-semibold text-sm text-foreground">{person.revenue}</td>
                <td className="py-3 text-right text-sm text-muted-foreground">{person.deals}</td>
                <td className="py-3 pl-4">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-16 bg-secondary/50 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                        style={{
                          width: `${person.target}%`,
                          boxShadow: '0 0 8px hsl(270 80% 60% / 0.5)'
                        }}
                      />
                    </div>
                    <span className="text-xs font-medium text-muted-foreground w-8">{person.target}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
