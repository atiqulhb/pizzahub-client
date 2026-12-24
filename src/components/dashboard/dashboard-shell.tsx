"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CreditCard,
  Heart,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Pizza,
  PlusCircle,
  Receipt,
  Settings,
  ShieldAlert,
  ShoppingBag,
  Users,
  X,
  ClipboardList,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { PageLoader } from "@/components/shared/page-loader";
import { PizzaLogo } from "@/components/shared/pizza-logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, getInitials, getRoleDashboardPath } from "@/lib/utils";
import type { UserRole } from "@/types";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ROLE_NAV: Record<UserRole, NavItem[]> = {
  customer: [
    { label: "Overview", href: "/dashboard/customer", icon: LayoutDashboard },
    { label: "My Orders", href: "/dashboard/customer/orders", icon: ShoppingBag },
    { label: "Favorites", href: "/dashboard/customer/favorites", icon: Heart },
    {
      label: "Profile Settings",
      href: "/dashboard/customer/profile",
      icon: Settings,
    },
  ],
  vendor: [
    { label: "Overview", href: "/dashboard/vendor", icon: LayoutDashboard },
    { label: "My Menu Items", href: "/dashboard/vendor/items", icon: Pizza },
    {
      label: "Add Menu Item",
      href: "/dashboard/vendor/items/new",
      icon: PlusCircle,
    },
    {
      label: "Customer Orders",
      href: "/dashboard/vendor/orders",
      icon: ClipboardList,
    },
    {
      label: "Subscription",
      href: "/dashboard/vendor/subscription",
      icon: CreditCard,
    },
    {
      label: "Profile Settings",
      href: "/dashboard/vendor/profile",
      icon: Settings,
    },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Manage Users", href: "/dashboard/admin/users", icon: Users },
    { label: "Manage Menu Items", href: "/dashboard/admin/items", icon: Pizza },
    {
      label: "Transactions",
      href: "/dashboard/admin/transactions",
      icon: Receipt,
    },
    {
      label: "Profile Settings",
      href: "/dashboard/admin/profile",
      icon: Settings,
    },
  ],
};

interface DashboardShellProps {
  allowedRole: UserRole;
  children: React.ReactNode;
}

export function DashboardShell({ allowedRole, children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, isAuthenticated, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  React.useEffect(() => {
    if (loading) return;
    if (!isAuthenticated || !user) {
      router.replace(`/sign-in?redirect=${encodeURIComponent(pathname || "/dashboard")}`);
      return;
    }
    if (user.role !== allowedRole) {
      toast.error(`Access denied. Redirecting to your ${user.role} dashboard.`);
      router.replace(getRoleDashboardPath(user.role));
    }
  }, [loading, isAuthenticated, user, allowedRole, pathname, router]);

  if (loading || !isAuthenticated || !user || user.role !== allowedRole) {
    return <PageLoader fullScreen label="Loading your dashboard..." />;
  }

  const navItems = ROLE_NAV[allowedRole];

  const handleSignOut = async () => {
    await signOut();
    toast.success("Signed out successfully.");
    router.push("/");
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-border px-5">
        <PizzaLogo href="/" size="sm" />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary lg:hidden cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Role Pill */}
      <div className="px-4 pt-4">
        <div className="rounded-xl border border-border bg-secondary/45 p-3 flex items-center gap-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={user.image || undefined} alt={user.name} />
            <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-foreground">
              {user.name}
            </p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Badge variant="default" className="text-[10px] py-0 px-2 uppercase">
                {user.role}
              </Badge>
              {user.role === "vendor" && user.subscriptionPlan === "premium" && (
                <Badge variant="premium" className="text-[10px] py-0 px-2">
                  PRO
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const isExactOverview = item.href === `/dashboard/${allowedRole}`;
          const active = isExactOverview
            ? pathname === item.href
            : pathname === item.href ||
              (item.href === "/dashboard/vendor/items"
                ? pathname === "/dashboard/vendor/items"
                : pathname.startsWith(item.href));

          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all",
                active
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-foreground/75 hover:bg-secondary hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer Actions */}
      <div className="border-t border-border p-3 space-y-1.5">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
        >
          <Home className="h-4 w-4" />
          Back to Storefront
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col border-r border-border bg-card">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[82vw] flex-col border-r border-border bg-card shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col lg:pl-64 min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open dashboard menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <span className="text-sm font-semibold text-muted-foreground capitalize">
              {allowedRole} Dashboard
            </span>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex">
              <Link href="/menu">Browse Menu</Link>
            </Button>
          </div>
        </header>

        {/* Blocked User Banner */}
        {user.isBlocked && (
          <div className="mx-4 mt-4 flex items-center gap-3 rounded-2xl border border-red-500/35 bg-red-500/10 p-4 text-sm text-red-700 dark:text-red-300 sm:mx-6 lg:mx-8">
            <ShieldAlert className="h-5 w-5 shrink-0" />
            <div>
              <p className="font-bold">Account Restricted</p>
              <p className="text-xs opacity-90">
                Your account has been blocked by an administrator. Protected
                actions are disabled until unblocked.
              </p>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
