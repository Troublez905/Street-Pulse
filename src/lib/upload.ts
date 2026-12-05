import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";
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

  // Auto-orient, strip EXIF/GPS metadata for privacy, resize, and convert to WebP
  const maxWidth = process.env.BLOB_READ_WRITE_TOKEN ? 1600 : process.env.VERCEL ? 1200 : 1600;
  const quality = process.env.BLOB_READ_WRITE_TOKEN ? 86 : process.env.VERCEL ? 80 : 86;

  const webpBuffer = await sharp(inputBuffer)
    .rotate()
    .resize({ width: maxWidth, height: maxWidth, fit: "inside", withoutEnlargement: true })
    .webp({ quality })
    .toBuffer();

  const filename = `${crypto.randomUUID()}.webp`;

  // Use Vercel Blob cloud object storage whenever BLOB_READ_WRITE_TOKEN is configured
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`street-pulse/posts/${filename}`, webpBuffer, {
      access: "public",
      contentType: "image/webp",
    });
    return blob.url;
  }

  // Fallback on Vercel serverless (read-only filesystem) without Blob token
  if (process.env.VERCEL) {
    return `data:image/webp;base64,${webpBuffer.toString("base64")}`;
  }

  const outputDir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(outputDir, { recursive: true });
  const outputPath = path.join(outputDir, filename);
  await fs.writeFile(outputPath, webpBuffer);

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

  const filename = `avatar-${crypto.randomUUID()}.webp`;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`street-pulse/avatars/${filename}`, webpBuffer, {
      access: "public",
      contentType: "image/webp",
    });
    return blob.url;
  }

  if (process.env.VERCEL) {
    return `data:image/webp;base64,${webpBuffer.toString("base64")}`;
  }

  const outputDir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(outputDir, { recursive: true });
  const outputPath = path.join(outputDir, filename);
  await fs.writeFile(outputPath, webpBuffer);

  return `/uploads/${filename}`;
}
