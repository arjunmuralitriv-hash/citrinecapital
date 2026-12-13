import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { staffWith } from "@/lib/auth/guard";
import { vaultIsLocal, writeLocal } from "@/lib/vault";
import { isVaultType, keyName, MAX_VAULT_BYTES, vaultPermission } from "@/lib/vault-rules";

// Development stand-in for the private vault store when VAULT_BLOB_READ_WRITE_TOKEN is unset: saves to .vault/. Never on Vercel.
export async function PUT(request: Request) {
  if (!vaultIsLocal()) return new NextResponse(null, { status: 404 });
  const q = new URL(request.url).searchParams;
  if (!(await staffWith(vaultPermission(q.get("for") === "listing" ? "listing" : "lead")))) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  if (!isVaultType(request.headers.get("content-type") ?? "")) return NextResponse.json({ error: "That kind of file can't go in the vault" }, { status: 415 });
  const buf = Buffer.from(await request.arrayBuffer());
  if (buf.length > MAX_VAULT_BYTES) return NextResponse.json({ error: "Too large" }, { status: 413 });
  const key = `vault/${randomUUID().slice(0, 8)}-${keyName(q.get("name") ?? "")}`;
  await writeLocal(key, buf);
  return NextResponse.json({ pathname: key });
}
