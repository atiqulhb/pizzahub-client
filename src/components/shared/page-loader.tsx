import { Flame, Loader2 } from "lucide-react";

interface PageLoaderProps {
  label?: string;
  fullScreen?: boolean;
}

export function PageLoader({
  label = "Firing up the wood oven...",
  fullScreen = false,
}: PageLoaderProps) {
  return (
    <div
      className={
        fullScreen
          ? "min-h-screen flex flex-col items-center justify-center bg-background gap-4 px-4"
          : "min-h-[45vh] flex flex-col items-center justify-center gap-4 px-4 py-16"
      }
    >
      <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-white shadow-lg">
        <Flame className="h-8 w-8 animate-pulse" />
      </div>
      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
        <span>{label}</span>
      </div>
    </div>
  );
}
