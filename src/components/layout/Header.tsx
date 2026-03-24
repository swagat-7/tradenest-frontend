import { useState, useEffect } from "react";
import { Bell, Search, Settings, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNavigate } from "react-router-dom";

type Notification = {
  id: string;
  title: string;
  desc: string;
  time: string;
};

export function Header() {
  const navigate = useNavigate();
  /* ---------------- AUTH & LOGOUT ---------------- */
  const [user, setUser] = useState<{ id?: number; name?: string; email?: string; role?: string; avatar?: string } | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const storedUser = sessionStorage.getItem("user");
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        try {
          const res = await fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/profile/${parsedUser.id}`);
          const data = await res.json();
          if (res.ok && data) {
            setUser(data);
          } else {
            setUser(parsedUser);
          }
        } catch (e) {
          setUser(parsedUser);
        }
      }
    };
    fetchUser();
  }, []);

  const logout = () => {
    sessionStorage.removeItem("auth");
    sessionStorage.removeItem("user");
    navigate("/login");
  };

  /* 🔔 Notifications state */
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: 1,
      title: "New Lead Added",
      desc: "Michael Foster added as a new lead",
      time: "2 min ago",
    },
    {
      id: 2,
      title: "Invoice Paid",
      desc: "INV-002 has been successfully paid",
      time: "1 hour ago",
    },
    {
      id: 3,
      title: "Team Member Added",
      desc: "Rishabh joined your workspace",
      time: "Yesterday",
    },
  ]);

  /* Remove single notification */
  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  /* Clear all notifications */
  const clearAll = () => setNotifications([]);



  return (
    <header className="flex items-center justify-between h-16 px-6 bg-card/50 backdrop-blur-xl border-b border-border/50">

      {/* 🔍 Search */}
      <div className="relative w-96">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search deals, customers, products..."
          className="pl-11 bg-secondary/50 border-border/50 focus-visible:ring-1 focus-visible:ring-primary/50 focus-visible:border-primary/50 rounded-xl h-10"
        />
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2">

        {/* 🔔 Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="relative rounded-xl hover:bg-secondary"
            >
              <Bell className="w-5 h-5 text-muted-foreground" />
              {notifications.length > 0 && (
                <span className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-primary shadow-glow-sm animate-pulse" />
              )}
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            className="w-80 bg-[#140f1f] text-foreground rounded-2xl border border-white/10 p-0 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <span className="text-sm font-semibold">Notifications</span>
              <span
                className="text-xs text-muted-foreground cursor-pointer hover:text-primary"
                onClick={clearAll}
              >
                Clear all
              </span>
            </div>

            {/* Items */}
            <div className="px-3 py-2 space-y-2">
              {notifications.length === 0 && (
                <p className="text-center text-sm text-muted-foreground py-6">
                  No notifications 🎉
                </p>
              )}

              {notifications.map(n => (
                <div
                  key={n.id}
                  onClick={() => removeNotification(n.id)}
                  className="flex items-start justify-between gap-3 rounded-xl bg-[#1c1430] px-4 py-3 cursor-pointer hover:bg-[#261b44]"
                >
                  <div>
                    <p className="text-sm font-semibold">{n.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {n.desc}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {n.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* ⚙️ Settings */}
        <Button
          variant="ghost"
          size="icon"
          className="rounded-xl hover:bg-secondary"
          onClick={() => navigate("/settings")}
        >
          <Settings className="w-5 h-5 text-muted-foreground" />
        </Button>

        {/* Divider */}
        <div className="w-px h-8 bg-border/50 mx-2" />

        {/* 👤 User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="gap-3 px-3 py-2 h-auto rounded-xl hover:bg-secondary"
            >
              <Avatar className="w-9 h-9 border-2 border-primary/30">
                <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.avatar || user?.name || 'User'}`} />
                <AvatarFallback className="bg-primary/20 text-primary">
                  {user?.name?.[0] || 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col items-start">
                <span className="text-sm font-serif semibold text-foreground">
                  {user?.name || 'User'}
                </span>
                <span className="text-xs font-bold text-muted-foreground">
                  {user?.role || 'Member'}
                </span>
              </div>
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            className="w-56 bg-popover/95 backdrop-blur-xl border-border/50"
          >
            <DropdownMenuLabel className="text-muted-foreground">
              My Account
            </DropdownMenuLabel>

            <DropdownMenuSeparator className="bg-border/50" />

            {/* ✅ NOW FUNCTIONAL */}
            <DropdownMenuItem
              className="focus:bg-primary/10 focus:text-primary"
              onClick={() => navigate("/profile")}
            >
              Profile Settings
            </DropdownMenuItem>

            <DropdownMenuItem
              className="focus:bg-primary/10 focus:text-primary"
              onClick={() => navigate("/team")}
            >
              Team Management
            </DropdownMenuItem>

            <DropdownMenuItem
              className="focus:bg-primary/10 focus:text-primary"
              onClick={() => navigate("/billing")}
            >
              Billing
            </DropdownMenuItem>

            <DropdownMenuSeparator className="bg-border/50" />

            <DropdownMenuItem
              className="text-destructive focus:bg-destructive/10 focus:text-destructive"
              onClick={logout}
            >
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
