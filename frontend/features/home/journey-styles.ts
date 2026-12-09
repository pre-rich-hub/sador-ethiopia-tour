import type { TourCategory } from '@/lib/content/types'

export const journeyStyles = ['historic-north', 'cultural-south', 'combination', 'city', 'short', 'eastern'] as const satisfies readonly TourCategory[]

export type JourneyStyle = (typeof journeyStyles)[number]
