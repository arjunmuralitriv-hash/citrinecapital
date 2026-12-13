import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { staffWith } from "@/lib/auth/guard";
import { getDb, t } from "@/lib/db";
import { vaultStream } from "@/lib/vault";
import { attachment, vaultPermission } from "@/lib/vault-rules";

/** Downloads one vault file. Signed-in staff only, checked here on every request; each download is logged. */
export async function GET(_: Request, { params }: RouteContext<"/api/vault/[id]">) {
  if (!(await staffWith("leads.edit")) && !(await staffWith("listings.edit"))) return new NextResponse("Sign in to open this file", { status: 401 });
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) return new NextResponse("Not found", { status: 404 });
  const db = await getDb();
  const [f] = await db.select().from(t.vaultFile).where(eq(t.vaultFile.id, id.data));
  if (!f) return new NextResponse("Not found", { status: 404 });
  const me = await staffWith(vaultPermission(f.listingId ? "listing" : "lead"));
  if (!me) return new NextResponse("Not allowed", { status: 403 });
  const stream = await vaultStream(f.blobKey);
  if (!stream) return new NextResponse("The file is missing from storage", { status: 410 });
  await db.insert(t.activityLog).values({ actorId: me.id, action: "vault.download", targetType: "vault_file", targetId: f.id, after: { name: f.name } });
  return new Response(stream, {
    headers: {
      "content-type": f.contentType,
      "content-length": String(f.bytes),
      "content-disposition": attachment(f.name),
      "x-content-type-options": "nosniff",
      "cache-control": "private, no-store",
    },
  });
}
