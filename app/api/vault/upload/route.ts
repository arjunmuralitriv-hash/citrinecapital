import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { staffWith } from "@/lib/auth/guard";
import { vaultToken } from "@/lib/vault";
import { isVaultKey, MAX_VAULT_BYTES, VAULT_TYPES, vaultPermission } from "@/lib/vault-rules";

// Issues a short-lived token so staff upload straight to the private vault store (no 4.5 MB function body limit).
// Signed-in staff only; type and size are enforced by Blob itself. The file is recorded by recordVaultFile afterwards.
export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody;
  if (!vaultToken()) return NextResponse.json({ error: "The document vault is not set up yet" }, { status: 503 });
  try {
    const result = await handleUpload({
      body,
      request,
      token: vaultToken(),
      onBeforeGenerateToken: async (pathname, payload) => {
        if (!(await staffWith(vaultPermission(payload === "listing" ? "listing" : "lead")))) throw new Error("Not allowed");
        if (!isVaultKey(pathname)) throw new Error("Not a vault file name");
        return { allowedContentTypes: [...VAULT_TYPES], maximumSizeInBytes: MAX_VAULT_BYTES, addRandomSuffix: true };
      },
    });
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
