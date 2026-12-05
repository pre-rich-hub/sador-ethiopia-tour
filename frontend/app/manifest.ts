import type { MetadataRoute } from 'next'
import { site } from '@/content/site'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.shortName,
    description: 'Tailor-made private tours across Ethiopia, operated locally from Addis Ababa.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f7f1e7',
    theme_color: '#1d1813',
    icons: [
      { src: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { src: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  }
}
