import Link from "next/link";
import { Mail, MapPin, Phone, Instagram, Facebook, Youtube } from "lucide-react";
import { PizzaLogo } from "@/components/shared/pizza-logo";

function XBrandIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <PizzaLogo size="md" />
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              Connecting pizza lovers with neighborhood wood-fired pizzerias.
              Fresh dough, bold toppings, and seamless ordering right to your
              doorstep.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="PizzaHub on X"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-background text-foreground/80 transition-colors hover:border-primary hover:text-primary"
              >
                <XBrandIcon className="h-4 w-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="PizzaHub on Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-background text-foreground/80 transition-colors hover:border-primary hover:text-primary"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="PizzaHub on Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-background text-foreground/80 transition-colors hover:border-primary hover:text-primary"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="PizzaHub on YouTube"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-background text-foreground/80 transition-colors hover:border-primary hover:text-primary"
              >
                <Youtube className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-foreground">
              Explore
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/" className="hover:text-primary transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/menu" className="hover:text-primary transition-colors">
                  Browse Full Menu
                </Link>
              </li>
              <li>
                <Link
                  href="/menu?category=Specialty%20%2F%20Gourmet%20Pizzas"
                  className="hover:text-primary transition-colors"
                >
                  Gourmet Specials
                </Link>
              </li>
              <li>
                <Link
                  href="/menu?category=Vegetarian%20Pizzas"
                  className="hover:text-primary transition-colors"
                >
                  Vegetarian Picks
                </Link>
              </li>
            </ul>
          </div>

          {/* Partner / Account */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-foreground">
              For Partners
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/sign-up" className="hover:text-primary transition-colors">
                  Register Your Pizzeria
                </Link>
              </li>
              <li>
                <Link href="/sign-in" className="hover:text-primary transition-colors">
                  Vendor &amp; Customer Sign In
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/vendor/subscription"
                  className="hover:text-primary transition-colors"
                >
                  Premium Vendor Plan
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/customer/orders"
                  className="hover:text-primary transition-colors"
                >
                  Track an Order
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-foreground">
              Contact Us
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>Road 45, Gulshan 2, Dhaka 1212</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-primary" />
                <span>+880 1700-749921</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-primary" />
                <span>hello@pizzahub.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} PizzaHub. All rights reserved.</p>
          <p>Crafted with fresh ingredients &amp; wood-fired warmth.</p>
        </div>
      </div>
    </footer>
  );
}
