import Image from 'next/image'
import { cn } from '@/lib/cn'
import { cloudinaryImage } from '@/lib/images'

/** A vehicle's main photo (the first entry in its `photos` list). */
export function FleetGallery({ photos, alt, studio, children }: { photos: readonly string[]; alt: string; studio: boolean; children?: React.ReactNode }) {
  return (
    <div className={cn(studio && 'bg-white')}>
      <div className="relative aspect-[16/9]">
        <Image src={cloudinaryImage(`/images/fleet/${photos[0]}.jpg`)} alt={alt} fill sizes="(max-width:768px) 100vw, 50vw" className={studio ? 'object-contain' : 'object-cover'} />
        {children}
      </div>
    </div>
  )
}
