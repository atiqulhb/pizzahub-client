"use client";

import * as React from "react";
import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { MenuItemCard } from "@/components/menu/menu-item-card";
import { MenuCardSkeleton } from "@/components/menu/menu-card-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { PageLoader } from "@/components/shared/page-loader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/api";
import { PIZZA_CATEGORIES } from "@/lib/constants";
import type { MenuItem, PaginatedMenuResponse } from "@/types";

function BrowseMenuContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [searchInput, setSearchInput] = React.useState(
    searchParams.get("search") || ""
  );
  const [search, setSearch] = React.useState(searchParams.get("search") || "");
  const [category, setCategory] = React.useState(
    searchParams.get("category") || "all"
  );
  const [location, setLocation] = React.useState(
    searchParams.get("location") || "all"
  );
  const [sort, setSort] = React.useState(
    searchParams.get("sort") || "newest"
  );
  const [page, setPage] = React.useState(
    Number(searchParams.get("page")) || 1
  );

  const [items, setItems] = React.useState<MenuItem[]>([]);
  const [locations, setLocations] = React.useState<string[]>([]);
  const [totalPages, setTotalPages] = React.useState(1);
  const [totalItems, setTotalItems] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Sync URL query params nicely
  React.useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category && category !== "all") params.set("category", category);
    if (location && location !== "all") params.set("location", location);
    if (sort && sort !== "newest") params.set("sort", sort);
    if (page > 1) params.set("page", String(page));

    const qs = params.toString();
    router.replace(qs ? `/menu?${qs}` : "/menu", { scroll: false });
  }, [search, category, location, sort, page, router]);

  // Debounce search text
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Load distinct filter locations once
  React.useEffect(() => {
    apiRequest<{ locations: string[] }>("/api/menu-items/meta", {
      skipAuthHeader: true,
    })
      .then((meta) => {
        if (Array.isArray(meta?.locations)) {
          setLocations(meta.locations);
        }
      })
      .catch(() => undefined);
  }, []);

  // Fetch filtered menu items
  React.useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category !== "all") params.set("category", category);
    if (location !== "all") params.set("location", location);
    params.set("sort", sort);
    params.set("page", String(page));
    params.set("limit", "9");

    apiRequest<PaginatedMenuResponse>(`/api/menu-items?${params.toString()}`, {
      skipAuthHeader: true,
    })
      .then((res) => {
        if (!active) return;
        setItems(res?.items || []);
        setTotalPages(res?.pagination?.totalPages || 1);
        setTotalItems(res?.pagination?.total || 0);
      })
      .catch((err) => {
        if (!active) return;
        setError((err as Error).message || "Failed to load menu items.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category, location, sort, page]);

  const handleReset = () => {
    setSearchInput("");
    setSearch("");
    setCategory("all");
    setLocation("all");
    setSort("newest");
    setPage(1);
  };

  const hasFilters =
    search !== "" ||
    category !== "all" ||
    location !== "all" ||
    sort !== "newest";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Header */}
      <div className="mb-8 space-y-2">
        <Badge variant="default">Public Menu</Badge>
        <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
          Browse All Pizzas &amp; Sides
        </h1>
        <p className="text-muted-foreground max-w-2xl">
          Search verified neighborhood kitchens, filter by category or city, and
          sort by price or rating to find your next favorite slice.
        </p>
      </div>

      {/* Filters Toolbar */}
      <Card className="mb-8 p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search pizza, topping, or area..."
              className="pl-10"
              aria-label="Search menu items"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by category"
              className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
            >
              <option value="all">All Categories</option>
              {PIZZA_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by location"
              className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
            >
              <option value="all">All Locations</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex gap-2">
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              aria-label="Sort menu items"
              className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
            >
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>

            {hasFilters && (
              <Button
                variant="outline"
                size="icon"
                onClick={handleReset}
                title="Reset filters"
                aria-label="Reset filters"
                className="shrink-0 h-11 w-11"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground pt-3 border-t border-border/60">
          <span className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5 text-primary" />
            Showing <strong className="text-foreground">{items.length}</strong>{" "}
            of <strong className="text-foreground">{totalItems}</strong> approved
            items
          </span>
          {category !== "all" && (
            <Badge variant="default">{category}</Badge>
          )}
        </div>
      </Card>

      {/* Grid Results */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <MenuCardSkeleton key={idx} />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          title="Oops! Couldn't fetch the menu"
          description={error}
          action={
            <Button onClick={() => window.location.reload()}>Try Again</Button>
          }
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="No pizzas match your search"
          description="Try clearing your category, location, or search text to explore more freshly baked dishes."
          action={
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="h-4 w-4" />
              Reset All Filters
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <MenuItemCard key={item.id} item={item} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-3">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <span className="text-sm font-medium text-muted-foreground">
                Page <strong className="text-foreground">{page}</strong> of{" "}
                <strong className="text-foreground">{totalPages}</strong>
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function BrowseMenuPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading menu..." />}>
      <BrowseMenuContent />
    </Suspense>
  );
}
