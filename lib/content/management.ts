import type { SiteContent } from "./schema";

export type ManagedContent = Pick<SiteContent, "profile" | "services" | "skills" | "resume" | "articles">;

export function managedContent({ profile, services, skills, resume, articles }: SiteContent): ManagedContent {
  return { profile, services, skills, resume, articles };
}
