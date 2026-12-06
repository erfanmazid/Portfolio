import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/content/public-site";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_ENV === "preview") return { rules: { userAgent: "*", disallow: "/" } };
  const origin = siteOrigin();
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin/", "/api/"] },
    sitemap: origin ? new URL("/sitemap.xml", origin).href : undefined,
  };
}
