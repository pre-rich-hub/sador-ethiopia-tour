# Sador Ethiopia Tours — Backend

Express + TypeScript + Prisma API for the Sador Ethiopia Tours site. Covers the
admin back office, the public read API, auth, media uploads, and the enquiry and
newsletter endpoints. The AI assistant from the source template is not included.

## Stack

- Express 4
- TypeScript (tsx for dev)
- Prisma + PostgreSQL (Neon)
- Zod validation
- Pino logging

## Quick Start

```bash
pnpm install
cp .env.example .env
# Fill in DATABASE_URL, DIRECT_URL and JWT_SECRET
pnpm prisma:migrate
pnpm seed:admin
pnpm dev
```

`DATABASE_URL` should be the Neon `-pooler` endpoint. `DIRECT_URL` is the direct
endpoint, used for migrations and seeds. Add `connect_timeout=30` to both: Neon
suspends idle computes and the first query after a wake needs the extra wait.

## What's Included

```
src/
  config/
    env.ts              # Zod-validated env vars with boot checks
    database.ts         # Prisma client
    pino.ts             # Logger with redaction
  middleware/
    auth.middleware.ts  # JWT cookie auth for admin routes
    error.middleware.ts # Error -> JSON response mapping
    rate-limit.middleware.ts
    logging.middleware.ts
    validate.middleware.ts
    upload.middleware.ts
  modules/
    admin/              # Dashboard, tours, destinations, categories, gallery,
                        # blog, testimonials, bookings, contacts, subscribers,
                        # layover packages, site settings
    public/             # Read-only catalog plus contact and newsletter forms
    media/              # Local or database-backed uploads
    auth/               # Login, logout, session
    health/
    site-settings/
  services/
    email.service.ts    # SMTP + Resend transport
    file.service.ts     # Normalizes stored paths before delete
    storage/            # Local disk or database-backed media
  utils/
    api-response.ts     # ok() / fail() consistent responses
  app.ts
  server.ts
  routes.ts
api/
  index.ts              # Vercel function entry (imports the app)
prisma/
  schema.prisma         # Catalog, admin, layover, site settings, media models
scripts/
  seed-admin.ts         # Creates or updates the admin account
```

## Admin and Public API

The admin router (`/api/v1/admin`, JWT cookie auth) covers the whole back office:

| Area | Endpoints |
|------|-----------|
| Dashboard | `GET /dashboard/stats` returns totals, a 30-day booking trend, and the top five tours |
| Tours | CRUD with tour-detail fields, category links, photo gallery and a footer CTA image |
| Destinations | CRUD with region, teaser, intro, best time, duration and highlights |
| Gallery | Upload, edit caption/location, reorder (cover photo is the lowest `sortOrder`) |
| Blog | CRUD with author, role, read time, featured flag and publish dates |
| Testimonials | CRUD with platform, rating, image and review date |
| Layover packages | CRUD with ordered itinerary and includes lists |
| Site settings | Replace page images per slot, edit footer text, toggle site options |
| Bookings, contacts, subscribers, categories | List, update status, delete |

The public router is mounted last at `/api/v1`: `GET /tours`, `/tours/slug/:slug`,
`/destinations`, `/gallery`, `/blog`, `/testimonials`, `/layover-packages`,
`/site-settings`, plus `POST /contact` and `POST /subscribe`. Public paths are
registered after the admin and auth routers so they cannot shadow them.

## Schema Notes

The schema has travel-domain models (Tour, Destination, Gallery, Booking,
LayoverPackage) plus the generic admin/contact/blog/testimonial/site-settings
and media models. The website currently reads its content from static files in
`frontend/content`, so this API is not yet consumed by the frontend. When the
frontend moves to the API, reconcile the model fields with the richer content
shape (structured itinerary steps, price tiers, photo galleries, regions).

Two cross-origin details will matter at that point. Helmet sends
`Cross-Origin-Resource-Policy: same-origin`, which blocks `<img>` loads from a
different origin, and the admin cookie is `SameSite=Lax`, which is not sent on
cross-site requests. Either serve the API and site from the same site, or proxy
`/api` through Next, or set CORP to cross-origin and the cookie to
`SameSite=None; Secure` with `PUBLIC_FILE_BASE_URL` pointing at the API origin.

## Scripts

| Command | What it does |
|---------|--------------|
| `pnpm dev` | Start with tsx watch |
| `pnpm build` | Type-check and emit to `dist/` |
| `pnpm typecheck` | Check `src/` and the Vercel entry |
| `pnpm test` | Run the unit suite |
| `pnpm prisma:migrate` | Run migrations in development |
| `pnpm prisma:deploy` | Apply migrations in production |
| `pnpm seed:admin` | Create or update the admin user |

## Deploying to Vercel

Set the project root to this directory. `vercel.json` routes every request to
`api/index.ts`, which exports the Express app; Vercel's build runs
`vercel-build` (`prisma generate && tsc`) first. Set the same env vars as
`.env`, plus `NODE_ENV=production` and `COOKIE_SECURE=true`.

## Conventions

- Files stay under 300 lines
- Type hints everywhere
- Boot checks warn and disable a half-configured feature instead of crashing
- No secrets in code, ever
- Commit in small, atomic pieces
