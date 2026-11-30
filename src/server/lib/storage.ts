import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

const UPLOAD_ROOT = path.join(process.cwd(), "public", "uploads");
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB

function detectImageExtension(buffer: Buffer): "png" | "jpg" | "webp" | null {
  if (buffer.length < 12) return null;
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return "png";
  }
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "jpg";
  }
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }
  return null;
}

async function uploadToSupabaseStorage(
  buffer: Buffer,
  ext: "png" | "jpg" | "webp",
  subFolder: string,
  filename: string
): Promise<string> {
  const supabaseUrl = (process.env.SUPABASE_URL || "").replace(/\/$/, "");
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  const bucket = (process.env.SUPABASE_STORAGE_BUCKET || "manhco-uploads").trim();
  if (!supabaseUrl || !serviceKey) {
    throw new Error("SUPABASE_STORAGE_NOT_CONFIGURED");
  }

  const objectPath = `${subFolder}/${filename}`;
  const mime = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
  const res = await fetch(`${supabaseUrl}/storage/v1/object/${bucket}/${objectPath}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${serviceKey}`,
      apikey: serviceKey,
      "Content-Type": mime,
      "x-upsert": "true",
    },
    body: new Uint8Array(buffer),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`SUPABASE_UPLOAD_FAILED_${res.status}: ${errText}`);
  }
  return `${supabaseUrl}/storage/v1/object/public/${bucket}/${objectPath}`;
}

async function persistBuffer(
  buffer: Buffer,
  ext: "png" | "jpg" | "webp",
  subFolder: string,
  filename: string
): Promise<string> {
  if (process.env.STORAGE_DRIVER === "supabase" && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return uploadToSupabaseStorage(buffer, ext, subFolder, filename);
  }
  if (process.env.VERCEL === "1" || process.env.STORAGE_DRIVER === "inline") {
    const mime = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
    return `data:${mime};base64,${buffer.toString("base64")}`;
  }
  const targetDir = path.join(UPLOAD_ROOT, subFolder);
  await fs.mkdir(targetDir, { recursive: true });
  await fs.writeFile(path.join(targetDir, filename), buffer);
  return `/api/uploads/${subFolder}/${filename}`;
}

export async function saveDataUrlImage(
  dataUrl: string,
  subFolder:
    | "previews"
    | "mockups"
    | "sheets"
    | "passports"
    | "workshops"
    | "artworks"
    | "reviews"
): Promise<string> {
  const match = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(
    dataUrl.trim()
  );
  if (!match) {
    throw new Error("INVALID_IMAGE_DATA_URL");
  }
  const buffer = Buffer.from(match[2], "base64");
  if (buffer.byteLength === 0 || buffer.byteLength > MAX_UPLOAD_BYTES) {
    throw new Error("IMAGE_TOO_LARGE");
  }
  const ext = detectImageExtension(buffer);
  if (!ext) {
    throw new Error("INVALID_IMAGE_MAGIC_BYTES");
  }

  const filename = `${crypto.randomUUID()}.${ext}`;
  return persistBuffer(buffer, ext, subFolder, filename);
}

export async function saveBufferImage(
  buffer: Buffer,
  ext: "png" | "jpg" | "webp",
  subFolder: "previews" | "mockups" | "sheets" | "passports",
  preferredName?: string
): Promise<string> {
  const safeBase = preferredName
    ? preferredName.replace(/[^a-zA-Z0-9_-]/g, "")
    : crypto.randomUUID();
  const filename = `${safeBase}.${ext}`;
  return persistBuffer(buffer, ext, subFolder, filename);
}
