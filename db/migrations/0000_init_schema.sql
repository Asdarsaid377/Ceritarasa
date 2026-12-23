CREATE TYPE "public"."age_rating" AS ENUM('general', 'adult');--> statement-breakpoint
CREATE TYPE "public"."chapter_state" AS ENUM('draft', 'published');--> statement-breakpoint
CREATE TYPE "public"."novel_status" AS ENUM('ongoing', 'completed', 'coming_soon');--> statement-breakpoint
CREATE TYPE "public"."ledger_type" AS ENUM('topup', 'package_bonus', 'daily_bonus', 'unlock', 'adjustment');--> statement-breakpoint
CREATE TYPE "public"."comment_state" AS ENUM('pending', 'approved', 'hidden');--> statement-breakpoint
CREATE TYPE "public"."reading_event_type" AS ENUM('chapter_view', 'chapter_finish', 'unlock_prompt', 'unlock');--> statement-breakpoint
CREATE TABLE "banners" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"novel_id" uuid NOT NULL,
	"title" text NOT NULL,
	"cta_text" text DEFAULT '' NOT NULL,
	"sort" integer DEFAULT 0 NOT NULL,
	"visible" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chapters" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"novel_id" uuid NOT NULL,
	"no" integer NOT NULL,
	"title" text NOT NULL,
	"body" text DEFAULT '' NOT NULL,
	"price" integer DEFAULT 0 NOT NULL,
	"state" "chapter_state" DEFAULT 'draft' NOT NULL,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chapters_novel_id_no_unique" UNIQUE("novel_id","no"),
	CONSTRAINT "chapters_no_positive" CHECK ("chapters"."no" > 0),
	CONSTRAINT "chapters_price_non_negative" CHECK ("chapters"."price" >= 0)
);
--> statement-breakpoint
CREATE TABLE "genres" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"sort" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "genres_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "novels" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"synopsis" text DEFAULT '' NOT NULL,
	"genre_id" uuid,
	"tags" text[] DEFAULT '{}'::text[] NOT NULL,
	"age_rating" "age_rating" DEFAULT 'general' NOT NULL,
	"status" "novel_status" DEFAULT 'ongoing' NOT NULL,
	"cover_path" text,
	"author_id" text,
	"visible" boolean DEFAULT false NOT NULL,
	"word_count" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "novels_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "shelves" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"novel_ids" uuid[] DEFAULT '{}'::uuid[] NOT NULL,
	"sort" integer DEFAULT 0 NOT NULL,
	"visible" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "coin_ledger" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reader_id" text NOT NULL,
	"type" "ledger_type" NOT NULL,
	"coins" integer NOT NULL,
	"amount_idr" integer,
	"ref" text,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "coin_ledger_reader_type_ref_unique" UNIQUE("reader_id","type","ref"),
	CONSTRAINT "coin_ledger_coins_sign" CHECK (("coin_ledger"."type" = 'unlock' and "coin_ledger"."coins" < 0)
        or ("coin_ledger"."type" in ('topup', 'package_bonus', 'daily_bonus') and "coin_ledger"."coins" > 0)
        or ("coin_ledger"."type" = 'adjustment' and "coin_ledger"."coins" <> 0)),
	CONSTRAINT "coin_ledger_amount_non_negative" CHECK ("coin_ledger"."amount_idr" is null or "coin_ledger"."amount_idr" >= 0)
);
--> statement-breakpoint
CREATE TABLE "coin_packages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"coins" integer NOT NULL,
	"bonus" integer DEFAULT 0 NOT NULL,
	"price_idr" integer NOT NULL,
	"label" text,
	"sort" integer DEFAULT 0 NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "coin_packages_coins_positive" CHECK ("coin_packages"."coins" > 0),
	CONSTRAINT "coin_packages_bonus_non_negative" CHECK ("coin_packages"."bonus" >= 0),
	CONSTRAINT "coin_packages_price_positive" CHECK ("coin_packages"."price_idr" > 0)
);
--> statement-breakpoint
CREATE TABLE "unlocks" (
	"reader_id" text NOT NULL,
	"chapter_id" uuid NOT NULL,
	"price_paid" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "unlocks_pk" PRIMARY KEY("reader_id","chapter_id"),
	CONSTRAINT "unlocks_price_paid_non_negative" CHECK ("unlocks"."price_paid" >= 0)
);
--> statement-breakpoint
CREATE TABLE "comments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"novel_id" uuid NOT NULL,
	"reader_id" text NOT NULL,
	"body" text NOT NULL,
	"state" "comment_state" DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "comments_body_length" CHECK (char_length("comments"."body") between 1 and 2000)
);
--> statement-breakpoint
CREATE TABLE "library_items" (
	"reader_id" text NOT NULL,
	"novel_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "library_items_pk" PRIMARY KEY("reader_id","novel_id")
);
--> statement-breakpoint
CREATE TABLE "progress" (
	"reader_id" text NOT NULL,
	"novel_id" uuid NOT NULL,
	"chapter_id" uuid NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "progress_pk" PRIMARY KEY("reader_id","novel_id"),
	CONSTRAINT "progress_position_range" CHECK ("progress"."position" between 0 and 1000)
);
--> statement-breakpoint
CREATE TABLE "reading_events" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "reading_events_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"reader_id" text NOT NULL,
	"novel_id" uuid NOT NULL,
	"chapter_id" uuid NOT NULL,
	"type" "reading_event_type" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "banners" ADD CONSTRAINT "banners_novel_id_novels_id_fk" FOREIGN KEY ("novel_id") REFERENCES "public"."novels"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chapters" ADD CONSTRAINT "chapters_novel_id_novels_id_fk" FOREIGN KEY ("novel_id") REFERENCES "public"."novels"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "novels" ADD CONSTRAINT "novels_genre_id_genres_id_fk" FOREIGN KEY ("genre_id") REFERENCES "public"."genres"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "unlocks" ADD CONSTRAINT "unlocks_chapter_id_chapters_id_fk" FOREIGN KEY ("chapter_id") REFERENCES "public"."chapters"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_novel_id_novels_id_fk" FOREIGN KEY ("novel_id") REFERENCES "public"."novels"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "library_items" ADD CONSTRAINT "library_items_novel_id_novels_id_fk" FOREIGN KEY ("novel_id") REFERENCES "public"."novels"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "progress" ADD CONSTRAINT "progress_novel_id_novels_id_fk" FOREIGN KEY ("novel_id") REFERENCES "public"."novels"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "progress" ADD CONSTRAINT "progress_chapter_id_chapters_id_fk" FOREIGN KEY ("chapter_id") REFERENCES "public"."chapters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reading_events" ADD CONSTRAINT "reading_events_novel_id_novels_id_fk" FOREIGN KEY ("novel_id") REFERENCES "public"."novels"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reading_events" ADD CONSTRAINT "reading_events_chapter_id_chapters_id_fk" FOREIGN KEY ("chapter_id") REFERENCES "public"."chapters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "banners_novel_id_idx" ON "banners" USING btree ("novel_id");--> statement-breakpoint
CREATE INDEX "novels_genre_id_idx" ON "novels" USING btree ("genre_id");--> statement-breakpoint
CREATE INDEX "coin_ledger_reader_id_idx" ON "coin_ledger" USING btree ("reader_id");--> statement-breakpoint
CREATE INDEX "coin_ledger_created_at_idx" ON "coin_ledger" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "unlocks_chapter_id_idx" ON "unlocks" USING btree ("chapter_id");--> statement-breakpoint
CREATE INDEX "comments_novel_id_state_idx" ON "comments" USING btree ("novel_id","state");--> statement-breakpoint
CREATE INDEX "comments_reader_id_idx" ON "comments" USING btree ("reader_id");--> statement-breakpoint
CREATE INDEX "reading_events_novel_chapter_type_idx" ON "reading_events" USING btree ("novel_id","chapter_id","type");--> statement-breakpoint
CREATE INDEX "reading_events_reader_id_idx" ON "reading_events" USING btree ("reader_id");--> statement-breakpoint
CREATE INDEX "reading_events_created_at_idx" ON "reading_events" USING btree ("created_at");