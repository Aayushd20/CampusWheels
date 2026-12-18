# CampusWheels — Campus Marketplace

A vibrant, light-themed student Campus Marketplace built with **React + TypeScript + Vite + Tailwind CSS** and **Supabase** (Auth, Postgres + RLS, Realtime Chat, Storage), with a built-in **Interactive Demo Mode** fallback so you can test every feature immediately before configuring Supabase keys.

## Features

- **College Email Auth Gate**: Restricts signup & login to verified academic email domains (`.edu`, `.ac.in`, `.edu.in`, `.edu.au`, `.ac.uk`, or custom via `VITE_ALLOWED_EMAIL_DOMAINS`), enforced both in the UI and via a Postgres trigger on `auth.users`.
- **Item Posting & Photo Storage**: Post items with title, price, category, condition, campus meetup spot, description, and up to 5 photos (uploaded to Supabase Storage bucket `listing-images`).
- **Home Feed, Detail Pages & Search Filters**: Live keyword search, colorful category chips, min/max price filter + quick presets, condition filter, sort order, sold-item toggle, and multi-photo detail pages.
- **Real-Time Buyer-Seller Chat & Inbox**: Instant messaging synced via Supabase Realtime (`postgres_changes`), unread counters, quick-reply chips, and listing context cards.
- **Wishlist & Listing Management**: Save favorites, mark items as Sold / Relist, edit listings, or delete them from My Listings or the item detail page.
- **Admin Safety Panel**: Review student-reported spam listings, remove spam posts, and block/unblock abusive users (blocked users are prevented from posting, chatting, or signing in via RLS).

## Quick Start (Local Demo Mode)

```bash
npm install
npm run dev
```

When `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are blank, the app runs in **Interactive Demo Mode** using `localStorage` + `BroadcastChannel` (including multi-tab real-time chat and a persona switcher for Student Buyer, Student Seller, and Campus Admin).

## Connecting Live Supabase

1. Create a new project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase Dashboard and run [`supabase/schema.sql`](supabase/schema.sql).
3. Copy `.env.example` to `.env` and fill in your `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. To grant admin access to a registered user, run in SQL Editor:
   ```sql
   update public.profiles set is_admin = true where email = 'your.admin@university.edu';
   ```
5. Restart `npm run dev`.
