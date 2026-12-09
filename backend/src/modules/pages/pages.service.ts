import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "../../config/database.js";

// Content pages the admin can rewrite. The frontend owns each page's original
// text and shows it while no row exists, so a page only needs a row once the
// admin has saved a change. "Reset to original" deletes the row.
export const pageKeys = ["terms", "about", "aboutEthiopia", "familyTrip"] as const;
export type PageKey = (typeof pageKeys)[number];
export const pageKeySchema = z.enum(pageKeys);

const PAGE_PREFIX = "page:";

const line = (max: number) => z.string().trim().min(1, "Text cannot be empty").max(max);
const lines = (max: number) => z.array(line(max)).min(1, "Add at least one line").max(200);

const termsSchema = z
  .array(
    z
      .object({
        title: line(300),
        body: lines(5000),
      })
      .strict(),
  )
  .min(1, "Add at least one term")
  .max(50);

const aboutEthiopiaSchema = z
  .object({
    intro: lines(5000),
    facts: z
      .array(
        z
          .object({
            value: line(200),
            label: line(200),
          })
          .strict(),
      )
      .max(30),
    sections: z
      .array(
        z
          .object({
            id: z
              .string()
              .trim()
              .regex(
                /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
                "Section ids use lowercase letters, numbers and dashes",
              )
              .max(80),
            title: line(300),
            image: line(500),
            body: lines(5000),
          })
          .strict(),
      )
      .min(1, "Add at least one section")
      .max(40)
      .refine(
        (sections) => new Set(sections.map((section) => section.id)).size === sections.length,
        "Each section needs a different id",
      ),
    climate: z
      .object({
        intro: line(5000),
        zones: z
          .array(
            z
              .object({
                name: line(200),
                range: line(200),
                body: line(2000),
              })
              .strict(),
          )
          .max(20),
        best: line(5000),
      })
      .strict(),
  })
  .strict();

const familyTripSchema = z
  .object({
    intro: lines(5000),
    expect: line(5000),
    why: z
      .array(
        z
          .object({
            title: line(300),
            body: line(3000),
          })
          .strict(),
      )
      .max(30),
    included: z
      .array(
        z
          .object({
            title: line(300),
            items: lines(2000),
          })
          .strict(),
      )
      .max(30),
  })
  .strict();

const aboutSchema = z
  .object({
    intro: lines(5000),
    belief: line(5000),
    story: lines(5000),
    storyQuote: line(5000),
    founder: z
      .object({
        name: line(200),
        role: line(200),
        image: line(500),
        bio: lines(5000),
        philosophy: line(5000),
        closing: line(5000),
      })
      .strict(),
    partnersIntro: line(10000),
    partners: z
      .array(
        z
          .object({
            name: line(200),
            role: line(200),
            region: line(200),
            image: line(500),
            company: z.union([
              z.null(),
              z
                .object({
                  name: line(300),
                  href: z.string().trim().url(),
                })
                .strict(),
            ]),
            body: lines(5000),
          })
          .strict(),
      )
      .max(30),
    teamIntro: line(5000),
    team: z
      .array(
        z
          .object({
            title: line(300),
            body: line(3000),
          })
          .strict(),
      )
      .max(30),
    services: z
      .array(
        z
          .object({
            title: line(300),
            body: line(3000),
          })
          .strict(),
      )
      .max(50),
    heritage: lines(5000),
    why: z
      .array(
        z
          .object({
            title: line(300),
            body: line(3000),
          })
          .strict(),
      )
      .max(30),
    mission: line(5000),
    vision: line(5000),
    values: z
      .array(
        z
          .object({
            title: line(300),
            body: line(3000),
          })
          .strict(),
      )
      .max(30),
    africa: z
      .object({
        body: line(10000),
        destinations: lines(200),
      })
      .strict(),
    closing: lines(5000),
  })
  .strict();

const pageSchemas = {
  terms: termsSchema,
  about: aboutSchema,
  aboutEthiopia: aboutEthiopiaSchema,
  familyTrip: familyTripSchema,
} satisfies Record<PageKey, z.ZodTypeAny>;

function schemaFor(key: PageKey): z.ZodTypeAny {
  return pageSchemas[key];
}

/** Validate and tidy a page before it is stored. Throws a ZodError when invalid. */
export function parsePage(key: PageKey, input: unknown) {
  return schemaFor(key).parse(input);
}

export async function getPage(key: PageKey): Promise<unknown | null> {
  const row = await prisma.siteSetting.findUnique({ where: { key: PAGE_PREFIX + key } });
  if (!row) return null;
  // A row written by an older version must not break the page: fall back.
  const parsed = schemaFor(key).safeParse(row.value);
  return parsed.success ? parsed.data : null;
}

export async function getPages(): Promise<Record<PageKey, unknown | null>> {
  const rows = await prisma.siteSetting.findMany({
    where: { key: { startsWith: PAGE_PREFIX } },
  });
  const pages = Object.fromEntries(pageKeys.map((key) => [key, null])) as Record<
    PageKey,
    unknown | null
  >;
  for (const row of rows) {
    const key = pageKeySchema.safeParse(row.key.slice(PAGE_PREFIX.length));
    if (!key.success) continue;
    const parsed = schemaFor(key.data).safeParse(row.value);
    if (parsed.success) pages[key.data] = parsed.data;
  }
  return pages;
}

export async function setPage(key: PageKey, value: unknown) {
  const json = value as Prisma.InputJsonValue;
  await prisma.siteSetting.upsert({
    where: { key: PAGE_PREFIX + key },
    create: { key: PAGE_PREFIX + key, value: json },
    update: { value: json },
  });
}

export async function clearPage(key: PageKey) {
  await prisma.siteSetting.deleteMany({ where: { key: PAGE_PREFIX + key } });
}
