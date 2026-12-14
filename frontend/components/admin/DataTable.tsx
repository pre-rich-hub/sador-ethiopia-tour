import type { ReactNode } from 'react'
import { adminImageSrc, asText, formatDate, getCell } from '@/lib/admin/format'
import { cn } from '@/lib/cn'
import type { ResourceColumn } from '@/lib/admin/resources'

export function DataTable<T>({
  rows,
  columns,
  actions,
  rowKey = (row) => String(getCell(row, 'id') ?? ''),
}: {
  rows: T[]
  columns: ResourceColumn[]
  actions?: (row: T) => ReactNode
  rowKey?: (row: T) => string
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-paper">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="bg-sand-deep/60 text-xs uppercase tracking-wider text-muted">
          <tr>
            {columns.map((column) => (
              <th key={column.key} className="whitespace-nowrap px-4 py-3 font-semibold">
                {column.label}
              </th>
            ))}
            {actions && <th className="px-4 py-3 text-right font-semibold">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={rowKey(row) || index} className="border-t border-line align-middle">
              {columns.map((column) => (
                <td key={column.key} className="max-w-xs px-4 py-3 text-ink">
                  <Cell column={column} row={row} />
                </td>
              ))}
              {actions && (
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  {actions(row)}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Cell<T>({ column, row }: { column: ResourceColumn; row: T }) {
  const value = getCell(row, column.key)

  if (column.kind === 'image') {
    return typeof value === 'string' && value ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={adminImageSrc(value)} alt="" className="size-12 rounded-xl border border-line object-cover" />
    ) : (
      <span className="text-muted">—</span>
    )
  }
  if (column.kind === 'date') {
    return <span className="whitespace-nowrap text-muted"><time>{formatDate(value)}</time></span>
  }
  if (column.kind === 'bool') {
    return <span className={cn(value ? 'text-acacia' : 'text-muted')}>{asText(value)}</span>
  }
  return <span className="line-clamp-2">{asText(value)}</span>
}
