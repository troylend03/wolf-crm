# Wolf Content CRM

## Project Overview
Production-grade content CRM for Wolf Financial. Manages the full guest lifecycle: finding guests, inviting them, scheduling appearances on shows, rating them post-show, and tracking everything.

## Tech Stack
- **Framework:** Next.js 15 (App Router, Server Components, Server Actions)
- **UI:** @base-ui/react + Tailwind CSS v4 (dark theme)
- **Database:** PostgreSQL via Neon (@neondatabase/serverless)
- **ORM:** Drizzle ORM (drizzle-orm + drizzle-kit)
- **Auth:** NextAuth.js v5 (credentials provider)
- **Email:** Resend
- **Icons:** lucide-react
- **Charts:** recharts
- **Date handling:** date-fns
- **Package manager:** pnpm

## Project Structure
```
src/
├── app/
│   ├── (dashboard)/          # Authenticated pages with sidebar layout
│   │   ├── page.tsx          # Dashboard
│   │   ├── calendar/         # Content calendar
│   │   ├── guests/           # Guest CRM list
│   │   │   └── [id]/         # Guest profile
│   │   ├── invites/          # Invite queue
│   │   ├── shows/            # Show management
│   │   ├── analytics/        # Analytics dashboard
│   │   └── settings/         # Settings (templates, QR, accounts)
│   ├── intake/[code]/        # Public QR code intake form (no auth)
│   └── api/                  # API routes
├── components/
│   ├── layout/               # Sidebar, topbar, command palette, notifications
│   ├── calendar/             # Calendar components
│   ├── guests/               # Guest-related components
│   ├── invites/              # Invite components
│   ├── shows/                # Show components
│   ├── analytics/            # Analytics components
│   └── shared/               # Reusable UI components
├── db/
│   ├── schema.ts             # Drizzle schema (10 tables)
│   ├── index.ts              # DB client
│   └── seed.ts               # Demo data seeding
├── lib/
│   ├── utils.ts              # Common utilities
│   ├── x-api.ts              # X/Twitter API wrapper (mock)
│   ├── email.ts              # Resend email wrapper
│   └── scoring.ts            # Guest suggestion scoring algorithm
└── types/
    └── index.ts              # TypeScript types
```

## Database Schema
10 tables: users, shows, guests, content_blocks, invites, appearances, interactions, premium_contacts, notifications, dm_templates

## Key Features
1. **Dashboard** — Stats, needs-attention shows, activity feed
2. **Content Calendar** — Week/month view, content block management
3. **Guest CRM** — Searchable/filterable guest database with lifecycle tracking
4. **Guest Profiles** — Full history, appearances, invites, activity feed
5. **Invite Queue** — Smart guest suggestions with scoring, DM composer
6. **Shows Manager** — Recurring show templates, schedule generation
7. **Post-Show Rating** — Quick emoji-based rating system
8. **QR Code Intake** — Public guest signup forms for events
9. **Analytics** — Funnel, creator scorecards, network growth
10. **Settings** — DM templates, X account management, intake links

## Design System
- Dark theme: bg #0a0a0a, cards #111111, elevated #1a1a1a
- Accent: #0E61FC (Wolf blue)
- Font: Inter
- All styling via Tailwind CSS

## Commands
- `pnpm dev` — Start dev server
- `pnpm build` — Production build
- `pnpm db:push` — Push schema to database
- `pnpm db:seed` — Seed demo data
- `pnpm db:generate` — Generate migrations

## Status
- [x] Project setup and dependencies
- [x] Database schema
- [x] Layout (sidebar, topbar, command palette, notifications)
- [x] Dashboard
- [x] Shows Manager
- [x] Content Calendar
- [x] Guest CRM + Profiles
- [x] Invite Queue + DM Composer
- [x] Analytics Dashboard
- [x] QR Code Intake
- [x] Settings (templates, accounts, QR codes)
- [x] Seed data
- [x] Full build verification — `pnpm build` passes successfully

## File Count
42 TypeScript/TSX source files across the project

## Notes
- X API integration is mocked — swap in real API calls in `src/lib/x-api.ts` once X API access is approved
- All pages use demo/mock data — connect to Neon PostgreSQL by setting `DATABASE_URL` in `.env.local` and running `pnpm db:push && pnpm db:seed`
- The sidebar collapses to icons on desktop (64px), expands on hover to 240px
- CMD+K command palette works globally, keyboard shortcuts (N for new guest, I for invites, / for search)
- Mobile responsive: sidebar becomes hamburger, calendar shows single day, tables become cards
