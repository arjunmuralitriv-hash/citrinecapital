CREATE TYPE "public"."lease_model" AS ENUM('fixed_rent', 'revenue_share', 'fixed_plus_share', 'management');--> statement-breakpoint
CREATE TYPE "public"."listing_setting" AS ENUM('beach', 'island', 'backwater', 'hills', 'heritage', 'city', 'desert', 'forest');--> statement-breakpoint
CREATE TABLE "search_miss" (
	"search" text PRIMARY KEY NOT NULL,
	"count" integer DEFAULT 1 NOT NULL,
	"last_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "interest_profile" ADD COLUMN "search" text;--> statement-breakpoint
ALTER TABLE "listing" ADD COLUMN "settings" "listing_setting"[] DEFAULT '{}'::listing_setting[] NOT NULL;--> statement-breakpoint
ALTER TABLE "listing" ADD COLUMN "lease_model" "lease_model";--> statement-breakpoint
ALTER TABLE "listing" ADD COLUMN "lease_min_years" smallint;--> statement-breakpoint
ALTER TABLE "listing" ADD CONSTRAINT "listing_lease_years" CHECK ("listing"."lease_min_years" is null or "listing"."lease_min_years" > 0);