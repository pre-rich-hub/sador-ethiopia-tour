import type { Metadata } from 'next'
import { DocumentShell } from '@/components/layout/DocumentShell'
import { AdminShell } from '@/components/admin/AdminShell'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Admin · Sador Ethiopia Tours',
  robots: { index: false, follow: false },
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <DocumentShell lang="en">
      <AdminShell>{children}</AdminShell>
    </DocumentShell>
  )
}
