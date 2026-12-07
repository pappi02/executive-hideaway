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

### Database changes

Schema changes ship as Prisma migrations in `prisma/migrations`. `.env.local` points at a separate development database, so `npm run dev` and `npm run db:migrate` can't touch live data. Apply migrations to production, using `.env.prod`, **before** deploying code that depends on them:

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
