import { CheckCircle2, Clock, XCircle, Ban } from "lucide-react";
import { formatDateTime } from "@/lib/utils";
import type { OrderHistoryEntry } from "@/types";

export function OrderTimeline({ history }: { history: OrderHistoryEntry[] }) {
  const items = history?.length ? history : [];

  if (items.length === 0) {
    return (
      <p className="text-xs text-muted-foreground">No timeline events yet.</p>
    );
  }

  return (
    <ol className="relative space-y-4 border-l-2 border-border pl-5 ml-2">
      {items.map((entry, idx) => {
        const Icon =
          entry.status === "accepted"
            ? CheckCircle2
            : entry.status === "rejected"
              ? XCircle
              : entry.status === "cancelled"
                ? Ban
                : Clock;

        const color =
          entry.status === "accepted"
            ? "text-emerald-600 dark:text-emerald-400 bg-emerald-500/15"
            : entry.status === "rejected"
              ? "text-red-600 dark:text-red-400 bg-red-500/15"
              : entry.status === "cancelled"
                ? "text-stone-600 dark:text-stone-400 bg-stone-500/15"
                : "text-amber-600 dark:text-amber-400 bg-amber-500/15";

        return (
          <li key={`${entry.status}-${idx}`} className="relative">
            <span
              className={`absolute -left-[31px] top-0.5 flex h-6 w-6 items-center justify-center rounded-full ring-4 ring-card ${color}`}
            >
              <Icon className="h-3.5 w-3.5" />
            </span>
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold capitalize text-foreground">
                  {entry.status}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {formatDateTime(entry.timestamp)}
                </span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {entry.note}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
