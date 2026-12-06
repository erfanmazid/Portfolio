"use server";

import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import { getAdmin } from "@/auth";
import { restoreContent } from "@/lib/content/repository";
import { ContentConflictError } from "@/lib/content/storage";

export async function importBackup(json: string, revision: string | null) {
  if (!await getAdmin()) return { error: "نشست مدیریت منقضی شده است." };
  if (typeof json !== "string" || Buffer.byteLength(json) > 512 * 1024) {
    return { error: "حداکثر حجم فایل پشتیبان ۵۱۲ کیبی‌بایت است." };
  }
  try {
    const nextRevision = await restoreContent(json, revision);
    revalidatePath("/", "layout");
    return { revision: nextRevision };
  } catch (error) {
    if (error instanceof ContentConflictError) return { error: "محتوا تغییر کرده است. قبل از بازیابی، صفحه را تازه کنید." };
    if (error instanceof SyntaxError || error instanceof ZodError) return { error: "فایل JSON با ساختار پورتفولیو سازگار نیست." };
    console.error("Could not import portfolio backup", error);
    return { error: "بازیابی انجام نشد. حجم محتوا و اتصال ذخیره‌سازی را بررسی کنید." };
  }
}
