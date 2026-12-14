'use client'

import { ImagePlus } from 'lucide-react'
import { cn } from '@/lib/cn'
import { adminImageSrc } from '@/lib/admin/format'

export function ImageField({
  name,
  label,
  value,
  onChange,
  error,
  required = false,
  help,
}: {
  name: string
  label: string
  value: string | null
  onChange: (file: File | null) => void
  error?: string
  required?: boolean
  help?: string
}) {
  return (
    <div>
      <span className="kicker text-muted">{label}{required && <span className="text-clay">*</span>}</span>
      <div className="mt-2 flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-sand/40 p-4">
        <label
          htmlFor={`image-${name}`}
          className="flex cursor-pointer items-center gap-2 rounded-full border border-ink/20 bg-paper px-4 py-2 text-sm font-semibold text-ink hover:border-ink"
        >
          <ImagePlus className="size-4" aria-hidden />
          Choose image
          <input
            id={`image-${name}`}
            name={name}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="sr-only"
            onChange={(event) => onChange(event.target.files?.[0] ?? null)}
          />
        </label>
        {value && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={adminImageSrc(value)} alt="Current" className="size-16 rounded-xl border border-line object-cover" />
        )}
        <span className={cn('text-xs', error ? 'text-clay' : 'text-muted')}>
          {error ?? 'JPG, PNG, WebP or AVIF, up to 4 MB'}
        </span>
      </div>
      {help && <p className="mt-2 text-xs text-muted">{help}</p>}
    </div>
  )
}
