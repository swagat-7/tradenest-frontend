import {
  LayoutDashboard,
  Users,
  UserCheck,
  GitBranch,
  Package,
  FileText,
  BarChart3,
  FileBarChart,
  UsersRound,
  ChevronLeft,
} from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

/* ---------------- NAV ITEMS ---------------- */
const navigationItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Leads", href: "/leads", icon: Users },
  { name: "Customers", href: "/customers", icon: UserCheck },
  { name: "Sales Pipeline", href: "/pipeline", icon: GitBranch },
  { name: "Products & Inventory", href: "/products", icon: Package },
  { name: "Orders", href: "/orders", icon: FileText },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Reports", href: "/reports", icon: FileBarChart },
  { name: "Team & Roles", href: "/team", icon: UsersRound },
];

export function Sidebar() {
  const location = useLocation();

  const [collapsed, setCollapsed] = useState<boolean>(() => {
    return localStorage.getItem("sidebar-collapsed") === "true";
  });

  const toggleSidebar = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("sidebar-collapsed", String(next));
      return next;
    });
  };

  return (
    <aside
      className={cn(
        "flex flex-col h-screen bg-sidebar border-r border-sidebar-border transition-all duration-300 relative",
        collapsed ? "w-[72px]" : "w-72"
      )}
    >
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-primary/5 pointer-events-none" />

      {/* ---------------- LOGO ---------------- */}
      <div className="relative flex items-center justify-between h-16 px-4 border-b border-sidebar-border/50">
        <div className="flex items-center gap-3">
          <img
            src="/logo.png"
            alt="TradeNest"
            className="w-10 h-10 rounded-xl object-cover shadow-glow-sm"
          />

          {!collapsed && (
            <div className="animate-fade-in">
              <span className="text-lg font-bold text-foreground">
                TradeNest
              </span>
              <p className="text-[10px] text-muted-foreground font-serif bold  tracking-wider case">
                Your Sales Intelligence
              </p>
            </div>
          )}
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className="text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent"
        >
          <ChevronLeft
            className={cn(
              "w-4 h-4 transition-transform",
              collapsed && "rotate-180"
            )}
          />
        </Button>
      </div>

      {/* ---------------- NAVIGATION ---------------- */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-1">
          {navigationItems.map((item) => {
            const isActive =
              location.pathname === item.href ||
              (item.href === "/" && location.pathname === "/");

            return (
              <NavLink
                key={item.name}
                to={item.href}
                className={cn(
                  // 🔥 GAP + ALIGNMENT FIX HERE
                  "sidebar-item group relative overflow-hidden flex items-center gap-2 py-2 leading-none rounded-xl",
                  isActive && "sidebar-item-active"
                )}
              >
                {isActive && (
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-transparent" />
                )}

                <item.icon
                  className={cn(
                    // 🔥 ICON BASELINE FIX
                    "w-5 h-5 shrink-0 relative z-10 transition-all duration-200 top-[1px]",
                    isActive
                      ? "text-primary"
                      : "text-sidebar-muted group-hover:text-sidebar-foreground"
                  )}
                />

                {!collapsed && (
                  <span className="flex-1 truncate relative z-10 animate-fade-in text-sm leading-none">
                    {item.name}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </ScrollArea>

      {/* ---------------- FOOTER ---------------- */}
      {!collapsed && (
        <div className="relative p-4 border-t border-sidebar-border/50 animate-fade-in">
          <div className="p-3 rounded-xl bg-gradient-to-br from-primary/10 to-accent/5 border border-primary/20">
            <p className="text-xs text-muted-foreground">
              Sales Analytics Platform
            </p>
            <p className="text-sm font-semibold text-foreground mt-0.5">
              V2.4.0
            </p>
          </div>
        </div>
      )}
    </aside>
  );
}
