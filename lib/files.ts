import { writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

const UPLOAD_DIR = process.env.UPLOAD_DIR || "./uploads";
const ATTACH_DIR = process.env.ATTACH_DIR || "./attachments";

const ALLOWED_IMG = new Set([".jpg", ".jpeg", ".png", ".gif", ".webp"]);

export function uploadDir() {
  return UPLOAD_DIR;
}

export function attachDir() {
  return ATTACH_DIR;
}

export async function saveImage(file: File): Promise<string> {
  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED_IMG.has(ext)) {
    throw new Error("Csak képfájl tölthető fel ide (jpg, png, webp…)");
  }
  const name = `${randomUUID()}${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, name), buffer);
  return name;
}

export async function saveAttachment(
  file: File
): Promise<{ filename: string; originalName: string }> {
  const ext = path.extname(file.name).toLowerCase();
  const filename = `${randomUUID()}${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(/*turbopackIgnore: true*/ ATTACH_DIR, filename), buffer);
  return { filename, originalName: file.name };
}

export async function deleteUpload(filename: string | null | undefined) {
  if (!filename) return;
  try {
    await unlink(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, filename));
  } catch {
    // already gone – ignore
  }
}

export async function deleteAttachment(filename: string | null | undefined) {
  if (!filename) return;
  try {
    await unlink(path.join(/*turbopackIgnore: true*/ ATTACH_DIR, filename));
  } catch {
    // already gone – ignore
  }
}

export type AttachmentIconKind =
  | "pdf"
  | "image"
  | "word"
  | "excel"
  | "zip"
  | "file";

export function attachmentIconKind(originalName: string): AttachmentIconKind {
  const ext = path.extname(originalName).toLowerCase();
  if (ext === ".pdf") return "pdf";
  if ([".jpg", ".jpeg", ".png", ".gif"].includes(ext)) return "image";
  if ([".doc", ".docx"].includes(ext)) return "word";
  if ([".xls", ".xlsx"].includes(ext)) return "excel";
  if ([".zip", ".rar"].includes(ext)) return "zip";
  return "file";
}
