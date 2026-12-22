// The whole data model (spec §9). Release 2 tables (nda_acceptance, access_log) exist now so nothing migrates twice.
// Money is integer minor units with an ISO 4217 code; instants are timestamptz; areas are m² with the unit shown kept.
import { sql } from "drizzle-orm";
import {
  bigint, boolean, check, customType, doublePrecision, index, integer, jsonb, numeric, pgEnum, pgTable,
  smallint, text, timestamp, uniqueIndex, uuid,
} from "drizzle-orm/pg-core";
import { LISTING_STATUSES } from "../status.ts";
import { LEASE_MODELS, SETTINGS, type Usp } from "../search.ts";

const tsvector = customType<{ data: string }>({ dataType: () => "tsvector" });
const now = (name: string) => timestamp(name, { withTimezone: true }).notNull().defaultNow();
const at = (name: string) => timestamp(name, { withTimezone: true });
const money = (name: string) => bigint(name, { mode: "number" });

export const listingType = pgEnum("listing_type", ["hotel", "resort"]);
export const listingStatus = pgEnum("listing_status", LISTING_STATUSES);
export const rentPeriod = pgEnum("rent_period", ["month", "year"]);
export const listingSetting = pgEnum("listing_setting", SETTINGS);
export const leaseModel = pgEnum("lease_model", LEASE_MODELS);
export const areaUnit = pgEnum("area_unit", ["sqm", "sqft", "acre", "hectare", "cent"]);
export const leadKind = pgEnum("lead_kind", ["enquiry", "viewing", "documents", "general"]);
export const leadMode = pgEnum("lead_mode", ["buy", "lease", "share"]);
export const leadStage = pgEnum("lead_stage", ["new", "contacted", "qualified", "nda_signed", "viewing", "offer", "won", "lost"]);
export const submissionState = pgEnum("submission_state", ["new", "contacted", "converted", "declined"]);
export const documentAccess = pgEnum("document_access", ["public", "nda"]);
export const ndaState = pgEnum("nda_state", ["pending", "approved", "declined", "revoked"]);

// ---- Better Auth (field names as its drizzle adapter expects; admin, magic-link and passkey plugins) ----

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  role: text("role").notNull().default("agent"),
  banned: boolean("banned").default(false),
  banReason: text("ban_reason"),
  banExpires: at("ban_expires"),
  createdAt: now("created_at"),
  updatedAt: now("updated_at"),
}, (t) => [check("user_role", sql`${t.role} in ('admin', 'agent')`)]);

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: at("expires_at").notNull(),
  token: text("token").notNull().unique(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  impersonatedBy: text("impersonated_by"),
  createdAt: now("created_at"),
  updatedAt: now("updated_at"),
}, (t) => [index("session_user").on(t.userId)]);

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: at("access_token_expires_at"),
  refreshTokenExpiresAt: at("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: now("created_at"),
  updatedAt: now("updated_at"),
}, (t) => [index("account_user").on(t.userId)]);

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: at("expires_at").notNull(),
  createdAt: now("created_at"),
  updatedAt: now("updated_at"),
}, (t) => [index("verification_identifier").on(t.identifier)]);

export const passkey = pgTable("passkey", {
  id: text("id").primaryKey(),
  name: text("name"),
  publicKey: text("public_key").notNull(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  credentialID: text("credential_id").notNull().unique(),
  counter: integer("counter").notNull(),
  deviceType: text("device_type").notNull(),
  backedUp: boolean("backed_up").notNull(),
  transports: text("transports"),
  aaguid: text("aaguid"),
  createdAt: at("created_at").defaultNow(),
}, (t) => [index("passkey_user").on(t.userId)]);

/** Staff are invite-only: an invitation is the only way an email can sign in for the first time. */
export const invitation = pgTable("invitation", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull(),
  role: text("role").notNull(),
  invitedBy: text("invited_by").references(() => user.id, { onDelete: "set null" }),
  expiresAt: at("expires_at").notNull(),
  acceptedAt: at("accepted_at"),
  revokedAt: at("revoked_at"),
  createdAt: now("created_at"),
}, (t) => [
  check("invitation_role", sql`${t.role} in ('admin', 'agent')`),
  check("invitation_email_lower", sql`${t.email} = lower(${t.email})`),
  // at most one open invitation per email (sign-in looks it up by email)
  uniqueIndex("invitation_open_email").on(t.email).where(sql`${t.acceptedAt} is null and ${t.revokedAt} is null`),
]);

