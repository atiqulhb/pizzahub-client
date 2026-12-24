"use client";

import * as React from "react";
import {
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  User,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/shared/empty-state";
import { PageLoader } from "@/components/shared/page-loader";
import { SafeImage } from "@/components/shared/safe-image";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiRequest } from "@/lib/api";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import type { OrderItem } from "@/types";

export default function VendorOrdersPage() {
  const [orders, setOrders] = React.useState<OrderItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [filterStatus, setFilterStatus] = React.useState("all");
  const [actingId, setActingId] = React.useState<string | null>(null);

  const loadOrders = React.useCallback(async () => {
    setLoading(true);
    try {
      const qs =
        filterStatus !== "all" ? `?status=${encodeURIComponent(filterStatus)}` : "";
      const data = await apiRequest<OrderItem[]>(`/api/orders/vendor/mine${qs}`);
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error((err as Error).message || "Could not load customer orders.");
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  React.useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const handleDecision = async (
    orderId: string,
    status: "accepted" | "rejected"
  ) => {
    setActingId(`${orderId}-${status}`);
    try {
      const updated = await apiRequest<OrderItem>(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        body: { status },
      });
      setOrders((prev) =>
        prev.map((o) => (o.id === updated.id ? updated : o))
      );
      toast.success(`Order ${status} successfully!`);
    } catch (err) {
      toast.error((err as Error).message || `Could not mark order as ${status}.`);
    } finally {
      setActingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Customer Orders</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Review incoming orders and accept or reject pending requests once.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {["all", "pending", "accepted", "rejected", "cancelled"].map((st) => (
            <Button
              key={st}
              size="sm"
              variant={filterStatus === st ? "default" : "outline"}
              className="capitalize"
              onClick={() => setFilterStatus(st)}
            >
              {st}
            </Button>
          ))}
        </div>
      </div>

      {loading ? (
        <PageLoader label="Loading incoming customer orders..." />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-7 w-7" />}
          title="No orders in this view"
          description="Incoming customer orders for your menu items will appear right here."
        />
      ) : (
        <div className="grid gap-4">
          {orders.map((order) => (
            <Card key={order.id} className="p-5 space-y-4">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                <div className="h-24 w-full lg:w-32 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                  <SafeImage
                    src={order.item.image}
                    alt={order.item.itemName}
                    className="h-full w-full"
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-bold text-foreground">
                        {order.item.itemName}{" "}
                        <span className="text-sm font-semibold text-primary">
                          × {order.quantity} ({formatCurrency(order.totalPrice)})
                        </span>
                      </h3>
                      <p className="text-[11px] text-muted-foreground">
                        Ordered {formatDateTime(order.createdAt)}
                      </p>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>

                  <div className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
                    <span className="inline-flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5 text-primary" />
                      <strong className="text-foreground">
                        {order.customer?.name || "Customer"}
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <Mail className="h-3.5 w-3.5 text-primary" />
                      {order.customer?.email || "—"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5 text-accent" />
                      Delivery:{" "}
                      <strong className="text-foreground">
                        {order.deliveryDate}
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <MapPin className="h-3.5 w-3.5 text-accent" />
                      {order.deliveryAddress}
                    </span>
                  </div>

                  {order.message && (
                    <div className="flex items-start gap-2 rounded-xl bg-secondary/45 px-3 py-2 text-xs">
                      <MessageSquare className="h-3.5 w-3.5 mt-0.5 shrink-0 text-primary" />
                      <span className="text-foreground/90">{order.message}</span>
                    </div>
                  )}
                </div>

                {order.status === "pending" && (
                  <div className="flex lg:flex-col gap-2 shrink-0">
                    <Button
                      size="sm"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      disabled={actingId !== null}
                      onClick={() => handleDecision(order.id, "accepted")}
                    >
                      {actingId === `${order.id}-accepted` ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4" />
                      )}
                      Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={actingId !== null}
                      onClick={() => handleDecision(order.id, "rejected")}
                    >
                      {actingId === `${order.id}-rejected` ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <XCircle className="h-4 w-4" />
                      )}
                      Reject
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
