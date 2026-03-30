CREATE TABLE "ai_insights_cache" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "cache_key" text NOT NULL UNIQUE,
    "insights_json" text NOT NULL,
    "data_hash" text NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "expires_at" timestamp NOT NULL
);

CREATE INDEX "ai_insights_cache_key_idx" ON "ai_insights_cache" ("cache_key");