// ---- Listings ----

export const listing = pgTable("listing", {
  id: uuid("id").primaryKey().defaultRandom(),
  /** Shown as CC-0042 so a caller can name the property; never reused. */
  refNo: integer("ref_no").generatedAlwaysAsIdentity().notNull().unique(),
  slug: text("slug").notNull().unique(),
  type: listingType("type").notNull(),
  forSale: boolean("for_sale").notNull().default(false),
  forLease: boolean("for_lease").notNull().default(false),
  forShare: boolean("for_share").notNull().default(false), // a share (part ownership) can be arranged (user, 2026-12-13)
  status: listingStatus("status").notNull().default("draft"),
  confidential: boolean("confidential").notNull().default(false), // Release 2
  title: text("title").notNull(), // the public title
  realName: text("real_name"), // staff only; differs from title when confidential
  country: text("country").notNull(),
  region: text("region"),
  city: text("city"),
  address: text("address"),
  lat: doublePrecision("lat"),
  lng: doublePrecision("lng"),
  mapRadiusM: integer("map_radius_m"),
  airportKm: numeric("airport_km", { precision: 6, scale: 1 }),
  keys: integer("keys"),
  builtAreaM2: numeric("built_area_m2", { precision: 12, scale: 2 }),
  landAreaM2: numeric("land_area_m2", { precision: 14, scale: 2 }),
  areaUnit: areaUnit("area_unit").notNull().default("sqm"), // the unit the owner gave, for display
  yearBuilt: smallint("year_built"),
  classification: text("classification"),
  amenities: text("amenities").array().notNull().default(sql`'{}'::text[]`),
  settings: listingSetting("settings").array().notNull().default(sql`'{}'::listing_setting[]`), // for search: beach, hills, heritage…
  extraFacts: jsonb("extra_facts").$type<{ label: string; value: string }[]>().notNull().default(sql`'[]'::jsonb`),
  currency: text("currency").notNull(),
  salePrice: money("sale_price"), // null: "Price on request"
  rent: money("rent"), // null: "Terms on request"
  rentPeriod: rentPeriod("rent_period"),
  rentYearly: money("rent_yearly"), // rent normalised to a year, for filters and sort
  leaseTerms: text("lease_terms"),
  leaseModel: leaseModel("lease_model"),
  leaseMinYears: smallint("lease_min_years"),
  saleTerms: text("sale_terms"),
  shareTerms: text("share_terms"), // how a share would work, in words; no share prices are stored
  description: text("description").notNull().default(""), // sanitised HTML
  highlights: text("highlights").array().notNull().default(sql`'{}'::text[]`),
  usps: jsonb("usps").$type<Usp[]>().notNull().default(sql`'[]'::jsonb`), // "Why this property", in order
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  publishedAt: at("published_at"),
  createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
  createdAt: now("created_at"),
  updatedAt: now("updated_at"),
  searchVector: tsvector("search_vector").generatedAlwaysAs(
    sql`to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(city, '') || ' ' || coalesce(region, '') || ' ' || country)`,
  ),
}, (t) => [
  check("listing_offered", sql`${t.forSale} or ${t.forLease} or ${t.forShare}`),
  check("listing_currency", sql`${t.currency} ~ '^[A-Z]{3}$'`),
  check("listing_money", sql`coalesce(${t.salePrice}, 0) >= 0 and coalesce(${t.rent}, 0) >= 0`),
  check("listing_rent_period", sql`(${t.rent} is null) = (${t.rentPeriod} is null)`),
  check("listing_lease_years", sql`${t.leaseMinYears} is null or ${t.leaseMinYears} > 0`),
  check("listing_keys", sql`${t.keys} is null or ${t.keys} > 0`),
  check("listing_public_dated", sql`${t.status} = 'draft' or ${t.status} = 'archived' or ${t.publishedAt} is not null`),
  index("listing_public").on(t.status, t.publishedAt.desc()), // Buy/Lease lists and the home page
  index("listing_search").using("gin", t.searchVector), // text search
]);

