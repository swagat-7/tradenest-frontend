import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { KPICard } from "@/components/dashboard/KPICard";
import { SalesChart } from "@/components/dashboard/SalesChart";
import { PipelineFunnel } from "@/components/dashboard/PipelineFunnel";
import { TopProducts } from "@/components/dashboard/TopProducts";
import { TopSalespersons } from "@/components/dashboard/TopSalespersons";
import { RecentActivities } from "@/components/dashboard/RecentActivities";
import { DollarSign, TrendingUp, Target, Percent } from "lucide-react";
import { useEffect, useState } from "react";
import { io } from "socket.io-client";

const Index = () => {
  const [stats, setStats] = useState({
    totalDealValue: 0,
    avgDealValue: 0,
    winRate: 0,
    activeDeals: 0
  });

  const [pipeline, setPipeline] = useState([]);
  const [rawData, setRawData] = useState([]);
  const [topSalespersons, setTopSalespersons] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);

  const fetchDashboardStats = () => {
    fetch(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}/api/dashboard`)
      .then(res => res.json())
      .then(data => {
        if (data.stats) setStats(data.stats);
        if (data.pipeline) setPipeline(data.pipeline);
        if (data.rawData) setRawData(data.rawData);
        if (data.topSalespersons) setTopSalespersons(data.topSalespersons);
        if (data.topProducts) setTopProducts(data.topProducts);
        if (data.recentActivities) setRecentActivities(data.recentActivities);
      })
      .catch(err => console.error("Error fetching dashboard stats:", err));
  };

  useEffect(() => {
    fetchDashboardStats();

    const socket = io(`\$\{import.meta.env.VITE_API_URL || 'http://localhost:5000'\}`);
    socket.on('dashboard_update', () => {
      fetchDashboardStats();
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight gradient-text">Sales Intelligence</h1>
            <p className="text-muted-foreground mt-1">
              Real-time insights into your sales performance and pipeline health
            </p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-success/10 border border-success/20">
            <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
            <span className="text-sm font-medium text-success">Live Data</span>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <KPICard
            title="Total Deal Value"
            value={`$${stats.totalDealValue.toLocaleString()}`}
            change={12.5}
            changeLabel="vs last month"
            icon={DollarSign}
            iconColor="primary"
            progress={78}
            timeLabels={{ today: "$24.5k", lastWeek: "$156k", lastMonth: "$720k" }}
          />
          <KPICard
            title="Average Deal Value"
            value={`$${stats.avgDealValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
            change={4.1}
            changeLabel="vs last month"
            icon={TrendingUp}
            iconColor="success"
            progress={65}
          />
          <KPICard
            title="Win Rate"
            value={`${stats.winRate}%`}
            change={8.3}
            changeLabel="vs last month"
            icon={Target}
            iconColor="info"
            progress={68}
          />
          <KPICard
            title="Active Deals"
            value={stats.activeDeals.toString()}
            change={-2.4}
            changeLabel="vs last month"
            icon={Percent}
            iconColor="accent"
            progress={82}
          />
        </div>

        {/* Charts Row */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <SalesChart rawData={rawData} />
          </div>
          <PipelineFunnel pipeline={pipeline} />
        </div>

        {/* Tables & Lists Row */}
        <div className="grid gap-6 lg:grid-cols-3">
          <TopProducts products={topProducts} />
          <TopSalespersons salespersons={topSalespersons} />
          <RecentActivities activities={recentActivities} />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Index;
