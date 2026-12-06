import type { Metadata } from "next";
import Link from "next/link";
import { canonical, getPublicSite } from "@/lib/content/public-site";
import PageFrame from "@/components/ui/frame";

export function generateMetadata(): Metadata {
  return { title: "وبلاگ", alternates: canonical("/blog/") };
}

export default async function BlogPage() {
  const { articles } = await getPublicSite();
  return (
    <PageFrame>
      <h1 className="text-2xl font-bold text-white">وبلاگ</h1>
      {articles.length === 0 && <p className="text-gray-300">هنوز مقاله‌ای منتشر نشده است.</p>}
      {articles.map((article) => (
        <article key={article.id} className="grid gap-2 rounded-xl bg-dark-black p-4">
          <h2 className="font-bold text-white"><Link className="hover:underline" href={`/blog/${article.slug}/`}>{article.title}</Link></h2>
          <p className="text-gray-300">{article.summary}</p>
        </article>
      ))}
    </PageFrame>
  );
}
