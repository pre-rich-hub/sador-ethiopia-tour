import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { hasValidAdminSession } from '@/features/auth/server/session'
import { AdminShell } from '@/features/admin/components/admin-shell'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: {
    default: 'Admin',
    template: '%s | Admin',
  },
  robots: {
    index: false,
    follow: false,
  },
}

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // A visitor without any cookie never reaches this layout (the proxy already
  // sends them to /login), so a failed guard here means the cookie is stale or
  // invalid. Redirect with the expiry flag so /login renders instead of the
  // proxy bouncing the lingering cookie back to /admin in a loop.
  if (!(await hasValidAdminSession())) redirect('/login?session=expired')
  return <AdminShell>{children}</AdminShell>
}
