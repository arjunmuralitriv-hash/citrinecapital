"use client";
import { upload } from "@vercel/blob/client";

/** Uploads a photo from the browser: straight to Vercel Blob in deployments, to public/uploads/ in local development. */
export async function uploadPhoto(file: File, onProgress?: (pct: number) => void, folder: "listings" | "owners" = "listings"): Promise<string> {
  if (process.env.NEXT_PUBLIC_LOCAL_UPLOADS === "1") {
    const res = await fetch(folder === "owners" ? "/api/upload/local?for=owners" : "/api/upload/local", { method: "PUT", headers: { "content-type": file.type }, body: file });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "Upload failed");
    onProgress?.(100);
    return (await res.json()).url;
  }
  const blob = await upload(`${folder}/${file.name.replace(/[^\w.-]/g, "_")}`, file, {
    access: "public",
    handleUploadUrl: "/api/upload",
    onUploadProgress: ({ percentage }) => onProgress?.(percentage),
  });
  return blob.url;
}
