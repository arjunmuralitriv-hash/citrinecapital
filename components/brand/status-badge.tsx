import { ArchiveIcon, CircleDotIcon, CircleIcon, HandshakeIcon, KeyRoundIcon, PencilLineIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { statusLabel, type ListingStatus } from "@/lib/status";
import { cn } from "@/lib/utils";

const ICONS = { draft: PencilLineIcon, live: CircleIcon, under_offer: CircleDotIcon, sold: HandshakeIcon, leased: KeyRoundIcon, archived: ArchiveIcon };

// The one place the interface uses hue (user, 2026-12-11: colour-coded status, readable at a glance): available green,
// under offer amber, sold or leased red, the rest grey. Label and icon stay, so colour is never the only signal.
const TONE: Record<ListingStatus, string> = {
  live: "bg-status-available text-status-available-fg",
  under_offer: "bg-status-offer text-status-offer-fg",
  sold: "bg-status-closed text-status-closed-fg",
  leased: "bg-status-closed text-status-closed-fg",
  draft: "bg-surface-raised text-fg-secondary",
  archived: "bg-surface-raised text-fg-secondary",
};

export function StatusBadge({ status }: { status: ListingStatus }) {
  const Icon = ICONS[status];
  return (
    <Badge variant="outline" className={cn("border-transparent font-medium", TONE[status])}>
      <Icon aria-hidden="true" className={cn("size-3.5", status === "live" && "fill-current")} />
      {statusLabel(status)}
    </Badge>
  );
}

export type Offer = "sale" | "lease" | "both";
export const offerOf = (forSale: boolean, forLease: boolean): Offer => (forSale && forLease ? "both" : forSale ? "sale" : "lease");
const OFFER_LABEL: Record<Offer, string> = { sale: "For sale", lease: "To lease", both: "For sale or lease" };

/** How a property is offered, beside its status: neutral, so the status colour stays the one signal. */
export function OfferBadge({ offer }: { offer: Offer }) {
  return <Badge variant="outline" className="border-transparent bg-surface-raised font-medium text-fg-primary">{OFFER_LABEL[offer]}</Badge>;
}
