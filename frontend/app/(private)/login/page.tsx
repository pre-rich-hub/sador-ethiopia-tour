import type { Metadata } from 'next'
import { Suspense } from 'react'
import { LoginForm } from '@/features/auth/components/login-form'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Admin Login · Sador Ethiopia Tours',
  robots: { index: false, follow: false },
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}
