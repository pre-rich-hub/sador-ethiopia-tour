import 'server-only'
import { cache } from 'react'
import { getAdminApiBaseUrl } from '@/features/auth/server/api-base'
import { about, aboutEthiopia, familyTrip, terms } from '@/content/pages'
import { samePage, type AdminPageKey } from '@/features/admin/pages/pages'

type PageContent = {
  terms: typeof terms
  about: typeof about
  aboutEthiopia: typeof aboutEthiopia
  familyTrip: typeof familyTrip
}

type Envelope<T> = { success: boolean; data: T }

/**
 * The admin's saved version of a content page, or null while the page shows
 * its original text. Cached with the page and tagged "pages" so a save purges
 * it immediately. Any failure keeps the original instead of breaking the page.
 *
 * A saved version identical to the original also returns null, so translated
 * pages keep their translations until the English text actually changes.
 */
export const getEditedPage = cache(
  async <K extends AdminPageKey>(key: K): Promise<PageContent[K] | null> => {
    try {
      const response = await fetch(`${getAdminApiBaseUrl()}/api/v1/pages/${key}`, {
        next: { revalidate: 604800, tags: ['pages'] },
      })
      if (!response.ok) return null
      const payload = (await response.json()) as Envelope<PageContent[K] | null>
      const page = payload.success ? payload.data : null
      if (!page || samePage(key, page)) return null
      return page
    } catch {
      return null
    }
  },
)
