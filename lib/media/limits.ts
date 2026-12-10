// Photo limits, apart from describe.ts so the browser can check a file before uploading it without loading sharp.
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // a full-size camera JPEG fits; anything bigger is likely a mistake
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;
