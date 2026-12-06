import type { Metadata } from "next";
import Navbar from "@/components/features/navbar";
import InfoSection from "@/components/features/info";
import { getPublicSite } from "@/lib/content/public-site";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getPublicSite();
  return {
    title: { default: profile.name + " | Portfolio", template: "%s | " + profile.name },
    description: profile.siteDescription,
    robots: process.env.VERCEL_ENV === "preview" ? { index: false, follow: false } : undefined,
    icons: { icon: profile.avatar ? `/media/${profile.avatar.id}/` : "/profile.png" },
  };
}

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await getPublicSite();
  return (
    <>
      <Navbar />
      <div className="xl:flex xl:justify-center xl:items-start xl:p-6 xl:gap-7">
        <InfoSection profile={profile} />
        <main className="mb-24 min-w-0 w-full max-w-[900px] mx-auto xl:mx-0 xl:mb-0">{children}</main>
      </div>
    </>
  );
}
