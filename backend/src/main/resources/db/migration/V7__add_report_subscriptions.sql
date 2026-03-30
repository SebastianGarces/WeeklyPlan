CREATE TABLE "report_subscriptions" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "user_id" uuid NOT NULL UNIQUE,
    "is_active" boolean DEFAULT true NOT NULL,
    "last_sent_at" timestamp,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL,
    "version" bigint DEFAULT 0 NOT NULL,
    CONSTRAINT "report_subscriptions_user_id_fk" FOREIGN KEY ("user_id")
        REFERENCES "public"."users"("id") ON DELETE CASCADE
);
