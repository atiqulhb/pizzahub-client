"use client";

import * as React from "react";
import Link from "next/link";
import {
  Clock,
  DollarSign,
  Pizza,
  Receipt,
  Store,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { StatCard } from "@/components/dashboard/stat-card";
import { PageLoader } from "@/components/shared/page-loader";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { apiRequest } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";

interface AdminOverview {
  stats: {
    totalUsers: number;
    totalVendors: number;
    totalCustomers: number;
    totalAdmins: number;
    premiumVendors: number;
    blockedUsers: number;
    totalMenuItems: number;
    pendingMenuItems: number;
    approvedMenuItems: number;
    totalOrders: number;
    totalTransactions: number;
    totalTransactionRevenue: number;
  };
  usersChart: Array<{ name: string; value: number; fill: string }>;
  itemsChart: Array<{ name: string; count: number; fill: string }>;
  revenueChart: Array<{ month: string; revenue: number }>;
}

export default function AdminOverviewPage() {
  const [data, setData] = React.useState<AdminOverview | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    apiRequest<AdminOverview>("/api/admin/overview")
      .then(setData)
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader label="Loading platform metrics..." />;
  if (error || !data) {
    return (
      <Card className="p-8 text-center text-sm text-red-600">
        {error || "Failed to load admin overview."}
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Admin Overview</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Platform-wide monitoring across users, pizzerias, menu moderation,
            and Stripe subscription transactions.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/admin/items">Review Pending Items</Link>
          </Button>
          <Button size="sm" asChild>
            <Link href="/dashboard/admin/users">Manage Users</Link>
          </Button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Total Users"
          value={data.stats.totalUsers}
          sublabel={`${data.stats.blockedUsers} blocked`}
          icon={Users}
          tone="primary"
        />
        <StatCard
          label="Vendors"
          value={data.stats.totalVendors}
          sublabel={`${data.stats.premiumVendors} Premium active`}
          icon={Store}
          tone="accent"
        />
        <StatCard
          label="Customers"
          value={data.stats.totalCustomers}
          sublabel={`${data.stats.totalOrders} total orders`}
          icon={Users}
          tone="neutral"
        />
        <StatCard
          label="Total Menu Items"
          value={data.stats.totalMenuItems}
          sublabel={`${data.stats.approvedMenuItems} live publicly`}
          icon={Pizza}
          tone="success"
        />
        <StatCard
          label="Pending Menu Items"
          value={data.stats.pendingMenuItems}
          sublabel="Awaiting admin review"
          icon={Clock}
          tone="accent"
        />
        <StatCard
          label="Transactions"
          value={data.stats.totalTransactions}
          sublabel={`${formatCurrency(data.stats.totalTransactionRevenue)} paid revenue`}
          icon={DollarSign}
          tone="success"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>User Distribution</CardTitle>
            <CardDescription>Registered accounts by role</CardDescription>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.usersChart}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  innerRadius={52}
                  paddingAngle={4}
                  label
                >
                  {data.usersChart.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #ecdccf",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Menu Moderation Status</CardTitle>
            <CardDescription>
              Breakdown of approved, pending, paused, and rejected items
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.itemsChart}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #ecdccf",
                  }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {data.itemsChart.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Revenue trend if available */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="h-5 w-5 text-primary" />
              Subscription Revenue
            </CardTitle>
            <CardDescription>
              Monthly paid Vendor Premium subscriptions (read-only)
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/admin/transactions">View Ledger</Link>
          </Button>
        </CardHeader>
        <CardContent className="h-[240px]">
          {data.revenueChart.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              No paid subscription transactions recorded yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.revenueChart}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(v: number) => formatCurrency(v)}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #ecdccf",
                  }}
                />
                <Bar dataKey="revenue" fill="#16A34A" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
