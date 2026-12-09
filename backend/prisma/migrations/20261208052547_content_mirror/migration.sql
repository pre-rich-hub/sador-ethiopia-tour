-- AlterTable
ALTER TABLE "blog" ADD COLUMN     "blocks" JSONB,
ADD COLUMN     "reading_minutes" INTEGER;

-- AlterTable
ALTER TABLE "destinations" ADD COLUMN     "body" JSONB,
ADD COLUMN     "group" TEXT,
ADD COLUMN     "photos" JSONB,
ADD COLUMN     "summary" TEXT;

-- AlterTable
ALTER TABLE "layover_packages" ADD COLUMN     "customize" TEXT,
ADD COLUMN     "itinerary_json" JSONB,
ADD COLUMN     "tagline" TEXT;

-- AlterTable
ALTER TABLE "testimonials" ADD COLUMN     "country" TEXT,
ADD COLUMN     "lang" TEXT,
ADD COLUMN     "trip" TEXT;

-- AlterTable
ALTER TABLE "tours" ADD COLUMN     "days_number" DOUBLE PRECISION,
ADD COLUMN     "departure" TEXT,
ADD COLUMN     "excluded_list" JSONB,
ADD COLUMN     "group_label" TEXT,
ADD COLUMN     "highlights_list" JSONB,
ADD COLUMN     "image" TEXT,
ADD COLUMN     "included_list" JSONB,
ADD COLUMN     "itinerary_steps" JSONB,
ADD COLUMN     "notes" JSONB,
ADD COLUMN     "overview_list" JSONB,
ADD COLUMN     "photos" JSONB,
ADD COLUMN     "price" JSONB,
ADD COLUMN     "regions" JSONB;

-- CreateTable
CREATE TABLE "regions" (
    "id" SERIAL NOT NULL,
    "slug" VARCHAR(255) NOT NULL,
    "name" TEXT NOT NULL,
    "short" TEXT NOT NULL,
    "tagline" TEXT NOT NULL,
    "intro" JSONB NOT NULL,
    "image" TEXT NOT NULL,
    "tour_region" TEXT NOT NULL,

    CONSTRAINT "regions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "activities" (
    "id" SERIAL NOT NULL,
    "slug" VARCHAR(255) NOT NULL,
    "category" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "body" JSONB NOT NULL,
    "image" TEXT NOT NULL,

    CONSTRAINT "activities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "unesco_sites" (
    "id" SERIAL NOT NULL,
    "slug" VARCHAR(255) NOT NULL,
    "title" TEXT NOT NULL,
    "inscribed" INTEGER NOT NULL,
    "summary" TEXT NOT NULL,
    "body" JSONB NOT NULL,
    "image" TEXT NOT NULL,
    "place" TEXT,

    CONSTRAINT "unesco_sites_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vehicles" (
    "id" SERIAL NOT NULL,
    "key" VARCHAR(255) NOT NULL,
    "seats" INTEGER NOT NULL,
    "bags" INTEGER NOT NULL,
    "drive" TEXT NOT NULL,
    "studio" BOOLEAN NOT NULL,
    "photos" JSONB NOT NULL,

    CONSTRAINT "vehicles_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "regions_slug_key" ON "regions"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "activities_slug_key" ON "activities"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "unesco_sites_slug_key" ON "unesco_sites"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "vehicles_key_key" ON "vehicles"("key");
