"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/auth-provider";
import { PageLoader } from "@/components/shared/page-loader";
import { getRoleDashboardPath } from "@/lib/utils";

export default function DashboardIndexPage() {
  const router = useRouter();
  const { user, loading, isAuthenticated } = useAuth();

  React.useEffect(() => {
    if (loading) return;
    if (!isAuthenticated || !user) {
      router.replace("/sign-in?redirect=/dashboard");
      return;
    }
    router.replace(getRoleDashboardPath(user.role));
  }, [loading, isAuthenticated, user, router]);

  return <PageLoader fullScreen label="Routing to your dashboard..." />;
}
