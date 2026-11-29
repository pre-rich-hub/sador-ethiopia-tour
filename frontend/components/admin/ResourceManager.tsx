'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Pencil, Plus, Trash2 } from 'lucide-react'
import { apiFetch, errorMessage } from '@/lib/admin/api'
import { getCell } from '@/lib/admin/format'
import type { FieldOption, ResourceConfig, ResourceField } from '@/lib/admin/resources'
import { AdminButton, adminButtonClass } from './AdminButton'
import { Card } from './Card'
import { ConfirmDialog } from './ConfirmDialog'
import { DataTable } from './DataTable'
import { EmptyState, ErrorState, LoadingState } from './EmptyState'
import { PageHeader } from './PageHeader'
import { Pagination } from './Pagination'
import { useToast } from './Toast'
import { FormFields, type FormValues } from './FormFields'

type Row = { id: number }
type Props<T extends Row> = { config: ResourceConfig; mode?: 'list' | 'form'; id?: string }

export function ResourceManager<T extends Row>({ config, mode = 'list', id }: Props<T>) {
  return mode === 'form'
    ? <ResourceForm config={config} id={id} />
    : <ResourceList<T> config={config} />
}

function ResourceList<T extends Row>({ config }: { config: ResourceConfig }) {
  const { notify } = useToast()
  const [rows, setRows] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [pending, setPending] = useState<T | null>(null)
  const [busy, setBusy] = useState(false)
  const pageSize = 10

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setRows(await apiFetch<T[]>(config.endpoint))
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      setLoading(false)
    }
  }, [config.endpoint])

  useEffect(() => { void load() }, [load])

  async function remove() {
    if (!pending) return
    setBusy(true)
    try {
      await apiFetch<null>(`${config.endpoint}/${pending.id}`, { method: 'DELETE' })
      const remaining = rows.filter((row) => row.id !== pending.id)
      setRows(remaining)
      setPage((current) => Math.min(current, Math.max(1, Math.ceil(remaining.length / pageSize))))
      notify(`${config.singular} deleted`)
      setPending(null)
    } catch (cause) {
      notify(errorMessage(cause), 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader
        title={config.title}
        description={`Manage ${config.title.toLowerCase()} for the public website.`}
        actions={config.canCreate && (
          <Link href={`/admin/${config.key}/new`} className={adminButtonClass()}>
            <Plus className="size-4" /> Add {config.singular}
          </Link>
        )}
      />
      {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={() => void load()} /> : (
        rows.length === 0 ? <EmptyState message={config.empty} /> : (
          <Card className="p-0 sm:p-0">
            <DataTable
              rows={rows.slice((page - 1) * pageSize, page * pageSize)}
              columns={config.columns}
              actions={(row) => (
                <span className="inline-flex gap-2">
                  {config.canEdit && (
                    <Link href={`/admin/${config.key}/${row.id}`} className="rounded-full p-2 text-muted hover:bg-sand-deep hover:text-ink" aria-label="Edit">
                      <Pencil className="size-4" />
                    </Link>
                  )}
                  {config.canDelete && (
                    <button type="button" onClick={() => setPending(row)} className="rounded-full p-2 text-muted hover:bg-clay/10 hover:text-clay" aria-label="Delete">
                      <Trash2 className="size-4" />
                    </button>
                  )}
                </span>
              )}
            />
            <div className="px-4 pb-4 sm:px-6 sm:pb-6">
              <Pagination page={page} pageSize={pageSize} total={rows.length} onChange={setPage} />
            </div>
          </Card>
        )
      )}
      <ConfirmDialog
        open={Boolean(pending)}
        title={`Delete ${config.singular}?`}
        message="This cannot be undone."
        busy={busy}
        onConfirm={() => void remove()}
        onCancel={() => setPending(null)}
      />
    </>
  )
}

function initialValues(fields: ResourceField[]): FormValues {
  return Object.fromEntries(fields.map((field) => [field.name, field.type === 'checkbox' ? false : '']))
}

function toFormValue(row: unknown, field: ResourceField) {
  const raw = getCell(row, field.responseKey ?? field.name)
  if (field.type === 'lines') return Array.isArray(raw) ? raw.join('\n') : String(raw ?? '')
  if (field.type === 'checkbox') return Boolean(raw)
  return raw === null || raw === undefined ? '' : String(raw)
}

function buildPayload(
  config: ResourceConfig,
  values: FormValues,
  files: Record<string, File | null>,
  removable: Record<string, boolean>,
  editing: boolean,
) {
  const entries: [string, string | File][] = []
  for (const field of config.fields) {
    if (field.type === 'image') {
      const file = files[field.name]
      if (field.required && !editing && !file) throw new Error(`${field.label} is required`)
      if (file) entries.push([field.submit ?? field.name, file])
      if (field.removeImage && removable[field.name]) entries.push(['removeImage', 'true'])
      continue
    }
    const raw = values[field.name] ?? ''
    if (field.required && String(raw).trim() === '') throw new Error(`${field.label} is required`)
    const value = field.transform ? field.transform(raw) : raw
    entries.push([field.submit ?? field.name, String(value ?? '')])
  }

  if (entries.some(([, value]) => value instanceof File)) {
    const form = new FormData()
    entries.forEach(([key, value]) => form.append(key, value))
    return form
  }
  return Object.fromEntries(entries)
}

function ResourceForm({ config, id }: { config: ResourceConfig; id?: string }) {
  const router = useRouter()
  const { notify } = useToast()
  const editing = Boolean(id)
  const [values, setValues] = useState<FormValues>(() => initialValues(config.fields))
  const [files, setFiles] = useState<Record<string, File | null>>({})
  const [removable, setRemovable] = useState<Record<string, boolean>>({})
  const [options, setOptions] = useState<Record<string, FieldOption[]>>({})
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(editing)
  const [ready, setReady] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setValues(initialValues(config.fields))
    setFiles({})
    setRemovable({})
    setFieldErrors({})
    setReady(false)
    let active = true

    async function prepare() {
      try {
        const optionFields = config.fields.filter((field) => field.optionsFrom)
        const lists = await Promise.all(optionFields.map(async (field) => {
          const rows = await apiFetch<Record<string, unknown>[]>(field.optionsFrom!.endpoint)
          return [field.name, rows.map((row) => ({
            value: String(row[field.optionsFrom!.value] ?? ''),
            label: String(row[field.optionsFrom!.label] ?? ''),
          }))] as const
        }))
        if (!active) return
        setOptions(Object.fromEntries(lists))

        if (id) {
          const row = await apiFetch<unknown>(`${config.endpoint}/${id}`)
          if (!active) return
          setValues(Object.fromEntries(config.fields.map((field) => [field.name, toFormValue(row, field)])))
        }
        setError('')
        setReady(true)
      } catch (cause) {
        if (active) setError(errorMessage(cause))
      } finally {
        if (active) setLoading(false)
      }
    }
    void prepare()
    return () => { active = false }
  }, [config, id])

  async function save() {
    setSaving(true)
    setError('')
    setFieldErrors({})
    try {
      const payload = buildPayload(config, values, files, removable, editing)
      await apiFetch<unknown>(
        editing ? `${config.endpoint}/${id}` : config.endpoint,
        { method: editing ? 'PUT' : 'POST', body: payload },
      )
      notify(`${config.singular} ${editing ? 'updated' : 'created'}`)
      if (!editing) router.push(`/admin/${config.key}`)
      router.refresh()
    } catch (cause) {
      const message = errorMessage(cause)
      setError(message)
      if (cause && typeof cause === 'object' && 'fieldErrors' in cause && Array.isArray(cause.fieldErrors)) {
        setFieldErrors(Object.fromEntries(
          cause.fieldErrors.map((item: { path?: string; message: string }) => [
            String(item.path ?? '').split('.').at(-1) ?? '', item.message,
          ]),
        ))
      }
      notify(message, 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader
        title={`${editing ? 'Edit' : 'Add'} ${config.singular}`}
        description={`Changes appear on the public site after saving.`}
        actions={<Link href={`/admin/${config.key}`} className={adminButtonClass('secondary')}><ArrowLeft className="size-4" /> Back</Link>}
      />
      {loading ? <LoadingState /> : !ready ? <ErrorState message={error || 'Unable to load this form'} /> : (
        <Card>
          {error && <p className="mb-5 rounded-xl bg-clay/10 px-4 py-3 text-sm text-clay">{error}</p>}
          <FormFields
            fields={config.fields}
            values={values}
            files={files}
            removable={removable}
            errors={fieldErrors}
            options={options}
            editing={editing}
            onValue={(name, value) => setValues((current) => ({ ...current, [name]: value }))}
            onFile={(name, file) => setFiles((current) => ({ ...current, [name]: file }))}
            onRemove={(name, value) => setRemovable((current) => ({ ...current, [name]: value }))}
          />
          <div className="mt-8 flex gap-3 border-t border-line pt-6">
            <AdminButton onClick={() => void save()} disabled={saving}>
              {saving ? 'Saving...' : `Save ${config.singular}`}
            </AdminButton>
            <AdminButton variant="secondary" onClick={() => router.push(`/admin/${config.key}`)} disabled={saving}>
              Cancel
            </AdminButton>
          </div>
        </Card>
      )}
    </>
  )
}
