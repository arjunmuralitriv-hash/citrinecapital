import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { staffWith } from "@/lib/auth/guard";
import { MAX_UPLOAD_BYTES, PHOTO_TYPES } from "@/lib/media/describe";

// Issues a short-lived token so the browser uploads straight to Vercel Blob (no 4.5 MB function body limit).
// Type and size are enforced by Blob itself; the photo is read and checked again when it is added to a listing.
export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody;
  if (body.type === "blob.generate-client-token" && !(await staffWith("listings.edit"))) {
    return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  }
  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async () => ({
        allowedContentTypes: [...PHOTO_TYPES],
        maximumSizeInBytes: MAX_UPLOAD_BYTES,
        addRandomSuffix: true,
      }),
    });
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
