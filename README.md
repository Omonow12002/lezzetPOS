# LezzetPOS

Production-ready, tablet-first POS system for restaurants and small markets.

## Features

- **PIN-based staff login** with role-based access (garson, mutfak, restaurant_admin, super_admin)
- **Table management** with visual status indicators and section grouping
- **Fast order workflow** - open table, add products, send to kitchen in under 5 seconds
- **Menu management** with categories, items, modifier groups, allergen info, spice levels
- **Modifier support** - customizable options that appear on kitchen tickets
- **Kitchen display** with realtime order updates and ticket printing
- **Payment system** supporting cash, card, and split payments with partial payment tracking
- **Multi-restaurant support** with data isolation per restaurant
- **Super admin panel** for platform management
- **Daily closing** with printable end-of-day reports
- **Reports** with daily sales charts and top-selling items
- **Realtime sync** across POS tablets, kitchen screens, and admin panels

## Tech Stack

- **Frontend:** React 18 + TypeScript + Vite
- **UI:** Tailwind CSS v4 (tablet-first, touch-optimized)
- **Backend:** Supabase (PostgreSQL, Auth, Realtime, RLS)
- **State:** Zustand (lightweight, fast)
- **Routing:** React Router v6 (HashRouter for stability)

## Setup

### 1. Create a Supabase project

Go to [supabase.com](https://supabase.com) and create a new project.

### 2. Run the database migration

Execute the SQL in `supabase/migrations/001_initial_schema.sql` in your Supabase SQL editor.

### 3. Seed initial data

Execute the SQL in `supabase/seed.sql` to create a demo restaurant, staff, menu, and tables.

### 4. Configure environment

```bash
cp .env.example .env
```

Edit `.env` with your Supabase project URL and anon key.

### 5. Install and run

```bash
npm install
npm run dev
```

### 6. Login

Use the demo PIN codes:
- **1234** - Super Admin
- **1111** - Restaurant Admin
- **2222** - Garson (Waiter)
- **3333** - Mutfak (Kitchen)

## Database Schema

| Table | Purpose |
|-------|---------|
| restaurants | Multi-tenant restaurant records |
| staff | Staff members with PIN login |
| categories | Menu categories per restaurant |
| menu_items | Products with full details |
| modifier_groups | Groups of modifiers |
| modifiers | Individual modifier options |
| menu_item_modifier_groups | M2M linking items to modifier groups |
| tables | Restaurant tables with sections |
| orders | Orders linked to tables |
| order_items | Line items with status tracking |
| order_item_modifiers | Selected modifiers per order item |
| payments | Payment records (cash/card/split) |
| daily_closings | End-of-day summaries |

## Architecture

- **HashRouter** prevents 404 on page refresh
- **Zustand** with persist middleware maintains session across refreshes
- **Realtime subscriptions** for kitchen display sync
- **Polling fallback** ensures data stays fresh even if WebSocket disconnects
- **Optimistic updates** for fast UI response
- **Touch-first design** with large buttons and minimal tap targets

## Performance

- Vite code splitting (vendor, supabase, state chunks)
- Efficient Supabase queries with proper indexes
- Minimal re-renders via Zustand selective subscriptions
- Lazy polling intervals (10-15s) to reduce database load
