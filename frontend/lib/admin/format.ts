import { cloudinaryImage, img } from '@/lib/images'
export function formatDate(value: unknown): string {
  if (!value || typeof value !== 'string') return '—'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value
  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC',
  })
}

export function formatMoney(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—'
  const number = Number(value)
  return Number.isFinite(number) ? `$${number.toLocaleString('en-US')}` : String(value)
}

export function getCell<T>(row: T, key: string): unknown {
  return key.split('.').reduce<unknown>(
    (value, part) =>
      value && typeof value === 'object'
        ? (value as Record<string, unknown>)[part]
        : undefined,
    row,
  )
}

export function asText(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—'
  if (Array.isArray(value)) return value.join(', ')
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  return String(value)
}

/**
 * Display URL for an image value stored by the admin or the content seed.
 * Seeded rows hold curated photo keys such as `entoto-park`, which the public
 * site resolves through `img()`. Used as-is in an <img>, a key loads
 * `/admin/entoto-park` and 404s, so keys are resolved the same way here.
 */
export function adminImageSrc(value: string) {
  if (/^(https?:|data:|blob:)/i.test(value)) return value
  if (value.startsWith('/images/')) return cloudinaryImage(value)
  if (value.includes('/')) return value
  return img(value.replace(/\.(jpe?g|png|webp|avif)$/i, ''))
}
