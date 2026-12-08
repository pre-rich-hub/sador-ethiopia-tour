import { LoginForm } from '@/components/admin/LoginForm'

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-sand px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-line bg-paper p-8 sm:p-10">
        <span className="kicker text-clay">Sador admin</span>
        <h1 className="mt-3 font-serif text-3xl text-ink">Welcome back</h1>
        <p className="mb-8 mt-2 text-sm text-muted">Sign in to manage tours, bookings and site content.</p>
        <LoginForm />
      </div>
    </main>
  )
}
