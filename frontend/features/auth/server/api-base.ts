import 'server-only'

// Server-side base URL for the backend. Client components never use this: they
// call relative "/api/v1/..." paths which Next rewrites to the backend (see
// next.config.mjs). A server component (the admin layout guard) has to fetch
// across processes where rewrites do not apply, so this reads the same env var
// the rewrite target uses and applies the same fallback.

const FALLBACK = 'http://localhost:5000'

export function getAdminApiBaseUrl(): string {
  return (process.env.API_UPSTREAM ?? FALLBACK).replace(/\/$/, '')
}
