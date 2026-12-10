import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { staffWith } from "@/lib/auth/guard";
import { getDb } from "@/lib/db";
import { allow } from "@/lib/rate-limit";
import { MAX_UPLOAD_BYTES, PHOTO_TYPES } from "@/lib/media/describe";

// Issues a short-lived token so the browser uploads straight to Vercel Blob (no 4.5 MB function body limit).
// Type and size are enforced by Blob itself; the photo is read and checked again when it is added to a listing.
// Staff upload anywhere; anyone else (an owner on /list-your-property) only into owners/, at most 40 photos an hour.
export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody;
  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (/^owners\/[\w.-]+$/.test(pathname)) {
          const ip = ((await headers()).get("x-forwarded-for") ?? "local").split(",")[0].trim();
          if (!(await allow(await getDb(), `upload:${ip}`, 40, 36e5))) throw new Error("Too many photos from here. Please try again in an hour.");
        } else if (!(await staffWith("listings.edit"))) throw new Error("Not allowed");
        return {
        allowedContentTypes: [...PHOTO_TYPES],
        maximumSizeInBytes: MAX_UPLOAD_BYTES,
        addRandomSuffix: true,
        };
      },
    });
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
