"use server";

import { randomUUID } from "node:crypto";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getAdmin } from "@/auth";
import { projectFields, projectInput } from "@/lib/content/projects";
import { readContent, saveContent } from "@/lib/content/repository";
import { ContentConflictError } from "@/lib/content/storage";

function errorMessage(error: unknown) {
  if (error instanceof ContentConflictError) return "نسخهٔ محتوا تغییر کرده است. قبل از تلاش دوباره، تغییرات خود را کپی و صفحه را تازه کنید.";
  console.error("Project operation failed", error);
  return "ذخیره انجام نشد. تنظیمات ذخیره‌سازی را بررسی کنید.";
}

export async function saveProject(id: string | null, revision: string | null, value: unknown) {
  if (!await getAdmin()) return { error: "نشست مدیریت منقضی شده است." };
  const parsed = projectInput.safeParse(value);
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path[0] as keyof typeof projectFields;
    return { error: (projectFields[field] || "تصویر یا گالری") + " مقدار معتبر ندارد." };
  }
  try {
    const { content, revision: latest } = await readContent();
    if (revision !== latest) throw new ContentConflictError();
    const existing = content.projects.find((item) => item.id === id);
    if (id && !existing) return { error: "پروژه پیدا نشد." };
    if (!existing && content.projects.length >= 100) return { error: "ظرفیت ۱۰۰ پروژه تکمیل شده است." };
    const { slug, ...draft } = parsed.data;
    if (existing?.publication && existing.slug !== slug) return { error: "شناسهٔ پروژه پس از انتشار ثابت است." };
    if (content.projects.some((item) => item.slug === slug && item.id !== id)) return { error: "این شناسه قبلاً استفاده شده است." };
    const updatedAt = new Date().toISOString();
    const projectId = existing?.id ?? randomUUID();
    if (existing) {
      Object.assign(existing, { slug, draft, updatedAt });
    } else {
      content.projects.push({ id: projectId, slug, draft, updatedAt, publication: null, archived: false });
    }
    const updatedRevision = await saveContent(content, latest);
    revalidatePath("/admin/projects");
    return { id: projectId, revision: updatedRevision };
  } catch (error) {
    return { error: errorMessage(error) };
  }
}

export async function changeProjectPublication(id: string, revision: string, command: "publish" | "archive") {
  if (!await getAdmin()) return { error: "نشست مدیریت منقضی شده است." };
  if (!z.enum(["publish", "archive"]).safeParse(command).success) return { error: "عملیات نامعتبر است." };
  try {
    const { content, revision: latest } = await readContent();
    if (revision !== latest) throw new ContentConflictError();
    const project = content.projects.find((item) => item.id === id);
    if (!project) return { error: "پروژه پیدا نشد." };
    const now = new Date().toISOString();
    if (command === "publish") {
      if (!project.draft.description) return { error: "قبل از انتشار، توضیحات کامل را وارد و ذخیره کنید." };
      project.publication = { content: project.draft, publishedAt: project.publication?.publishedAt ?? now };
      project.archived = false;
    } else {
      project.archived = true;
    }
    project.updatedAt = now;
    const updatedRevision = await saveContent(content, latest);
    revalidatePath("/admin/projects");
    revalidatePath("/portfolio");
    revalidatePath("/portfolio/" + project.slug);
    return { revision: updatedRevision };
  } catch (error) {
    return { error: errorMessage(error) };
  }
}
