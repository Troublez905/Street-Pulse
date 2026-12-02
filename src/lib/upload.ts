import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5 MB

export async function processAndSaveImage(file: File): Promise<string> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error("Only JPG, PNG, and WebP images are supported.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Image exceeds the 10 MB upload limit.");
  }

  const arrayBuffer = await file.arrayBuffer();
  const inputBuffer = Buffer.from(arrayBuffer);

  // On Vercel serverless (read-only filesystem), encode WebP as a compressed data URI
  if (process.env.VERCEL) {
    const webpBuffer = await sharp(inputBuffer)
      .rotate()
      .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();

    return `data:image/webp;base64,${webpBuffer.toString("base64")}`;
  }

  const outputDir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(outputDir, { recursive: true });

  const filename = `${crypto.randomUUID()}.webp`;
  const outputPath = path.join(outputDir, filename);

  // Auto-orient, strip EXIF/GPS metadata for privacy, resize max 1600px, convert to WebP
  await sharp(inputBuffer)
    .rotate()
    .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 86 })
    .toFile(outputPath);

  return `/uploads/${filename}`;
}

export async function processAndSaveAvatar(file: File): Promise<string> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error("Only JPG, PNG, and WebP images are supported for avatars.");
  }
  if (file.size > MAX_AVATAR_BYTES) {
    throw new Error("Avatar image exceeds the 5 MB upload limit.");
  }

  const arrayBuffer = await file.arrayBuffer();
  const inputBuffer = Buffer.from(arrayBuffer);

  const webpBuffer = await sharp(inputBuffer)
    .rotate()
    .resize(256, 256, { fit: "cover", position: "centre" })
    .webp({ quality: 82 })
    .toBuffer();

  if (process.env.VERCEL) {
    return `data:image/webp;base64,${webpBuffer.toString("base64")}`;
  }

  const outputDir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(outputDir, { recursive: true });

  const filename = `avatar-${crypto.randomUUID()}.webp`;
  const outputPath = path.join(outputDir, filename);
  await fs.writeFile(outputPath, webpBuffer);

  return `/uploads/${filename}`;
}
