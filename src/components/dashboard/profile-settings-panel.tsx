"use client";

import * as React from "react";
import { Loader2, Save, ShieldCheck, Upload } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiRequest, uploadImageFile } from "@/lib/api";
import { getInitials } from "@/lib/utils";
import type { AuthUser } from "@/types";

export function ProfileSettingsPanel() {
  const { user, updateLocalUser } = useAuth();

  const [name, setName] = React.useState(user?.name || "");
  const [businessName, setBusinessName] = React.useState(
    user?.businessName || ""
  );
  const [phone, setPhone] = React.useState(user?.phone || "");
  const [address, setAddress] = React.useState(user?.address || "");
  const [image, setImage] = React.useState(user?.image || "");
  const [uploading, setUploading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (!user) return;
    setName(user.name || "");
    setBusinessName(user.businessName || "");
    setPhone(user.phone || "");
    setAddress(user.address || "");
    setImage(user.image || "");
  }, [user]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Please select an image smaller than 5MB.");
      return;
    }

    setUploading(true);
    try {
      const uploaded = await uploadImageFile(file, "/api/upload/image");
      setImage(uploaded.url);
      toast.success("Profile photo uploaded! Click Save Changes to persist.");
    } catch (err) {
      toast.error((err as Error).message || "Failed to upload image.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error("Name must be at least 2 characters.");
      return;
    }

    setSaving(true);
    try {
      const updated = await apiRequest<AuthUser>("/api/users/me", {
        method: "PATCH",
        body: {
          name: name.trim(),
          image: image.trim() || null,
          phone: phone.trim() || null,
          address: address.trim() || null,
          ...(user?.role === "vendor"
            ? { businessName: businessName.trim() || null }
            : {}),
        },
      });
      updateLocalUser(updated);
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error((err as Error).message || "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Profile Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your display name, contact details, and profile photo. Role and
          subscription permissions are locked for security.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
          <CardDescription>
            Changes will appear immediately across your navbar and dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Avatar Row */}
            <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-secondary/35 p-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={image || undefined} alt={name} />
                <AvatarFallback className="text-base">
                  {getInitials(name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-[180px]">
                <p className="text-sm font-bold text-foreground">{user?.email}</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  <Badge variant="default" className="uppercase">
                    {user?.role}
                  </Badge>
                  {user?.role === "vendor" && (
                    <Badge
                      variant={
                        user.subscriptionPlan === "premium"
                          ? "premium"
                          : "secondary"
                      }
                      className="uppercase"
                    >
                      {user.subscriptionPlan} Plan
                    </Badge>
                  )}
                </div>
              </div>
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                  disabled={uploading || user?.isBlocked}
                />
                <span className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-4 text-xs font-semibold hover:bg-secondary">
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  Change Photo
                </span>
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="prof-name">Full Name</Label>
                <Input
                  id="prof-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prof-phone">Phone Number</Label>
                <Input
                  id="prof-phone"
                  placeholder="+880 17XX-XXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            {user?.role === "vendor" && (
              <div className="space-y-1.5">
                <Label htmlFor="prof-business">Restaurant / Business Name</Label>
                <Input
                  id="prof-business"
                  placeholder="Your Pizzeria Name"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="prof-address">Default Address</Label>
              <Input
                id="prof-address"
                placeholder="Street, Area, City"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <div className="flex items-start gap-2.5 rounded-xl bg-secondary/50 p-3.5 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 shrink-0 text-primary mt-0.5" />
              <span>
                For platform security, your <strong>role</strong> and{" "}
                <strong>subscription status</strong> cannot be modified from
                profile settings.
              </span>
            </div>

            <Button type="submit" disabled={saving || uploading || user?.isBlocked}>
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save Changes
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
