import { redirect } from "next/navigation";
import { getAdmin } from "@/auth";
import { readContent } from "@/lib/content/repository";
import { BackupForm } from "./form";

export default async function BackupPage() {
  if (!await getAdmin()) redirect("/admin/login/");
  const { revision } = await readContent();

  return (
    <section className="grid gap-5 rounded-2xl border border-light-gray bg-light-black p-5">
      <h1 className="text-2xl font-bold">پشتیبان محتوا</h1>
      <p className="text-gray-300">این فایل شامل متن، تنظیمات، پیش‌نویس‌ها و شناسهٔ رسانه‌هاست. فایل‌های تصویر و PDF در Blob خصوصی نگهداری می‌شوند.</p>
      <a className="justify-self-start text-orenge-yellow underline" href="/admin/backup/export/">دانلود پشتیبان JSON</a>
      <BackupForm initialRevision={revision} />
    </section>
  );
}
