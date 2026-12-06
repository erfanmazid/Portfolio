import "server-only";
import { z } from "zod";
import { contentSchema, publicContent } from "./schema";
import { seedContent } from "./seed";
import { ContentConflictError, readSnapshot, writeSnapshot } from "./storage";

const backupLimit = 3;
const contentLimit = 256 * 1024;
const snapshotSchema = z.object({
  version: z.literal(1),
  changedAt: z.string().datetime(),
  current: contentSchema,
  backups: z.array(z.object({ savedAt: z.string().datetime(), content: contentSchema })).max(backupLimit),
});

async function load() {
  const snapshot = await readSnapshot();
  return snapshot ? {
    revision: snapshot.revision,
    data: snapshotSchema.parse(JSON.parse(snapshot.text)),
  } : null;
}

export async function readContent() {
  const stored = await load();
  return {
    revision: stored?.revision ?? null,
    content: stored?.data.current ?? contentSchema.parse(seedContent),
    backups: stored?.data.backups ?? [],
  };
}

export async function readPublicContent() {
  return publicContent((await readContent()).content);
}

function validateContent(value: unknown) {
  const current = contentSchema.parse(value);
  if (Buffer.byteLength(JSON.stringify(current)) > contentLimit) {
    throw new Error("Content exceeds 256 KiB");
  }
  return current;
}

export async function saveContent(value: unknown, expected: string | null) {
  const current = validateContent(value);
  const previous = await load();
  if ((previous?.revision ?? null) !== expected) throw new ContentConflictError();
  if (previous) {
    for (const section of ["projects", "articles"] as const) {
      const next = new Map(current[section].map(({ id, slug }) => [id, slug]));
      for (const { id, slug, publication } of previous.data.current[section]) {
        if (publication && next.get(id) !== slug) throw new Error("Published entries must retain their id and slug");
      }
    }
  }

  return writeVersion(current, previous);
}

function writeVersion(current: z.infer<typeof contentSchema>, previous: Awaited<ReturnType<typeof load>>) {
  const backups = previous ? [
    { savedAt: previous.data.changedAt, content: previous.data.current },
    ...previous.data.backups,
  ].slice(0, backupLimit) : [];
  return writeSnapshot(JSON.stringify({
    version: 1, changedAt: new Date().toISOString(), current, backups,
  }), previous?.revision ?? null);
}

export async function exportContent() {
  return JSON.stringify((await readContent()).content, null, 2);
}

export async function restoreContent(json: string, expected: string | null) {
  if (Buffer.byteLength(json) > 2 * contentLimit) throw new Error("Backup exceeds the import limit");
  const current = validateContent(JSON.parse(json));
  const previous = await load();
  if ((previous?.revision ?? null) !== expected) throw new ContentConflictError();
  return writeVersion(current, previous);
}
