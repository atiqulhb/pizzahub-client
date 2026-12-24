"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Crown,
  Flame,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Truck,
} from "lucide-react";
import { MenuItemCard } from "@/components/menu/menu-item-card";
import { MenuCardSkeleton } from "@/components/menu/menu-card-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { SafeImage } from "@/components/shared/safe-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiRequest } from "@/lib/api";
import { CATEGORY_DETAILS, TESTIMONIALS } from "@/lib/constants";
import type { MenuItem } from "@/types";

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0 },
};

export function HomeClient() {
  const [featured, setFeatured] = React.useState<MenuItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [categoryCounts, setCategoryCounts] = React.useState<
    Record<string, number>
  >({});

  React.useEffect(() => {
    let active = true;

    async function loadHomeData() {
      try {
        const [itemsData, metaData] = await Promise.all([
          apiRequest<MenuItem[]>("/api/menu-items/featured?limit=6", {
            skipAuthHeader: true,
          }),
          apiRequest<{
            locations: string[];
            categories: Array<{ name: string; count: number }>;
          }>("/api/menu-items/meta", { skipAuthHeader: true }),
        ]);

        if (!active) return;
        setFeatured(Array.isArray(itemsData) ? itemsData : []);
        const counts: Record<string, number> = {};
        for (const row of metaData?.categories || []) {
          counts[row.name] = row.count;
        }
        setCategoryCounts(counts);
      } catch (err) {
        if (!active) return;
        setError((err as Error).message || "Unable to load featured menu items.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="overflow-x-hidden">
      {/* ── HERO BANNER ─────────────────────────────────────────────── */}
      <section className="relative bg-oven-dots border-b border-border/60">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial="hidden"
              animate="visible"
              transition={{ duration: 0.55 }}
              variants={fadeUp}
              className="lg:col-span-6 space-y-6"
            >
              <Badge variant="accent" className="px-3.5 py-1 text-xs">
                <Flame className="h-3.5 w-3.5" />
                Wood-Fired Neighborhood Favorites
              </Badge>

              <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-[3.5rem] leading-[1.08]">
                Hot &amp; Fresh Pizza Delivered to{" "}
                <span className="text-primary">Your Door</span>
              </h1>

              <p className="max-w-xl text-base sm:text-lg text-muted-foreground leading-relaxed">
                Explore hand-tossed sourdough pies, loaded meat lovers, and
                artisan sides from verified local pizzerias. Order directly from
                your favorite oven in seconds.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button size="lg" asChild>
                  <Link href="/menu">
                    Explore Pizza Menu
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/sign-up">
                    <Store className="h-4 w-4 text-primary" />
                    Partner Your Pizzeria
                  </Link>
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-border/80 max-w-md">
                <div>
                  <p className="text-2xl font-bold text-foreground">45+</p>
                  <p className="text-xs text-muted-foreground">Local Kitchens</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">25 min</p>
                  <p className="text-xs text-muted-foreground">Avg. Delivery</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground flex items-center gap-1">
                    4.9
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  </p>
                  <p className="text-xs text-muted-foreground">Customer Rating</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="relative lg:col-span-6"
            >
              <div className="relative aspect-[16/11] w-full overflow-hidden rounded-[2rem] border border-border shadow-2xl">
                <SafeImage
                  src="/images/hero-pizza.jpg"
                  alt="Wood-fired artisan pizza on a rustic wooden paddle"
                  className="h-full w-full"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
              </div>

              {/* Floating Highlight Card 1 */}
              <div className="hidden sm:flex absolute -bottom-5 -left-5 items-center gap-3 rounded-2xl border border-border bg-card/95 p-3.5 shadow-xl backdrop-blur-md">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                  <Crown className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-foreground">
                    Premium Verified Chefs
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Hand-stretched 48hr dough
                  </p>
                </div>
              </div>

              {/* Floating Highlight Card 2 */}
              <div className="hidden sm:flex absolute -top-4 -right-4 items-center gap-2.5 rounded-2xl border border-border bg-card/95 px-4 py-2.5 shadow-xl backdrop-blur-md">
                <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-semibold text-foreground">
                  Ovens Live Now
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── FEATURED MENU ITEMS (Dynamic) ───────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={fadeUp}
          transition={{ duration: 0.5 }}
          className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end mb-10"
        >
          <div className="space-y-2">
            <Badge variant="default">
              <Sparkles className="h-3.5 w-3.5" />
              Featured Picks
            </Badge>
            <h2 className="text-3xl font-bold text-foreground sm:text-4xl">
              Fresh From Our Featured Kitchens
            </h2>
            <p className="text-muted-foreground max-w-2xl">
              Approved artisan pizzas curated from top-rated neighborhood shops,
              highlighting our Premium partner restaurants first.
            </p>
          </div>
          <Button variant="outline" asChild>
            <Link href="/menu">
              View All Menu
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </motion.div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <MenuCardSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <EmptyState
            title="Could not load featured pizzas"
            description={error}
            action={
              <Button onClick={() => window.location.reload()}>
                Retry Loading
              </Button>
            }
          />
        ) : featured.length === 0 ? (
          <EmptyState
            title="Fresh pizzas are coming soon"
            description="Our partner restaurants are preparing their menus. Check back shortly or register your own pizzeria!"
            action={
              <Button asChild>
                <Link href="/sign-up">Register as a Vendor</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((item, idx) => (
              <motion.div
                key={item.id}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                variants={fadeUp}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className="h-full"
              >
                <MenuItemCard item={item} />
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* ── PIZZA CATEGORIES (Dynamic counts) ───────────────────────── */}
      <section className="border-y border-border/70 bg-secondary/40 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
            transition={{ duration: 0.5 }}
            className="text-center max-w-2xl mx-auto mb-12 space-y-2"
          >
            <Badge variant="accent">Explore By Craving</Badge>
            <h2 className="text-3xl font-bold text-foreground sm:text-4xl">
              Browse Pizza Categories
            </h2>
            <p className="text-muted-foreground">
              From blistered Margherita classics to gourmet truffle pies, warm
              sides, and desserts — pick your slice.
            </p>
          </motion.div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORY_DETAILS.map((cat, idx) => {
              const count = categoryCounts[cat.name];
              return (
                <motion.div
                  key={cat.name}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.15 }}
                  variants={fadeUp}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                >
                  <Link
                    href={`/menu?category=${encodeURIComponent(cat.name)}`}
                    className="group relative flex h-44 overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                  >
                    <SafeImage
                      src={cat.image}
                      alt={cat.name}
                      className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/10" />
                    <div className="absolute inset-0 flex flex-col justify-end p-5 text-white">
                      <div className="flex items-end justify-between gap-3">
                        <div>
                          <h3 className="text-xl font-bold leading-tight">
                            {cat.name}
                          </h3>
                          <p className="mt-1 text-xs text-white/80">
                            {cat.tagline}
                          </p>
                        </div>
                        {typeof count === "number" && (
                          <span className="shrink-0 rounded-full bg-white/20 px-2.5 py-1 text-xs font-semibold backdrop-blur-sm">
                            {count} {count === 1 ? "item" : "items"}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── EXTRA SECTION 1 (REQUIRED): WHY CHOOSE PIZZAHUB ─────────── */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6"
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-border shadow-xl">
              <SafeImage
                src="/images/chef-oven.jpg"
                alt="Artisan pizza chef baking sourdough pizza in wood-fired oven"
                className="h-full w-full"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6 space-y-6"
          >
            <Badge variant="default">Why Choose PizzaHub?</Badge>
            <h2 className="text-3xl font-bold text-foreground sm:text-4xl">
              Crafted By Local Artisans, Built For Trust
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Every restaurant and menu item on PizzaHub is reviewed before
              going live, so you always know you are ordering fresh, authentic
              quality from kitchens that care.
            </p>

            <div className="grid gap-4 sm:grid-cols-2 pt-2">
              {[
                {
                  icon: ShieldCheck,
                  title: "Admin-Verified Menus",
                  desc: "Every pizza listing is approved before appearing publicly.",
                },
                {
                  icon: Clock,
                  title: "Scheduled Delivery",
                  desc: "Pick your exact delivery date with zero duplicate accidents.",
                },
                {
                  icon: Truck,
                  title: "Live Order Timeline",
                  desc: "Follow every step from Pending to Accepted in your dashboard.",
                },
                {
                  icon: Crown,
                  title: "Boost For Local Shops",
                  desc: "Independent pizzerias grow easily with Stripe-backed Premium plans.",
                },
              ].map((benefit) => (
                <Card key={benefit.title} className="p-4 space-y-2 bg-card/80">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <benefit.icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-foreground">
                    {benefit.title}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {benefit.desc}
                  </p>
                </Card>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── EXTRA SECTION 2: HOW IT WORKS + TESTIMONIALS ────────────── */}
      <section className="border-t border-border/70 bg-secondary/35 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
          <div>
            <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
              <Badge variant="accent">Simple &amp; Fast</Badge>
              <h2 className="text-3xl font-bold text-foreground sm:text-4xl">
                How PizzaHub Works
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  step: "01",
                  icon: MapPin,
                  title: "Discover Nearby Ovens",
                  desc: "Search by craving, filter by category or neighborhood, and sort by price or top ratings.",
                },
                {
                  step: "02",
                  icon: CheckCircle2,
                  title: "Place Your Order",
                  desc: "Pick your delivery date, address, and special crust instructions in one clean checkout form.",
                },
                {
                  step: "03",
                  icon: Flame,
                  title: "Track & Enjoy Hot",
                  desc: "Restaurants confirm directly in real time. Follow the timeline and leave a review after tasting.",
                },
              ].map((item, idx) => (
                <motion.div
                  key={item.step}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  variants={fadeUp}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                >
                  <Card className="relative h-full p-6 space-y-3 overflow-hidden">
                    <span
                      className="absolute right-5 top-3 text-5xl font-extrabold text-primary/10 select-none"
                      style={{ fontFamily: "var(--font-heading)" }}
                    >
                      {item.step}
                    </span>
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                      <item.icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-xl font-semibold text-foreground">
                      {item.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {item.desc}
                    </p>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Testimonials */}
          <div>
            <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
              <h2 className="text-3xl font-bold text-foreground sm:text-4xl">
                Loved By Customers &amp; Chefs
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {TESTIMONIALS.map((t) => (
                <Card key={t.name} className="flex h-full flex-col justify-between p-6 space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm text-foreground/90 leading-relaxed italic">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>
                  <div className="border-t border-border pt-4">
                    <p className="text-sm font-bold text-foreground">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── VENDOR CTA BANNER ───────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary via-[#b92c21] to-[#e06a1d] px-6 py-12 text-center text-white shadow-xl sm:px-12 sm:py-16">
          <div className="mx-auto max-w-2xl space-y-5">
            <Badge className="bg-white/15 text-white border-white/25 backdrop-blur-sm">
              Grow With PizzaHub
            </Badge>
            <h2 className="text-3xl font-bold sm:text-4xl">
              Own a Pizzeria? Start Selling Today.
            </h2>
            <p className="text-white/90 text-sm sm:text-base leading-relaxed">
              Publish up to 3 signature pizzas for free or upgrade to Premium
              for unlimited menu listings, featured homepage placement, and a
              verified Premium badge.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Button
                size="lg"
                className="bg-white text-primary hover:bg-white/90"
                asChild
              >
                <Link href="/sign-up?role=vendor">Create Vendor Account</Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
                asChild
              >
                <Link href="/menu">Browse Live Menu</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
