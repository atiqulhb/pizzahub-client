"use client";

import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Crown,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { PageLoader } from "@/components/shared/page-loader";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiRequest } from "@/lib/api";
import { formatCurrency, formatDateTime } from "@/lib/utils";

interface SessionStatus {
  sessionId: string;
  plan: string;
  amount: number;
  currency: string;
  status: string;
  subscriptionPlan: string;
  subscriptionExpiresAt: string | null;
  createdAt: string;
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { loading: authLoading, isAuthenticated, refreshAuth } = useAuth();

  const sessionId = searchParams.get("session_id");
  const [data, setData] = React.useState<SessionStatus | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const checkSession = React.useCallback(async () => {
    if (!sessionId) {
      setError("Missing Stripe checkout session reference.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<SessionStatus>(
        `/api/payments/session/${encodeURIComponent(sessionId)}`
      );
      setData(res);
      await refreshAuth();
    } catch (err) {
      setError((err as Error).message || "Could not verify payment status.");
    } finally {
      setLoading(false);
    }
  }, [sessionId, refreshAuth]);

  React.useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/sign-in?redirect=/payment/success");
      return;
    }
    if (!authLoading && isAuthenticated) {
      void checkSession();
    }
  }, [authLoading, isAuthenticated, router, checkSession]);

  if (authLoading || loading) {
    return <PageLoader label="Verifying payment with server..." />;
  }

  const isConfirmed = data?.status === "paid" || data?.subscriptionPlan === "premium";

  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <Card className="p-8 text-center space-y-6 shadow-xl">
        <div
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
            isConfirmed
              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
              : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
          }`}
        >
          {isConfirmed ? (
            <CheckCircle2 className="h-9 w-9" />
          ) : (
            <Clock className="h-9 w-9" />
          )}
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">
            {isConfirmed
              ? "Welcome to Premium!"
              : "Confirming Your Payment"}
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {error
              ? error
              : isConfirmed
                ? "Your payment has been verified securely via Stripe webhook. Unlimited menu items and featured homepage placement are now active!"
                : "Stripe is finalizing your payment webhook event. Click refresh in a few seconds — Premium activates strictly after webhook verification."}
          </p>
        </div>

        {data && (
          <div className="rounded-2xl border border-border bg-secondary/40 p-4 text-left text-sm space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Status</span>
              <StatusBadge status={data.status} />
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Plan</span>
              <span className="font-semibold capitalize inline-flex items-center gap-1">
                <Crown className="h-3.5 w-3.5 text-amber-500" />
                {data.plan}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Amount</span>
              <span className="font-semibold">
                {formatCurrency(data.amount, data.currency)}
              </span>
            </div>
            {data.subscriptionExpiresAt && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Active Until</span>
                <span className="font-semibold">
                  {formatDateTime(data.subscriptionExpiresAt)}
                </span>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          {!isConfirmed && sessionId && (
            <Button variant="outline" onClick={checkSession} disabled={loading}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Refresh Verification
            </Button>
          )}
          <Button asChild>
            <Link href="/dashboard/vendor/subscription">
              Go to Subscription Panel
            </Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading payment status..." />}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
