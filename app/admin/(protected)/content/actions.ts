"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdmin } from "@/auth";
import { readMediaForAdmin } from "@/lib/content/media";
import { readContent, saveContent } from "@/lib/content/repository";
import { contentSchema } from "@/lib/content/schema";
import { ContentConflictError } from "@/lib/content/storage";

const patchSchema = z.object({
  profile: z.unknown(), services: z.unknown(), skills: z.unknown(), resume: z.unknown(),
  articles: z.array(z.object({ id: z.string().uuid(), slug: z.string().trim().toLowerCase(), draft: z.unknown() })).max(100),
});

function saveError(error: unknown) {
  if (error instanceof ContentConflictError) return "نسخهٔ محتوا تغییر کرده است. ابتدا تغییرات خود را کپی و سپس صفحه را تازه کنید.";
  console.error("Could not update site content", error);
  return "ذخیرهٔ محتوا انجام نشد. تنظیمات ذخیره‌سازی را بررسی کنید.";
}

export async function saveManagedContent(value: unknown, revision: string | null) {
  if (!await getAdmin()) return { error: "نشست مدیریت منقضی شده است." };
  const patch = patchSchema.safeParse(value);
  if (!patch.success) return { error: "داده‌های فرم معتبر نیستند." };
  try {
    const current = await readContent();
    if (revision !== current.revision) throw new ContentConflictError();
    const { articles: edited, ...fields } = patch.data;
    const existing = new Map(current.content.articles.map((article) => [article.id, article]));
    const now = new Date().toISOString();
    const articles = edited.map((entry) => {
      const previous = existing.get(entry.id);
      return {
        ...entry,
        publication: previous?.publication ?? null,
        archived: previous?.archived ?? false,
        updatedAt: previous && previous.slug === entry.slug && JSON.stringify(previous.draft) === JSON.stringify(entry.draft)
          ? previous.updatedAt : now,
      };
    });
    if (current.content.articles.some((item) => item.publication && !articles.some((article) => article.id === item.id && article.slug === item.slug))) {
      return { error: "مقالهٔ منتشرشده باید شناسهٔ خود را حفظ کند. برای پنهان کردن آن از بایگانی استفاده کنید." };
    }
    const candidate = contentSchema.safeParse({ ...current.content, ...fields, articles });
    if (!candidate.success) {
      const issue = candidate.error.issues[0];
      const sectionLabels: Record<string, string> = {
        profile: "معرفی و تماس", services: "خدمات", skills: "مهارت‌ها", resume: "رزومه", articles: "وبلاگ",
      };
      return { error: `ورودی بخش «${sectionLabels[String(issue.path[0])] ?? "محتوا"}» را بررسی کنید. فیلدهای الزامی، لینک‌ها و شناسه‌ها باید معتبر باشند.` };
    }
    const next = candidate.data;
    if (next.profile.avatar && next.profile.avatar.id !== current.content.profile.avatar?.id) {
      if (!(await readMediaForAdmin(next.profile.avatar.id))?.contentType.startsWith("image/")) {
        return { error: "تصویر پروفایل معتبر نیست." };
      }
    }
    if (next.resume.pdfId && next.resume.pdfId !== current.content.resume.pdfId) {
      if ((await readMediaForAdmin(next.resume.pdfId))?.contentType !== "application/pdf") {
        return { error: "فایل رزومه باید PDF معتبر باشد." };
      }
    }
    const nextRevision = await saveContent(next, current.revision);
    revalidatePath("/", "layout");
    return { revision: nextRevision };
  } catch (error) {
    return { error: saveError(error) };
  }
}

export async function updateArticlePublication(id: string, revision: string, operation: "publish" | "archive") {
  if (!await getAdmin()) return { error: "نشست مدیریت منقضی شده است." };
  if (operation !== "archive" && operation !== "publish") return { error: "عملیات نامعتبر است." };
  try {
    const current = await readContent();
    if (current.revision !== revision) throw new ContentConflictError();
    const article = current.content.articles.find((item) => item.id === id);
    if (!article) return { error: "مقاله پیدا نشد." };
    if (operation === "publish") {
      if (!article.draft.body) return { error: "متن مقاله را قبل از انتشار ذخیره کنید." };
      article.publication = { content: article.draft, publishedAt: article.publication?.publishedAt ?? new Date().toISOString() };
    }
    article.archived = operation === "archive";
    article.updatedAt = new Date().toISOString();
    const nextRevision = await saveContent(current.content, revision);
    revalidatePath("/blog", "layout");
    revalidatePath("/sitemap.xml");
    return { revision: nextRevision, article };
  } catch (error) {
    return { error: saveError(error) };
  }
}
