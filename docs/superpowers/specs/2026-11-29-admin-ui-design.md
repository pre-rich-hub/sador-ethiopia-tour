# Admin UI inside the Sador frontend

- date: 2026-11-29
- status: Accepted
- route: implementation
- depth: review
- confidence: high

## Context

The backend at `backend/` is an Express JSON API with no HTML views, no template
engine, and no admin assets. The frontend at `frontend/` is a statically
generated Next.js site with no admin pages and no API client. The admin module
already exposes roughly 56 endpoints behind a JWT cookie session. This spec
covers adding a working admin UI to the frontend that reuses the public site's
design system.

This reverses the earlier decision that the frontend stays static and does not
consume the API. That decision is superseded for admin routes only. Public pages
remain statically generated.

## Decisions

- The admin lives in the frontend at `/admin`, not in a new app and not in the
  Express service.
- It covers all backend admin areas in the first version, using shared list and
  form components.
- It reuses the actual design system, not a lookalike palette.
- Browser fetch through a Next rewrite is the only data path. No Server
  Actions, no new API dependencies.

## Architecture

`frontend/next.config.mjs` gains two rewrites. `/api/:path*` and `/assets/:path*`
both proxy to `API_UPSTREAM`, defaulting to `http://localhost:5000`. Same-origin
routing means the `admin_session` cookie flows without SameSite changes and
Helmet's `Cross-Origin-Resource-Policy` no longer blocks uploaded images. The
public site has no `public/assets`, so the assets rewrite does not shadow local
files.

`frontend/proxy.ts` becomes a dispatcher. Paths under `/admin` get a cookie
presence check and redirect between `/admin/login` and `/admin`. All other
paths go to the existing next-intl middleware untouched. The matcher stays as
it is because the dispatcher handles admin before next-intl runs.

`frontend/app/admin/layout.tsx` provides the admin document and shell. It reuses
`DocumentShell` for the exact font variables, sets `dynamic = 'force-dynamic'`,
and renders a sidebar and topbar instead of the public Header and Footer. Admin
is English only. Public pages keep all five locales.

`frontend/.env.example` documents `API_UPSTREAM` and `ADMIN_COOKIE_NAME`, both
with defaults, so local development works without extra setup.

Routes:

- `/admin/login`
- `/admin` dashboard
- `/admin/<resource>` list
- `/admin/<resource>/new` create
- `/admin/<resource>/[id]` edit

## UI

New components live in `frontend/components/admin/`: `AdminShell`,
`PageHeader`, `Card`, `DataTable`, `Pagination`, `StatusBadge`, `ConfirmDialog`,
`Toast`, `EmptyState`, `Field`, `ImageField`, and `AdminButton`.

They use the tokens already in `globals.css` (`sand`, `paper`, `ink`,
`ink-soft`, `muted`, `line`, `sun`, `clay`, `acacia`), the `.field` and `.kicker`
utilities, and the existing `cn` helper. Headings use Fraunces through
`font-serif`; UI text uses Inter through `font-sans`. Actions reuse the pill
shape from `ButtonLink`. There is no dark mode, matching the public site.

The sidebar uses `bg-ink` with sand text and a sun active item, mirroring the
public site's dark hero sections. The content area sits on `bg-sand` with paper
cards and thin `line` borders. The sidebar collapses on small screens and
tables scroll horizontally. Reduced-motion rules from `globals.css` still
apply. No new runtime dependencies; lucide-react is already installed.

Every shared component stays under 300 lines. Specialty screens compose shared
pieces instead of copying markup.

## Data layer

`frontend/lib/admin/api.ts` exports a typed `apiFetch` wrapper. It prefixes
`/api/v1`, sends `credentials: 'same-origin'`, omits `Content-Type` for
`FormData`, unwraps `{ success, message, data }` on success, and throws an
`ApiError` carrying the message and field errors otherwise. A 401 response
sends the browser to `/admin/login`. Resource types live in
`frontend/lib/admin/types.ts`. Each resource gets a small config object
describing its endpoint, columns, fields, and labels.

Exact endpoint paths and request shapes come from the route files under
`backend/src/modules/admin/` and `backend/src/modules/auth/`. The
implementation must read those files rather than guess.

## Coverage

- Dashboard: stats from `GET /dashboard/stats`.
- Tours: list, create, edit, delete, plus blocked date add and remove.
- Destinations: list, create, edit, delete.
- Categories: list, create, edit, delete.
- Gallery: list, upload, edit, delete, reorder.
- Blog: post list and form, category list and form.
- Testimonials: list, create, edit, delete.
- Bookings: list, detail, status update, delete.
- Contacts: list, detail, reply, delete.
- Subscribers: list, delete.
- Layover packages: list, create, edit, delete.
- Site settings: image slots, footer, and options.
- Account: profile update and password change through the auth endpoints.

Login posts to `/api/v1/auth/login`. Logout posts to `/api/v1/auth/logout` and
returns to login. The backend remains the only authority for authentication;
the middleware cookie check is a UX redirect, not a security boundary.

## Verification

- `npm run typecheck` and `npm run build` in `frontend/`.
- `pnpm typecheck` and `pnpm test` in `backend/` to confirm nothing broke.
- Smoke check with both services running: unauthenticated `/admin` redirects to
  login, login through the proxy sets the cookie, `/admin` then loads, and an
  admin list request through `/api/v1` returns data.

## Non-goals

- No changes to the public pages or their content model.
- No client-side consumption of the public API by the public site.
- No new React or form libraries.
- No rewrite of backend validation or response shapes.

## Revisit

If the public site later reads content from the API, review the proxy config and
cookie domain together, and reconcile the backend schema with the richer
content shape in `frontend/content`.
