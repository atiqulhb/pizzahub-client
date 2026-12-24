"use client";

import * as React from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { MenuItemCard } from "@/components/menu/menu-item-card";
import { MenuCardSkeleton } from "@/components/menu/menu-card-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/api";
import type { MenuItem } from "@/types";

export default function CustomerFavoritesPage() {
  const [items, setItems] = React.useState<MenuItem[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    apiRequest<MenuItem[]>("/api/users/favorites")
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch((err) => toast.error((err as Error).message))
      .finally(() => setLoading(false));
  }, []);

  const handleFavoriteChange = (itemId: string, isFavorite: boolean) => {
    if (!isFavorite) {
      setItems((prev) => prev.filter((item) => item.id !== itemId));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Saved Favorites</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Your personal wishlist of go-to pizzas, sides, and desserts.
        </p>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <MenuCardSkeleton key={idx} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-7 w-7" />}
          title="No favorite pizzas yet"
          description="Tap the heart icon on any pizza while browsing to save it here for quick reordering."
          action={
            <Button asChild>
              <Link href="/menu">Explore Menu</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <MenuItemCard
              key={item.id}
              item={item}
              onFavoriteChange={handleFavoriteChange}
            />
          ))}
        </div>
      )}
    </div>
  );
}
