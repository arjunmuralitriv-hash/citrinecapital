import { mkdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { staffWith } from "@/lib/auth/guard";
import { MAX_UPLOAD_BYTES, PHOTO_TYPES } from "@/lib/media/describe";

// Development stand-in for Vercel Blob when BLOB_READ_WRITE_TOKEN is unset: saves to public/uploads/. Never in production.
export async function PUT(request: Request) {
  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.VERCEL) return new NextResponse(null, { status: 404 });
  if (!(await staffWith("listings.edit"))) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const type = request.headers.get("content-type") ?? "";
  if (!(PHOTO_TYPES as readonly string[]).includes(type)) return NextResponse.json({ error: "Upload a photo" }, { status: 415 });
  const buf = Buffer.from(await request.arrayBuffer());
  if (buf.length > MAX_UPLOAD_BYTES) return NextResponse.json({ error: "Too large" }, { status: 413 });
  const name = `${randomUUID()}.${type.split("/")[1]}`; // never the client's file name
  await mkdir("public/uploads", { recursive: true });
  await writeFile(`public/uploads/${name}`, buf);
  return NextResponse.json({ url: `/uploads/${name}` });
}
