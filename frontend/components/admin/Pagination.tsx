import { ChevronLeft, ChevronRight } from 'lucide-react'
import { AdminButton } from './AdminButton'

export function Pagination({
  page,
  pageSize,
  total,
  onChange,
}: {
  page: number
  pageSize: number
  total: number
  onChange: (page: number) => void
}) {
  if (total === 0) return null
  const last = Math.max(1, Math.ceil(total / pageSize))
  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)

  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-sm text-muted">
      <span>
        Showing {from}-{to} of {total}
      </span>
      <div className="flex items-center gap-2">
        <AdminButton
          variant="secondary"
          className="px-4 py-2"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft className="size-4" /> Previous
        </AdminButton>
        <span className="px-2">
          {page} / {last}
        </span>
        <AdminButton
          variant="secondary"
          className="px-4 py-2"
          disabled={page >= last}
          onClick={() => onChange(page + 1)}
          aria-label="Next page"
        >
          Next <ChevronRight className="size-4" />
        </AdminButton>
      </div>
    </div>
  )
}
