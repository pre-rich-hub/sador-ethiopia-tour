import createNextIntlPlugin from 'next-intl/plugin'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const withNextIntl = createNextIntlPlugin('./i18n/request.ts')

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: { root: __dirname },
  images: {
    // Cloudinary resizes every image (see lib/image-loader.ts); Vercel's
    // optimizer is never used, so its monthly transformation quota can't run out.
    loader: 'custom',
    loaderFile: './lib/image-loader.ts',
    // One quality for every photo: Next rounds each image's default (75) to the
    // closest allowed value, so this lightens all images with no per-image changes.
    qualities: [60],
    deviceSizes: [640, 828, 1080, 1280, 1600, 1920],
    minimumCacheTTL: 2678400,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: '/lalxgkbs/image/upload/**',
      },
    ],
  },
  async rewrites() {
    const upstream = (process.env.API_UPSTREAM ?? 'http://localhost:5000').replace(/\/$/, '')
    return [
      { source: '/api/:path*', destination: `${upstream}/api/:path*` },
      { source: '/assets/:path*', destination: `${upstream}/assets/:path*` },
    ]
  },
  async redirects() {
    // The previous WordPress sitemap published single-level slugs. The new app
    // nests tours, destinations, activities and articles under their sections.
    const readContent = (file) => JSON.parse(fs.readFileSync(path.join(__dirname, 'content', file), 'utf8'))
    const tours = readContent('tours.json')
    const places = readContent('places.json')
    const activities = readContent('activities.json')
    const posts = readContent('blog.json')

    const contentRedirects = [
      ...tours.map(({ slug }) => [`/${slug}`, `/tours/${slug}`]),
      ...places.map(({ slug, region }) => [`/${slug}`, `/destinations/${region}/${slug}`]),
      ...activities.map(({ slug }) => [`/${slug}`, `/activities/${slug}`]),
      ...posts.map(({ slug }) => [`/${slug}`, `/blog/${slug}`]),
    ]

    // Aliases observed in the live WordPress sitemap, including renamed pages.
    // These are applied after generated routes so an alias can resolve an old
    // slug to the most relevant current page where content slugs overlap.
    const legacyAliases = [
      ['/about-us', '/about'], ['/who-we-are', '/about'], ['/who-we-are-2', '/about'], ['/who-we-are-3', '/about'],
      ['/contact-us', '/contact'], ['/booking-form-page', '/contact'], ['/blogs', '/blog'], ['/itineraries', '/tours'],
      ['/trip-types', '/tours'], ['/trip-search-result', '/tours'], ['/destination', '/destinations'],
      ['/terms-and-conditions', '/terms'], ['/terms-and-conditions-2', '/terms'], ['/terms-and-conditions-3', '/terms'],
      ['/family-meeting-trip-2', '/ethiopian-heritage-tours'],
      ['/family-meeting-trip', '/ethiopian-heritage-tours'],
      ['/:locale(en|fr|de|it|es)/family-meeting-trip', '/:locale/ethiopian-heritage-tours'],
      ['/addis-ababa-and-its-surroundings', '/destinations/addis-ababa'], ['/addis-ababa-destinations', '/destinations/addis-ababa'],
      ['/historic-north-destination', '/destinations/historic-north'], ['/cultural-south-destinations', '/destinations/cultural-south'],
      ['/eastern-ethiopia-destinations', '/destinations/eastern-ethiopia'], ['/eastern-ethiopia-2', '/destinations/eastern-ethiopia'],
      ['/afar-region-desert-expeditions', '/destinations/afar'], ['/afar-region', '/destinations/afar'],
      ['/coffee-route-and-western-ethiopia', '/destinations/coffee-route'], ['/coffee-route', '/destinations/coffee-route'],
      ['/eco-tourism-village', '/destinations/eco-villages'], ['/unesco-world-heritage-lists', '/unesco-world-heritage-sites'],
      ['/addis-ababa-city-tour', '/tours?style=city'], ['/short-tour', '/tours?style=short'],
      ['/historic-north', '/tours?style=historic-north'], ['/cultural-south', '/tours?style=cultural-south'],
      ['/eastern-ethiopia', '/tours?style=eastern'], ['/desert-expedition', '/activities/volcano-desert-expeditions'],
      ['/combination-tour', '/tours?style=combination'], ['/coffee-tour', '/activities/forest-coffee-tours'],
      ['/cultural-experience', '/activities#cultural-experience'], ['/events-and-festivals', '/activities'],
      ['/nature-activities', '/activities'], ['/outdoor-activities', '/activities'],
      ['/educational-tour', '/activities/educational-tours'], ['/special-trip', '/ethiopian-heritage-tours'],

      ['/entoto-park', '/destinations/addis-ababa/entoto'], ['/popular-destination-omo-valley', '/destinations/cultural-south/omo-valley'],
      ['/arada-giorgis', '/destinations/addis-ababa/st-george-cathedral'],
      ['/gedeo-unesco-world-heritage-site', '/unesco-world-heritage-sites#gedeo-cultural-landscape'],
      ['/simien-national-park', '/destinations/historic-north/simien-mountains'],
      ['/popular-destination-axum', '/destinations/historic-north/axum'], ['/popular-axum', '/destinations/historic-north/axum'],
      ['/popular-destination-semien-mountains', '/destinations/historic-north/simien-mountains'],
      ['/popular-destination-bale-mountains', '/destinations/eastern-ethiopia/bale-mountains'],
      ['/popular-destination-gheralta', '/destinations/historic-north/gheralta'], ['/popular-destination-gondor', '/destinations/historic-north/gondar'],
      ['/popular-destinations-lalibela', '/destinations/historic-north/lalibela'],
      ['/featured-tour-axum', '/destinations/historic-north/axum'],
      ['/omo-national-park-destination', '/destinations/cultural-south/omo-national-park'],
      ['/omo-national-park-2', '/destinations/cultural-south/omo-national-park'],
      ['/destinations-omo-national-park', '/destinations/cultural-south/omo-national-park'],
      ['/destinations-bale-mountains', '/destinations/eastern-ethiopia/bale-mountains'],
      ['/destinations-simien-national-park', '/destinations/historic-north/simien-mountains'],
      ['/destinations-gheralta', '/destinations/historic-north/gheralta'], ['/destinations-gondar', '/destinations/historic-north/gondar'],
      ['/destinations-axum', '/destinations/historic-north/axum'], ['/destinations-lalibela', '/destinations/historic-north/lalibela'],
      ['/lower-omo-valley', '/destinations/cultural-south/omo-valley'], ['/melke-kunture', '/destinations/addis-ababa/melka-kunture'],
      ['/choke-mountains-eco-tourism-village', '/destinations/eco-villages/choke-mountains'],
      ['/wenchi-dandi-eco-tourism-village', '/destinations/eco-villages/wenchi-dendi'],
      ['/lephis-eco-tourism-village', '/destinations/eco-villages/lephis'],
      ['/kafa-biosphere', '/destinations/coffee-route/kafa-biosphere-reserve'], ['/allolabad', '/destinations/afar/allolabad-hot-springs'],
      ['/harar-the-living-museum', '/destinations/eastern-ethiopia/harar'], ['/arbaminch-and-nech-sar-np', '/destinations/cultural-south/arba-minch-nech-sar'],
      ['/central-rift-valley-lake', '/destinations/cultural-south/rift-valley-lakes'], ['/blue', '/destinations/historic-north/blue-nile-falls'],
      ['/2000-habesha-cultural-restaurant', '/destinations/addis-ababa/2000-habesha'],
      ['/yod-abyssinya-cultural-restaurant', '/destinations/addis-ababa/yod-abyssinia'],
      ['/zoma-contemporary-art-center-zcac', '/destinations/addis-ababa/zoma-contemporary-art-center'],
      ['/lion-of-judah', '/destinations/addis-ababa/lion-of-judah-statue'],
      ['/emperor-menelik', '/destinations/addis-ababa/emperor-menelik-ii-statue'],
      ['/yekatit-12', '/destinations/addis-ababa/yekatit-12-monument'], ['/tewodros-ll-square', '/destinations/addis-ababa/tewodros-ii-square'],
      ['/national-museum-of-ethiopia', '/destinations/addis-ababa/national-museum-of-ethiopia'],
      ['/national-museum-of-ethiopia-2', '/destinations/addis-ababa/national-museum-of-ethiopia'],
      ['/the-national-museum-of-ethiopia', '/blog/national-museum-of-ethiopia'],
      ['/ashenda', '/activities/ashenda'],
      ['/tiya-unesco-world-heritage-site', '/destinations/addis-ababa/tiya'], ['/tiya-unesco-world-heritage-sites', '/destinations/addis-ababa/tiya'],
      ['/fasil-ghebbi-unesco-world-heritage-site', '/destinations/historic-north/gondar'],
      ['/fasil-ghebbi-gondar-region', '/destinations/historic-north/gondar'],
      ['/melke-kunture-unesco-world-heritage-site', '/destinations/addis-ababa/melka-kunture'],
      ['/bale-mountains-national-park-unesco-world-heritage-site', '/destinations/eastern-ethiopia/bale-mountains'],
      ['/konso-unesco-world-heritage-site', '/destinations/cultural-south/konso'],
      ['/harar-unesco-world-heritage-site', '/destinations/eastern-ethiopia/harar'],
      ['/lower-omo-unesco-world-heritage-site', '/destinations/cultural-south/omo-valley'],
      ['/lower-awash-unesco-world-heritage-site', '/destinations/afar/hadar'],
      ['/simein-national-park-unesco-world-heritage-site', '/destinations/historic-north/simien-mountains'],
      ['/lalibela-unesco-world-heritage-site', '/destinations/historic-north/lalibela'],
      ['/axum-unesco-world-heritage-site', '/destinations/historic-north/axum'],

      ['/addis-ababa-half-day-tour', '/tours/addis-ababa-half-day-city-tour'], ['/addis-ababa-half-day2', '/tours/addis-ababa-half-day-city-tour'],
      ['/addis-ababa-full-day', '/tours/addis-ababa-full-day-city-tour'],
      ['/full-day-addis-ababa-city-tour-history-culture-scenic-beauty', '/tours/addis-ababa-full-day-history-culture-scenery'],
      ['/full-day-addis-ababa-city-tour', '/tours/addis-ababa-full-day-city-tour'],
      ['/full-day-addis-ababa-religious-historical-tour', '/tours/addis-ababa-full-day-religious-historical-tour'],
      ['/half-day-city-tour-national-palace-and-trinty-cathedral', '/tours/addis-ababa-half-day-jubilee-palace'],
      ['/half-day-city-tour-national-museum-and-st-george', '/tours/addis-ababa-half-day-museum-st-george'],
      ['/a-half-day-city-tour-jubilee-palace', '/tours/addis-ababa-half-day-jubilee-palace'],
      ['/3-days-lalibela-tour', '/tours/3-days-lalibela'], ['/3-days-lalibela-tour-2', '/tours/3-days-lalibela'],
      ['/3-days-historic-harar-and-dire-dawa', '/tours/3-days-harar-dire-dawa'],
      ['/day-trip-to-adadi-mariam', '/tours/day-trip-adadi-mariam-tiya'],
      ['/day-trip-to-wenchi-crater-lake', '/tours/day-trip-wenchi-crater-lake'],
      ['/day-trip-to-debre-libanos', '/tours/day-trip-debre-libanos-blue-nile-gorge'],
      ['/photography-tour-omo-valley-with-surma-and-lalibela', '/tours/photography-tour-omo-valley-surma-lalibela'],
      ['/omo-valley-photography-tour', '/tours/photography-tour-omo-valley-lalibela'],
      ['/photography-tour-omo-valley-and-lalibela', '/tours/photography-tour-omo-valley-lalibela'],
      ['/historic-north-and-south-13-days', '/tours/13-days-historic-north-and-south'],
      ['/best-of-ethiopia-15-days', '/tours/15-days-best-of-ethiopia'],
      ['/bale-mountains-omo-valley-and-historic-north-15-days', '/tours/15-days-bale-omo-valley-historic-north'],
      ['/bale-mountains-and-omo-valley-11-days', '/tours/11-days-bale-mountains-omo-valley'],
      ['/desert-expedition-6-days', '/tours/6-days-danakil-desert-expedition'], ['/harar-3-days', '/tours/3-days-harar'],
      ['/awash-and-harar-4-days', '/tours/4-days-awash-harar'],
      ['/omo-valley-with-surma-and-lalibela-15-days', '/tours/15-days-omo-valley-surma-lalibela'],
      ['/omo-valley-with-lalibela-12-days', '/tours/12-days-omo-valley-lalibela'], ['/omo-valley-8-days', '/tours/8-days-omo-valley'],
      ['/7-days-rock-hewn-churches-of-tigrai', '/tours/7-days-rock-hewn-churches-of-tigray'],
      ['/7-days-historic-north-with-simein-mountains', '/tours/7-days-historic-north-simien-mountains'],
      ['/timket-festival-gondar-2026-10-days', '/tours/timket-festival-gondar'],
      ['/genna-ethiopian-christmas-lalibela-2026-8-days', '/tours/genna-ethiopian-christmas-lalibela'],

      ['/meskel-in-ethiopia', '/blog/meskel-in-ethiopia'], ['/from-asosa-to-lalibela-a-journey-of-love', '/blog/from-asosa-to-lalibela-a-journey-of-love'],
      ['/ethiopian-new-year', '/blog/ethiopian-new-year'], ['/when-roots-come-home', '/blog/when-roots-come-home'],
      ['/entoto-natural-park', '/blog/entoto-natural-park'], ['/ashenda-event', '/blog/ashenda'], ['/ashenda-festival', '/blog/ashenda'],
      ['/hoya-hoye-unveiling-the-tradition-of-buhe', '/blog/hoya-hoye-the-tradition-of-buhe'],
      ['/timket-ethiopian-epiphany', '/activities/timket'], ['/christmas', '/activities/genna'],
      ['/fiche-chembelala', '/activities/fiche-chambalala'], ['/volcano-and-desert-expeditions', '/activities/volcano-desert-expeditions'],
      ['/dramatic-landscape', '/activities/dramatic-landscapes'],
    ]

    const redirectsBySource = new Map([...contentRedirects, ...legacyAliases])
    return [...redirectsBySource]
      .filter(([source, destination]) => source !== destination)
      .map(([source, destination]) => ({ source, destination, permanent: true }))
  },
}

export default withNextIntl(nextConfig)
