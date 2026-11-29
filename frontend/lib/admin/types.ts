export type ApiErrorDetail = { path?: string; message: string }

export type ApiEnvelope<T> = {
  success: boolean
  message: string
  data?: T
  errors?: ApiErrorDetail[]
}

export type AdminUser = {
  id: number
  email: string | null
  name: string | null
  profilePicUrl: string | null
}

export type DashboardStats = {
  totals: {
    tours: number
    destinations: number
    bookings: number
    contacts: number
    testimonials: number
    subscribers: number
    galleryImages: number
    blogPosts: number
  }
  bookingTrends: { date: string; count: number }[]
  topTours: { id: number; name: string; bookingCount: number }[]
}

export type Category = {
  id: number
  name: string
  slug: string | null
  tourCount?: number
}

export type BlogCategory = {
  id: number
  name: string
  slug: string | null
  postCount: number
}

export type Destination = {
  id: number
  name: string
  description: string | null
  imageUrl: string | null
  region: string | null
  tag: string | null
  teaser: string | null
  intro: string | null
  bestTime: string | null
  duration: string | null
  altitude: string | null
  highlights: string[]
  tourCount?: number
}

export type Testimonial = {
  id: number
  message: string
  reviewerName: string
  profession: string | null
  imageUrl: string | null
  platform: string | null
  rating: number | null
  title: string | null
  reviewDate: string | null
}

export type Subscriber = { id: number; email: string; createdAt: string }

export type LayoverPackage = {
  id: number
  slug: string | null
  title: string
  hours: string
  price: string
  image: string | null
  teaser: string
  itinerary: string[]
  includes: string[]
  best: string
  sortOrder: number
}

export type BlogPost = {
  id: number
  slug: string | null
  title: string
  description: string
  content: string | null
  imageUrl: string | null
  author: string | null
  authorRole: string | null
  isFeatured: boolean
  category: { id: number; name: string; slug: string | null } | null
  createdAt: string | null
}

export type GalleryImage = {
  id: number
  imageUrl: string
  tourId: number | null
  location: string | null
  caption: string | null
  tour: { id: number; name: string } | null
}

export type BlockedDate = { id: number; date: string; reason: string | null }

export type Tour = {
  id: number
  name: string
  overview: string | null
  adultPrice: number | null
  childPrice: number | null
  discount: string | null
  rating: number | null
  noOfRates: number
  isFeatured: boolean
  mainImage: string | null
  destination: Destination | null
  destinations: Destination[]
  categories: Category[]
  gallery: Omit<GalleryImage, 'tour'>[]
  days: string | null
  nights: number | null
  style: string | null
  season: string | null
  group: string | null
  teaser: string | null
  highlights: string[]
  places: string[]
  included?: string[]
  excluded?: string[]
  itinerary?: string[]
  journeyMap?: string | null
  ctaBandImageUrl: string | null
}

export type BookingStatus = 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed'

export type Booking = {
  id: number
  tourId: number | null
  tour: { id: number; name: string } | null
  fullName: string
  email: string
  phone: string
  country: string
  chosenDate: string
  adults: number
  children: number
  status: BookingStatus
  createdAt: string | null
}

export type Contact = {
  id: number
  name: string
  email: string
  message: string
  createdAt: string | null
}

export type SiteSettings = {
  images: Record<string, string>
  footer: Record<string, string>
  options: { homeHeroVideo?: boolean }
}
