-- CreateTable
CREATE TABLE "ai_training_examples" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(128) NOT NULL,
    "category" VARCHAR(48) NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "user_prompt" TEXT NOT NULL,
    "ideal_output_json" JSONB NOT NULL,
    "cultural_notes" TEXT,
    "quality_score" INTEGER NOT NULL DEFAULT 5,
    "positive_votes" INTEGER NOT NULL DEFAULT 1,
    "negative_votes" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "ai_training_examples_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_generation_logs" (
    "id" UUID NOT NULL,
    "guest_session_id" VARCHAR(128),
    "task_type" VARCHAR(48) NOT NULL,
    "prompt_text" TEXT NOT NULL,
    "model_used" VARCHAR(64) NOT NULL,
    "used_example_ids" JSONB NOT NULL,
    "output_json" JSONB NOT NULL,
    "feedback_score" INTEGER,
    "applied_to_studio" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_generation_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ai_training_examples_slug_key" ON "ai_training_examples"("slug");

-- CreateIndex
CREATE INDEX "ai_training_examples_category_is_active_quality_score_idx" ON "ai_training_examples"("category", "is_active", "quality_score" DESC);

-- CreateIndex
CREATE INDEX "ai_generation_logs_task_type_created_at_idx" ON "ai_generation_logs"("task_type", "created_at" DESC);
