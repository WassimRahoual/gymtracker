# GymTracker

Full-stack fitness tracking app with role-based access (Admin, Coach, User).

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack) with React 19
- **Language:** JavaScript (no TypeScript)
- **Database:** SQLite via Prisma ORM 7 + `@prisma/adapter-better-sqlite3`
- **Auth:** Custom JWT (jsonwebtoken + bcryptjs) — no NextAuth
- **Styling:** Tailwind CSS 3.4, dark theme, orange primary color
- **Charts:** Recharts 2.12
- **Icons:** lucide-react

## Project Structure

```
src/
  app/
    api/             # API routes (auth, workouts, admin, coach)
    page.js          # Main client component (entire UI, ~685 lines)
    layout.js        # Root layout (server component)
    globals.css      # Tailwind + custom dark theme styles
  lib/
    api.js           # Client-side fetch wrapper with JWT
    auth.js          # Server-side JWT/bcrypt helpers
    prisma.js        # Prisma singleton with better-sqlite3 adapter
  generated/
    prisma/          # Auto-generated Prisma client (do not edit)
prisma/
  schema.prisma      # 4 models: User, Workout, Exercise, Set
  seed.mjs           # Seeds demo users and workouts
prisma.config.mjs    # Prisma 7 config (datasource URL)
src/proxy.js         # Next.js 16 proxy (CORS headers for API routes)
```

## Database Models

- **User** — roles: "ADMIN", "USER", "COACH". Self-referential coach/client relationship via `coachId`
- **Workout** — date stored as `YYYY-MM-DD` string, duration in minutes
- **Exercise** — belongs to Workout, has `muscleGroup` and `order`
- **Set** — belongs to Exercise, has `reps`, `weight` (kg), `order`
- Cascade deletes: User → Workout → Exercise → Set

## Prisma 7 Notes

- Generator: `prisma-client` (not `prisma-client-js`) with output to `src/generated/prisma`
- Datasource URL: configured in `prisma.config.mjs`, not in schema
- Driver adapter: `PrismaBetterSqlite3` required in PrismaClient constructor
- Import path: `@/generated/prisma/client` (via `@` alias) or relative `../src/generated/prisma/client.ts`
- After schema changes: run `npx prisma generate` then `npx prisma db push`

## Commands

```bash
npm run dev          # Start dev server (Turbopack)
npm run build        # Production build (Turbopack)
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to DB
npm run db:seed      # Seed demo data
npm run db:studio    # Open Prisma Studio
npm run setup        # Full setup (install + generate + push + seed)
```

## Key Conventions

- **Language:** All UI text, labels, and error messages are in French
- **Date locale:** `fr-FR` for formatting
- **Auth flow:** JWT stored in `window.__gymToken` (memory only), sent as `Authorization: Bearer` header
- **API responses:** Return `Response.json()` with appropriate status codes
- **Error helpers:** `unauthorized()`, `forbidden()`, `badRequest()` from `src/lib/auth.js`
- **Role checks:** Done at the start of every API handler
- **Route params:** Always `await params` in dynamic route handlers (Next.js 16 requirement)
- **Proxy (formerly middleware):** `src/proxy.js` — renamed from `middleware.js` in Next.js 16
- **Client components:** Use `"use client"` directive; all UI is currently in `page.js`
- **Server components:** `layout.js` — keep metadata and static wrappers here
- **Constants:** `ROLES`, `MUSCLE_GROUPS`, `EXERCISE_LIBRARY` defined in `page.js`
- **Calculations:** `calcVolume(sets)`, `calcMax(sets)`, `calc1RM(weight, reps)` — all in `page.js`

## API Authorization Rules

- **USER:** Can only access own workouts
- **COACH:** Can view own workouts + assigned clients' workouts (read-only)
- **ADMIN:** Full access to all resources, user management

## Environment Variables

```
DATABASE_URL="file:./prisma/dev.db"
JWT_SECRET="<change-in-production>"
```

## Seed Accounts

| Role  | Email                 | Password |
|-------|-----------------------|----------|
| Admin | admin@gymtracker.fr   | admin123 |
| Coach | coach@gymtracker.fr   | coach123 |
| User  | sophie@email.fr       | user123  |
| User  | lucas@email.fr        | user123  |
| User  | emma@email.fr         | user123  |

## Known Architecture Notes

- All UI lives in a single `page.js` client component — `src/components/` exists but is empty
- No test suite exists yet
- No pagination on workout fetching
- JWT is lost on page refresh (stored in memory only)
- No TypeScript — use JSDoc comments for clarity when adding complex logic
- `src/generated/prisma/` is auto-generated — add to `.gitignore` if not already
