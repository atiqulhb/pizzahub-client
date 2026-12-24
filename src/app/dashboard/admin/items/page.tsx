"use client";

import * as React from "react";
import {
  CheckCircle2,
  Crown,
  Loader2,
  PauseCircle,
  Pizza,
  Search,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { PageLoader } from "@/components/shared/page-loader";
import { SafeImage } from "@/components/shared/safe-image";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/api";
import { PIZZA_CATEGORIES } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";
import type { MenuItem } from "@/types";

export default function AdminManageItemsPage() {
  const [items, setItems] = React.useState<MenuItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [categoryFilter, setCategoryFilter] = React.useState("all");
  const [actingId, setActingId] = React.useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<MenuItem | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const loadItems = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (categoryFilter !== "all") params.set("category", categoryFilter);
      const data = await apiRequest<MenuItem[]>(
        `/api/admin/menu-items?${params.toString()}`
      );
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error((err as Error).message || "Failed to load menu items.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, categoryFilter]);

  React.useEffect(() => {
    const timer = setTimeout(() => void loadItems(), 250);
    return () => clearTimeout(timer);
  }, [loadItems]);

  const handleStatusChange = async (
    itemId: string,
    status: "approved" | "rejected" | "inactive"
  ) => {
    setActingId(`${itemId}-${status}`);
    try {
      await apiRequest(`/api/admin/menu-items/${itemId}/status`, {
        method: "PATCH",
        body: { status },
      });
      setItems((prev) =>
        prev.map((i) => (i.id === itemId ? { ...i, status } : i))
      );
      toast.success(`Item marked as ${status}.`);
    } catch (err) {
      toast.error((err as Error).message || "Could not update item status.");
    } finally {
      setActingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/api/admin/menu-items/${deleteTarget.id}`, {
        method: "DELETE",
      });
      setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id));
      toast.success("Menu item removed.");
      setDeleteTarget(null);
    } catch (err) {
      toast.error((err as Error).message || "Could not delete item.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">
          Manage Menu Items
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Approve pending vendor submissions, moderate published items, or
          remove inappropriate listings.
        </p>
      </div>

      {/* Filters */}
      <Card className="p-4 grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search item name or location..."
            className="pl-10"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending Review</option>
            <option value="approved">Approved</option>
            <option value="inactive">Inactive</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
        <div className="md:col-span-4">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm"
          >
            <option value="all">All Categories</option>
            {PIZZA_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {loading ? (
        <PageLoader label="Loading menu submissions..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Pizza className="h-7 w-7" />}
          title="No menu items found"
          description="Try clearing your search or status filter to view more submissions."
        />
      ) : (
        <div className="grid gap-4">
          {items.map((item) => (
            <Card key={item.id} className="p-4 sm:p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                <div className="h-24 w-full lg:w-32 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                  <SafeImage
                    src={item.images?.[0]}
                    alt={item.itemName}
                    className="h-full w-full"
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-foreground">
                      {item.itemName}
                    </h3>
                    <StatusBadge status={item.status} />
                    {item.vendor?.isPremium && (
                      <Badge variant="premium">
                        <Crown className="h-3 w-3" />
                        Premium Vendor
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    <strong>{item.vendor?.businessName || "Unknown Vendor"}</strong>{" "}
                    · {item.category} · {item.location} ·{" "}
                    <strong className="text-primary">
                      {formatCurrency(item.price)}
                    </strong>
                  </p>
                  <p className="line-clamp-2 text-xs text-muted-foreground max-w-2xl">
                    {item.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {item.status !== "approved" && (
                    <Button
                      size="sm"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      disabled={actingId !== null}
                      onClick={() => handleStatusChange(item.id, "approved")}
                    >
                      {actingId === `${item.id}-approved` ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      )}
                      Approve
                    </Button>
                  )}
                  {item.status === "pending" && (
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={actingId !== null}
                      onClick={() => handleStatusChange(item.id, "rejected")}
                    >
                      {actingId === `${item.id}-rejected` ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5" />
                      )}
                      Reject
                    </Button>
                  )}
                  {item.status === "approved" && (
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={actingId !== null}
                      onClick={() => handleStatusChange(item.id, "inactive")}
                    >
                      <PauseCircle className="h-3.5 w-3.5" />
                      Pause
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-red-600 hover:text-red-700 hover:bg-red-500/10"
                    onClick={() => setDeleteTarget(item)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Menu Item?"
        description={`Permanently delete "${deleteTarget?.itemName}"? Any pending orders tied to it will be cancelled.`}
        confirmLabel="Delete Permanently"
        destructive
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
