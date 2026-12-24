"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Heart,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { StatCard } from "@/components/dashboard/stat-card";
import { PageLoader } from "@/components/shared/page-loader";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { apiRequest } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";

interface CustomerOverview {
  stats: {
    totalOrders: number;
    pendingOrders: number;
    acceptedOrders: number;
    rejectedOrders: number;
    cancelledOrders: number;
    favoritesCount: number;
    totalSpent: number;
  };
  statusChart: Array<{ name: string; value: number; fill: string }>;
  recentOrders: Array<{
    id: string;
    totalPrice: number;
    quantity: number;
    deliveryDate: string;
    status: string;
    createdAt: string;
  }>;
}

export default function CustomerOverviewPage() {
  const [data, setData] = React.useState<CustomerOverview | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    apiRequest<CustomerOverview>("/api/users/dashboard/customer")
      .then(setData)
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader label="Loading your dashboard stats..." />;
  if (error || !data) {
    return (
      <Card className="p-8 text-center text-sm text-red-600">
        {error || "Failed to load customer dashboard."}
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Customer Overview
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track your active pizza requests, favorites, and order history.
          </p>
        </div>
        <Button asChild>
          <Link href="/menu">
            Order Fresh Pizza
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Orders"
          value={data.stats.totalOrders}
          sublabel={`${formatCurrency(data.stats.totalSpent)} confirmed`}
          icon={ShoppingBag}
          tone="primary"
        />
        <StatCard
          label="Pending"
          value={data.stats.pendingOrders}
          sublabel="Awaiting restaurant"
          icon={Clock}
          tone="accent"
        />
        <StatCard
          label="Accepted"
          value={data.stats.acceptedOrders}
          sublabel="Confirmed orders"
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          label="Rejected"
          value={data.stats.rejectedOrders}
          sublabel={`${data.stats.cancelledOrders} cancelled`}
          icon={XCircle}
          tone="neutral"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Chart */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Orders By Status</CardTitle>
            <CardDescription>
              Visual summary of all your submitted pizza orders.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.statusChart}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #ecdccf",
                  }}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {data.statusChart.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent Orders */}
        <Card className="lg:col-span-5 flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Your latest 5 requests</CardDescription>
            </div>
            <Link
              href="/dashboard/customer/favorites"
              className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary"
            >
              <Heart className="h-3.5 w-3.5" />
              {data.stats.favoritesCount} saved
            </Link>
          </CardHeader>
          <CardContent className="flex-1 space-y-3">
            {data.recentOrders.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                No orders yet. Browse the menu to place your first order!
              </p>
            ) : (
              data.recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-secondary/25 p-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-foreground">
                      {order.quantity}× item · {formatCurrency(order.totalPrice)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Delivery: {formatDate(order.deliveryDate)}
                    </p>
                  </div>
                  <StatusBadge status={order.status} />
                </div>
              ))
            )}
            <Button variant="outline" size="sm" asChild className="w-full mt-2">
              <Link href="/dashboard/customer/orders">Manage All Orders</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
