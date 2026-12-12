ALTER TYPE "public"."lead_mode" ADD VALUE 'share';--> statement-breakpoint
ALTER TABLE "listing" DROP CONSTRAINT "listing_offered";--> statement-breakpoint
ALTER TABLE "interest_profile" ADD COLUMN "share" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "listing" ADD COLUMN "for_share" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "listing" ADD COLUMN "share_terms" text;--> statement-breakpoint
ALTER TABLE "listing" ADD CONSTRAINT "listing_offered" CHECK ("listing"."for_sale" or "listing"."for_lease" or "listing"."for_share");