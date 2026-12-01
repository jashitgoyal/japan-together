# Japan Together (日本旅計画)

**Two travellers. One journey. Everything in place.**

A private, collaborative Japan travel command centre built for two friends planning and executing a ~15-day trip from Mumbai to Japan (March 2027, flexible).

---

## Key Features & Architecture

- **Japanese Editorial Design**: Warm ivory (`#F6F3EC`), paper white (`#FCFBF8`), ink black (`#202321`), deep indigo (`#263957`), vermilion (`#D94B35`), sakura pink (`#E9C6CB`), and moss green (`#7B8A69`), with light theme default + dark mode, `DM Sans`, `DM Serif Display`, and `Noto Sans JP`.
- **100% Open-Source Mapping (`second.md`)**:
  - **Leaflet + React Leaflet** with **OpenStreetMap** raster tiles (`© OpenStreetMap contributors`).
  - Zero Google Maps dependencies or paid API keys.
  - Explicit user-submitted **Nominatim** geocoding via `/api/geocode` (1 req/sec rate limit, server-side `User-Agent`, cached results, plus manual lat/lng fallback).
  - Optional **OSRM** walking/cycling/driving routing via `/api/route` with graceful offline/external fallback.
- **Full Travel Lifecycle Modules**:
  - **Overview**: Live segmented progress bar, document readiness, budget, bookings, weather/sakura status, and collaborator activity.
  - **Itinerary Builder**: Timeline, Calendar, and List views, `dnd-kit` drag-and-drop reordering, multi-version support (`main`, `rainy_day`, `budget`, `optional`, `draft`), conflict detection, and daily daypack checklists.
  - **Transport Centre**: Shinkansen & local transit leg planning, JR Pass vs individual ticket calculator, and official rail links.
  - **Documents & Visa Vault**: Independent per-traveller checklists, private file attachments, and Mumbai Consulate visa links.
  - **Bookings & Ticket Wallet**: Reservation tracking and full-screen mobile ticket wallet.
  - **Budget & Expense Splitting**: INR/JPY dual currency, live/manual exchange rate, Recharts planned vs actual chart, and automatic settlement calculations.
  - **Packing, Shopping, Connectivity & Apps**: Luggage weight tracking, India/Japan shopping lists, eSIM comparison, and per-traveller app setup tracker.
  - **Weather, Sakura & Japan Guide**: JMA historical March climate normals separated from unavailable 2027 forecasts, plus searchable practical guide.
  - **Travel Mode & Emergency Dashboard**: Mobile-first execution view with offline emergency numbers (`110` Police, `119` Fire/Ambulance, Indian Embassy Tokyo).
  - **Offline-First PWA**: IndexedDB workspace persistence (`idb`) + Service Worker + JSON/CSV/Print exports.

---

## Local Setup

1. **Install dependencies**:
   ```bash
   pnpm install
   ```

2. **Configure environment variables**:
   ```bash
   cp .env.example .env.local
   ```
   The app works immediately in offline-first local mode without Supabase credentials. To enable cloud authentication, PostgreSQL persistence, private file storage, and Realtime sync, add your Supabase project URL, anon key, and service-role key to `.env.local`.

3. **Run Supabase migrations & RLS policies** (when using Supabase):
   Execute in your Supabase SQL Editor in order:
   1. `supabase/migrations/0001_initial_schema.sql`
   2. `supabase/policies/rls_policies.sql`
   3. `supabase/seed.sql`

4. **Start development server**:
   ```bash
   pnpm dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Build & Verification

```bash
pnpm build
pnpm lint
```

## Deployment (Vercel + Supabase)

1. Push the repository to GitHub/GitLab.
2. Import the project in Vercel and set the environment variables from `.env.example`.
3. Ensure `SUPABASE_SERVICE_ROLE_KEY` is never prefixed with `NEXT_PUBLIC_`.
4. Deploy.
