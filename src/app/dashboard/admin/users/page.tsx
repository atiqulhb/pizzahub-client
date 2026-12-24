"use client";

import * as React from "react";
import {
  Ban,
  CheckCircle2,
  Crown,
  Eye,
  Search,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { PageLoader } from "@/components/shared/page-loader";
import { StatusBadge } from "@/components/shared/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/api";
import { formatDate, getInitials } from "@/lib/utils";
import type { AuthUser } from "@/types";

export default function AdminManageUsersPage() {
  const [users, setUsers] = React.useState<AuthUser[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState("all");
  const [selectedUser, setSelectedUser] = React.useState<AuthUser | null>(null);
  const [blockTarget, setBlockTarget] = React.useState<AuthUser | null>(null);
  const [acting, setActing] = React.useState(false);

  const loadUsers = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (roleFilter !== "all") params.set("role", roleFilter);
      const data = await apiRequest<AuthUser[]>(
        `/api/admin/users?${params.toString()}`
      );
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error((err as Error).message || "Could not fetch users.");
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter]);

  React.useEffect(() => {
    const timer = setTimeout(() => void loadUsers(), 250);
    return () => clearTimeout(timer);
  }, [loadUsers]);

  const handleToggleBlock = async () => {
    if (!blockTarget) return;
    setActing(true);
    try {
      const nextBlocked = !blockTarget.isBlocked;
      const updated = await apiRequest<AuthUser>(
        `/api/admin/users/${blockTarget.id}/block`,
        {
          method: "PATCH",
          body: { isBlocked: nextBlocked },
        }
      );
      setUsers((prev) =>
        prev.map((u) => (u.id === updated.id ? { ...u, ...updated } : u))
      );
      if (selectedUser?.id === updated.id) {
        setSelectedUser({ ...selectedUser, ...updated });
      }
      toast.success(
        nextBlocked
          ? `${blockTarget.name} has been blocked.`
          : `${blockTarget.name} has been unblocked.`
      );
      setBlockTarget(null);
    } catch (err) {
      toast.error((err as Error).message || "Could not update user status.");
    } finally {
      setActing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Manage Users</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Search customers and vendors, inspect profile details, and manage
          account access.
        </p>
      </div>

      {/* Filters */}
      <Card className="p-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or restaurant..."
            className="pl-10"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="h-11 rounded-xl border border-input bg-background px-4 text-sm sm:w-48"
        >
          <option value="all">All Roles</option>
          <option value="customer">Customers</option>
          <option value="vendor">Vendors</option>
          <option value="admin">Admins</option>
        </select>
      </Card>

      {loading ? (
        <PageLoader label="Loading registered users..." />
      ) : users.length === 0 ? (
        <EmptyState
          icon={<Users className="h-7 w-7" />}
          title="No users match this filter"
          description="Try adjusting your search query or role filter."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-secondary/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Plan</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Joined</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-secondary/20">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3 min-w-[200px]">
                        <Avatar className="h-9 w-9">
                          <AvatarImage src={u.image || undefined} alt={u.name} />
                          <AvatarFallback>{getInitials(u.name)}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="font-bold text-foreground truncate">
                            {u.name}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {u.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant="default" className="uppercase">
                        {u.role}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      {u.role === "vendor" ? (
                        u.subscriptionPlan === "premium" ? (
                          <Badge variant="premium">
                            <Crown className="h-3 w-3" />
                            Premium
                          </Badge>
                        ) : (
                          <Badge variant="secondary">Free</Badge>
                        )
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge
                        status={u.isBlocked ? "blocked" : "approved"}
                      />
                    </td>
                    <td className="px-5 py-3.5 text-xs text-muted-foreground whitespace-nowrap">
                      {formatDate(u.createdAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedUser(u)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Details
                        </Button>
                        {u.role !== "admin" && (
                          <Button
                            size="sm"
                            variant={u.isBlocked ? "secondary" : "destructive"}
                            onClick={() => setBlockTarget(u)}
                          >
                            {u.isBlocked ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Unblock
                              </>
                            ) : (
                              <>
                                <Ban className="h-3.5 w-3.5" />
                                Block
                              </>
                            )}
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* User Details Modal */}
      <Dialog
        open={Boolean(selectedUser)}
        onOpenChange={(open) => !open && setSelectedUser(null)}
      >
        <DialogContent className="max-w-md">
          {selectedUser && (
            <>
              <DialogHeader>
                <DialogTitle>User Details</DialogTitle>
                <DialogDescription>{selectedUser.email}</DialogDescription>
              </DialogHeader>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-3 pb-3 border-b border-border">
                  <Avatar className="h-12 w-12">
                    <AvatarImage
                      src={selectedUser.image || undefined}
                      alt={selectedUser.name}
                    />
                    <AvatarFallback>
                      {getInitials(selectedUser.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-bold text-foreground">
                      {selectedUser.name}
                    </p>
                    <p className="text-xs text-muted-foreground uppercase">
                      {selectedUser.role}
                    </p>
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Restaurant</span>
                  <span className="font-medium">
                    {selectedUser.businessName || "—"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Phone</span>
                  <span className="font-medium">{selectedUser.phone || "—"}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Address</span>
                  <span className="font-medium text-right">
                    {selectedUser.address || "—"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Account Status</span>
                  <StatusBadge
                    status={selectedUser.isBlocked ? "blocked" : "approved"}
                  />
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(blockTarget)}
        onOpenChange={(open) => !open && setBlockTarget(null)}
        title={blockTarget?.isBlocked ? "Unblock User?" : "Block User?"}
        description={
          blockTarget?.isBlocked
            ? `Restore platform access for ${blockTarget?.name} (${blockTarget?.email})?`
            : `Blocking ${blockTarget?.name} will immediately prevent them from ordering, publishing items, or managing orders.`
        }
        confirmLabel={blockTarget?.isBlocked ? "Unblock User" : "Block User"}
        destructive={!blockTarget?.isBlocked}
        loading={acting}
        onConfirm={handleToggleBlock}
      />
    </div>
  );
}
