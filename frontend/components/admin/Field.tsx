'use client'

import { cn } from '@/lib/cn'
import type { FieldOption } from '@/lib/admin/resources'

export type FieldValue = string | boolean

export function Field({
  name,
  label,
  type = 'text',
  value,
  onChange,
  onCheckedChange,
  options = [],
  placeholder,
  help,
  error,
  required = false,
  rows = 5,
}: {
  name: string
  label: string
  type?: 'text' | 'email' | 'password' | 'textarea' | 'number' | 'select' | 'checkbox' | 'lines' | 'url'
  value: string | boolean
  onChange?: (value: string) => void
  onCheckedChange?: (value: boolean) => void
  options?: FieldOption[]
  placeholder?: string
  help?: string
  error?: string
  required?: boolean
  rows?: number
}) {
  const id = `field-${name}`
  const labelText = (
    <label htmlFor={id} className="kicker text-muted">
      {label}{required && <span className="text-clay">*</span>}
    </label>
  )

  if (type === 'checkbox') {
    return (
      <div className="rounded-2xl border border-line bg-sand/40 px-4 py-3">
        <label htmlFor={id} className="flex cursor-pointer items-center gap-3 text-sm text-ink">
          <input
            id={id}
            name={name}
            type="checkbox"
            checked={Boolean(value)}
            onChange={(event) => onCheckedChange?.(event.target.checked)}
            className="size-4 accent-[var(--sun)]"
          />
          {label}
        </label>
        {help && <p className="mt-2 text-xs text-muted">{help}</p>}
        {error && <p className="mt-2 text-xs text-clay">{error}</p>}
      </div>
    )
  }

  const inputClass = cn('field mt-2', error && 'border-clay')

  return (
    <div>
      {labelText}
      {type === 'textarea' || type === 'lines' ? (
        <textarea
          id={id}
          name={name}
          className={cn(inputClass, 'min-h-32 resize-y')}
          value={String(value ?? '')}
          rows={rows}
          placeholder={placeholder}
          onChange={(event) => onChange?.(event.target.value)}
        />
      ) : type === 'select' ? (
        <select
          id={id}
          name={name}
          className={inputClass}
          value={String(value ?? '')}
          onChange={(event) => onChange?.(event.target.value)}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          name={name}
          type={type === 'number' ? 'number' : type === 'url' ? 'url' : type === 'email' ? 'email' : type === 'password' ? 'password' : 'text'}
          className={inputClass}
          value={String(value ?? '')}
          placeholder={placeholder}
          onChange={(event) => onChange?.(event.target.value)}
        />
      )}
      {help && <p className="mt-2 text-xs text-muted">{help}</p>}
      {error && <p className="mt-2 text-xs text-clay">{error}</p>}
    </div>
  )
}
