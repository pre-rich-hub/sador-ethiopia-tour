import type { FieldValue } from './Field'
import { Field } from './Field'
import { ImageField } from './ImageField'
import type { FieldOption, ResourceField } from '@/lib/admin/resources'

export type FormValues = Record<string, FieldValue>

export function FormFields({
  fields,
  values,
  files,
  removable,
  errors,
  options,
  editing,
  onValue,
  onFile,
  onRemove,
}: {
  fields: ResourceField[]
  values: FormValues
  files: Record<string, File | null>
  removable: Record<string, boolean>
  errors: Record<string, string>
  options: Record<string, FieldOption[]>
  editing: boolean
  onValue: (name: string, value: FieldValue) => void
  onFile: (name: string, file: File | null) => void
  onRemove: (name: string, value: boolean) => void
}) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {fields.map((field) => {
        const key = field.submit ?? field.name
        if (field.type === 'image') {
          return (
            <div key={field.name} className="md:col-span-2">
              <ImageField
                name={field.name}
                label={field.label}
                value={typeof values[field.name] === 'string' ? String(values[field.name]) : null}
                onChange={(file) => onFile(field.name, file)}
                required={field.required && !editing}
                help={field.help}
                error={errors[key] ?? errors[field.name]}
              />
              {field.removeImage && editing && (
                <label className="mt-3 flex w-fit items-center gap-2 text-sm text-ink">
                  <input
                    type="checkbox"
                    checked={Boolean(removable[field.name])}
                    onChange={(event) => onRemove(field.name, event.target.checked)}
                    className="size-4 accent-[var(--sun)]"
                  />
                  Remove the current image
                </label>
              )}
            </div>
          )
        }

        return (
          <div key={field.name} className={field.type === 'textarea' || field.type === 'lines' ? 'md:col-span-2' : undefined}>
            <Field
              name={field.name}
              label={field.label}
              type={field.type}
              value={values[field.name] ?? ''}
              options={options[field.name] ?? field.options ?? []}
              placeholder={field.placeholder}
              help={field.help}
              required={field.required}
              error={errors[key] ?? errors[field.name]}
              onChange={(value) => onValue(field.name, value)}
              onCheckedChange={(value) => onValue(field.name, value)}
            />
          </div>
        )
      })}
    </div>
  )
}
