import type { ReactNode } from 'react'
import { AlertCircle, Inbox } from 'lucide-react'
import { AdminButton } from './AdminButton'

export function EmptyState({
  title = 'Nothing here yet',
  message,
  action,
}: {
  title?: string
  message: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-sand/50 px-6 py-14 text-center">
      <Inbox className="mb-4 size-8 text-muted" aria-hidden />
      <p className="font-serif text-lg text-ink">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted">{message}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded-2xl border border-clay/25 bg-clay/5 p-8 text-center">
      <AlertCircle className="mx-auto mb-3 size-7 text-clay" aria-hidden />
      <p className="font-serif text-lg text-ink">Could not load this page</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted">{message}</p>
      {onRetry && (
        <AdminButton variant="secondary" className="mt-5" onClick={onRetry}>
          Try again
        </AdminButton>
      )}
    </div>
  )
}

export function LoadingState({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-line bg-paper p-8 text-sm text-muted" role="status">
      <span className="size-4 animate-spin rounded-full border-2 border-sun border-t-transparent" aria-hidden />
      {label}
    </div>
  )
}
