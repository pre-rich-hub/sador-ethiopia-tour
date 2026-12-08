import type { Metadata } from 'next'
import { DocumentShell } from '@/components/layout/DocumentShell'

// Private route group: the admin and login pages own <html>/<body> through
// DocumentShell (see app/[locale]/layout.tsx). The root app/layout.tsx already
// imports globals.css, so this layout does not import it again.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function PrivateLayout({ children }: { children: React.ReactNode }) {
  return <DocumentShell lang="en">{children}</DocumentShell>
}
