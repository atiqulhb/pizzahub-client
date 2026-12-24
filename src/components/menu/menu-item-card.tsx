"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Crown, Heart, MapPin, Star, Store } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { SafeImage } from "@/components/shared/safe-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiRequest } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import type { MenuItem } from "@/types";

interface MenuItemCardProps {
  item: MenuItem;
  onFavoriteChange?: (itemId: string, isFavorite: boolean) => void;
}

export function MenuItemCard({ item, onFavoriteChange }: MenuItemCardProps) {
  const router = useRouter();
  const { user, isAuthenticated, updateLocalUser } = useAuth();
  const [favLoading, setFavLoading] = React.useState(false);

  const isFavorite = Boolean(user?.favorites?.includes(item.id));

  const handleViewDetails = () => {
    if (!isAuthenticated) {
      toast.info("Please sign in to view item details and place an order.");
      router.push(`/sign-in?redirect=/menu/${item.id}`);
      return;
    }
    router.push(`/menu/${item.id}`);
  };

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!isAuthenticated || !user) {
      toast.info("Sign in to save pizzas to your favorites.");
      router.push(`/sign-in?redirect=/menu`);
      return;
    }
    if (user.isBlocked) {
      toast.error("Your account is blocked.");
      return;
    }
    setFavLoading(true);
    try {
      const res = await apiRequest<{ isFavorite: boolean; favorites: string[] }>(
        `/api/users/favorites/${item.id}`,
        { method: "POST" }
      );
      updateLocalUser({ favorites: res.favorites });
      onFavoriteChange?.(item.id, res.isFavorite);
      toast.success(
        res.isFavorite ? "Added to your favorites!" : "Removed from favorites."
      );
    } catch (err) {
      toast.error((err as Error).message || "Could not update favorites.");
    } finally {
      setFavLoading(false);
    }
  };

  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-primary/35 hover:shadow-xl">
      {/* Uniform 4:3 Image Header */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        <SafeImage
          src={item.images?.[0]}
          alt={item.itemName}
          className="h-full w-full transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

        {/* Top Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          {item.vendor?.isPremium && (
            <Badge variant="premium">
              <Crown className="h-3 w-3" />
              Premium
            </Badge>
          )}
          <Badge className="bg-black/60 text-white backdrop-blur-sm border-white/15">
            {item.category.replace(" / Gourmet Pizzas", "")}
          </Badge>
        </div>

        {/* Favorite Toggle */}
        <button
          type="button"
          onClick={handleToggleFavorite}
          disabled={favLoading}
          aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-background/90 text-foreground backdrop-blur-sm transition-transform hover:scale-105 cursor-pointer"
        >
          <Heart
            className={
              isFavorite
                ? "h-4 w-4 fill-primary text-primary"
                : "h-4 w-4 text-foreground/80"
            }
          />
        </button>

        {/* Price Pill */}
        <div className="absolute bottom-3 left-3 rounded-xl bg-background/95 px-3 py-1 text-sm font-bold text-primary shadow-sm backdrop-blur-sm">
          {formatCurrency(item.price)}
        </div>

        {item.averageRating > 0 && (
          <div className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-xl bg-black/65 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {item.averageRating.toFixed(1)}
          </div>
        )}
      </div>

      {/* Equal-height Content Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex-1 space-y-2">
          <h3 className="line-clamp-1 text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
            {item.itemName}
          </h3>
          <p className="line-clamp-2 text-sm text-muted-foreground leading-relaxed min-h-[2.6rem]">
            {item.description}
          </p>
        </div>

        <div className="mt-4 space-y-2.5 border-t border-border pt-4 text-xs text-muted-foreground">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <Store className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span className="truncate font-medium text-foreground/90">
                {item.vendor?.businessName || item.vendor?.name || "Local Pizzeria"}
              </span>
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-accent" />
            <span className="truncate">{item.location}</span>
          </div>
        </div>

        <div className="mt-4">
          {isAuthenticated ? (
            <Button asChild className="w-full">
              <Link href={`/menu/${item.id}`}>View Details</Link>
            </Button>
          ) : (
            <Button onClick={handleViewDetails} className="w-full">
              View Details
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
