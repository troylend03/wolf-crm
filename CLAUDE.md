# Wolf Content CRM

## Tech Stack
- **Framework:** Next.js 15 (App Router, server components, server actions)
- **UI:** @base-ui-components/react + Tailwind CSS v4
- **Database:** PostgreSQL via Neon (in-memory mock store for prototype)
- **ORM:** Drizzle ORM (schema defined for production migration)
- **Icons:** Lucide React
- **Date handling:** date-fns
- **Package manager:** pnpm

## Project Structure
- `src/app/` - Next.js App Router pages and server actions
- `src/components/` - React components organized by feature (layout, calendar, guests, invites, shows, analytics, shared, settings, intake)
- `src/db/` - Drizzle schema and database client
- `src/lib/` - Utilities, data store, scoring algorithm, API wrappers (X API, email)
- `src/types/` - TypeScript type definitions

## Key Commands
```bash
pnpm dev          # Start development server
pnpm build        # Production build
pnpm lint         # Run ESLint
```

## Data Layer
The prototype uses an in-memory data store (`src/lib/data.ts`) with realistic seed data including 6 users, 5 shows, 40 guests, 3 weeks of content blocks, invites, appearances, interactions, and notifications.

Server actions in `src/app/actions.ts` provide the mutation/query layer.
The Drizzle schema in `src/db/schema.ts` defines the production database structure (10 tables).

## Design System
- Dark theme with Wolf Financial branding
- Primary blue: #0E61FC
- Backgrounds: #0a0a0a (page), #111111 (cards), #1a1a1a (elevated)
- Font: Inter (via next/font/google)

## Features
- **Dashboard**: Stat cards, needs-attention section, recent activity feed, quick-add guest
- **Calendar**: Week/month view with colored content blocks, detail slide-over panel, inline invite
- **Guest CRM**: Sortable/filterable data table, guest profiles with tabs (overview, history, appearances, invites), pause/edit/invite actions
- **Invite Queue**: Split-view with content blocks and scored guest suggestions, DM composer with template support
- **Shows Manager**: Recurring show templates, schedule generation
- **Analytics**: Lifecycle funnel, creator scorecards, top guests
- **Settings**: DM template management, team overview
- **QR Code Intake**: Public guest submission form with Wolf branding
- **Command Palette**: CMD+K global search
- **Notifications**: Bell icon with popover notification center

## Build Status
- [x] Project initialization
- [x] Database schema (10 tables with Drizzle ORM)
- [x] Layout (sidebar, topbar, command palette, notifications)
- [x] Shared components (avatar, badge, table, rating, tag input)
- [x] In-memory data store with seed data (40 guests, 3 weeks content)
- [x] Dashboard page
- [x] Shows Manager
- [x] Content Calendar (week + month views)
- [x] Guest CRM + Profile pages
- [x] Invite Queue + DM Composer
- [x] Analytics dashboard
- [x] Settings + DM Templates
- [x] QR Code Intake
- [x] Production build verification ✓
