import { mkdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { staffWith } from "@/lib/auth/guard";
import { getDb } from "@/lib/db";
import { allow } from "@/lib/rate-limit";
import { MAX_UPLOAD_BYTES, PHOTO_TYPES } from "@/lib/media/describe";

// Development stand-in for Vercel Blob when BLOB_READ_WRITE_TOKEN is unset: saves to public/uploads/. Never in production.
export async function PUT(request: Request) {
  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.VERCEL) return new NextResponse(null, { status: 404 });
  // ?for=owners: an owner's photo from /list-your-property, rate-limited like the Blob route; anything else is staff only
  if (new URL(request.url).searchParams.get("for") === "owners") {
    const ip = ((await headers()).get("x-forwarded-for") ?? "local").split(",")[0].trim();
    if (!(await allow(await getDb(), `upload:${ip}`, 40, 36e5))) return NextResponse.json({ error: "Too many photos from here. Please try again in an hour." }, { status: 429 });
  } else if (!(await staffWith("listings.edit"))) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const type = request.headers.get("content-type") ?? "";
  if (!(PHOTO_TYPES as readonly string[]).includes(type)) return NextResponse.json({ error: "Upload a photo" }, { status: 415 });
  const buf = Buffer.from(await request.arrayBuffer());
  if (buf.length > MAX_UPLOAD_BYTES) return NextResponse.json({ error: "Too large" }, { status: 413 });
  const name = `${randomUUID()}.${type.split("/")[1]}`; // never the client's file name
  await mkdir("public/uploads", { recursive: true });
  await writeFile(`public/uploads/${name}`, buf);
  return NextResponse.json({ url: `/uploads/${name}` });
}
