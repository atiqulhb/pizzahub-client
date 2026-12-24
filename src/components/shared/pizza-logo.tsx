import Link from "next/link";
import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";

interface PizzaLogoProps {
  href?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function PizzaLogo({
  href = "/",
  className,
  size = "md",
}: PizzaLogoProps) {
  const iconBox =
    size === "sm"
      ? "h-8 w-8 rounded-lg"
      : size === "lg"
        ? "h-11 w-11 rounded-2xl"
        : "h-9 w-9 rounded-xl";
  const textClass =
    size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl";

  const content = (
    <span className={cn("inline-flex items-center gap-2.5 group", className)}>
      <span
        className={cn(
          "inline-flex items-center justify-center bg-gradient-to-br from-primary to-accent text-white shadow-sm transition-transform duration-200 group-hover:scale-105",
          iconBox
        )}
      >
        <Flame className={size === "sm" ? "h-4 w-4" : "h-5 w-5"} />
      </span>
      <span
        className={cn(
          "font-bold tracking-tight text-foreground leading-none",
          textClass
        )}
        style={{ fontFamily: "var(--font-heading)" }}
      >
        Pizza<span className="text-primary">Hub</span>
      </span>
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} className="inline-flex items-center focus:outline-none">
      {content}
    </Link>
  );
}
