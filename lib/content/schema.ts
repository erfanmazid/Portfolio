import { z } from "zod";

const title = z.string().trim().min(1).max(160);
const text = z.string().trim().max(20_000);
const id = z.string().uuid();
const date = z.string().datetime();
const slug = z.string().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const webLink = z.string().trim().max(2048).url().refine(
  (value) => /^https?:\/\//i.test(value),
  "Only HTTP and HTTPS links are allowed",
).nullable();
const order = z.number().int().min(0).max(9999);
const image = z.object({ id, alt: title, caption: z.string().trim().max(500) });
const project = z.object({
  title, summary: title, description: text, problem: text, role: text, solution: text, result: text,
  technologies: z.array(title).max(30), cover: image.nullable(), gallery: z.array(image).max(20),
  liveUrl: webLink, sourceUrl: webLink, order,
});
const article = z.object({ title, summary: title, body: text });
const published = <T extends z.ZodTypeAny>(content: T) =>
  z.object({ content, publishedAt: date });
const entry = <T extends z.ZodTypeAny>(content: T) => z.object({
  id, slug, updatedAt: date, draft: content,
  publication: published(content).nullable(),
  archived: z.boolean(),
});

function uniqueEntries<T extends z.ZodType<{ id: string; slug: string }>>(item: T) {
  return z.array(item).max(100).superRefine((entries, context) => {
    for (const key of ["id", "slug"] as const) {
      const seen = new Set<string>();
      entries.forEach((value, index) => {
        if (seen.has(value[key])) context.addIssue({ code: "custom", path: [index, key], message: "Duplicate " + key });
        seen.add(value[key]);
      });
    }
  });
}

export const contentSchema = z.object({
  schemaVersion: z.literal(1),
  profile: z.object({
    name: title, role: title, bio: z.array(text).max(10), location: title,
    email: z.string().trim().email().max(254),
    phone: z.string().trim().max(32).regex(/^[+\d ()-]*$/),
    avatar: image.nullable(), githubUrl: webLink, linkedinUrl: webLink, siteDescription: title,
  }),
  services: z.array(z.object({ id: title, title, description: text, order })).max(30),
  skills: z.array(z.object({ id: title, title, order })).max(50),
  projects: uniqueEntries(entry(project)),
  articles: uniqueEntries(entry(article)),
  resume: z.object({
    pdfId: id.nullable(),
    entries: z.array(z.object({
      id, title, organization: title, type: z.enum(["work", "education"]),
      period: title, description: text, order,
    })).max(100),
  }),
}).strict();

export type SiteContent = z.infer<typeof contentSchema>;

export function publicContent(content: SiteContent) {
  const { projects, articles, ...site } = content;
  return {
    ...site,
    projects: projects.flatMap(({ id, slug, archived, publication }) =>
      !archived && publication ? [{ ...publication.content, id, slug, publishedAt: publication.publishedAt }] : [],
    ).sort((a, b) => a.order - b.order || a.id.localeCompare(b.id)),
    articles: articles.flatMap(({ id, slug, archived, publication }) =>
      !archived && publication ? [{ ...publication.content, id, slug, publishedAt: publication.publishedAt }] : [],
    ).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.id.localeCompare(b.id)),
  };
}
