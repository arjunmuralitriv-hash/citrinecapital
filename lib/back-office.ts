// Plain helpers for the Team, Settings and Activity pages (no database, so they can be tested on their own).
import { z } from "zod";

const Email = z.email();

/** The notification addresses as typed (one per line, or separated by commas): cleaned, deduplicated, or the first bad one. */
export function parseEmailList(text: string): { emails: string[] } | { error: string } {
  const emails = [...new Set(text.split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean))];
  const bad = emails.find((e) => !Email.safeParse(e).success);
  if (bad) return { error: `"${bad}" is not an email address` };
  if (emails.length > 20) return { error: "At most 20 notification addresses" };
  return { emails };
}

const ACTIONS: Record<string, string> = {
  "listing.create": "Created a listing",
  "listing.usps": "Changed the USPs",
  "media.add": "Added photos",
  "lead.update": "Updated an enquiry",
  "owner.convert": "Turned an owner submission into a draft listing",
  "owner.decline": "Declined an owner submission",
  "vault.upload": "Added a document",
  "vault.download": "Downloaded a document",
  "vault.delete": "Deleted a document",
  "team.invite": "Invited someone",
  "team.invite_revoke": "Cancelled an invitation",
  "team.role": "Changed a role",
  "team.remove": "Removed someone's access",
  "team.restore": "Gave someone access again",
  "settings.update": "Changed the settings",
};

/** What an activity entry means, in words; an action added later without a label still shows as its code. */
export const activityLabel = (action: string) => ACTIONS[action] ?? action;
