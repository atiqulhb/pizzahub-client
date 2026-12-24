"use client";

import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { PizzaLogo } from "@/components/shared/pizza-logo";
import { SafeImage } from "@/components/shared/safe-image";
import { PageLoader } from "@/components/shared/page-loader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { getRoleDashboardPath } from "@/lib/utils";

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

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshAuth, isAuthenticated, user, loading: authLoading } = useAuth();

  const redirectTo = searchParams.get("redirect");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [googleLoading, setGoogleLoading] = React.useState(false);

  React.useEffect(() => {
    if (!authLoading && isAuthenticated && user) {
      router.replace(redirectTo || getRoleDashboardPath(user.role));
    }
  }, [authLoading, isAuthenticated, user, redirectTo, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Please enter both your email and password.");
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        toast.error(error.message || "Invalid email or password.");
        setSubmitting(false);
        return;
      }

      const freshUser = await refreshAuth();
      if (!freshUser) {
        toast.error("Signed in, but failed to establish API session. Please retry.");
        setSubmitting(false);
        return;
      }

      toast.success(`Welcome back, ${freshUser.name}!`);
      router.replace(redirectTo || getRoleDashboardPath(freshUser.role));
    } catch (err) {
      toast.error((err as Error).message || "Unable to sign in right now.");
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
      const callbackURL = `${window.location.origin}${redirectTo || "/dashboard"}`;
      const res = await authClient.signIn.social({
        provider: "google",
        callbackURL,
      });
      if (res?.error) {
        toast.error(res.error.message || "Google sign-in is not available.");
        setGoogleLoading(false);
      }
    } catch (err) {
      toast.error((err as Error).message || "Google sign-in failed.");
      setGoogleLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="grid overflow-hidden rounded-[2rem] border border-border bg-card shadow-xl lg:grid-cols-12">
        {/* Visual Side */}
        <div className="relative hidden lg:block lg:col-span-6">
          <SafeImage
            src="/images/showcase-pizzas.jpg"
            alt="Three artisan wood-fired pizzas on warm terracotta plates"
            className="h-full w-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/15" />
          <div className="absolute inset-x-0 bottom-0 p-8 text-white space-y-2">
            <PizzaLogo href="" size="md" className="[&_span:last-child]:text-white" />
            <h2 className="text-3xl font-bold leading-tight">
              Your neighborhood ovens are waiting.
            </h2>
            <p className="text-sm text-white/80 max-w-md">
              Track live pizza orders, review favorite crusts, or manage your
              restaurant dashboard with ease.
            </p>
          </div>
        </div>

        {/* Form Side */}
        <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
          <div className="mb-7 space-y-2">
            <h1 className="text-3xl font-bold text-foreground">Welcome Back</h1>
            <p className="text-sm text-muted-foreground">
              Sign in with your PizzaHub account or continue with Google.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full h-11 mb-5"
            onClick={handleGoogleLogin}
            disabled={googleLoading || submitting}
          >
            {googleLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <GoogleIcon />
            )}
            Continue with Google
          </Button>

          <div className="relative mb-5">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-3 text-muted-foreground font-medium">
                or sign in with email
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="signin-email">Email Address</Label>
              <Input
                id="signin-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="signin-password">Password</Label>
              <div className="relative">
                <Input
                  id="signin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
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
            </div>

            <Button
              type="submit"
              className="w-full h-11 mt-2"
              disabled={submitting || googleLoading}
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogIn className="h-4 w-4" />
              )}
              Sign In
            </Button>
          </form>

          <Card className="mt-6 bg-secondary/50 p-3.5 text-xs text-muted-foreground">
            <p className="font-semibold text-foreground mb-1">
              New to PizzaHub?
            </p>
            Create a{" "}
            <Link
              href="/sign-up"
              className="font-semibold text-primary hover:underline"
            >
              Customer or Vendor account
            </Link>{" "}
            in under a minute.
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading Sign In..." />}>
      <SignInContent />
    </Suspense>
  );
}
