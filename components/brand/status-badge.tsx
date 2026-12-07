import { ArchiveIcon, CircleDotIcon, CircleIcon, HandshakeIcon, KeyRoundIcon, PencilLineIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { statusLabel, type ListingStatus } from "@/lib/status";

const ICONS = { draft: PencilLineIcon, live: CircleIcon, under_offer: CircleDotIcon, sold: HandshakeIcon, leased: KeyRoundIcon, archived: ArchiveIcon };

/** A listing's status: label and icon, never a colour. Available is the quiet outline; closed states are filled ink. */
export function StatusBadge({ status }: { status: ListingStatus }) {
  const Icon = ICONS[status];
  const closed = status === "sold" || status === "leased";
  return (
    <Badge variant={closed ? "default" : "outline"} className={closed ? "bg-primary text-primary-foreground" : "bg-surface-raised text-fg-primary"}>
      <Icon aria-hidden="true" className="size-3.5" />
      {statusLabel(status)}
    </Badge>
  );
}
