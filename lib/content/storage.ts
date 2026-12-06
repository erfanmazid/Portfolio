import { BlobPreconditionFailedError, get, put } from "@vercel/blob";
import { createHash, randomUUID } from "node:crypto";
import { mkdir, open, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const contentKey = "content/site.json";
const localRoot = path.resolve(process.env.PORTFOLIO_DATA_DIR || ".portfolio-data");
const hosted = process.env.VERCEL === "1";
const production = process.env.VERCEL_ENV === "production";
const readOnly = hosted && !production;

export class ContentConflictError extends Error {
  constructor() {
    super("Content changed since it was read, or another write is in progress");
    this.name = "ContentConflictError";
  }
}

function blobOptions() {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  const storeId = process.env.BLOB_STORE_ID;
  if (!storeId && !token) throw new Error("Connect a private Vercel Blob store for production storage");
  return { access: "private" as const, ...(storeId ? { storeId } : { token }) };
}

function ensureWritable() {
  if (readOnly) throw new Error("Content storage is read-only on Vercel Preview");
}

function isFileError(error: unknown, code: string) {
  return error instanceof Error && "code" in error && error.code === code;
}

async function readLocal(key: string) {
  try {
    return await readFile(path.join(localRoot, key));
  } catch (error) {
    if (isFileError(error, "ENOENT")) return null;
    throw error;
  }
}

function revision(bytes: Buffer) {
  return createHash("sha256").update(bytes).digest("hex");
}

export async function readSnapshot() {
  if (readOnly) return null;
  if (production) {
    const result = await get(contentKey, { ...blobOptions(), useCache: false });
    if (!result) return null;
    if (result.statusCode !== 200 || !result.stream) throw new Error("Invalid Blob content response");
    return { text: await new Response(result.stream).text(), revision: result.blob.etag };
  }

  const bytes = await readLocal(contentKey);
  return bytes ? { text: bytes.toString("utf8"), revision: revision(bytes) } : null;
}

export async function writeSnapshot(text: string, expected: string | null) {
  ensureWritable();
  if (production) {
    try {
      const result = await put(contentKey, text, {
        ...blobOptions(),
        contentType: "application/json",
        addRandomSuffix: false,
        allowOverwrite: expected !== null,
        ...(expected !== null && { ifMatch: expected }),
      });
      return result.etag;
    } catch (error) {
      if (error instanceof BlobPreconditionFailedError || (expected === null && await readSnapshot())) {
        throw new ContentConflictError();
      }
      throw error;
    }
  }

  const destination = path.join(localRoot, contentKey);
  await mkdir(path.dirname(destination), { recursive: true });
  const lockPath = destination + ".lock";
  let lock;
  try {
    lock = await open(lockPath, "wx");
  } catch (error) {
    if (isFileError(error, "EEXIST")) throw new ContentConflictError();
    throw error;
  }
  const temporary = destination + "." + randomUUID() + ".tmp";
  try {
    const current = await readSnapshot();
    if ((current?.revision ?? null) !== expected) throw new ContentConflictError();
    const bytes = Buffer.from(text);
    await writeFile(temporary, bytes, { flag: "wx" });
    await rename(temporary, destination);
    return revision(bytes);
  } finally {
    try {
      await rm(temporary, { force: true });
    } finally {
      await lock.close();
      await rm(lockPath, { force: true });
    }
  }
}

export async function writePrivateMedia(id: string, bytes: Buffer, contentType: string) {
  ensureWritable();
  const key = "media/" + id;
  if (production) {
    await put(key, bytes, { ...blobOptions(), contentType, allowOverwrite: false });
  } else {
    const destination = path.join(localRoot, key);
    await mkdir(path.dirname(destination), { recursive: true });
    const temporary = destination + "." + randomUUID() + ".tmp";
    try {
      await writeFile(temporary, bytes, { flag: "wx" });
      await rename(temporary, destination);
    } finally {
      await rm(temporary, { force: true });
    }
  }
}

export async function readPrivateMedia(id: string): Promise<BodyInit | null> {
  const key = "media/" + id;
  if (readOnly) return null;
  if (production) {
    const result = await get(key, blobOptions());
    return result?.statusCode === 200 ? result.stream : null;
  }
  const bytes = await readLocal(key);
  return bytes ? Uint8Array.from(bytes) : null;
}
