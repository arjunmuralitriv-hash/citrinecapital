// What the site stores about each photo so it can show a blur placeholder at the right shape: no layout shift.
import sharp from "sharp";
import { rgbaToThumbHash } from "thumbhash";

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // a full-size camera JPEG fits; anything bigger is likely a mistake
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;
const FORMATS = new Set(["jpeg", "png", "webp", "heif"]); // sharp reports AVIF as heif

export type ImageFacts = { width: number; height: number; thumbhash: string; dominant: string };

const hex = (n: number) => n.toString(16).padStart(2, "0");

/** Size (after the camera's rotation), ThumbHash and dominant colour. Rejects anything that isn't a photo format. */
export async function describeImage(buf: Buffer): Promise<ImageFacts> {
  if (buf.length > MAX_UPLOAD_BYTES) throw new Error(`Photos must not be larger than ${MAX_UPLOAD_BYTES / 1024 / 1024} MB`);
  const meta = await sharp(buf).metadata().catch(() => null);
  if (!meta?.format || !FORMATS.has(meta.format)) throw new Error("Upload a JPEG, PNG, WebP or AVIF photo");
  const img = sharp(buf).rotate(); // applies EXIF orientation
  const { info } = await img.clone().toBuffer({ resolveWithObject: true });
  const small = await img.clone().resize(100, 100, { fit: "inside" }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { dominant } = await img.clone().stats();
  return {
    width: info.width,
    height: info.height,
    thumbhash: Buffer.from(rgbaToThumbHash(small.info.width, small.info.height, small.data)).toString("base64"),
    dominant: `#${hex(dominant.r)}${hex(dominant.g)}${hex(dominant.b)}`,
  };
}
