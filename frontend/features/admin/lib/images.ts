'use client'

import { adminRequest, refreshPublicSite } from './api'

// The API takes one image of at most 4 MB, and the hosting platform refuses
// any request body over about 4.5 MB. Phone photos are often larger, so they
// are scaled down in the browser first: 2400 px on the long edge is still
// sharp on a full-width header, and comes out well under 1 MB as JPEG.
const MAX_EDGE = 2400
const TARGET_BYTES = 3.5 * 1024 * 1024
const ACCEPTED = /\.(jpe?g|png|webp|avif)$/i

export const imageAccept = '.jpg,.jpeg,.png,.webp,.avif'

export class ImageUploadError extends Error {}

function canvasBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
}

/** Shrink a photo that is too large to upload; small ones pass through. */
export async function prepareImage(file: File): Promise<File> {
  if (!ACCEPTED.test(file.name) || !file.type.startsWith('image/')) {
    throw new ImageUploadError(`“${file.name}” is not a JPG, PNG, WebP or AVIF image.`)
  }

  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    // The browser cannot decode it; let the server decide if it is small enough.
    if (file.size <= TARGET_BYTES) return file
    throw new ImageUploadError(`“${file.name}” could not be read. Try saving it as a JPG first.`)
  }

  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height))
  if (scale === 1 && file.size <= TARGET_BYTES) {
    bitmap.close()
    return file
  }

  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const context = canvas.getContext('2d')
  if (!context) {
    bitmap.close()
    throw new ImageUploadError(`“${file.name}” could not be resized in this browser.`)
  }
  // JPEG has no transparency; give see-through PNGs a white background.
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  for (const quality of [0.86, 0.75, 0.6]) {
    const blob = await canvasBlob(canvas, quality)
    if (blob && blob.size <= TARGET_BYTES) {
      const name = file.name.replace(/\.[^.]+$/, '') + '.jpg'
      return new File([blob], name, { type: 'image/jpeg', lastModified: Date.now() })
    }
  }
  throw new ImageUploadError(`“${file.name}” is too large even after resizing.`)
}

type GalleryUpload = { tourId?: number | null; location?: string; caption?: string }

/** Add one photo to a tour (tourId) or to the homepage gallery (no tourId). */
export async function uploadGalleryImage(file: File, options: GalleryUpload = {}) {
  const prepared = await prepareImage(file)
  const body = new FormData()
  body.set('galleryImage', prepared)
  if (options.tourId) body.set('tourId', String(options.tourId))
  if (options.location?.trim()) body.set('location', options.location.trim())
  if (options.caption?.trim()) body.set('caption', options.caption.trim())
  return adminRequest<{ id: number; imageUrl: string }>('/api/v1/admin/gallery', {
    method: 'POST',
    body,
  })
}

/**
 * Upload photos one request at a time, so a batch of phone photos never hits
 * the request size limit. Reports progress and stops at the first failure,
 * saying which photo failed and how many were already added.
 */
export async function uploadGalleryImages(
  files: File[],
  options: GalleryUpload,
  onProgress?: (done: number, total: number) => void,
) {
  for (let i = 0; i < files.length; i++) {
    onProgress?.(i, files.length)
    try {
      await uploadGalleryImage(files[i], options)
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'Upload failed.'
      const added = i > 0 ? ` ${i} of ${files.length} photos were added before this one.` : ''
      if (i > 0 && options.tourId) await refreshPublicSite('tours')
      throw new ImageUploadError(`Photo “${files[i].name}” was not added: ${reason}${added}`)
    }
  }
  onProgress?.(files.length, files.length)
  // Tour photos are cached with the tour pages, not the homepage gallery.
  if (options.tourId) await refreshPublicSite('tours')
}
