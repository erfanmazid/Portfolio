import "server-only";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { readPublicContent } from "./repository";
import { readPrivateMedia, writePrivateMedia } from "./storage";

const idSchema = z.string().uuid();
const limits = { image: 2 * 1024 * 1024, pdf: 3 * 1024 * 1024 };

function detectType(bytes: Buffer) {
  if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return "image/png";
  if (bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255]))) return "image/jpeg";
  if (bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  if (bytes.toString("ascii", 0, 5) === "%PDF-") return "application/pdf";
  return null;
}

export async function uploadMedia(file: File, kind: keyof typeof limits) {
  if (!file.size || file.size > limits[kind]) throw new Error("Media size is outside the allowed range");
  const bytes = Buffer.from(await file.arrayBuffer());
  const type = detectType(bytes);
  if (!type || type !== file.type || (kind === "pdf") !== (type === "application/pdf")) {
    throw new Error("Unsupported media format");
  }

  const id = randomUUID();
  await writePrivateMedia(id, bytes, type);
  return id;
}

export async function readMediaForAdmin(id: string) {
  if (!idSchema.safeParse(id).success) return null;
  const source = await readPrivateMedia(id);
  if (!source) return null;
  const bytes = Buffer.from(await new Response(source).arrayBuffer());
  const contentType = detectType(bytes);
  return contentType ? { bytes: Uint8Array.from(bytes), contentType } : null;
}

export async function readPublishedMedia(id: string) {
  if (!idSchema.safeParse(id).success) return null;
  const content = await readPublicContent();
  const published = content.profile.avatar?.id === id || content.resume.pdfId === id
    || content.projects.some((project) => project.cover?.id === id || project.gallery.some((image) => image.id === id));
  return published ? readMediaForAdmin(id) : null;
}
