import imageMap from './cloudinary-image-map.json'

const cloudinaryBase = 'https://res.cloudinary.com/lalxgkbs/image/upload/'
// Cap the source at the largest width Next/Image requests and let Cloudinary
// pick the compression level. Format stays JPEG so social crawlers and JSON-LD
// consumers always get a widely supported OG image; Next still emits AVIF/WebP
// variants for the page itself.
const sourceTransform = 'q_auto,w_1920,c_limit/'
const cloudinaryAssets = imageMap as Record<string, string>

/** Convert a local curated photo path to its uploaded Cloudinary asset URL. */
export function cloudinaryImage(source: string) {
  if (/^https?:\/\//i.test(source)) return source

  const normalized = source.startsWith('/') ? source : `/images/${source}`
  const publicId = cloudinaryAssets[normalized]

  // Keep the local source until an ambiguous Cloudinary public ID is confirmed.
  if (!publicId) return source
  return /^https?:\/\//i.test(publicId) ? publicId : `${cloudinaryBase}${sourceTransform}${publicId}.jpg`
}

/** URL for a curated root photo referenced by its content key. */
export const img = (key: string) => cloudinaryImage(`/images/${key}.jpg`)
