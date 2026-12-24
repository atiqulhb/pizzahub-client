"use client";

import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Store,
  Upload,
  UserPlus,
  Utensils,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { SafeImage } from "@/components/shared/safe-image";
import { PageLoader } from "@/components/shared/page-loader";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { uploadImageFile } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { cn, getInitials, getRoleDashboardPath } from "@/lib/utils";

function GoogleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function SignUpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshAuth, isAuthenticated, user, loading: authLoading } = useAuth();

  const initialRole =
    searchParams.get("role") === "vendor" ? "vendor" : "customer";

  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [role, setRole] = React.useState<"customer" | "vendor">(initialRole);
  const [businessName, setBusinessName] = React.useState("");
  const [avatarUrl, setAvatarUrl] = React.useState<string>("");
  const [uploadingAvatar, setUploadingAvatar] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [googleLoading, setGoogleLoading] = React.useState(false);

  React.useEffect(() => {
    if (!authLoading && isAuthenticated && user) {
      router.replace(getRoleDashboardPath(user.role));
    }
  }, [authLoading, isAuthenticated, user, router]);

  const hasMinLen = password.length >= 6;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be 5MB or smaller.");
      return;
    }

    setUploadingAvatar(true);
    try {
      const uploaded = await uploadImageFile(file, "/api/upload/avatar");
      setAvatarUrl(uploaded.url);
      toast.success("Profile image uploaded!");
    } catch (err) {
      toast.error(
        (err as Error).message || "Image upload failed. You can skip this step."
      );
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error("Please enter your full name.");
      return;
    }
    if (!hasMinLen || !hasUpper || !hasLower) {
      toast.error(
        "Password must be at least 6 characters with one uppercase and one lowercase letter."
      );
      return;
    }
    if (role === "vendor" && businessName.trim().length < 2) {
      toast.error("Please enter your restaurant / pizzeria name.");
      return;
    }

    setSubmitting(true);
    try {
      const signUpPayload = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        image: avatarUrl || undefined,
        role,
        businessName: role === "vendor" ? businessName.trim() : undefined,
      };

      const { error } = await authClient.signUp.email(
        signUpPayload as Parameters<typeof authClient.signUp.email>[0]
      );

      if (error) {
        toast.error(error.message || "Could not create account.");
        setSubmitting(false);
        return;
      }

      const freshUser = await refreshAuth();
      toast.success("Account created! Welcome to PizzaHub.");
      router.replace(getRoleDashboardPath(freshUser?.role || role));
    } catch (err) {
      toast.error((err as Error).message || "Registration failed.");
      setSubmitting(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setGoogleLoading(true);
    try {
      const res = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/dashboard`,
      });
      if (res?.error) {
        toast.error(res.error.message || "Google sign-up unavailable.");
        setGoogleLoading(false);
      }
    } catch (err) {
      toast.error((err as Error).message || "Google sign-up failed.");
      setGoogleLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="grid overflow-hidden rounded-[2rem] border border-border bg-card shadow-xl lg:grid-cols-12">
        {/* Form Side */}
        <div className="lg:col-span-7 p-6 sm:p-10">
          <div className="mb-6 space-y-1.5">
            <h1 className="text-3xl font-bold text-foreground">
              Create Your PizzaHub Account
            </h1>
            <p className="text-sm text-muted-foreground">
              Join as a hungry customer or register your pizzeria to start
              taking orders.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full h-11 mb-5"
            onClick={handleGoogleSignUp}
            disabled={googleLoading || submitting}
          >
            {googleLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <GoogleIcon />
            )}
            Sign up with Google
          </Button>

          <div className="relative mb-5">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-3 text-muted-foreground font-medium">
                or register with email
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role Selection (NO admin option ever!) */}
            <div className="space-y-2">
              <Label>Account Role</Label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole("customer")}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer",
                    role === "customer"
                      ? "border-primary bg-primary/8 ring-2 ring-primary/20"
                      : "border-border hover:bg-secondary/60"
                  )}
                >
                  <div
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                      role === "customer"
                        ? "bg-primary text-white"
                        : "bg-secondary text-foreground"
                    )}
                  >
                    <Utensils className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-foreground">Customer</p>
                    <p className="text-[11px] text-muted-foreground">
                      Browse &amp; order pizza
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setRole("vendor")}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer",
                    role === "vendor"
                      ? "border-primary bg-primary/8 ring-2 ring-primary/20"
                      : "border-border hover:bg-secondary/60"
                  )}
                >
                  <div
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                      role === "vendor"
                        ? "bg-primary text-white"
                        : "bg-secondary text-foreground"
                    )}
                  >
                    <Store className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-foreground">Vendor</p>
                    <p className="text-[11px] text-muted-foreground">
                      Restaurant owner
                    </p>
                  </div>
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="signup-name">Full Name</Label>
                <Input
                  id="signup-name"
                  placeholder="Ayesha Siddiqui"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="signup-email">Email Address</Label>
                <Input
                  id="signup-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            {role === "vendor" && (
              <div className="space-y-1.5">
                <Label htmlFor="signup-business">Restaurant Name</Label>
                <Input
                  id="signup-business"
                  placeholder="Bella Napoli Wood-Fired"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="signup-password">Password</Label>
              <div className="relative">
                <Input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Min 6 chars, 1 uppercase, 1 lowercase"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              <div className="flex flex-wrap gap-3 pt-1 text-[11px]">
                <span
                  className={cn(
                    "inline-flex items-center gap-1",
                    hasMinLen ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
                  )}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> 6+ characters
                </span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1",
                    hasUpper ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
                  )}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Uppercase letter
                </span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1",
                    hasLower ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
                  )}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Lowercase letter
                </span>
              </div>
            </div>

            {/* Optional Profile Image Upload */}
            <div className="flex items-center gap-4 rounded-xl border border-dashed border-border bg-secondary/35 p-3.5">
              <Avatar className="h-12 w-12">
                <AvatarImage src={avatarUrl || undefined} alt={name} />
                <AvatarFallback>{getInitials(name || "PH")}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-foreground">
                  Profile Photo{" "}
                  <span className="font-normal text-muted-foreground">
                    (Optional)
                  </span>
                </p>
                <p className="text-[11px] text-muted-foreground truncate">
                  {avatarUrl ? "Uploaded via ImgBB" : "JPG, PNG, WebP up to 5MB"}
                </p>
              </div>
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarChange}
                  disabled={uploadingAvatar}
                />
                <span className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold hover:bg-secondary">
                  {uploadingAvatar ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" />
                  )}
                  Upload
                </span>
              </label>
            </div>

            <Button
              type="submit"
              className="w-full h-11"
              disabled={submitting || uploadingAvatar || googleLoading}
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              Create Account
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/sign-in"
              className="font-semibold text-primary hover:underline"
            >
              Sign In
            </Link>
          </p>
        </div>

        {/* Visual Side */}
        <div className="relative hidden lg:block lg:col-span-5">
          <SafeImage
            src="/images/chef-oven.jpg"
            alt="PizzaHub partner chef pulling fresh sourdough pizza from wood oven"
            className="h-full w-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15" />
          <div className="absolute inset-x-0 bottom-0 p-8 text-white space-y-3">
            <h2 className="text-2xl font-bold leading-snug">
              Built for pizza lovers and ambitious local kitchens.
            </h2>
            <ul className="space-y-2 text-xs text-white/85">
              <li>• Verified local menus with instant status tracking</li>
              <li>• Free plan for vendors with up to 3 active items</li>
              <li>• Seamless Stripe-backed Premium upgrade anytime</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading Sign Up..." />}>
      <SignUpContent />
    </Suspense>
  );
}
