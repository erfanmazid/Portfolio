import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { canonical, getPublicSite } from "@/lib/content/public-site";
import PageFrame from "@/components/ui/frame";
import { ArticleDetails } from "@/components/features/blog/details";

type Props = { params: Promise<{ slug: string }> };
async function findArticle(slug: string) {
  return (await getPublicSite()).articles.find((item) => item.slug === slug);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await findArticle(slug);
  return article ? { title: article.title, description: article.summary, alternates: canonical(`/blog/${slug}/`) } : {};
}

export default async function ArticlePage({ params }: Props) {
  const article = await findArticle((await params).slug);
  if (!article) notFound();
  return (
    <PageFrame>
      <Link href="/blog/" className="self-start text-orenge-yellow underline">بازگشت به وبلاگ</Link>
      <ArticleDetails article={article} />
    </PageFrame>
  );
}
