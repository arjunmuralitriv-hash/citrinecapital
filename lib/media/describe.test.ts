import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { describeImage, MAX_UPLOAD_BYTES } from "./describe.ts";

const solid = (w: number, h: number, rgb: [number, number, number], format: "jpeg" | "png" = "jpeg") =>
  sharp({ create: { width: w, height: h, channels: 3, background: { r: rgb[0], g: rgb[1], b: rgb[2] } } })[format]().toBuffer();

test("reads size, a ThumbHash placeholder and the dominant colour", async () => {
  const d = await describeImage(await solid(1600, 900, [200, 40, 40]));
  assert.equal(d.width, 1600);
  assert.equal(d.height, 900);
  assert.match(d.thumbhash, /^[A-Za-z0-9+/]+=*$/);
  assert.match(d.dominant, /^#[0-9a-f]{6}$/);
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(d.dominant.slice(i, i + 2), 16));
  assert.ok(r > 150 && g < 90 && b < 90, d.dominant);
});

test("uses the orientation the camera recorded", async () => {
  const rotated = await sharp(await solid(400, 200, [0, 0, 0])).withMetadata({ orientation: 6 }).jpeg().toBuffer();
  const d = await describeImage(rotated);
  assert.deepEqual([d.width, d.height], [200, 400]);
});

test("refuses files that are not photos", async () => {
  await assert.rejects(describeImage(Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'/>")), /JPEG, PNG, WebP or AVIF/);
  await assert.rejects(describeImage(Buffer.from("not an image")), /JPEG, PNG, WebP or AVIF/);
});

test("refuses files over the size limit", async () => {
  await assert.rejects(describeImage(Buffer.alloc(MAX_UPLOAD_BYTES + 1)), /larger than/);
});
