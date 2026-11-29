export type FieldType = 'text' | 'textarea' | 'number' | 'select' | 'checkbox' | 'lines' | 'url' | 'image'

export type FieldOption = { value: string; label: string }

export type ResourceField = {
  name: string
  label: string
  type: FieldType
  submit?: string
  responseKey?: string
  required?: boolean
  placeholder?: string
  help?: string
  options?: FieldOption[]
  optionsFrom?: { endpoint: string; value: string; label: string }
  transform?: (value: unknown) => unknown
  removeImage?: boolean
}

export type ResourceColumn = {
  key: string
  label: string
  kind?: 'text' | 'date' | 'image' | 'bool' | 'number'
}

export type ResourceConfig = {
  key: string
  title: string
  singular: string
  endpoint: string
  columns: ResourceColumn[]
  fields: ResourceField[]
  canCreate: boolean
  canEdit: boolean
  canDelete: boolean
  empty: string
}

const platforms: FieldOption[] = [
  { value: '', label: 'None' },
  { value: 'Tripadvisor', label: 'Tripadvisor' },
  { value: 'SafariBookings', label: 'SafariBookings' },
  { value: 'Google', label: 'Google' },
]

export const resourceConfigs: Record<string, ResourceConfig> = {
  destinations: {
    key: 'destinations',
    title: 'Destinations',
    singular: 'destination',
    endpoint: '/admin/destinations',
    columns: [
      { key: 'imageUrl', label: '', kind: 'image' },
      { key: 'name', label: 'Name' },
      { key: 'region', label: 'Region' },
      { key: 'tag', label: 'Tag' },
      { key: 'tourCount', label: 'Tours', kind: 'number' },
    ],
    fields: [
      { name: 'destinationName', label: 'Name', type: 'text', required: true },
      { name: 'region', label: 'Region', type: 'text', required: true },
      { name: 'tag', label: 'Tag', type: 'text', required: true },
      { name: 'teaser', label: 'Teaser', type: 'textarea', required: true },
      { name: 'intro', label: 'Intro', type: 'textarea', required: true },
      { name: 'bestTime', label: 'Best time', type: 'text', required: true },
      { name: 'duration', label: 'Duration', type: 'text', required: true },
      { name: 'altitude', label: 'Altitude', type: 'text', required: true },
      { name: 'destinationDescription', label: 'Description', type: 'textarea', required: true },
      { name: 'highlights', label: 'Highlights', type: 'lines', required: true, help: 'One highlight per line' },
      { name: 'imageUrl', submit: 'destinationImage', label: 'Image', type: 'image', required: true },
    ],
    canCreate: true, canEdit: true, canDelete: true,
    empty: 'No destinations yet. Add the first one.',
  },
  categories: {
    key: 'categories',
    title: 'Tour categories',
    singular: 'category',
    endpoint: '/admin/categories',
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'slug', label: 'Slug' },
      { key: 'tourCount', label: 'Tours', kind: 'number' },
    ],
    fields: [{ name: 'categoryName', label: 'Name', type: 'text', required: true }],
    canCreate: true, canEdit: true, canDelete: true,
    empty: 'No tour categories yet.',
  },
  testimonials: {
    key: 'testimonials',
    title: 'Testimonials',
    singular: 'testimonial',
    endpoint: '/admin/testimonials',
    columns: [
      { key: 'reviewerName', label: 'Reviewer' },
      { key: 'platform', label: 'Platform' },
      { key: 'rating', label: 'Rating', kind: 'number' },
      { key: 'title', label: 'Title' },
      { key: 'message', label: 'Message' },
    ],
    fields: [
      { name: 'reviewerName', label: 'Reviewer', type: 'text', required: true },
      { name: 'message', label: 'Message', type: 'textarea', required: true },
      { name: 'profession', label: 'Profession', type: 'text' },
      { name: 'platform', label: 'Platform', type: 'select', options: platforms },
      { name: 'rating', label: 'Rating (1-5)', type: 'number' },
      { name: 'title', label: 'Review title', type: 'text' },
      { name: 'reviewDate', label: 'Review date', type: 'text', placeholder: 'March 2026' },
      { name: 'imageUrl', label: 'Avatar URL', type: 'url', help: 'Must start with https://' },
    ],
    canCreate: true, canEdit: true, canDelete: true,
    empty: 'No testimonials yet.',
  },
  subscribers: {
    key: 'subscribers',
    title: 'Subscribers',
    singular: 'subscriber',
    endpoint: '/admin/subscribers',
    columns: [
      { key: 'email', label: 'Email' },
      { key: 'createdAt', label: 'Subscribed', kind: 'date' },
    ],
    fields: [],
    canCreate: false, canEdit: false, canDelete: true,
    empty: 'Nobody has subscribed yet.',
  },
  'layover-packages': {
    key: 'layover-packages',
    title: 'Layover packages',
    singular: 'layover package',
    endpoint: '/admin/layover-packages',
    columns: [
      { key: 'image', label: '', kind: 'image' },
      { key: 'title', label: 'Title' },
      { key: 'hours', label: 'Hours' },
      { key: 'price', label: 'Price' },
      { key: 'sortOrder', label: 'Order', kind: 'number' },
    ],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'hours', label: 'Hours', type: 'text', required: true },
      { name: 'price', label: 'Price', type: 'text', required: true },
      { name: 'teaser', label: 'Teaser', type: 'textarea', required: true },
      { name: 'best', submit: 'bestFor', label: 'Best for', type: 'text', required: true },
      { name: 'sortOrder', label: 'Sort order', type: 'number' },
      { name: 'itinerary', label: 'Itinerary', type: 'lines', required: true, help: 'One stop per line' },
      { name: 'includes', label: 'Includes', type: 'lines', required: true, help: 'One item per line' },
      { name: 'image', submit: 'layoverImage', label: 'Image', type: 'image', removeImage: true },
    ],
    canCreate: true, canEdit: true, canDelete: true,
    empty: 'No layover packages yet.',
  },
  blog: {
    key: 'blog',
    title: 'Blog posts',
    singular: 'blog post',
    endpoint: '/admin/blog',
    columns: [
      { key: 'imageUrl', label: '', kind: 'image' },
      { key: 'title', label: 'Title' },
      { key: 'category.name', label: 'Category' },
      { key: 'author', label: 'Author' },
      { key: 'createdAt', label: 'Published', kind: 'date' },
      { key: 'isFeatured', label: 'Featured', kind: 'bool' },
    ],
    fields: [
      { name: 'title', submit: 'blogTitle', label: 'Title', type: 'text', required: true },
      { name: 'description', submit: 'blogDescription', label: 'Description', type: 'textarea', required: true },
      { name: 'content', submit: 'blogContent', label: 'Content', type: 'textarea', required: true },
      { name: 'author', label: 'Author', type: 'text', required: true },
      { name: 'authorRole', label: 'Author role', type: 'text', required: true },
      {
        name: 'categoryId', label: 'Category', type: 'select', responseKey: 'category.id',
        optionsFrom: { endpoint: '/admin/blog-categories', value: 'id', label: 'name' },
      },
      { name: 'isFeatured', label: 'Featured', type: 'checkbox', transform: (v) => (v ? 'true' : 'false') },
      { name: 'imageUrl', submit: 'blogImage', label: 'Image', type: 'image' },
    ],
    canCreate: true, canEdit: true, canDelete: true,
    empty: 'No blog posts yet.',
  },
  'blog-categories': {
    key: 'blog-categories',
    title: 'Blog categories',
    singular: 'blog category',
    endpoint: '/admin/blog-categories',
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'slug', label: 'Slug' },
      { key: 'postCount', label: 'Posts', kind: 'number' },
    ],
    fields: [{ name: 'name', label: 'Name', type: 'text', required: true }],
    canCreate: true, canEdit: true, canDelete: true,
    empty: 'No blog categories yet.',
  },
}