export const media = pgTable("media", {
  id: uuid("id").primaryKey().defaultRandom(),
  listingId: uuid("listing_id").notNull().references(() => listing.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  position: integer("position").notNull(),
  caption: text("caption"),
  alt: text("alt").notNull().default(""),
  identifying: boolean("identifying").notNull().default(false), // Release 2: hidden on confidential listings
  width: integer("width").notNull(),
  height: integer("height").notNull(),
  thumbhash: text("thumbhash").notNull(), // base64
  dominant: text("dominant").notNull(), // #rrggbb
  createdAt: now("created_at"),
}, (t) => [uniqueIndex("media_order").on(t.listingId, t.position)]); // gallery in order

export const document = pgTable("document", {
  id: uuid("id").primaryKey().defaultRandom(),
  listingId: uuid("listing_id").notNull().references(() => listing.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  access: documentAccess("access").notNull().default("public"),
  blobKey: text("blob_key").notNull(),
  bytes: integer("bytes").notNull(),
  createdAt: now("created_at"),
}, (t) => [index("document_listing").on(t.listingId)]);

// ---- Leads ----

export const lead = pgTable("lead", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  company: text("company"),
  role: text("role"),
  listingId: uuid("listing_id").references(() => listing.id, { onDelete: "set null" }),
  kind: leadKind("kind").notNull(),
  mode: leadMode("mode"),
  message: text("message"),
  viewingDates: text("viewing_dates").array(),
  stage: leadStage("stage").notNull().default("new"),
  assigneeId: text("assignee_id").references(() => user.id, { onDelete: "set null" }),
  followUpAt: at("follow_up_at"),
  source: text("source"),
  utm: jsonb("utm").$type<Record<string, string>>(),
  consentAt: at("consent_at").notNull(), // every public form carries consent
  createdAt: now("created_at"),
  updatedAt: now("updated_at"),
}, (t) => [
  check("lead_email_lower", sql`${t.email} = lower(${t.email})`),
  index("lead_pipeline").on(t.stage, t.createdAt.desc()), // enquiries table and board
  index("lead_listing").on(t.listingId), // leads on a listing
  index("lead_email").on(t.email), // duplicate detection
  index("lead_follow_up").on(t.assigneeId, t.followUpAt), // daily digest
]);

export const leadNote = pgTable("lead_note", {
  id: uuid("id").primaryKey().defaultRandom(),
  leadId: uuid("lead_id").notNull().references(() => lead.id, { onDelete: "cascade" }),
  authorId: text("author_id").references(() => user.id, { onDelete: "set null" }),
  body: text("body").notNull(),
  createdAt: now("created_at"),
}, (t) => [index("lead_note_lead").on(t.leadId, t.createdAt)]);

/** The lead timeline: stage changes, assignments, emails sent. */
export const leadEvent = pgTable("lead_event", {
  id: uuid("id").primaryKey().defaultRandom(),
  leadId: uuid("lead_id").notNull().references(() => lead.id, { onDelete: "cascade" }),
  actorId: text("actor_id").references(() => user.id, { onDelete: "set null" }),
  type: text("type").notNull(),
  data: jsonb("data").$type<Record<string, unknown>>(),
  createdAt: now("created_at"),
}, (t) => [index("lead_event_lead").on(t.leadId, t.createdAt)]);

// ---- Document vault: private files for staff, kept with one lead or one listing ----

/** A private file in the vault. Never public: it is read only through /api/vault/[id], which checks the staff session. */
export const vaultFile = pgTable("vault_file", {
  id: uuid("id").primaryKey().defaultRandom(),
  leadId: uuid("lead_id").references(() => lead.id, { onDelete: "cascade" }),
  listingId: uuid("listing_id").references(() => listing.id, { onDelete: "cascade" }),
  name: text("name").notNull(), // the file name as uploaded, for display and download
  blobKey: text("blob_key").notNull().unique(), // vault/... in the private Blob store (or .vault/ locally)
  contentType: text("content_type").notNull(),
  bytes: integer("bytes").notNull(),
  uploadedBy: text("uploaded_by").references(() => user.id, { onDelete: "set null" }),
  createdAt: now("created_at"),
}, (t) => [
  check("vault_one_owner", sql`(${t.leadId} is null) <> (${t.listingId} is null)`),
  index("vault_lead").on(t.leadId, t.createdAt.desc()),
  index("vault_listing").on(t.listingId, t.createdAt.desc()),
]);

// ---- Owners and interest ----

export const ownerSubmission = pgTable("owner_submission", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerName: text("owner_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  company: text("company"),
  facts: jsonb("facts").$type<Record<string, unknown>>().notNull(),
  photos: jsonb("photos").$type<{ url: string; width: number; height: number }[]>().notNull().default(sql`'[]'::jsonb`),
  state: submissionState("state").notNull().default("new"),
  declineReason: text("decline_reason"),
  listingId: uuid("listing_id").references(() => listing.id, { onDelete: "set null" }),
  consentAt: at("consent_at").notNull(),
  createdAt: now("created_at"),
  updatedAt: now("updated_at"),
}, (t) => [
  check("owner_converted_linked", sql`${t.state} <> 'converted' or ${t.listingId} is not null`),
  index("owner_queue").on(t.state, t.createdAt.desc()),
]);

/** Saved from the empty-state form in Release 1; alerts use it in Release 2. */
export const interestProfile = pgTable("interest_profile", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  buy: boolean("buy").notNull().default(false),
  lease: boolean("lease").notNull().default(false),
  share: boolean("share").notNull().default(false), // wants to own part of a property
  countries: text("countries").array().notNull().default(sql`'{}'::text[]`),
  regions: text("regions").array().notNull().default(sql`'{}'::text[]`),
  currency: text("currency"),
  budgetMin: money("budget_min"),
  budgetMax: money("budget_max"),
  keysMin: integer("keys_min"),
  keysMax: integer("keys_max"),
  search: text("search"), // the saved Buy/Lease search, as its query string
  // a buyer registered on /buy-a-hotel (22 December 2026); null for a saved search
  phone: text("phone"),
  company: text("company"),
  facts: jsonb("facts").$type<Record<string, unknown>>(),
  consentAt: at("consent_at").notNull(),
  unsubscribedAt: at("unsubscribed_at"),
  createdAt: now("created_at"),
}, (t) => [index("interest_email").on(t.email)]);

