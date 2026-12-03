import imageMap from './cloudinary-image-map.json'

const cloudinaryBase = 'https://res.cloudinary.com/lalxgkbs/image/upload/'
const cloudinaryAssets = imageMap as Record<string, string>

/** Convert a local curated photo path to its uploaded Cloudinary asset URL. */
export function cloudinaryImage(source: string) {
  if (/^https?:\/\//i.test(source)) return source

  const normalized = source.startsWith('/') ? source : `/images/${source}`
  const publicId = cloudinaryAssets[normalized]

  // Keep the local source until an ambiguous Cloudinary public ID is confirmed.
  if (!publicId) return source
  return /^https?:\/\//i.test(publicId) ? publicId : `${cloudinaryBase}${publicId}.jpg`
}

/** URL for a curated root photo referenced by its content key. */
export const img = (key: string) => cloudinaryImage(`/images/${key}.jpg`)
