/**
 * next/image loader that hands every resize to Cloudinary instead of Vercel.
 *
 * Vercel's built-in optimizer bills each (image, width, format) it produces,
 * and the Hobby plan allows 5K a month: a site with ~1,300 photos used that up
 * within a day of launch. Cloudinary already hosts the photos and serves any
 * width in AVIF/WebP (f_auto), so /_next/image is never called.
 *
 * - Uploaded Cloudinary photos: swap the stored transform for one sized to
 *   the requested width.
 * - Anything else (/public files, /assets uploads, other hosts): delivered
 *   through Cloudinary "fetch" from the public site, so it is still resized.
 *   In development those files are served as they are, because Cloudinary
 *   cannot reach localhost.
 */
const CLOUD = 'https://res.cloudinary.com/lalxgkbs/image'
const UPLOAD = `${CLOUD}/upload/`
const SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.sadorethiopiatours.com').replace(/\/$/, '')

export default function cloudinaryLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  // These files ship with the site. Keep branding and curated local exports
  // available on previews and independent of Cloudinary's fetch quota.
  if (src.startsWith('/brand/sador-') || src.startsWith('/images/sador/')) return src

  const transform = `f_auto,q_${quality ?? 'auto'},w_${width},c_limit`

  if (src.startsWith(UPLOAD)) {
    // lib/images.ts stores URLs as `${UPLOAD}<transform>/<public id>.jpg`.
    const rest = src.slice(UPLOAD.length)
    const publicId = /^[a-z]_[^/]*\//.test(rest) ? rest.slice(rest.indexOf('/') + 1) : rest
    return `${UPLOAD}${transform}/${publicId}`
  }

  if (/^(data|blob):/.test(src)) return src

  const absolute = /^https?:\/\//i.test(src) ? src : `${SITE}${src.startsWith('/') ? '' : '/'}${src}`
  if (process.env.NODE_ENV !== 'production' && !/^https?:\/\//i.test(src)) {
    return `${src}${src.includes('?') ? '&' : '?'}w=${width}`
  }
  return `${CLOUD}/fetch/${transform}/${encodeURIComponent(absolute)}`
}
