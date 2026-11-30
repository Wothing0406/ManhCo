import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

const UPLOAD_ROOT = path.join(process.cwd(), "public", "uploads");
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB

function detectImageExtension(buffer: Buffer): "png" | "jpg" | "webp" | null {
  if (buffer.length < 12) return null;
  // PNG: 89 50 4E 47
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return "png";
  }
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "jpg";
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }
  return null;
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

  const targetDir = path.join(UPLOAD_ROOT, subFolder);
  await fs.mkdir(targetDir, { recursive: true });
  const filename = `${crypto.randomUUID()}.${ext}`;
  const fullPath = path.join(targetDir, filename);
  await fs.writeFile(fullPath, buffer);
  return `/uploads/${subFolder}/${filename}`;
}

export async function saveBufferImage(
  buffer: Buffer,
  ext: "png" | "jpg" | "webp",
  subFolder: "previews" | "mockups" | "sheets" | "passports",
  preferredName?: string
): Promise<string> {
  const targetDir = path.join(UPLOAD_ROOT, subFolder);
  await fs.mkdir(targetDir, { recursive: true });
  const safeBase = preferredName
    ? preferredName.replace(/[^a-zA-Z0-9_-]/g, "")
    : crypto.randomUUID();
  const filename = `${safeBase}.${ext}`;
  await fs.writeFile(path.join(targetDir, filename), buffer);
  return `/uploads/${subFolder}/${filename}`;
}
