# lezzetPOS

Production-ready, tablet-first POS system for restaurants, cafes, and small markets.

## Tech Stack

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript
- **Backend:** Next.js Server Actions, Supabase (PostgreSQL)
- **State:** Zustand
- **UI:** Tailwind CSS (tablet-first, touch-optimized)
- **Auth:** Custom PIN-based JWT sessions (jose)
- **Realtime:** Supabase Realtime + polling fallback

## Features

- **PIN-based staff login** with role-based access (garson, mutfak, restoran_admin)
- **Table management** with visual grid and real-time status
- **Order management** with modifiers, notes, and kitchen integration
- **Menu management** with categories, allergens, spice levels, portions, and modifier groups
- **Kitchen display** with order queue, item status tracking, and wait timers
- **Payment system** with cash/card support, split payments, and partial payments
- **Daily closing** with sales summary and print support
- **Reports** with daily breakdowns and history
- **Multi-restaurant** support with data isolation
- **Super admin panel** for platform management
- **Thermal printer** ready kitchen tickets

## Setup

### 1. Supabase Project

Create a Supabase project at [supabase.com](https://supabase.com) and run the migration files:

```bash
# Run in order in the Supabase SQL editor
supabase/migrations/001_initial_schema.sql
supabase/migrations/002_auth_functions.sql
```

### 2. Environment Variables

Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

```bash
cp .env.example .env.local
```

Required variables:
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anon key
- `SUPABASE_SERVICE_ROLE_KEY` - Your Supabase service role key
- `SESSION_SECRET` - Random 32+ character string for JWT signing

### 3. Install & Run

```bash
npm install
npm run dev
```

### 4. First Login

1. Log in as super admin at `/super-admin/login` (default: admin@lezzetpos.com / admin123)
2. Create a restaurant
3. Create a restaurant admin staff member with a PIN
4. Log in at `/login` with the restaurant and PIN

## Project Structure

```
src/
├── app/
│   ├── actions/         # Server actions (auth, orders, payments, menu, etc.)
│   ├── admin/           # Restaurant admin panel
│   ├── kitchen/         # Kitchen display system
│   ├── login/           # Staff PIN login
│   ├── pos/             # POS interface (tables, orders, payments)
│   └── super-admin/     # Platform super admin
├── components/
│   ├── admin/           # Admin panel components
│   ├── kitchen/         # Kitchen display components
│   ├── pos/             # POS components (table grid, menu, cart, orders)
│   ├── super-admin/     # Super admin components
│   └── ui/              # Shared UI components (Modal, Badge, Spinner, etc.)
├── lib/
│   ├── supabase/        # Supabase client configuration
│   ├── store/           # Zustand state stores
│   ├── auth.ts          # JWT session management
│   └── utils.ts         # Formatting utilities and labels
├── types/               # TypeScript type definitions
└── middleware.ts         # Route protection middleware
```

## Database Schema

15 tables with full multi-tenancy support:

- `restaurants` - Multi-restaurant root table
- `super_admins` - Platform administrators
- `staff` - Restaurant staff with PIN authentication
- `categories` - Menu categories per restaurant
- `menu_items` - Products with full metadata
- `modifier_groups` - Modifier group definitions
- `modifiers` - Individual modifier options
- `menu_item_modifier_groups` - Menu item to modifier group links
- `tables` - Restaurant table layout
- `orders` - Order records
- `order_items` - Order line items with status tracking
- `order_item_modifiers` - Selected modifiers per order item
- `payments` - Payment records (cash/card)
- `daily_closings` - End-of-day reports

## Key Workflows

### Table Service (target: under 5 seconds)
1. Tap table from grid
2. Tap menu item (and modifiers if any)
3. Tap "Mutfağa Gönder"

### Payment
1. From order view, tap "Ödeme Al"
2. Select method (Nakit/Kart)
3. Enter amount or use quick buttons
4. Process payment (supports partial/split)

### Kitchen
1. Orders appear automatically on kitchen screen
2. Tap item to mark "Hazırlanıyor"
3. Tap "HAZIR" when order is complete

## License

Private - All rights reserved.
