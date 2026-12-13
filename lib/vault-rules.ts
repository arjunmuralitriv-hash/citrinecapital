// What the document vault accepts, shared by the browser (to check a file before sending it) and the server.

export const MAX_VAULT_BYTES = 100 * 1024 * 1024; // a large brochure or scanned deed fits; anything bigger is likely a mistake
export const VAULT_TYPES = [
  "application/pdf",
  "image/jpeg", "image/png", "image/webp",
  "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "text/csv",
  "application/vnd.ms-powerpoint", "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "text/plain",
] as const;
export const VAULT_ACCEPT = ".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx,.csv,.ppt,.pptx,.txt";

export const isVaultType = (type: string) => (VAULT_TYPES as readonly string[]).includes(type);

/** Storage keys are ours (vault/ plus a safe name), never a path the browser chose. */
export const isVaultKey = (key: string) => /^vault\/[A-Za-z0-9][A-Za-z0-9._-]{0,200}$/.test(key);

/** A file name fit to show and to download under: no folders, no control characters, at most 150 characters. */
export function safeName(name: string) {
  const base = name.split(/[\\/]/).pop() ?? "";
  const clean = base.replace(/[\u0000-\u001f\u007f"]/g, "").trim().slice(-150);
  return clean.replace(/^\.+/, "") || "document";
}

/** The same name reduced to letters, digits, dot, dash and underscore, for a storage key. */
export const keyName = (name: string) => safeName(name).replace(/[^A-Za-z0-9._-]/g, "_").replace(/^[._-]+/, "") || "document";

/** Always a download, never shown inline, so a file can't run as a page on the site's own address. */
export function attachment(name: string) {
  const ascii = safeName(name).replace(/[^\x20-\x7e]/g, "_");
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(safeName(name))}`;
}

export const fileSize = (bytes: number) =>
  bytes < 1024 ? `${bytes} B` : bytes < 1024 ** 2 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / 1024 ** 2).toFixed(1)} MB`;

/** Files on a lead need the leads permission, files on a listing the listings one (both roles have both today). */
export type VaultOwner = "lead" | "listing";
export const vaultPermission = (owner: VaultOwner) => (owner === "listing" ? "listings.edit" : "leads.edit") as "listings.edit" | "leads.edit";
