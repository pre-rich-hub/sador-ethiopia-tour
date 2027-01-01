import { about, aboutEthiopia, familyTrip, terms } from '@/content/pages'

// The four content pages the admin can rewrite. Each entry names the public
// route it drives and carries the site's original copy, which the editor falls
// back to while no stored override exists.
export const adminPages = [
  { key: 'terms', label: 'Terms & conditions', route: '/terms', original: terms },
  { key: 'about', label: 'About us', route: '/about', original: about },
  { key: 'aboutEthiopia', label: 'About Ethiopia', route: '/about-ethiopia', original: aboutEthiopia },
  { key: 'familyTrip', label: 'Ethiopian Heritage Tours', route: '/ethiopian-heritage-tours', original: familyTrip },
] as const

export type AdminPageKey = (typeof adminPages)[number]['key']
export type AdminPageConfig = (typeof adminPages)[number]

export function getPageConfig(key: string): AdminPageConfig | undefined {
  return adminPages.find((page) => page.key === key)
}

function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (typeof a !== typeof b) return false
  if (a === null || b === null) return false
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false
    return a.every((item, index) => deepEqual(item, b[index]))
  }
  if (typeof a === 'object' && typeof b === 'object') {
    const left = a as Record<string, unknown>
    const right = b as Record<string, unknown>
    const leftKeys = Object.keys(left)
    if (leftKeys.length !== Object.keys(right).length) return false
    return leftKeys.every((key) => key in right && deepEqual(left[key], right[key]))
  }
  return false
}

/** True when a stored page matches the site's original copy. */
export function samePage(key: AdminPageKey, value: unknown): boolean {
  const page = getPageConfig(key)
  if (!page) return false
  return deepEqual(value, page.original)
}
