"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("PizzaHub client error:", error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-4 py-20 text-center space-y-5">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/12 text-red-600 dark:text-red-400">
        <AlertTriangle className="h-8 w-8" />
      </div>
      <h1 className="text-3xl font-bold text-foreground">
        Something went wrong
      </h1>
      <p className="text-sm text-muted-foreground leading-relaxed">
        {error?.message || "An unexpected error occurred while rendering this page."}
      </p>
      <Button onClick={reset}>
        <RotateCcw className="h-4 w-4" />
        Try Again
      </Button>
    </div>
  );
}
