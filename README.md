# The Hideaway Resort & Spa – Website & Admin

**Live:** [thehideawayresortandspaintercontinental.com](https://www.thehideawayresortandspaintercontinental.com/)

Production website and admin dashboard for a resort and spa in Kileleshwa, Nairobi. Guests browse rooms, services, the menu and gallery, then send booking requests; staff manage bookings, accommodation images and promo posters from a secure admin.

## Features
- **Public site:** home, accommodation (with per-room pages), services, gallery, digital menu, games, contact, and legal pages
- **Booking requests** sent to the resort on WhatsApp, with a copy saved to the admin at `/admin/bookings`
- **Admin dashboard** behind authentication (NextAuth, hashed passwords, TOTP two-factor sign-in) for bookings, accommodation images and posters
- **Media** stored in Vercel Blob; data in Postgres through Prisma
- **SEO & PWA basics:** sitemap, robots, web manifest, error and loading states
- **Ops:** CI on every push (lint, typecheck, tests), daily database backups and hourly uptime checks via GitHub Actions, and migrations that must be applied before a deploy can go live

## Tech stack
Next.js (App Router) · React · TypeScript · Tailwind CSS · Prisma · PostgreSQL (Supabase) · NextAuth · Vercel Blob · Vercel · GitHub Actions

---

## Developer guide

### Getting Started

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the site.

The main application lives in `src/app`, with reusable UI in `src/components`.

### Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build   # needs DATABASE_URL / DIRECT_URL
```

The same lint, type and test checks run in GitHub Actions on every push (`.github/workflows/ci.yml`).

### Food & drinks app API

The Hideaway mobile app (separate project, `hideaway-app`) reads the menu and places orders through `/api/app/*`:

- `GET /api/app/menu`: published menu, featured (signature) dishes, ways to receive and pay
- `POST /api/app/orders`: place an order (prices come from the database, never the app)
- `GET /api/app/orders/:id`: progress, for the phone holding the order's token
- `POST /api/app/orders/:id/pay`: resend the M-Pesa prompt
- `POST /api/app/mpesa/callback/:secret`: Safaricom's payment result

Staff work orders at `/admin/orders`, which refreshes itself and chimes for new orders. Rules live in `src/lib/order-rules.ts`, M-Pesa in `src/lib/mpesa.ts`.

Environment variables (M-Pesa is hidden in the app until all of the required ones are set):

| Variable | |
| --- | --- |
| `MPESA_ENV` | `sandbox` (default) or `production` |
| `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET` | From the Daraja app at developer.safaricom.co.ke |
| `MPESA_SHORTCODE` | Paybill number, or for a Till the store (head office) number |
| `MPESA_PASSKEY` | Lipa na M-Pesa Online passkey from Safaricom |
| `MPESA_TILL_NUMBER` | Only for a Till (Buy Goods) |
| `MPESA_CALLBACK_SECRET` | A long random string; makes the callback URL unguessable |
| `SITE_URL` | Public https address of the site, e.g. `https://www.thehideawayresortandspaintercontinental.com` |
| `ORDER_DELIVERY_FEE` | Optional, KSh, default 300 |
| `RESEND_API_KEY` | From resend.com; sends Rewards sign-in codes |
| `EMAIL_FROM` | Sender on a domain verified in Resend, e.g. `The Hideaway <rewards@thehideawayresortandspaintercontinental.com>` |

**Hideaway Rewards** (`src/lib/loyalty.ts`, rates in `src/lib/loyalty-rules.ts`): guests sign in with an emailed six-digit code (10 minutes, 5 tries, 5 codes an hour). They earn 1 point per KSh 100 of food and drinks when staff mark an order **Completed**, and spend points in blocks of 100 (1 point = KSh 1). Points spent on an order that is then cancelled are returned. Staff close an account at a guest's request from `/admin/rewards`, which deletes the email address, points and sign-ins and keeps the orders without them. Without Resend set up, Rewards is off in production; in development the code is written to the server log. Routes: `POST /api/app/rewards/start`, `POST /api/app/rewards/verify`, `GET /api/app/rewards`, `POST /api/app/rewards/signout`.

### Database changes

Schema changes ship as Prisma migrations in `prisma/migrations`. `.env.local` currently points at the **production** database too, so `npm run dev` reads and writes live data. Apply migrations to production, using `.env.prod`, **before** deploying code that depends on them:

`npm run db:migrate` (`prisma migrate dev`) can offer to reset the database, deleting all its data, so `scripts/guard-dev-database.mjs` refuses to run it when `.env.local` points at the same database as `.env.prod`. With both pointing at production (the free plan allows only two active Supabase projects), write migrations with `prisma migrate diff` and apply them with `npm run db:deploy`.

```bash
npm run db:status   # production: see which migrations are pending
npm run db:deploy   # production: apply them
npm run db:deploy:dev   # development database
```

The production database is backed up daily by `.github/workflows/backup.yml`, and the site is checked hourly by `.github/workflows/uptime.yml`.

`npm run db:seed` only creates what is missing, and refuses a hosted database unless given `--allow-remote`. To reset an admin's password, use `npm run admin:reset`; see `scripts/reset-admin-password.ts`.

A production build on Vercel fails if a migration is still pending, which leaves the current site live.

### Environment

See `.env.example` for every variable the app reads.

### Operations

Plan upgrades, dashboard settings and manual steps the code cannot do are tracked in
[`docs/OPERATIONS-CHECKLIST.md`](docs/OPERATIONS-CHECKLIST.md).
