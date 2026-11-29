import { cn } from '@/lib/cn'

const styles: Record<string, string> = {
  Pending: 'bg-amber/20 text-ink',
  Confirmed: 'bg-acacia/15 text-acacia',
  Cancelled: 'bg-clay/15 text-clay',
  Completed: 'bg-ink/10 text-ink-soft',
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        'inline-flex rounded-full px-3 py-1 text-xs font-semibold',
        styles[status] ?? 'bg-sand-deep text-muted',
      )}
    >
      {status}
    </span>
  )
}
