# PizzaHub — Pizza Ordering & Delivery Platform (Client)

A modern, responsive, role-based pizza ordering and delivery web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4**, **ShadCN-style Radix UI components**, **Framer Motion**, **Recharts**, **Better Auth**, and **Sonner**.

## Live Demo & Repositories
- **Live Website:** `https://your-pizzahub-client.vercel.app` *(update after deployment)*
- **Live API Server:** `https://your-pizzahub-server.vercel.app` *(update after deployment)*
- **Client Repository:** `https://github.com/<your-username>/pizzahub-client`
- **Server Repository:** `https://github.com/<your-username>/pizzahub-server`

## Key Features
- **Public Storefront:** Wood-fired pizza Hero Banner, dynamic Featured Menu Items (prioritizing **Premium** vendors), interactive 6-category explorer, *Why Choose PizzaHub?*, *How It Works*, and customer testimonials with smooth Framer Motion animations.
- **Advanced Browse Menu (`/menu`):** Real-time search by name/topping/area, filter by category and location, sorting (`Newest`, `Price: Low to High`, `Price: High to Low`, `Top Rated`), pagination, loading skeletons, and empty states.
- **Private Item Details (`/menu/[id]`):** Multi-image gallery, vendor badge, **Wishlist Favorites**, **Reviews & Ratings**, and direct pizza order form (no Stripe checkout required for customer pizza orders).
- **Better Auth + JWT Session Layer:** Email/password registration (with uppercase/lowercase/6+ char validation), Google OAuth, optional ImgBB profile photo upload, and seamless session reload persistence on private routes via Next.js `/api/*` rewrite proxy.
- **Role-Based Dashboards (Sidebar Layout + Recharts):**
  - **Customer:** Overview charts, My Orders with live **Order Status Timeline** modal & pending cancellation, Saved Favorites, Profile Settings.
  - **Vendor:** Overview analytics & Free plan item quota meter (max 3 active), My Menu Items CRUD & pause/activate toggle, Add Menu Item with required ImgBB upload, Customer Orders accept/reject workflow, Stripe Checkout Premium Subscription & billing history.
  - **Admin:** Platform Overview charts, Manage Users (search, role filter, block/unblock), Manage Menu Items (approve/reject/pause/delete), immutable read-only Transactions ledger.
- **Optional Features Implemented (4/5):**
  1. Reviews and ratings for menu items
  2. Dark / Light mode toggle (`next-themes`)
  3. Order status timeline inside Order Details
  4. Favorites / wishlist for customers

## Tech Stack (NPM Packages)
- `next`, `react`, `react-dom`, `typescript`
- `tailwindcss`, `@tailwindcss/postcss`, `class-variance-authority`, `clsx`, `tailwind-merge`
- `@radix-ui/react-avatar`, `dialog`, `dropdown-menu`, `label`, `progress`, `select`, `separator`, `slot`, `tabs`
- `better-auth` (Auth client)
- `framer-motion` (Smooth animations)
- `recharts` (Dashboard analytics charts)
- `lucide-react` (Icons)
- `next-themes` (Dark / light theme switching)
- `sonner` (Toast notifications)
- `zod`, `react-hook-form`, `@hookform/resolvers`

## Challenge Implementations
- **Advanced Search & Sorting:** The `/menu` page synchronizes `search`, `category`, `location`, `sort` (`newest` / `price_asc` / `price_desc` / `rating`), and `page` with both URL query parameters and the Express API `GET /api/menu-items`.
- **JWT Verification & Reload Persistence:** `AuthProvider` exchanges the Better Auth cookie session via `GET /api/token` for a signed JWT attached as `Authorization: Bearer <token>` on every protected API call. Next.js `rewrites()` proxies `/api/auth/*` and `/api/*` to the backend so reloading any private route never drops cookies or falsely redirects logged-in users.

## Environment Variables
Copy `.env.example` to `.env.local` (never commit `.env*` files):
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_USE_DIRECT_API=false
```

## Installation & Running Locally
```bash
npm install
cp .env.example .env.local
npm run dev
```
Open `http://localhost:3000`. Make sure the **PizzaHub Express API server** is running on `http://localhost:5000`.

## Production Build
```bash
npm run typecheck
npm run build
npm start
```

## Testing Credentials & Stripe Test Card
After running `npm run seed` on the server:
- **Admin:** Configured via server `.env` (`ADMIN_EMAIL` / `ADMIN_PASSWORD`)
- **Vendor (Premium):** `marco@bellanapoli.com` / `Vendor@123Password`
- **Vendor (Free):** `nadia@crustcraft.com` / `Vendor@123Password`
- **Customer:** `ayesha@customer.com` / `Customer@123Password`
- **Stripe Test Card:** `4242 4242 4242 4242` (any future expiry date, any 3-digit CVC)
