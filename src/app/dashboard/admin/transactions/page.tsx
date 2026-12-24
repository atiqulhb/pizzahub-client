"use client";

import * as React from "react";
import { Lock, Receipt } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/shared/empty-state";
import { PageLoader } from "@/components/shared/page-loader";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { apiRequest } from "@/lib/api";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import type { TransactionItem } from "@/types";

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = React.useState<TransactionItem[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    apiRequest<TransactionItem[]>("/api/admin/transactions")
      .then((data) => setTransactions(Array.isArray(data) ? data : []))
      .catch((err) => toast.error((err as Error).message))
      .finally(() => setLoading(false));
  }, []);

  const totalPaid = transactions
    .filter((t) => t.status === "paid")
    .reduce((acc, t) => acc + (t.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Platform Transactions
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Immutable audit log of vendor subscription payments verified by
            Stripe webhooks.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-xs font-semibold text-muted-foreground">
          <Lock className="h-3.5 w-3.5 text-primary" />
          Read-Only Ledger · Total Paid:{" "}
          <strong className="text-foreground">
            {formatCurrency(totalPaid)}
          </strong>
        </div>
      </div>

      {loading ? (
        <PageLoader label="Loading transaction ledger..." />
      ) : transactions.length === 0 ? (
        <EmptyState
          icon={<Receipt className="h-7 w-7" />}
          title="No transactions recorded yet"
          description="When vendors subscribe to Premium via Stripe Checkout, verified records will appear here."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-secondary/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5">Vendor</th>
                  <th className="px-5 py-3.5">Plan</th>
                  <th className="px-5 py-3.5">Amount</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Transaction Date</th>
                  <th className="px-5 py-3.5">Stripe Session ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-secondary/20">
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-foreground">
                        {tx.vendor?.businessName || tx.vendor?.name || "Vendor"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {tx.vendor?.email}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant="premium" className="uppercase">
                        {tx.plan}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 font-bold text-foreground whitespace-nowrap">
                      {formatCurrency(tx.amount, tx.currency)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={tx.status} />
                    </td>
                    <td className="px-5 py-3.5 text-xs text-muted-foreground whitespace-nowrap">
                      {formatDateTime(tx.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-muted-foreground max-w-[220px] truncate">
                      {tx.stripeSessionId}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
