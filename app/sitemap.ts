import type { MetadataRoute } from "next";
import { getPublicSite, siteOrigin } from "@/lib/content/public-site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteOrigin();
  if (!origin || process.env.VERCEL_ENV === "preview") return [];
  const { projects, articles } = await getPublicSite();
  const paths = [
    "/", "/portfolio/", "/resume/", "/blog/", "/contact/",
    ...projects.map(({ slug }) => `/portfolio/${slug}/`),
    ...articles.map(({ slug }) => `/blog/${slug}/`),
  ];
  return paths.map((pathname) => ({ url: new URL(pathname, origin).href }));
}
