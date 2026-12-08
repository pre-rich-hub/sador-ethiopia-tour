import "dotenv/config";
import { readFileSync } from "node:fs";
import { Prisma, PrismaClient } from "@prisma/client";
import { regions } from "../../frontend/content/regions.js";
import { testimonials } from "../../frontend/content/testimonials.js";
import { site } from "../../frontend/content/site.js";
import { fleet } from "../../frontend/content/fleet.js";
import { google } from "../../frontend/content/google.js";
import { tripadvisor } from "../../frontend/content/tripadvisor.js";

// Mirrors the English content hardcoded in the frontend into the DB. Additive
// and idempotent: re-running updates rows keyed by slug/key and rebuilds the
// review rows. Never touches the frontend or the existing admin shape.

const prisma = new PrismaClient({
  ...(process.env.DIRECT_URL ? { datasourceUrl: process.env.DIRECT_URL } : {}),
});

function readJson<T>(name: string): T {
  const url = new URL(`../../frontend/content/${name}.json`, import.meta.url);
  return JSON.parse(readFileSync(url, "utf8")) as T;
}

// Prisma rejects plain `null` for nullable Json fields; use JsonNull.
function jsonOrNull(value: unknown): Prisma.InputJsonValue | typeof Prisma.JsonNull {
  return value === null || value === undefined ? Prisma.JsonNull : (value as Prisma.InputJsonValue);
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function serialize(value: unknown): string {
  return JSON.stringify(value);
}

interface TourPrice {
  fromUsd: number;
  basis: string;
  tiers?: { label: string; usd: number }[];
  extras?: { label: string; usd: number }[];
}
interface ItineraryStep {
  day: number | null;
  title: string;
  paragraphs: string[];
  overnight: string | null;
}
interface TourJson {
  slug: string;
  title: string;
  category: string;
  days: number;
  duration: string;
  teaser: string;
  overview: string[];
  highlights: string[];
  itinerary: ItineraryStep[];
  included: string[];
  excluded: string[];
  price: TourPrice | null;
  departure: string | null;
  group: string | null;
  notes: string[];
  image: string;
  photos: string[];
  regions: string[];
  featured: boolean;
}
interface PlaceJson {
  slug: string;
  region: string;
  group: string | null;
  title: string;
  summary: string;
  body: string[];
  image: string;
  photos: string[];
}
interface ActivityJson {
  slug: string;
  category: string;
  title: string;
  summary: string;
  body: string[];
  image: string;
}
interface UnescoJson {
  slug: string;
  title: string;
  inscribed: number;
  summary: string;
  body: string[];
  image: string;
  place: string | null;
}
interface BlogJson {
  slug: string;
  title: string;
  date: string;
  author: string;
  category: string;
  cover: string;
  excerpt: string;
  blocks: unknown[];
  readingMinutes: number;
}

const blogCategories = [
  "destinations", "culture", "history", "nature", "wildlife", "festivals",
  "food", "adventure", "traditions", "tips", "people", "events",
] as const;

const layoverExperiences = [
  { key: "unity", image: "unity-park" },
  { key: "jubilee", image: "jubilee-palace" },
  { key: "heart", image: "addis-trinity" },
  { key: "heritage", image: "addis-lucy" },
  { key: "entoto", image: "entoto-maryam" },
  { key: "overnight", image: "yod-dancers" },
] as const;

interface LayoverMessages {
  label: string;
  name: string;
  tagline: string;
  intro: string;
  steps: { title?: string; text: string }[];
  customize: string;
}

const counts: Record<string, number> = {};

async function seedTours() {
  const tours = readJson<TourJson[]>("tours");
  for (const t of tours) {
    const data = {
      tourName: t.title,
      days: String(t.days),
      daysNumber: t.days,
      teaser: t.teaser,
      image: t.image,
      photos: t.photos as Prisma.InputJsonValue,
      regions: t.regions as Prisma.InputJsonValue,
      notes: t.notes as Prisma.InputJsonValue,
      price: jsonOrNull(t.price),
      departure: t.departure,
      groupLabel: t.group,
      itinerarySteps: t.itinerary as unknown as Prisma.InputJsonValue,
      overviewList: t.overview as Prisma.InputJsonValue,
      highlightsList: t.highlights as Prisma.InputJsonValue,
      includedList: t.included as Prisma.InputJsonValue,
      excludedList: t.excluded as Prisma.InputJsonValue,
      isFeatured: t.featured,
      // Keep the existing flat text columns populated with a serialized form.
      overview: serialize(t.overview),
      highlights: serialize(t.highlights),
      included: serialize(t.included),
      excluded: serialize(t.excluded),
      itinerary: serialize(t.itinerary),
      style: t.category,
    };
    await prisma.tour.upsert({ where: { slug: t.slug }, create: { slug: t.slug, ...data }, update: data });
  }
  counts.tours = tours.length;
}

async function seedDestinations() {
  const places = readJson<PlaceJson[]>("places");
  for (const p of places) {
    const data = {
      destinationName: p.title,
      region: p.region,
      tag: p.group,
      group: p.group,
      teaser: p.summary,
      summary: p.summary,
      description: p.summary,
      intro: p.body[0] ?? null,
      body: p.body as Prisma.InputJsonValue,
      photos: p.photos as Prisma.InputJsonValue,
      imageUrl: p.image,
      highlights: serialize([]),
    };
    await prisma.destination.upsert({
      where: { slug: p.slug },
      create: { slug: p.slug, ...data },
      update: data,
    });
  }
  counts.destinations = places.length;
}

async function seedActivities() {
  const activities = readJson<ActivityJson[]>("activities");
  for (const a of activities) {
    const data = {
      category: a.category,
      title: a.title,
      summary: a.summary,
      body: a.body as Prisma.InputJsonValue,
      image: a.image,
    };
    await prisma.activity.upsert({ where: { slug: a.slug }, create: { slug: a.slug, ...data }, update: data });
  }
  counts.activities = activities.length;
}

async function seedUnesco() {
  const sites = readJson<UnescoJson[]>("unesco");
  for (const s of sites) {
    const data = {
      title: s.title,
      inscribed: s.inscribed,
      summary: s.summary,
      body: s.body as Prisma.InputJsonValue,
      image: s.image,
      place: s.place,
    };
    await prisma.unescoSite.upsert({ where: { slug: s.slug }, create: { slug: s.slug, ...data }, update: data });
  }
  counts.unescoSites = sites.length;
}

async function seedBlog() {
  const posts = readJson<BlogJson[]>("blog");
  const categoryIds = new Map<string, number>();
  for (const slug of blogCategories) {
    const name = slug.charAt(0).toUpperCase() + slug.slice(1);
    const row = await prisma.blogCategory.upsert({
      where: { slug },
      create: { slug, name },
      update: { name },
    });
    categoryIds.set(slug, row.id);
  }
  for (const p of posts) {
    const data = {
      blogTitle: p.title,
      description: p.excerpt,
      imageUrl: p.cover,
      author: p.author,
      blocks: p.blocks as Prisma.InputJsonValue,
      readingMinutes: p.readingMinutes,
      readTime: `${p.readingMinutes} min read`,
      isFeatured: false,
      updatedOn: new Date(p.date),
      categoryId: categoryIds.get(p.category) ?? null,
    };
    await prisma.blog.upsert({ where: { slug: p.slug }, create: { slug: p.slug, ...data }, update: data });
  }
  counts.blog = posts.length;
}

async function seedRegions() {
  for (const r of regions) {
    const data = {
      name: r.name,
      short: r.short,
      tagline: r.tagline,
      intro: r.intro as Prisma.InputJsonValue,
      image: r.image,
      tourRegion: r.tourRegion,
    };
    await prisma.region.upsert({ where: { slug: r.slug }, create: { slug: r.slug, ...data }, update: data });
  }
  counts.regions = regions.length;
}

async function seedVehicles() {
  for (const v of fleet) {
    const data = {
      seats: v.seats,
      bags: v.bags,
      drive: v.drive,
      studio: v.studio,
      photos: v.photos as unknown as Prisma.InputJsonValue,
    };
    await prisma.vehicle.upsert({ where: { key: v.key }, create: { key: v.key, ...data }, update: data });
  }
  counts.vehicles = fleet.length;
}

async function seedLayover() {
  const messages = JSON.parse(
    readFileSync(new URL("../../frontend/messages/en.json", import.meta.url), "utf8"),
  ) as { Layover: { experiences: Record<string, LayoverMessages> } };
  const experiences = messages.Layover.experiences;
  for (const [index, exp] of layoverExperiences.entries()) {
    const m = experiences[exp.key];
    if (!m) throw new Error(`Missing layover experience: ${exp.key}`);
    // price/includes/bestFor are required in the existing schema and have no
    // source in the frontend; price/includes are empty, bestFor holds tagline.
    const data = {
      hours: m.label,
      title: m.name,
      price: "",
      includes: "",
      bestFor: m.tagline,
      imageUrl: exp.image,
      teaser: m.intro,
      itinerary: serialize(m.steps),
      itineraryJson: m.steps as unknown as Prisma.InputJsonValue,
      customize: m.customize,
      tagline: m.tagline,
      sortOrder: index,
    };
    await prisma.layoverPackage.upsert({
      where: { slug: exp.key },
      create: { slug: exp.key, ...data },
      update: data,
    });
  }
  counts.layoverPackages = layoverExperiences.length;
}

async function seedTestimonials() {
  for (const [index, t] of testimonials.entries()) {
    const slug = `website-${index}-${slugify(t.name)}`;
    const data = {
      message: t.quote,
      reviewerName: t.name,
      country: t.country ?? null,
      lang: t.lang,
      trip: t.trip ?? null,
      platform: "Website",
    };
    await prisma.testimonial.upsert({ where: { slug }, create: { slug, ...data }, update: data });
  }

  // Rebuild external reviews so stale/removed ones don't linger.
  await prisma.testimonial.deleteMany({ where: { platform: { in: ["Google", "Tripadvisor"] } } });

  await prisma.testimonial.createMany({
    data: google.reviews.map((r, index) => ({
      slug: `google-${index}-${slugify(r.name)}`,
      message: r.quote,
      reviewerName: r.name,
      country: r.country ?? null,
      lang: r.lang,
      trip: r.trip ?? null,
      platform: "Google",
    })),
  });

  await prisma.testimonial.createMany({
    data: tripadvisor.reviews.map((r, index) => ({
      slug: `tripadvisor-${index}-${slugify(r.name)}`,
      message: "",
      reviewerName: r.name,
      title: r.title,
      reviewDate: r.date,
      trip: "trip" in r ? r.trip : null,
      platform: "Tripadvisor",
    })),
  });

  counts.testimonials = testimonials.length;
  counts.googleReviews = google.reviews.length;
  counts.tripadvisorReviews = tripadvisor.reviews.length;
}

async function seedSettings() {
  const settings: [string, unknown][] = [
    ["site", site],
    [
      "reviews.google",
      { url: google.url, rating: google.rating, reviewCount: google.reviewCount },
    ],
    [
      "reviews.tripadvisor",
      {
        url: tripadvisor.url,
        rating: tripadvisor.rating,
        reviewCount: tripadvisor.reviewCount,
        ranking: tripadvisor.ranking,
      },
    ],
  ];
  for (const [key, value] of settings) {
    const input = value as Prisma.InputJsonValue;
    await prisma.siteSetting.upsert({
      where: { key },
      create: { key, value: input },
      update: { value: input },
    });
  }
  counts.siteSettings = settings.length;
}

async function main() {
  await seedTours();
  await seedDestinations();
  await seedActivities();
  await seedUnesco();
  await seedBlog();
  await seedRegions();
  await seedVehicles();
  await seedLayover();
  await seedTestimonials();
  await seedSettings();
  console.log("Content mirror seeded:", counts);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
