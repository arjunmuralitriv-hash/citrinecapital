import "server-only";
import { createReadStream } from "node:fs";
import { mkdir, rm, stat, writeFile } from "node:fs/promises";
import { Readable } from "node:stream";
import { del, get, head } from "@vercel/blob";
import { isVaultKey } from "./vault-rules";

// Vault files live in their own private Vercel Blob store (VAULT_BLOB_READ_WRITE_TOKEN), apart from the public photo store.
// In local development without that token they go to .vault/, which is git-ignored and never served by the site.
export const vaultToken = () => process.env.VAULT_BLOB_READ_WRITE_TOKEN;
export const vaultIsLocal = () => !vaultToken() && !process.env.VERCEL;
const LOCAL = ".vault";

function check(key: string) {
  if (!isVaultKey(key)) throw new Error("Not a vault file");
  if (!vaultIsLocal() && !vaultToken()) throw new Error("The document vault is not set up: VAULT_BLOB_READ_WRITE_TOKEN is missing");
}
const localPath = (key: string) => `${LOCAL}/${key.slice("vault/".length)}`;

/** Development only: saves bytes the local upload route has already checked. */
export async function writeLocal(key: string, bytes: Buffer) {
  check(key);
  await mkdir(LOCAL, { recursive: true });
  await writeFile(localPath(key), bytes, { flag: "wx" }); // never overwrite
}

/** Size and type of a stored file, or null when it isn't there. */
export async function vaultHead(key: string): Promise<{ bytes: number; contentType: string | null } | null> {
  check(key);
  if (vaultIsLocal()) return stat(localPath(key)).then((s) => ({ bytes: s.size, contentType: null }), () => null);
  return head(key, { token: vaultToken() }).then((b) => ({ bytes: b.size, contentType: b.contentType }), () => null);
}

export async function vaultStream(key: string): Promise<ReadableStream<Uint8Array> | null> {
  check(key);
  if (vaultIsLocal()) return (await vaultHead(key)) ? (Readable.toWeb(createReadStream(localPath(key))) as ReadableStream<Uint8Array>) : null;
  const r = await get(key, { access: "private", token: vaultToken(), useCache: false });
  return r?.statusCode === 200 ? r.stream : null;
}

export async function vaultDelete(key: string) {
  check(key);
  if (vaultIsLocal()) await rm(localPath(key), { force: true });
  else await del(key, { token: vaultToken() });
}
