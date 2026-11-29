-- CreateTable
CREATE TABLE "admin_table" (
    "id" SERIAL NOT NULL,
    "name" TEXT,
    "email" TEXT,
    "password_hash" TEXT,
    "profile_pic_url" TEXT,
    "token_version" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "admin_table_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tours" (
    "id" SERIAL NOT NULL,
    "destination_id" INTEGER,
    "slug" VARCHAR(255) NOT NULL,
    "tour_name" TEXT NOT NULL,
    "adult_price" DECIMAL(10,2),
    "child_price" DECIMAL(10,2),
    "discount" TEXT,
    "rating" DECIMAL(3,1),
    "no_of_rates" INTEGER,
    "is_featured" BOOLEAN DEFAULT false,
    "overview" TEXT,
    "included" TEXT,
    "excluded" TEXT,
    "itinerary" TEXT,
    "journey_map" TEXT,
    "cta_band_image_url" TEXT,
    "days" TEXT,
    "nights" INTEGER,
    "style" TEXT,
    "season" TEXT,
    "group_size" TEXT,
    "teaser" TEXT,
    "highlights" TEXT,
    "places" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tours_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "destinations" (
    "id" SERIAL NOT NULL,
    "slug" VARCHAR(255) NOT NULL,
    "destination_name" TEXT NOT NULL,
    "description" TEXT,
    "image_url" TEXT,
    "region" TEXT,
    "tag" TEXT,
    "teaser" TEXT,
    "intro" TEXT,
    "best_time" TEXT,
    "duration" TEXT,
    "altitude" TEXT,
    "highlights" TEXT,

    CONSTRAINT "destinations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tour_destination_junction" (
    "tour_id" INTEGER NOT NULL,
    "destination_id" INTEGER NOT NULL,

    CONSTRAINT "tour_destination_junction_pkey" PRIMARY KEY ("tour_id","destination_id")
);

-- CreateTable
CREATE TABLE "tour_category" (
    "id" SERIAL NOT NULL,
    "category_name" TEXT NOT NULL,
    "slug" VARCHAR(255),
    "created_at" TIMESTAMP(3),

    CONSTRAINT "tour_category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tour_category_junction" (
    "tour_id" INTEGER NOT NULL,
    "category_id" INTEGER NOT NULL,

    CONSTRAINT "tour_category_junction_pkey" PRIMARY KEY ("tour_id","category_id")
);

-- CreateTable
CREATE TABLE "gallery" (
    "id" SERIAL NOT NULL,
    "image_url" TEXT NOT NULL,
    "tour_id" INTEGER,
    "location" TEXT,
    "caption" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "gallery_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tour_blocked_dates" (
    "id" SERIAL NOT NULL,
    "tour_id" INTEGER NOT NULL,
    "date" DATE NOT NULL,
    "reason" TEXT,

    CONSTRAINT "tour_blocked_dates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bookings" (
    "id" SERIAL NOT NULL,
    "tour_id" INTEGER,
    "full_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "chosen_date" DATE NOT NULL,
    "no_of_adults" INTEGER NOT NULL,
    "no_of_children" INTEGER NOT NULL,
    "status" TEXT DEFAULT 'Pending',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bookings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contacts" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "contacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "blog" (
    "id" SERIAL NOT NULL,
    "slug" VARCHAR(255) NOT NULL,
    "blog_title" TEXT NOT NULL,
    "description" TEXT,
    "content" TEXT,
    "image_url" TEXT,
    "author" TEXT,
    "author_role" TEXT,
    "author_image" TEXT,
    "read_time" TEXT,
    "is_featured" BOOLEAN NOT NULL DEFAULT false,
    "updated_on" TIMESTAMP(3),
    "categoryId" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "blog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "blog_category" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "slug" VARCHAR(255),

    CONSTRAINT "blog_category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subscribers" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "subscribers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "testimonials" (
    "id" SERIAL NOT NULL,
    "message" TEXT NOT NULL,
    "reviewer_name" TEXT NOT NULL,
    "profession" TEXT,
    "slug" VARCHAR(255),
    "image_url" TEXT,
    "platform" TEXT,
    "rating" INTEGER,
    "title" TEXT,
    "review_date" TEXT,

    CONSTRAINT "testimonials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "layover_packages" (
    "id" SERIAL NOT NULL,
    "slug" VARCHAR(255) NOT NULL,
    "hours" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "price" TEXT NOT NULL,
    "image_url" TEXT,
    "teaser" TEXT NOT NULL,
    "itinerary" TEXT NOT NULL,
    "includes" TEXT NOT NULL,
    "best_for" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "layover_packages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "site_settings" (
    "key" VARCHAR(100) NOT NULL,
    "value" JSONB NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "site_settings_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "media_assets" (
    "id" UUID NOT NULL,
    "content" BYTEA NOT NULL,
    "mime_type" TEXT NOT NULL,
    "original_name" TEXT,
    "size" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "media_assets_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "admin_table_email_key" ON "admin_table"("email");

-- CreateIndex
CREATE UNIQUE INDEX "tours_slug_key" ON "tours"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "destinations_slug_key" ON "destinations"("slug");

-- CreateIndex
CREATE INDEX "tour_destination_junction_destination_id_idx" ON "tour_destination_junction"("destination_id");

-- CreateIndex
CREATE UNIQUE INDEX "tour_category_slug_key" ON "tour_category"("slug");

-- CreateIndex
CREATE INDEX "tour_blocked_dates_tour_id_date_idx" ON "tour_blocked_dates"("tour_id", "date");

-- CreateIndex
CREATE UNIQUE INDEX "tour_blocked_dates_tour_id_date_key" ON "tour_blocked_dates"("tour_id", "date");

-- CreateIndex
CREATE INDEX "bookings_tour_id_idx" ON "bookings"("tour_id");

-- CreateIndex
CREATE INDEX "bookings_created_at_idx" ON "bookings"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "blog_slug_key" ON "blog"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "blog_category_name_key" ON "blog_category"("name");

-- CreateIndex
CREATE UNIQUE INDEX "blog_category_slug_key" ON "blog_category"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "subscribers_email_key" ON "subscribers"("email");

-- CreateIndex
CREATE UNIQUE INDEX "testimonials_slug_key" ON "testimonials"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "layover_packages_slug_key" ON "layover_packages"("slug");

-- AddForeignKey
ALTER TABLE "tours" ADD CONSTRAINT "tours_destination_id_fkey" FOREIGN KEY ("destination_id") REFERENCES "destinations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tour_destination_junction" ADD CONSTRAINT "tour_destination_junction_tour_id_fkey" FOREIGN KEY ("tour_id") REFERENCES "tours"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tour_destination_junction" ADD CONSTRAINT "tour_destination_junction_destination_id_fkey" FOREIGN KEY ("destination_id") REFERENCES "destinations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tour_category_junction" ADD CONSTRAINT "tour_category_junction_tour_id_fkey" FOREIGN KEY ("tour_id") REFERENCES "tours"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tour_category_junction" ADD CONSTRAINT "tour_category_junction_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "tour_category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gallery" ADD CONSTRAINT "gallery_tour_id_fkey" FOREIGN KEY ("tour_id") REFERENCES "tours"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tour_blocked_dates" ADD CONSTRAINT "tour_blocked_dates_tour_id_fkey" FOREIGN KEY ("tour_id") REFERENCES "tours"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_tour_id_fkey" FOREIGN KEY ("tour_id") REFERENCES "tours"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blog" ADD CONSTRAINT "blog_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "blog_category"("id") ON DELETE SET NULL ON UPDATE CASCADE;
