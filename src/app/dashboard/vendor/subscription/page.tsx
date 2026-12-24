"use client";

import * as React from "react";
import {
  CheckCircle2,
  Crown,
  Loader2,
  Receipt,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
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
import type { TransactionItem } from "@/types";

export default function VendorSubscriptionPage() {
  const { user } = useAuth();
  const [upgrading, setUpgrading] = React.useState(false);
  const [transactions, setTransactions] = React.useState<TransactionItem[]>([]);
  const [loadingTx, setLoadingTx] = React.useState(true);

  const isPremium = user?.subscriptionPlan === "premium";

  React.useEffect(() => {
    apiRequest<TransactionItem[]>("/api/payments/my-transactions")
      .then((data) => setTransactions(Array.isArray(data) ? data : []))
      .catch(() => undefined)
      .finally(() => setLoadingTx(false));
  }, []);

  const handleUpgrade = async () => {
    setUpgrading(true);
    try {
      const res = await apiRequest<{ sessionId: string; url: string }>(
        "/api/payments/create-checkout-session",
        { method: "POST" }
      );
      if (res?.url) {
        window.location.href = res.url;
      } else {
        throw new Error("Stripe Checkout URL was not returned.");
      }
    } catch (err) {
      toast.error(
        (err as Error).message ||
          "Could not start Stripe Checkout. Check server Stripe keys."
      );
      setUpgrading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">
          Subscription Plan
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Grow your pizzeria with unlimited menu items and featured homepage
          placement backed by secure Stripe Checkout.
        </p>
      </div>

      {/* Plans Comparison */}
      <div className="grid gap-6 md:grid-cols-2 max-w-4xl">
        {/* Free Plan */}
        <Card className={`p-6 flex flex-col ${!isPremium ? "border-primary/40 ring-2 ring-primary/15" : ""}`}>
          <div className="space-y-2 pb-5 border-b border-border">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-foreground">Free</h2>
              {!isPremium && <Badge variant="default">Current Plan</Badge>}
            </div>
            <p className="text-3xl font-bold text-foreground">
              $0{" "}
              <span className="text-sm font-normal text-muted-foreground">
                / forever
              </span>
            </p>
            <p className="text-xs text-muted-foreground">
              Great for neighborhood kitchens getting started on PizzaHub.
            </p>
          </div>
          <ul className="flex-1 space-y-3 py-5 text-sm">
            {[
              "Up to 3 active/pending menu items",
              "Basic Vendor Dashboard & analytics",
              "Accept or reject customer orders",
              "Restaurant profile page",
            ].map((feat) => (
              <li key={feat} className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
          <Button variant="outline" disabled>
            {isPremium ? "Included" : "Active Plan"}
          </Button>
        </Card>

        {/* Premium Plan */}
        <Card
          className={`p-6 flex flex-col relative overflow-hidden ${
            isPremium
              ? "border-amber-400/60 ring-2 ring-amber-400/25"
              : "border-primary/50 shadow-xl"
          }`}
        >
          <div className="space-y-2 pb-5 border-b border-border">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-foreground inline-flex items-center gap-2">
                <Crown className="h-5 w-5 text-amber-500" />
                Premium
              </h2>
              {isPremium ? (
                <Badge variant="premium">Active</Badge>
              ) : (
                <Badge variant="accent">
                  <Sparkles className="h-3 w-3" />
                  Popular
                </Badge>
              )}
            </div>
            <p className="text-3xl font-bold text-primary">
              $19.99{" "}
              <span className="text-sm font-normal text-muted-foreground">
                / 30 days
              </span>
            </p>
            <p className="text-xs text-muted-foreground">
              {isPremium && user?.subscriptionExpiresAt
                ? `Premium active until ${formatDate(user.subscriptionExpiresAt)}`
                : "Unlock full visibility and unlimited menu publishing."}
            </p>
          </div>
          <ul className="flex-1 space-y-3 py-5 text-sm">
            {[
              "Unlimited active menu items",
              "Verified Premium vendor badge",
              "Priority Featured placement on Homepage",
              "All Free dashboard & order features included",
              "Verified via Stripe Checkout webhooks",
            ].map((feat) => (
              <li key={feat} className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-primary mt-0.5" />
                <span className="font-medium">{feat}</span>
              </li>
            ))}
          </ul>

          {isPremium ? (
            <Button variant="secondary" disabled>
              <Crown className="h-4 w-4 text-amber-500" />
              Premium Active
            </Button>
          ) : (
            <Button
              size="lg"
              onClick={handleUpgrade}
              disabled={upgrading || user?.isBlocked}
            >
              {upgrading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Crown className="h-4 w-4" />
              )}
              Upgrade to Premium
            </Button>
          )}
        </Card>
      </div>

      <div className="flex items-start gap-2.5 max-w-4xl rounded-2xl border border-border bg-secondary/40 p-4 text-xs text-muted-foreground">
        <ShieldCheck className="h-4 w-4 shrink-0 text-primary mt-0.5" />
        <span>
          Payments are processed strictly through Stripe Checkout. Your Premium
          plan activates automatically only after our backend verifies the
          signed Stripe webhook event — never from frontend URL redirects.
        </span>
      </div>

      {/* Vendor Billing History */}
      <Card className="max-w-4xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5 text-primary" />
            Billing History
          </CardTitle>
          <CardDescription>
            Your past and pending subscription checkout sessions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loadingTx ? (
            <p className="text-sm text-muted-foreground py-4">
              Loading billing history...
            </p>
          ) : transactions.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4">
              No subscription transactions yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                    <th className="py-3 pr-4">Date</th>
                    <th className="py-3 pr-4">Plan</th>
                    <th className="py-3 pr-4">Amount</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3">Session</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td className="py-3 pr-4 whitespace-nowrap">
                        {formatDate(tx.createdAt)}
                      </td>
                      <td className="py-3 pr-4 capitalize font-semibold">
                        {tx.plan}
                      </td>
                      <td className="py-3 pr-4 font-semibold">
                        {formatCurrency(tx.amount, tx.currency)}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge status={tx.status} />
                      </td>
                      <td className="py-3 font-mono text-xs text-muted-foreground truncate max-w-[160px]">
                        {tx.stripeSessionId}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
