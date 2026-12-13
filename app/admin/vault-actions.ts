"use server";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requirePermission } from "@/lib/auth/guard";
import { getDb, t } from "@/lib/db";
import { vaultDelete, vaultHead } from "@/lib/vault";
import { isVaultKey, isVaultType, MAX_VAULT_BYTES, safeName, vaultPermission } from "@/lib/vault-rules";

const Record_ = z.object({
  owner: z.enum(["lead", "listing"]),
  id: z.uuid(),
  key: z.string().refine(isVaultKey, "Not a vault file"),
  name: z.string().max(500),
  contentType: z.string().max(200),
  path: z.string().startsWith("/admin/"),
});

/** After an upload: checks the stored file (it must exist, be a vault type and within the size limit) and lists it. */
export async function recordVaultFile(input: z.input<typeof Record_>): Promise<{ error?: string }> {
  const p = Record_.safeParse(input);
  if (!p.success) return { error: p.error.issues[0].message };
  const { owner, id, key, name, path } = p.data;
  const me = await requirePermission(vaultPermission(owner));
  const stored = await vaultHead(key);
  if (!stored) return { error: "The upload did not arrive. Please try again." };
  const contentType = stored.contentType ?? p.data.contentType;
  if (!isVaultType(contentType) || stored.bytes > MAX_VAULT_BYTES) {
    await vaultDelete(key);
    return { error: "That kind of file can't go in the vault" };
  }
  const db = await getDb();
  try {
    await db.transaction(async (tx) => {
      const [f] = await tx.insert(t.vaultFile).values({
        ...(owner === "lead" ? { leadId: id } : { listingId: id }), name: safeName(name), blobKey: key, contentType, bytes: stored.bytes, uploadedBy: me.id,
      }).returning({ id: t.vaultFile.id });
      await tx.insert(t.activityLog).values({ actorId: me.id, action: "vault.upload", targetType: owner, targetId: id, after: { file: f.id, name: safeName(name) } });
    });
  } catch {
    return { error: "The file could not be saved to this record. It may have been removed." };
  }
  revalidatePath(path);
  return {};
}

/** Admin only: removes a file from storage and from the record. It can't be undone. */
export async function deleteVaultFile(input: { id: string; path: string }): Promise<{ error?: string }> {
  const me = await requirePermission("delete");
  const id = z.uuid().parse(input.id);
  const db = await getDb();
  const [f] = await db.select().from(t.vaultFile).where(eq(t.vaultFile.id, id));
  if (!f) return { error: "That file is already gone" };
  await vaultDelete(f.blobKey);
  await db.transaction(async (tx) => {
    await tx.delete(t.vaultFile).where(eq(t.vaultFile.id, id));
    await tx.insert(t.activityLog).values({ actorId: me.id, action: "vault.delete", targetType: f.leadId ? "lead" : "listing", targetId: (f.leadId ?? f.listingId)!, before: { file: f.id, name: f.name } });
  });
  if (input.path.startsWith("/admin/")) revalidatePath(input.path);
  return {};
}
