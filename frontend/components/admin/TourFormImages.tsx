'use client'

import { ImagePlus } from 'lucide-react'
import type { Tour } from '@/lib/admin/types'
import { adminImageSrc } from '@/lib/admin/format'
import { Card } from './Card'
import { ImageField } from './ImageField'

export function TourFormImages({
  tour,
  tourImages,
  onTourImagesChange,
  ctaImage,
  onCtaImageChange,
  removedImageIds,
  onRemovedImageIdsChange,
}: {
  tour: Tour | null
  tourImages: File[]
  onTourImagesChange: (files: File[]) => void
  ctaImage: File | null
  onCtaImageChange: (file: File | null) => void
  removedImageIds: number[]
  onRemovedImageIdsChange: (ids: number[]) => void
}) {
  return (
    <Card title="Images" description="The first gallery image becomes the tour card image.">
      <div>
        <span className="kicker text-muted">Gallery</span>
        <div className="mt-2 flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-sand/40 p-4">
          <label
            htmlFor="tour-images"
            className="flex cursor-pointer items-center gap-2 rounded-full border border-ink/20 bg-paper px-4 py-2 text-sm font-semibold text-ink hover:border-ink"
          >
            <ImagePlus className="size-4" aria-hidden />
            Choose images
            <input
              id="tour-images"
              name="tourImages"
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="sr-only"
              onChange={(event) => onTourImagesChange(Array.from(event.target.files ?? []))}
            />
          </label>
          <span className="text-xs text-muted">
            {tourImages.length > 0 ? `${tourImages.length} selected` : 'JPG, PNG, WebP or AVIF, up to 4 MB each'}
          </span>
        </div>
        <p className="mt-2 text-xs text-muted">Existing photos stay unless you remove them below.</p>
      </div>

      {tour?.gallery && tour.gallery.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-4">
          {tour.gallery.map((image) => (
            <label key={image.id} className="flex items-center gap-2 text-xs text-muted">
              <input
                type="checkbox"
                className="size-4 accent-[var(--sun)]"
                checked={removedImageIds.includes(image.id)}
                onChange={(event) => onRemovedImageIdsChange(
                  event.target.checked
                    ? [...removedImageIds, image.id]
                    : removedImageIds.filter((id) => id !== image.id),
                )}
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={adminImageSrc(image.imageUrl)} alt="" className="size-16 rounded-xl object-cover" />
            </label>
          ))}
        </div>
      )}

      {tour ? (
        <div className="mt-6">
          <ImageField
            name="ctaBandImage"
            label="CTA band image"
            value={tour.ctaBandImageUrl}
            onChange={onCtaImageChange}
            help="Optional. Replaces the CTA band photo for this tour."
          />
        </div>
      ) : (
        <p className="mt-6 rounded-xl bg-sand-deep/50 px-4 py-3 text-xs text-muted">
          CTA band images can be uploaded after the tour is saved. You can paste a URL above now.
        </p>
      )}
    </Card>
  )
}
