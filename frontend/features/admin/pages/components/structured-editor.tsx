'use client'

import { adminInputClass, adminLabelClass, adminSecondaryButtonClass } from '@/features/admin/components/admin-primitives'

// A small recursive editor: it walks the shape of the page copy and renders an
// input per value. Strings become inputs or textareas, string lists become
// repeatable textareas, and arrays of objects become repeatable groups. Fields
// named "image" are treated as image keys. No per-page code is needed.

type Json = unknown

function humanize(key: string): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/^./, (letter) => letter.toUpperCase())
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function getAtPath(root: unknown, path: string[]): unknown {
  return path.reduce<unknown>((current, key) => {
    if (isPlainObject(current)) return current[key]
    if (Array.isArray(current)) return current[Number(key)]
    return undefined
  }, root)
}

export function StructuredEditor({
  value,
  onChange,
  original,
}: {
  value: unknown
  onChange: (value: unknown) => void
  original: unknown
}) {
  return <Node label="" value={value} path={[]} template={original} onChange={onChange} />
}

function Node({
  label,
  value,
  path,
  template,
  onChange,
}: {
  label: string
  value: Json
  path: string[]
  template: unknown
  onChange: (value: unknown) => void
}) {
  const lastKey = path[path.length - 1]

  // A partner company is the one nullable object: allow adding and removing it.
  if (lastKey === 'company') {
    return <CompanyField label={label} value={value} onChange={onChange} />
  }

  if (Array.isArray(value)) {
    return (
      <ListField label={label} value={value} path={path} template={template} onChange={onChange} />
    )
  }

  if (isPlainObject(value)) {
    return (
      <fieldset className="rounded-lg border border-border bg-background/40 p-4">
        {label && (
          <legend className="px-1 text-sm font-semibold text-foreground">{label}</legend>
        )}
        <div className="space-y-4">
          {Object.entries(value).map(([key, child]) => (
            <Node
              key={key}
              label={humanize(key)}
              value={child}
              path={[...path, key]}
              template={getAtPath(template, [key])}
              onChange={(next) => onChange({ ...value, [key]: next })}
            />
          ))}
        </div>
      </fieldset>
    )
  }

  if (typeof value === 'string') {
    return <StringField label={label} value={value} isImage={lastKey === 'image'} template={template} onChange={onChange} />
  }

  // Nothing else appears in page copy; show it read-only rather than guess.
  return (
    <div>
      <span className={adminLabelClass}>{label}</span>
      <p className="text-sm text-muted-foreground">{String(value)}</p>
    </div>
  )
}

function StringField({
  label,
  value,
  isImage,
  template,
  onChange,
}: {
  label: string
  value: string
  isImage?: boolean
  template: unknown
  onChange: (value: unknown) => void
}) {
  const templateText = typeof template === 'string' ? template : value
  const long = templateText.length > 80 || templateText.includes('\n')

  return (
    <div>
      {label && <span className={adminLabelClass}>{label}</span>}
      {isImage ? (
        <input
          className={`${adminInputClass} font-mono`}
          value={value}
          placeholder="image-key or image URL"
          onChange={(event) => onChange(event.target.value)}
        />
      ) : long ? (
        <textarea
          className={adminInputClass}
          rows={Math.min(10, Math.max(3, Math.ceil(templateText.length / 90)))}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          className={adminInputClass}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </div>
  )
}

function ListField({
  label,
  value,
  path,
  template,
  onChange,
}: {
  label: string
  value: unknown[]
  path: string[]
  template: unknown
  onChange: (value: unknown) => void
}) {
  const templateList = Array.isArray(template) ? template : []
  // When the list is empty, fall back to the original item kind so "Add item"
  // still creates the right shape.
  const stringItems =
    value.length > 0
      ? value.every((item) => typeof item === 'string')
      : templateList.every((item) => typeof item === 'string')
  const templateItem = value.length ? value[value.length - 1] : templateList[0]

  function add() {
    if (stringItems) {
      onChange([...value, ''])
    } else {
      const seed = templateItem ?? templateList[0]
      onChange([...value, isPlainObject(seed) ? clone(seed) : {}])
    }
  }

  function remove(index: number) {
    onChange(value.filter((_, current) => current !== index))
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className={adminLabelClass}>{label}</span>
        <button type="button" className={`${adminSecondaryButtonClass} !px-3 !py-1.5`} onClick={add}>
          Add item
        </button>
      </div>
      <div className="space-y-3">
        {value.map((item, index) => (
          <div key={index} className="rounded-lg border border-border bg-card p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {label} {index + 1}
              </span>
              <button
                type="button"
                className="text-xs font-medium text-destructive hover:underline"
                onClick={() => remove(index)}
              >
                Remove
              </button>
            </div>
            <Node
              label=""
              value={item}
              path={[...path, String(index)]}
              template={templateList[index] ?? templateItem}
              onChange={(next) => onChange(value.map((entry, current) => (current === index ? next : entry)))}
            />
          </div>
        ))}
        {value.length === 0 && (
          <p className="text-sm text-muted-foreground">No items yet. Use “Add item”.</p>
        )}
      </div>
    </div>
  )
}

function CompanyField({
  label,
  value,
  onChange,
}: {
  label: string
  value: unknown
  onChange: (value: unknown) => void
}) {
  if (!isPlainObject(value)) {
    return (
      <div>
        <span className={adminLabelClass}>{label}</span>
        <div className="flex items-center gap-3">
          <p className="text-sm text-muted-foreground">No company linked.</p>
          <button
            type="button"
            className={`${adminSecondaryButtonClass} !px-3 !py-1.5`}
            onClick={() => onChange({ name: '', href: '' })}
          >
            Add company
          </button>
        </div>
      </div>
    )
  }

  return (
    <fieldset className="rounded-lg border border-border bg-background/40 p-4">
      <div className="mb-3 flex items-center justify-between">
        <legend className="px-1 text-sm font-semibold text-foreground">{label}</legend>
        <button
          type="button"
          className="text-xs font-medium text-destructive hover:underline"
          onClick={() => onChange(null)}
        >
          Remove company
        </button>
      </div>
      <div className="space-y-4">
        <div>
          <span className={adminLabelClass}>Name</span>
          <input
            className={adminInputClass}
            value={String(value.name ?? '')}
            onChange={(event) => onChange({ ...value, name: event.target.value })}
          />
        </div>
        <div>
          <span className={adminLabelClass}>Href</span>
          <input
            className={`${adminInputClass} font-mono`}
            value={String(value.href ?? '')}
            placeholder="https://example.com"
            onChange={(event) => onChange({ ...value, href: event.target.value })}
          />
        </div>
      </div>
    </fieldset>
  )
}
