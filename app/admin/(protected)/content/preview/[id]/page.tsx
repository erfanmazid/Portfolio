import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getAdmin } from "@/auth";
import { readContent } from "@/lib/content/repository";
import { ArticleDetails } from "@/components/features/blog/details";

export default async function ArticlePreview({ params }: { params: Promise<{ id: string }> }) {
  if (!await getAdmin()) redirect("/admin/login/");
  const { id } = await params;
  const { content } = await readContent();
  const article = content.articles.find((item) => item.id === id);
  if (!article) notFound();
  return (
    <section className="grid gap-5 rounded-xl border border-light-gray bg-light-black p-5">
      <Link href="/admin/content/" className="justify-self-start text-orenge-yellow underline">بازگشت به مدیریت محتوا</Link>
      <p className="text-sm text-gray-300">پیش‌نمایش پیش‌نویس مقاله</p>
      <ArticleDetails article={article.draft} />
    </section>
  );
}
