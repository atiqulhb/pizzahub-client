"use client";

import * as React from "react";
import Link from "next/link";
import {
  Ban,
  CalendarDays,
  Eye,
  MapPin,
  ShoppingBag,
  Store,
} from "lucide-react";
import { toast } from "sonner";
import { OrderTimeline } from "@/components/dashboard/order-timeline";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { PageLoader } from "@/components/shared/page-loader";
import { SafeImage } from "@/components/shared/safe-image";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { apiRequest } from "@/lib/api";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils";
import type { OrderItem } from "@/types";

export default function CustomerOrdersPage() {
  const [orders, setOrders] = React.useState<OrderItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [filterStatus, setFilterStatus] = React.useState("all");
  const [selectedOrder, setSelectedOrder] = React.useState<OrderItem | null>(
    null
  );
  const [cancelTarget, setCancelTarget] = React.useState<OrderItem | null>(null);
  const [cancelling, setCancelling] = React.useState(false);

  const loadOrders = React.useCallback(async () => {
    setLoading(true);
    try {
      const qs =
        filterStatus !== "all" ? `?status=${encodeURIComponent(filterStatus)}` : "";
      const data = await apiRequest<OrderItem[]>(`/api/orders/customer/mine${qs}`);
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error((err as Error).message || "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  React.useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const updated = await apiRequest<OrderItem>(
        `/api/orders/${cancelTarget.id}/cancel`,
        { method: "PATCH" }
      );
      setOrders((prev) =>
        prev.map((o) => (o.id === updated.id ? updated : o))
      );
      if (selectedOrder?.id === updated.id) setSelectedOrder(updated);
      toast.success("Order cancelled successfully.");
      setCancelTarget(null);
    } catch (err) {
      toast.error((err as Error).message || "Could not cancel order.");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">My Orders</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Inspect delivery details, live order timelines, and cancel pending
            requests.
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
        <PageLoader label="Loading your pizza orders..." />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-7 w-7" />}
          title="No orders found"
          description={
            filterStatus === "all"
              ? "You haven't placed any pizza orders yet. Explore fresh menus from local ovens!"
              : `You have no ${filterStatus} orders right now.`
          }
          action={
            <Button asChild>
              <Link href="/menu">Browse Pizza Menu</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4">
          {orders.map((order) => (
            <Card key={order.id} className="p-4 sm:p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="h-24 w-full sm:w-32 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                  <SafeImage
                    src={order.item.image}
                    alt={order.item.itemName}
                    className="h-full w-full"
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-bold text-foreground">
                        {order.item.itemName}
                      </h3>
                      <p className="text-xs text-muted-foreground inline-flex items-center gap-1.5">
                        <Store className="h-3.5 w-3.5 text-primary" />
                        {order.vendor?.businessName || "Local Restaurant"}
                      </p>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>

                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="h-3.5 w-3.5 text-accent" />
                      Delivery: <strong className="text-foreground">{order.deliveryDate}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1 truncate max-w-xs">
                      <MapPin className="h-3.5 w-3.5 text-primary" />
                      {order.deliveryAddress}
                    </span>
                    <span>
                      Qty: <strong className="text-foreground">{order.quantity}</strong> · Total:{" "}
                      <strong className="text-primary">
                        {formatCurrency(order.totalPrice)}
                      </strong>
                    </span>
                  </div>

                  <p className="text-[11px] text-muted-foreground">
                    Requested on {formatDateTime(order.createdAt)}
                  </p>
                </div>

                <div className="flex sm:flex-col gap-2 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedOrder(order)}
                  >
                    <Eye className="h-4 w-4" />
                    Details
                  </Button>
                  {order.status === "pending" && (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setCancelTarget(order)}
                    >
                      <Ban className="h-4 w-4" />
                      Cancel
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Order Details + Status Timeline Modal */}
      <Dialog
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => !open && setSelectedOrder(null)}
      >
        <DialogContent className="max-w-lg">
          {selectedOrder && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  Order Details
                  <StatusBadge status={selectedOrder.status} />
                </DialogTitle>
                <DialogDescription>
                  Placed on {formatDateTime(selectedOrder.createdAt)}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-5">
                <div className="flex items-center gap-3 rounded-xl border border-border bg-secondary/35 p-3">
                  <SafeImage
                    src={selectedOrder.item.image}
                    alt={selectedOrder.item.itemName}
                    className="h-14 w-16 rounded-lg shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-bold text-foreground truncate">
                      {selectedOrder.item.itemName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {selectedOrder.vendor?.businessName} · Qty{" "}
                      {selectedOrder.quantity} ·{" "}
                      {formatCurrency(selectedOrder.totalPrice)}
                    </p>
                  </div>
                </div>

                <div className="grid gap-2 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">Delivery Date</span>
                    <span className="font-semibold">
                      {formatDate(selectedOrder.deliveryDate)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">Address</span>
                    <span className="font-semibold text-right max-w-[260px]">
                      {selectedOrder.deliveryAddress}
                    </span>
                  </div>
                  {selectedOrder.message && (
                    <div className="rounded-xl bg-secondary/40 p-3 text-xs">
                      <p className="font-semibold text-foreground mb-0.5">
                        Special Instructions
                      </p>
                      <p className="text-muted-foreground">
                        {selectedOrder.message}
                      </p>
                    </div>
                  )}
                </div>

                <div className="border-t border-border pt-4 space-y-3">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                    Order Status Timeline
                  </h4>
                  <OrderTimeline history={selectedOrder.statusHistory} />
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => !open && setCancelTarget(null)}
        title="Cancel Pending Order?"
        description={`Are you sure you want to cancel your order for "${cancelTarget?.item.itemName}" scheduled on ${cancelTarget?.deliveryDate}?`}
        confirmLabel="Yes, Cancel Order"
        destructive
        loading={cancelling}
        onConfirm={handleConfirmCancel}
      />
    </div>
  );
}
