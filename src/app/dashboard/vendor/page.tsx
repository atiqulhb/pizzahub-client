"use client";

import * as React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Crown,
  Pizza,
  PlusCircle,
  Sparkles,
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { apiRequest } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";

interface VendorOverview {
  stats: {
    totalMenuItems: number;
    activeMenuItems: number;
    pendingMenuItems: number;
    pendingOrders: number;
    acceptedOrders: number;
    rejectedOrders: number;
    totalRevenue: number;
    subscriptionPlan: "free" | "premium";
    subscriptionExpiresAt: string | null;
    freeLimit: number;
  };
  statusChart: Array<{ name: string; count: number; fill: string }>;
  categoryChart: Array<{ name: string; count: number }>;
}

export default function VendorOverviewPage() {
  const [data, setData] = React.useState<VendorOverview | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    apiRequest<VendorOverview>("/api/users/dashboard/vendor")
      .then(setData)
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader label="Loading restaurant analytics..." />;
  if (error || !data) {
    return (
      <Card className="p-8 text-center text-sm text-red-600">
        {error || "Failed to load vendor overview."}
      </Card>
    );
  }

  const isPremium = data.stats.subscriptionPlan === "premium";
  const usedQuota = data.stats.activeMenuItems + data.stats.pendingMenuItems;
  const quotaPct = isPremium
    ? 100
    : Math.min(100, (usedQuota / data.stats.freeLimit) * 100);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold text-foreground">
              Vendor Overview
            </h1>
            {isPremium ? (
              <Badge variant="premium">
                <Crown className="h-3 w-3" />
                Premium
              </Badge>
            ) : (
              <Badge variant="secondary">Free Plan</Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Monitor your published menu items, incoming orders, and plan limits.
          </p>
        </div>

        <Button asChild>
          <Link href="/dashboard/vendor/items/new">
            <PlusCircle className="h-4 w-4" />
            Add Menu Item
          </Link>
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Menu Items"
          value={data.stats.totalMenuItems}
          sublabel={`${data.stats.activeMenuItems} active · ${data.stats.pendingMenuItems} pending`}
          icon={Pizza}
          tone="primary"
        />
        <StatCard
          label="Pending Orders"
          value={data.stats.pendingOrders}
          sublabel="Needs your response"
          icon={Clock}
          tone="accent"
        />
        <StatCard
          label="Accepted Orders"
          value={data.stats.acceptedOrders}
          sublabel={`${formatCurrency(data.stats.totalRevenue)} total value`}
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          label="Active Plan"
          value={isPremium ? "Premium" : "Free"}
          sublabel={
            isPremium && data.stats.subscriptionExpiresAt
              ? `Renews ${formatDate(data.stats.subscriptionExpiresAt)}`
              : `${usedQuota} / ${data.stats.freeLimit} item slots used`
          }
          icon={Crown}
          tone={isPremium ? "accent" : "neutral"}
        />
      </div>

      {/* Plan Quota Banner */}
      {!isPremium && (
        <Card className="p-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-amber-400/35 bg-amber-500/8">
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-bold text-foreground inline-flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-accent" />
                Free Plan Item Quota
              </span>
              <span className="font-semibold text-muted-foreground">
                {usedQuota} of {data.stats.freeLimit} active/pending items
              </span>
            </div>
            <Progress value={quotaPct} />
            <p className="text-xs text-muted-foreground">
              Upgrade to Premium to publish unlimited pizzas, earn the verified
              Premium badge, and rank first in homepage featured picks.
            </p>
          </div>
          <Button asChild className="shrink-0">
            <Link href="/dashboard/vendor/subscription">
              <Crown className="h-4 w-4" />
              Upgrade to Premium
            </Link>
          </Button>
        </Card>
      )}

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-primary" />
              Order Breakdown
            </CardTitle>
            <CardDescription>
              Customer orders grouped by current fulfillment status.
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
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {data.statusChart.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Pizza className="h-5 w-5 text-accent" />
              Items By Category
            </CardTitle>
            <CardDescription>
              Distribution of your published and pending menu offerings.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[280px]">
            {data.categoryChart.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                Add menu items to see category distribution.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.categoryChart}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #ecdccf",
                    }}
                  />
                  <Bar dataKey="count" fill="#C83226" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
