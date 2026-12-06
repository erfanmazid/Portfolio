import { z } from "zod";
import type { SiteContent } from "./schema";

type Project = SiteContent["projects"][number];

export const projectFields = {
  title: "عنوان",
  slug: "شناسهٔ آدرس",
  summary: "خلاصه",
  description: "توضیحات کامل",
  problem: "مسئله",
  role: "نقش من",
  solution: "راه‌حل",
  result: "نتیجه",
  technologies: "فناوری‌ها (با ویرگول جدا کنید)",
  liveUrl: "لینک نسخهٔ زنده",
  sourceUrl: "لینک کد منبع",
  order: "ترتیب نمایش",
} as const;

export type ProjectFields = Record<keyof typeof projectFields, string>;

export function editorValues(project?: Project): ProjectFields {
  const draft = project?.draft;
  return {
    title: draft?.title ?? "", slug: project?.slug ?? "", summary: draft?.summary ?? "",
    description: draft?.description ?? "", problem: draft?.problem ?? "", role: draft?.role ?? "",
    solution: draft?.solution ?? "", result: draft?.result ?? "",
    technologies: draft?.technologies.join("، ") ?? "", liveUrl: draft?.liveUrl ?? "",
    sourceUrl: draft?.sourceUrl ?? "", order: String(draft?.order ?? 0),
  };
}

const image = z.object({
  id: z.string().uuid(),
  alt: z.string().trim().min(1).max(160),
  caption: z.string().trim().max(500),
});
export type ProjectImage = z.infer<typeof image>;

const short = z.string().trim().min(1).max(160);
const body = z.string().trim().max(20_000);
const link = z.string().trim().max(2048).refine(
  (value) => !value || (/^https?:\/\//i.test(value) && URL.canParse(value)),
);

export const projectInput = z.object({
  title: short,
  slug: z.string().trim().toLowerCase().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  summary: short,
  description: body, problem: body, role: body, solution: body, result: body,
  technologies: z.string().max(6000).transform((value) =>
    [...new Set(value.split(/[,،]/).map((tag) => tag.trim()).filter(Boolean))],
  ).pipe(z.array(short).max(30)),
  liveUrl: link.transform((value) => value || null),
  sourceUrl: link.transform((value) => value || null),
  order: z.string().regex(/^\d{1,4}$/).transform(Number),
  cover: image.nullable(),
  gallery: z.array(image).max(20),
});

export function projectStatus(project: Project) {
  return project.archived ? "بایگانی‌شده" : project.publication ? "منتشرشده" : "پیش‌نویس";
}
