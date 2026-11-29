import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export function Card({
  children,
  className,
  title,
  description,
}: {
  children: ReactNode
  className?: string
  title?: string
  description?: string
}) {
  return (
    <section className={cn('rounded-3xl border border-line bg-paper p-6', className)}>
      {(title || description) && (
        <div className="mb-5">
          {title && <h2 className="font-serif text-xl text-ink">{title}</h2>}
          {description && <p className="mt-1 text-sm text-muted">{description}</p>}
        </div>
      )}
      {children}
    </section>
  )
}
