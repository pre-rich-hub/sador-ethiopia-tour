# Sador Ethiopia Tours — website

Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · next-intl. Static site, no backend.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (all pages are statically generated)
npm run typecheck
```

## Structure

```text
app/
  [locale]/            One folder per route; pages only compose components and read content.
    page.tsx           Home
    tours/             Journey listing + [slug] detail
    destinations/      Regions → [region] → [place]
    activities/        Experiences + [slug]
    blog/              Journal + [slug]
    about, about-ethiopia, ethiopian-heritage-tours, unesco-world-heritage-sites, contact, terms
  sitemap.ts, robots.ts
components/
  layout/              Header (mega-menu, language switcher), Footer, newsletter, WhatsApp button
  sections/            Sections reused on several pages (plan CTA, reviews, partners)
  ui/                  Small primitives (buttons, headings, hero, reveal, icons)
  seo/                 JSON-LD
features/              Domain components: home, tours, destinations, gallery, enquiry
content/               All site content — JSON for tours/places/activities/UNESCO/blog,
                       TS for regions, company info, long-form pages and reviews
lib/                   Content loaders & types, SEO helpers, utilities
i18n/, messages/       Locales (en, fr, de, it, es) and UI strings
public/images/         Two local fallback photos; other site photos use Cloudinary
lib/cloudinary-image-map.json
                       Maps local content paths to Cloudinary public IDs
```

## Editing content

- **Tours** — `content/tours.json` (itinerary, inclusions, prices, photos).
- **Destinations** — `content/places.json`; region intros in `content/regions.ts`.
- **Company details** (phones, email, socials) — `content/site.ts`.
- **UI text and translations** — `messages/<locale>.json`; long-form content translations live in `content/i18n/<locale>.json`.

English is the source for long-form content. French, German, Italian, and Spanish
drafts cover tours, destinations, activities, UNESCO entries, blog posts, and
long-form pages. Run `npm run check:translations` to catch missing content or UI
keys. New translations, especially legal and family-reunion copy, need human
review before publication. Traveller reviews remain in their original language.

## Forms

There is no server. The enquiry and newsletter forms open a pre-filled email to
`info@sadorethiopiatours.com`, with WhatsApp offered as an alternative.
