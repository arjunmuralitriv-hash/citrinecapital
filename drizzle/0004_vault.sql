CREATE TABLE "vault_file" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lead_id" uuid,
	"listing_id" uuid,
	"name" text NOT NULL,
	"blob_key" text NOT NULL,
	"content_type" text NOT NULL,
	"bytes" integer NOT NULL,
	"uploaded_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "vault_file_blob_key_unique" UNIQUE("blob_key"),
	CONSTRAINT "vault_one_owner" CHECK (("vault_file"."lead_id" is null) <> ("vault_file"."listing_id" is null))
);
--> statement-breakpoint
ALTER TABLE "vault_file" ADD CONSTRAINT "vault_file_lead_id_lead_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."lead"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vault_file" ADD CONSTRAINT "vault_file_listing_id_listing_id_fk" FOREIGN KEY ("listing_id") REFERENCES "public"."listing"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vault_file" ADD CONSTRAINT "vault_file_uploaded_by_user_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "vault_lead" ON "vault_file" USING btree ("lead_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "vault_listing" ON "vault_file" USING btree ("listing_id","created_at" DESC NULLS LAST);