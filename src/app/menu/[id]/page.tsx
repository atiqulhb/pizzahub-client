"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Crown,
  Heart,
  Loader2,
  MapPin,
  MessageSquare,
  ShoppingBag,
  Star,
  Store,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { EmptyState } from "@/components/shared/empty-state";
import { PageLoader } from "@/components/shared/page-loader";
import { SafeImage } from "@/components/shared/safe-image";
import { StatusBadge } from "@/components/shared/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest } from "@/lib/api";
import {
  formatCurrency,
  formatDate,
  getInitials,
  getTodayISO,
} from "@/lib/utils";
import type { MenuItem, ReviewItem } from "@/types";

export default function ItemDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading: authLoading, isAuthenticated, updateLocalUser } = useAuth();

  const itemId = params?.id;
  const [item, setItem] = React.useState<MenuItem | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [activeImageIdx, setActiveImageIdx] = React.useState(0);

  // Order form state
  const [deliveryDate, setDeliveryDate] = React.useState(getTodayISO());
  const [deliveryAddress, setDeliveryAddress] = React.useState("");
  const [quantity, setQuantity] = React.useState(1);
  const [message, setMessage] = React.useState("");
  const [ordering, setOrdering] = React.useState(false);

  // Review state
  const [reviewRating, setReviewRating] = React.useState(5);
  const [reviewComment, setReviewComment] = React.useState("");
  const [submittingReview, setSubmittingReview] = React.useState(false);
  const [favLoading, setFavLoading] = React.useState(false);

  React.useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace(`/sign-in?redirect=/menu/${itemId}`);
    }
  }, [authLoading, isAuthenticated, itemId, router]);

  React.useEffect(() => {
    if (user?.address && !deliveryAddress) {
      setDeliveryAddress(user.address);
    }
  }, [user?.address, deliveryAddress]);

  React.useEffect(() => {
    if (authLoading || !isAuthenticated || !itemId) return;

    let active = true;
    setLoading(true);
    setError(null);

    apiRequest<MenuItem>(`/api/menu-items/${itemId}`)
      .then((data) => {
        if (!active) return;
        setItem(data);
        setActiveImageIdx(0);
      })
      .catch((err) => {
        if (!active) return;
        setError((err as Error).message || "Invalid or unavailable menu item.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authLoading, isAuthenticated, itemId]);

  if (authLoading || (!isAuthenticated && !error)) {
    return <PageLoader label="Verifying your session..." />;
  }

  if (loading) {
    return <PageLoader label="Loading pizza details..." />;
  }

  if (error || !item) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={<AlertCircle className="h-7 w-7" />}
          title="Menu Item Not Found"
          description={
            error ||
            "This pizza may have been removed or is not currently available."
          }
          action={
            <Button asChild>
              <Link href="/menu">
                <ArrowLeft className="h-4 w-4" />
                Back to Browse Menu
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  const isFavorite = Boolean(user?.favorites?.includes(item.id));
  const isOwnItem = user?.id === item.vendorId;
  const isAdmin = user?.role === "admin";
  const isVendor = user?.role === "vendor";
  const canOrder =
    user?.role === "customer" &&
    !user.isBlocked &&
    item.status === "approved" &&
    !isOwnItem;
  const alreadyReviewed = Boolean(
    item.reviews?.some((r) => r.userId === user?.id)
  );

  const handleToggleFavorite = async () => {
    if (!user || user.isBlocked) {
      toast.error("Your account cannot modify favorites right now.");
      return;
    }
    setFavLoading(true);
    try {
      const res = await apiRequest<{ isFavorite: boolean; favorites: string[] }>(
        `/api/users/favorites/${item.id}`,
        { method: "POST" }
      );
      updateLocalUser({ favorites: res.favorites });
      toast.success(
        res.isFavorite ? "Saved to favorites!" : "Removed from favorites."
      );
    } catch (err) {
      toast.error((err as Error).message || "Failed to update favorites.");
    } finally {
      setFavLoading(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliveryDate) {
      toast.error("Please select a delivery date.");
      return;
    }
    if (deliveryAddress.trim().length < 6) {
      toast.error("Please enter a complete delivery address.");
      return;
    }

    setOrdering(true);
    try {
      await apiRequest("/api/orders", {
        method: "POST",
        body: {
          itemId: item.id,
          deliveryDate,
          deliveryAddress: deliveryAddress.trim(),
          quantity,
          message: message.trim(),
        },
      });
      toast.success(
        "Order placed! Track its live status from your Customer Dashboard."
      );
      setMessage("");
      router.push("/dashboard/customer/orders");
    } catch (err) {
      toast.error((err as Error).message || "Could not submit your order.");
    } finally {
      setOrdering(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewComment.trim().length < 4) {
      toast.error("Please write at least a short comment.");
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await apiRequest<{
        review: ReviewItem;
        averageRating: number;
        reviewCount: number;
      }>(`/api/menu-items/${item.id}/reviews`, {
        method: "POST",
        body: {
          rating: reviewRating,
          comment: reviewComment.trim(),
        },
      });

      setItem((prev) =>
        prev
          ? {
              ...prev,
              averageRating: res.averageRating,
              reviewCount: res.reviewCount,
              reviews: [res.review, ...(prev.reviews || [])],
            }
          : prev
      );
      setReviewComment("");
      setReviewRating(5);
      toast.success("Thank you for sharing your review!");
    } catch (err) {
      toast.error((err as Error).message || "Could not post your review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const gallery = item.images?.length ? item.images : ["/images/showcase-pizzas.jpg"];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="mb-6">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/menu">
            <ArrowLeft className="h-4 w-4" />
            Back to Menu
          </Link>
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Gallery + Details + Reviews */}
        <div className="lg:col-span-7 space-y-8">
          {/* Gallery */}
          <div className="space-y-3">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2rem] border border-border bg-muted shadow-lg">
              <SafeImage
                src={gallery[activeImageIdx]}
                alt={item.itemName}
                className="h-full w-full"
              />
              <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                {item.vendor?.isPremium && (
                  <Badge variant="premium" className="px-3 py-1">
                    <Crown className="h-3.5 w-3.5" />
                    Premium Vendor
                  </Badge>
                )}
                <Badge className="bg-black/65 text-white border-white/15 backdrop-blur-sm">
                  {item.category}
                </Badge>
                {item.status !== "approved" && (
                  <StatusBadge status={item.status} />
                )}
              </div>
              <button
                type="button"
                onClick={handleToggleFavorite}
                disabled={favLoading}
                className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-background/95 shadow-md backdrop-blur-sm transition-transform hover:scale-105 cursor-pointer"
                aria-label="Toggle favorite"
              >
                <Heart
                  className={
                    isFavorite
                      ? "h-5 w-5 fill-primary text-primary"
                      : "h-5 w-5 text-foreground"
                  }
                />
              </button>
            </div>

            {gallery.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={imgUrl + idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${
                      idx === activeImageIdx
                        ? "border-primary ring-2 ring-primary/25"
                        : "border-border opacity-75 hover:opacity-100"
                    }`}
                  >
                    <SafeImage
                      src={imgUrl}
                      alt={`${item.itemName} view ${idx + 1}`}
                      className="h-full w-full"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info Card */}
          <Card className="p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <h1 className="text-3xl font-bold text-foreground">
                  {item.itemName}
                </h1>
                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-accent" />
                    {item.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    <strong className="text-foreground">
                      {item.averageRating > 0 ? item.averageRating.toFixed(1) : "New"}
                    </strong>
                    <span>({item.reviewCount} reviews)</span>
                  </span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs font-medium text-muted-foreground">
                  Price per item
                </p>
                <p className="text-3xl font-bold text-primary">
                  {formatCurrency(item.price)}
                </p>
              </div>
            </div>

            <div className="border-t border-border pt-5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-2">
                About This Dish
              </h2>
              <p className="text-foreground/90 leading-relaxed whitespace-pre-line">
                {item.description}
              </p>
            </div>

            {/* Vendor card */}
            {item.vendor && (
              <div className="flex items-center gap-4 rounded-2xl border border-border bg-secondary/40 p-4">
                <Avatar className="h-12 w-12">
                  <AvatarImage
                    src={item.vendor.image || undefined}
                    alt={item.vendor.businessName}
                  />
                  <AvatarFallback>
                    {getInitials(item.vendor.businessName)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold text-foreground truncate">
                      {item.vendor.businessName}
                    </p>
                    {item.vendor.isPremium && (
                      <Badge variant="premium">
                        <Crown className="h-3 w-3" />
                        Premium
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground inline-flex items-center gap-1">
                    <Store className="h-3.5 w-3.5" />
                    Prepared fresh by {item.vendor.name}
                  </p>
                </div>
              </div>
            )}
          </Card>

          {/* Reviews & Ratings (Optional feature) */}
          <Card className="p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <h2 className="text-2xl font-bold text-foreground">
                  Reviews &amp; Ratings
                </h2>
                <p className="text-sm text-muted-foreground">
                  Verified customer feedback on flavor, crust, and delivery.
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/12 px-3 py-1.5 text-sm font-bold text-amber-700 dark:text-amber-300">
                <Star className="h-4 w-4 fill-current" />
                {item.averageRating > 0 ? item.averageRating.toFixed(1) : "0.0"}
              </div>
            </div>

            {user?.role === "customer" &&
              !user.isBlocked &&
              item.status === "approved" &&
              !alreadyReviewed && (
                <form
                  onSubmit={handleSubmitReview}
                  className="space-y-4 rounded-2xl border border-border bg-secondary/35 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Label className="text-sm font-semibold">
                      Rate this item
                    </Label>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="p-1 transition-transform hover:scale-110 cursor-pointer"
                          aria-label={`Rate ${star} stars`}
                        >
                          <Star
                            className={
                              star <= reviewRating
                                ? "h-5 w-5 fill-amber-400 text-amber-400"
                                : "h-5 w-5 text-muted-foreground/40"
                            }
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <Textarea
                    placeholder="Share how the crust, toppings, and delivery experience were..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="min-h-[80px] bg-background"
                    required
                  />
                  <Button type="submit" size="sm" disabled={submittingReview}>
                    {submittingReview && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                    Post Review
                  </Button>
                </form>
              )}

            <div className="space-y-4">
              {item.reviews && item.reviews.length > 0 ? (
                item.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="flex gap-3.5 rounded-2xl border border-border p-4"
                  >
                    <Avatar className="h-10 w-10 shrink-0">
                      <AvatarImage
                        src={rev.userImage || undefined}
                        alt={rev.userName}
                      />
                      <AvatarFallback>{getInitials(rev.userName)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-bold text-foreground">
                          {rev.userName}
                        </p>
                        <span className="text-xs text-muted-foreground">
                          {formatDate(rev.createdAt)}
                        </span>
                      </div>
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </div>
                      <p className="text-sm text-foreground/85 leading-relaxed">
                        {rev.comment}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                  No reviews yet. Be the first customer to taste and review this
                  item!
                </p>
              )}
            </div>
          </Card>
        </div>

        {/* Right: Sticky Order Panel */}
        <div className="lg:col-span-5">
          <Card className="sticky top-24 shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl">
                <ShoppingBag className="h-5 w-5 text-primary" />
                Place Your Order
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Submit your delivery request directly to the restaurant. No
                upfront card payment required for pizza orders.
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {user?.isBlocked ? (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-700 dark:text-red-300">
                  Your account has been blocked by an administrator and cannot
                  place orders right now.
                </div>
              ) : isAdmin ? (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-300">
                  Admin accounts manage platform moderation and cannot place
                  customer orders.
                </div>
              ) : isVendor ? (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-300">
                  {isOwnItem
                    ? "This is your own menu item. Vendors cannot order their own items."
                    : "Vendor accounts are for managing restaurant menus. Sign in with a customer account to place orders."}
                </div>
              ) : item.status !== "approved" ? (
                <div className="rounded-xl border border-border bg-muted p-4 text-sm text-muted-foreground">
                  This item is currently <strong>{item.status}</strong> and
                  cannot accept orders.
                </div>
              ) : (
                <form onSubmit={handlePlaceOrder} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="order-date" className="inline-flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5 text-primary" />
                        Delivery Date
                      </Label>
                      <Input
                        id="order-date"
                        type="date"
                        min={getTodayISO()}
                        value={deliveryDate}
                        onChange={(e) => setDeliveryDate(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="order-qty">Quantity</Label>
                      <Input
                        id="order-qty"
                        type="number"
                        min={1}
                        max={20}
                        value={quantity}
                        onChange={(e) =>
                          setQuantity(
                            Math.min(20, Math.max(1, Number(e.target.value) || 1))
                          )
                        }
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="order-address">Delivery Address</Label>
                    <Input
                      id="order-address"
                      placeholder="Flat, Street, Area, City"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="order-message"
                      className="inline-flex items-center gap-1.5"
                    >
                      <MessageSquare className="h-3.5 w-3.5 text-primary" />
                      Special Instructions (Optional)
                    </Label>
                    <Textarea
                      id="order-message"
                      placeholder="Extra chili flakes, cut into squares, ring bell..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="min-h-[85px]"
                    />
                  </div>

                  <div className="rounded-xl bg-secondary/60 p-4 space-y-2 text-sm">
                    <div className="flex justify-between text-muted-foreground">
                      <span>
                        {item.itemName} × {quantity}
                      </span>
                      <span>{formatCurrency(item.price * quantity)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-foreground border-t border-border pt-2">
                      <span>Estimated Total</span>
                      <span className="text-lg text-primary">
                        {formatCurrency(item.price * quantity)}
                      </span>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={ordering || !canOrder}
                  >
                    {ordering ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" />
                    )}
                    Confirm Pizza Order
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
