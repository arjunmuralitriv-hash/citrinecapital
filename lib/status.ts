export const LISTING_STATUSES = ["draft", "live", "under_offer", "sold", "leased", "archived"] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];

const LABELS: Record<ListingStatus, string> = {
  draft: "Draft",
  live: "Available",
  under_offer: "Under offer",
  sold: "Sold",
  leased: "Leased",
  archived: "Archived",
};

export const statusLabel = (s: ListingStatus) => LABELS[s];
