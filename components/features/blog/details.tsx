import type { SiteContent } from "@/lib/content/schema";

export function ArticleDetails({ article }: { article: SiteContent["articles"][number]["draft"] }) {
  return (
    <article className="grid gap-5">
      <h1 className="text-3xl font-bold text-white">{article.title}</h1>
      <p className="text-gray-300">{article.summary}</p>
      <p className="whitespace-pre-wrap break-words leading-8 text-gray-200">{article.body}</p>
    </article>
  );
}
