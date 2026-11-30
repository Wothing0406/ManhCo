-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password_hash" TEXT NOT NULL,
    "full_name" VARCHAR(255) NOT NULL,
    "role" VARCHAR(32) NOT NULL DEFAULT 'ADMIN',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "system_settings" (
    "key" VARCHAR(128) NOT NULL,
    "value_json" JSONB NOT NULL,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "system_settings_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "workshops" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(160) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "artisan_name" VARCHAR(255) NOT NULL,
    "phone" VARCHAR(32) NOT NULL,
    "zalo_phone" VARCHAR(32) NOT NULL,
    "commune" VARCHAR(255) NOT NULL,
    "district" VARCHAR(160) NOT NULL,
    "province" VARCHAR(160) NOT NULL DEFAULT 'Thái Nguyên',
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "craft_years" INTEGER NOT NULL,
    "bio" TEXT NOT NULL,
    "avatar_url" TEXT,
    "craft_video_url" TEXT,
    "specialty_tags" JSONB NOT NULL,
    "max_width_cm" INTEGER NOT NULL DEFAULT 200,
    "max_height_cm" INTEGER NOT NULL DEFAULT 250,
    "supports_stencil" BOOLEAN NOT NULL DEFAULT true,
    "capabilities_json" JSONB NOT NULL,
    "avg_lead_days" INTEGER NOT NULL DEFAULT 5,
    "rating_avg" DECIMAL(3,2) NOT NULL DEFAULT 0.00,
    "rating_count" INTEGER NOT NULL DEFAULT 0,
    "completed_orders_count" INTEGER NOT NULL DEFAULT 0,
    "status" VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "workshops_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "materials" (
    "id" UUID NOT NULL,
    "type" VARCHAR(32) NOT NULL,
    "code" VARCHAR(64) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "specs_json" JSONB NOT NULL,
    "reference_price" INTEGER NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "materials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "designs" (
    "id" UUID NOT NULL,
    "guest_session_id" VARCHAR(128) NOT NULL,
    "size_code" VARCHAR(32) NOT NULL,
    "width_cm" INTEGER NOT NULL,
    "height_cm" INTEGER NOT NULL,
    "slat_count" INTEGER NOT NULL,
    "stitch_cols" INTEGER NOT NULL,
    "has_stencil" BOOLEAN NOT NULL DEFAULT false,
    "canvas_state_json" JSONB NOT NULL,
    "slat_rle_json" JSONB NOT NULL,
    "procedural_preview_url" TEXT NOT NULL,
    "camera_mockup_url" TEXT,
    "estimated_craft_price" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "designs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cart_items" (
    "id" UUID NOT NULL,
    "guest_session_id" VARCHAR(128) NOT NULL,
    "design_id" UUID NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "item_note" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "cart_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "orders" (
    "id" UUID NOT NULL,
    "order_code" VARCHAR(32) NOT NULL,
    "idempotency_key" UUID NOT NULL,
    "guest_session_id" VARCHAR(128),
    "ip_hash" VARCHAR(128),
    "preferred_workshop_id" UUID,
    "assigned_workshop_id" UUID,
    "fulfillment_type" VARCHAR(64) NOT NULL,
    "workshop_visit_date" DATE,
    "workshop_group_size" INTEGER,
    "customer_name" VARCHAR(255) NOT NULL,
    "customer_phone" VARCHAR(32) NOT NULL,
    "customer_zalo" VARCHAR(32) NOT NULL,
    "customer_email" VARCHAR(255),
    "shipping_province" VARCHAR(160),
    "shipping_district" VARCHAR(160),
    "shipping_ward" VARCHAR(160),
    "shipping_address_detail" TEXT,
    "shipping_lat" DOUBLE PRECISION,
    "shipping_lng" DOUBLE PRECISION,
    "distance_km" DECIMAL(8,2),
    "distance_source" VARCHAR(32) NOT NULL DEFAULT 'NONE',
    "shipping_tier" VARCHAR(32) NOT NULL DEFAULT 'PICKUP',
    "shipping_provider" VARCHAR(160),
    "estimated_craft_price" INTEGER NOT NULL,
    "estimated_shipping_fee" INTEGER,
    "workshop_quoted_price" INTEGER,
    "platform_fee" INTEGER,
    "workshop_lead_days" INTEGER,
    "final_craft_price" INTEGER,
    "final_shipping_fee" INTEGER,
    "customer_note" TEXT,
    "status" VARCHAR(64) NOT NULL DEFAULT 'QUOTE_REQUESTED',
    "production_sheet_url" TEXT,
    "artisan_magic_token_hash" VARCHAR(128),
    "magic_token_expires_at" TIMESTAMPTZ(6),
    "tracking_code" VARCHAR(128),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "order_items" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "design_id" UUID NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "unit_estimated_price" INTEGER NOT NULL,
    "unit_final_price" INTEGER,
    "item_note" TEXT,

    CONSTRAINT "order_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "order_events" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "from_status" VARCHAR(64),
    "to_status" VARCHAR(64) NOT NULL,
    "actor_type" VARCHAR(32) NOT NULL,
    "note" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "order_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "digital_passports" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "order_item_id" UUID NOT NULL,
    "passport_code" VARCHAR(64) NOT NULL,
    "qr_url" TEXT NOT NULL,
    "finished_photos_json" JSONB NOT NULL,
    "craft_video_url" TEXT,
    "preservation_guide" TEXT NOT NULL,
    "artisan_story_note" TEXT,
    "published_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "digital_passports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workshop_reviews" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "workshop_id" UUID NOT NULL,
    "customer_name" VARCHAR(255) NOT NULL,
    "rating" INTEGER NOT NULL,
    "comment" TEXT NOT NULL,
    "photo_url" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "workshop_reviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workshop_visit_requests" (
    "id" UUID NOT NULL,
    "workshop_id" UUID,
    "visitor_name" VARCHAR(255) NOT NULL,
    "visitor_phone" VARCHAR(32) NOT NULL,
    "group_size" INTEGER NOT NULL DEFAULT 2,
    "preferred_date" DATE NOT NULL,
    "note" TEXT,
    "status" VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "workshop_visit_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification_logs" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "channel" VARCHAR(32) NOT NULL,
    "recipient" VARCHAR(255) NOT NULL,
    "payload_json" JSONB NOT NULL,
    "status" VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "last_error" TEXT,
    "sent_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rate_limit_buckets" (
    "key" VARCHAR(255) NOT NULL,
    "hits" INTEGER NOT NULL DEFAULT 1,
    "window_reset_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "rate_limit_buckets_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "blocked_contacts" (
    "id" UUID NOT NULL,
    "type" VARCHAR(32) NOT NULL,
    "value" VARCHAR(255) NOT NULL,
    "reason" TEXT NOT NULL,
    "blocked_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "blocked_contacts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "workshops_slug_key" ON "workshops"("slug");

-- CreateIndex
CREATE INDEX "workshops_status_rating_avg_completed_orders_count_idx" ON "workshops"("status", "rating_avg" DESC, "completed_orders_count" DESC);

-- CreateIndex
CREATE INDEX "workshops_district_idx" ON "workshops"("district");

-- CreateIndex
CREATE UNIQUE INDEX "materials_code_key" ON "materials"("code");

-- CreateIndex
CREATE INDEX "materials_type_is_active_sort_order_idx" ON "materials"("type", "is_active", "sort_order");

-- CreateIndex
CREATE INDEX "designs_guest_session_id_created_at_idx" ON "designs"("guest_session_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "cart_items_guest_session_id_created_at_idx" ON "cart_items"("guest_session_id", "created_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "orders_order_code_key" ON "orders"("order_code");

-- CreateIndex
CREATE UNIQUE INDEX "orders_idempotency_key_key" ON "orders"("idempotency_key");

-- CreateIndex
CREATE UNIQUE INDEX "orders_artisan_magic_token_hash_key" ON "orders"("artisan_magic_token_hash");

-- CreateIndex
CREATE INDEX "orders_status_created_at_idx" ON "orders"("status", "created_at" DESC);

-- CreateIndex
CREATE INDEX "orders_assigned_workshop_id_status_idx" ON "orders"("assigned_workshop_id", "status");

-- CreateIndex
CREATE INDEX "orders_customer_phone_order_code_idx" ON "orders"("customer_phone", "order_code");

-- CreateIndex
CREATE INDEX "orders_customer_phone_status_idx" ON "orders"("customer_phone", "status");

-- CreateIndex
CREATE INDEX "order_items_order_id_idx" ON "order_items"("order_id");

-- CreateIndex
CREATE INDEX "order_events_order_id_created_at_idx" ON "order_events"("order_id", "created_at" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "digital_passports_order_item_id_key" ON "digital_passports"("order_item_id");

-- CreateIndex
CREATE UNIQUE INDEX "digital_passports_passport_code_key" ON "digital_passports"("passport_code");

-- CreateIndex
CREATE UNIQUE INDEX "workshop_reviews_order_id_key" ON "workshop_reviews"("order_id");

-- CreateIndex
CREATE INDEX "workshop_reviews_workshop_id_created_at_idx" ON "workshop_reviews"("workshop_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "notification_logs_status_created_at_idx" ON "notification_logs"("status", "created_at" DESC);

-- CreateIndex
CREATE INDEX "notification_logs_order_id_idx" ON "notification_logs"("order_id");

-- CreateIndex
CREATE INDEX "rate_limit_buckets_window_reset_at_idx" ON "rate_limit_buckets"("window_reset_at");

-- CreateIndex
CREATE UNIQUE INDEX "blocked_contacts_value_key" ON "blocked_contacts"("value");

-- CreateIndex
CREATE INDEX "blocked_contacts_type_value_idx" ON "blocked_contacts"("type", "value");

-- AddForeignKey
ALTER TABLE "cart_items" ADD CONSTRAINT "cart_items_design_id_fkey" FOREIGN KEY ("design_id") REFERENCES "designs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_preferred_workshop_id_fkey" FOREIGN KEY ("preferred_workshop_id") REFERENCES "workshops"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_assigned_workshop_id_fkey" FOREIGN KEY ("assigned_workshop_id") REFERENCES "workshops"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_design_id_fkey" FOREIGN KEY ("design_id") REFERENCES "designs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_events" ADD CONSTRAINT "order_events_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "digital_passports" ADD CONSTRAINT "digital_passports_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "digital_passports" ADD CONSTRAINT "digital_passports_order_item_id_fkey" FOREIGN KEY ("order_item_id") REFERENCES "order_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workshop_reviews" ADD CONSTRAINT "workshop_reviews_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workshop_reviews" ADD CONSTRAINT "workshop_reviews_workshop_id_fkey" FOREIGN KEY ("workshop_id") REFERENCES "workshops"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workshop_visit_requests" ADD CONSTRAINT "workshop_visit_requests_workshop_id_fkey" FOREIGN KEY ("workshop_id") REFERENCES "workshops"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_logs" ADD CONSTRAINT "notification_logs_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blocked_contacts" ADD CONSTRAINT "blocked_contacts_blocked_by_fkey" FOREIGN KEY ("blocked_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
