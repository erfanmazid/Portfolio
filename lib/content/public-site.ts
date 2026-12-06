import "server-only";
import { cache } from "react";
import { readPublicContent } from "@/lib/content/repository";

export const getPublicSite = cache(readPublicContent);

export function siteOrigin() {
  const configured = process.env.SITE_URL
    || (process.env.VERCEL_PROJECT_PRODUCTION_URL && "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL);
  if (!configured || !URL.canParse(configured)) return null;
  const url = new URL(configured);
  return ["http:", "https:"].includes(url.protocol) ? url.origin : null;
}

export function canonical(pathname: string) {
  const origin = siteOrigin();
  return origin ? { canonical: new URL(pathname, origin) } : undefined;
}