/** Searches on Buy and Lease that found nothing, counted with no personal data: what buyers want that isn't listed. */
export const searchMiss = pgTable("search_miss", {
  search: text("search").primaryKey(), // canonical query string, mode included
  count: integer("count").notNull().default(1),
  lastAt: now("last_at"),
});

// ---- Release 2: confidential access (spec §11) ----

export const ndaAcceptance = pgTable("nda_acceptance", {
  id: uuid("id").primaryKey().defaultRandom(),
  leadId: uuid("lead_id").notNull().references(() => lead.id, { onDelete: "cascade" }),
  listingId: uuid("listing_id").notNull().references(() => listing.id, { onDelete: "cascade" }),
  ndaVersion: text("nda_version").notNull(),
  acceptedAt: now("accepted_at"),
  ip: text("ip"),
  state: ndaState("state").notNull().default("pending"),
  tokenHash: text("token_hash").unique(),
  expiresAt: at("expires_at"),
  decidedBy: text("decided_by").references(() => user.id, { onDelete: "set null" }),
}, (t) => [index("nda_listing").on(t.listingId, t.state)]);

export const accessLog = pgTable("access_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  acceptanceId: uuid("acceptance_id").notNull().references(() => ndaAcceptance.id, { onDelete: "cascade" }),
  documentId: uuid("document_id").references(() => document.id, { onDelete: "set null" }),
  path: text("path"),
  at: now("at"),
}, (t) => [index("access_log_acceptance").on(t.acceptanceId, t.at)]);

// ---- Operations ----

/** Who changed what, field by field. Never updated or deleted by the app. */
export const activityLog = pgTable("activity_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorId: text("actor_id").references(() => user.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  targetType: text("target_type").notNull(),
  targetId: text("target_id").notNull(),
  before: jsonb("before"),
  after: jsonb("after"),
  at: now("at"),
}, (t) => [index("activity_target").on(t.targetType, t.targetId, t.at.desc()), index("activity_recent").on(t.at.desc())]);

/** One row: contacts, notification recipients, filter options, Release 2 NDA settings. */
export const setting = pgTable("setting", {
  id: boolean("id").primaryKey().default(true),
  phone: text("phone"),
  whatsapp: text("whatsapp"),
  email: text("email"),
  address: text("address"),
  notifyEmails: text("notify_emails").array().notNull().default(sql`'{}'::text[]`),
  currencies: text("currencies").array().notNull().default(sql`'{}'::text[]`),
  countries: text("countries").array().notNull().default(sql`'{}'::text[]`),
  ndaVersion: text("nda_version"),
  ndaText: text("nda_text"),
  accessLinkDays: integer("access_link_days").notNull().default(14),
  updatedAt: now("updated_at"),
}, (t) => [check("setting_single_row", sql`${t.id}`)]);

/** Fixed-window request counts per key (IP or email); Better Auth's limiter uses it too, so the shape is its own. */
export const rateLimit = pgTable("rate_limit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(), // epoch ms
});
