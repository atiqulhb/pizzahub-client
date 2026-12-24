import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: LucideIcon;
  tone?: "primary" | "accent" | "success" | "neutral";
}

export function StatCard({
  label,
  value,
  sublabel,
  icon: Icon,
  tone = "primary",
}: StatCardProps) {
  const toneClass =
    tone === "success"
      ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
      : tone === "accent"
        ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
        : tone === "neutral"
          ? "bg-secondary text-foreground"
          : "bg-primary/12 text-primary";

  return (
    <Card className="p-5 flex items-start justify-between gap-4">
      <div className="space-y-1 min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        <p className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
          {value}
        </p>
        {sublabel && (
          <p className="text-xs text-muted-foreground">{sublabel}</p>
        )}
      </div>
      <div
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
          toneClass
        )}
      >
        <Icon className="h-5 w-5" />
      </div>
    </Card>
  );
}
