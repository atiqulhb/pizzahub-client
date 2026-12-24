"use client";

import * as React from "react";
import Link from "next/link";
import {
  Edit3,
  Eye,
  Loader2,
  PauseCircle,
  Pizza,
  PlayCircle,
  PlusCircle,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest } from "@/lib/api";
import { PIZZA_CATEGORIES } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";
import type { MenuItem } from "@/types";

export default function VendorMyItemsPage() {
  const [items, setItems] = React.useState<MenuItem[]>([]);
  const [quota, setQuota] = React.useState<{
    plan: string;
    activeCount: number;
    pendingCount: number;
    limit: number | null;
  } | null>(null);
  const [loading, setLoading] = React.useState(true);

  const [editTarget, setEditTarget] = React.useState<MenuItem | null>(null);
  const [editForm, setEditForm] = React.useState({
    itemName: "",
    category: PIZZA_CATEGORIES[0] as string,
    description: "",
    price: "",
    location: "",
  });
  const [savingEdit, setSavingEdit] = React.useState(false);

  const [deleteTarget, setDeleteTarget] = React.useState<MenuItem | null>(null);
  const [deleting, setDeleting] = React.useState(false);
  const [togglingId, setTogglingId] = React.useState<string | null>(null);

  const loadItems = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{
        items: MenuItem[];
        quota: {
          plan: string;
          activeCount: number;
          pendingCount: number;
          limit: number | null;
        };
      }>("/api/menu-items/vendor/mine");
      setItems(res?.items || []);
      setQuota(res?.quota || null);
    } catch (err) {
      toast.error((err as Error).message || "Failed to load your menu items.");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadItems();
  }, [loadItems]);

  const openEdit = (item: MenuItem) => {
    setEditTarget(item);
    setEditForm({
      itemName: item.itemName,
      category: item.category,
      description: item.description,
      price: String(item.price),
      location: item.location,
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setSavingEdit(true);
    try {
      const updated = await apiRequest<MenuItem>(
        `/api/menu-items/${editTarget.id}`,
        {
          method: "PATCH",
          body: {
            itemName: editForm.itemName.trim(),
            category: editForm.category,
            description: editForm.description.trim(),
            price: Number(editForm.price),
            location: editForm.location.trim(),
          },
        }
      );
      setItems((prev) =>
        prev.map((i) => (i.id === updated.id ? updated : i))
      );
      toast.success("Menu item updated!");
      setEditTarget(null);
    } catch (err) {
      toast.error((err as Error).message || "Could not update item.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleAvailability = async (item: MenuItem) => {
    const action = item.status === "approved" ? "deactivate" : "activate";
    setTogglingId(item.id);
    try {
      const updated = await apiRequest<MenuItem>(
        `/api/menu-items/${item.id}/availability`,
        {
          method: "PATCH",
          body: { action },
        }
      );
      setItems((prev) =>
        prev.map((i) => (i.id === updated.id ? updated : i))
      );
      toast.success(
        action === "activate"
          ? "Item activated and live for customers!"
          : "Item paused from public menu."
      );
    } catch (err) {
      toast.error((err as Error).message || "Could not change availability.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/api/menu-items/${deleteTarget.id}`, {
        method: "DELETE",
      });
      setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id));
      toast.success("Menu item deleted.");
      setDeleteTarget(null);
    } catch (err) {
      toast.error((err as Error).message || "Could not delete menu item.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">My Menu Items</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {quota
              ? quota.limit === null
                ? "Premium Plan · Unlimited active menu items."
                : `Free Plan · ${quota.activeCount} active / ${quota.pendingCount} pending (max ${quota.limit} total active).`
              : "Manage all dishes submitted by your restaurant."}
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/vendor/items/new">
            <PlusCircle className="h-4 w-4" />
            Add Menu Item
          </Link>
        </Button>
      </div>

      {loading ? (
        <PageLoader label="Loading your menu items..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Pizza className="h-7 w-7" />}
          title="No menu items yet"
          description="Upload your first signature pizza so customers can discover and order from your kitchen."
          action={
            <Button asChild>
              <Link href="/dashboard/vendor/items/new">Add First Item</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4">
          {items.map((item) => (
            <Card key={item.id} className="p-4 sm:p-5">
              <div className="flex flex-col gap-4 md:flex-row md:items-center">
                <div className="h-24 w-full md:w-32 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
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
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {item.category} · {item.location} ·{" "}
                    <strong className="text-primary">
                      {formatCurrency(item.price)}
                    </strong>
                  </p>
                  <p className="line-clamp-2 text-xs text-muted-foreground max-w-2xl">
                    {item.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/menu/${item.id}`}>
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEdit(item)}
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  {(item.status === "approved" || item.status === "inactive") && (
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={togglingId === item.id}
                      onClick={() => handleToggleAvailability(item)}
                    >
                      {togglingId === item.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : item.status === "approved" ? (
                        <PauseCircle className="h-3.5 w-3.5" />
                      ) : (
                        <PlayCircle className="h-3.5 w-3.5" />
                      )}
                      {item.status === "approved" ? "Pause" : "Activate"}
                    </Button>
                  )}
                  <Button
                    variant="destructive"
                    size="sm"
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

      {/* Edit Modal */}
      <Dialog
        open={Boolean(editTarget)}
        onOpenChange={(open) => !open && setEditTarget(null)}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Menu Item</DialogTitle>
            <DialogDescription>
              Update item details. Approved status stays managed by Admin.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Item Name</Label>
              <Input
                value={editForm.itemName}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, itemName: e.target.value }))
                }
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Category</Label>
                <select
                  value={editForm.category}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, category: e.target.value }))
                  }
                  className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm"
                >
                  {PIZZA_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Price (USD)</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0.5"
                  value={editForm.price}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, price: e.target.value }))
                  }
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Location (Area / City)</Label>
              <Input
                value={editForm.location}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, location: e.target.value }))
                }
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea
                value={editForm.description}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, description: e.target.value }))
                }
                required
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditTarget(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={savingEdit}>
                {savingEdit && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Menu Item?"
        description={`Deleting "${deleteTarget?.itemName}" removes it permanently and cancels any pending orders for it.`}
        confirmLabel="Delete Item"
        destructive
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
