import type { Metadata } from "next";
import { canonical, getPublicSite } from "@/lib/content/public-site";
import PageFrame from "@/components/ui/frame";

export function generateMetadata(): Metadata {
  return { title: "تماس", alternates: canonical("/contact/") };
}

export default async function ContactPage() {
  const { profile } = await getPublicSite();
  return (
    <PageFrame>
      <h1 className="text-2xl font-bold text-white">ارتباط با من</h1>
      <a className="self-start rounded-lg bg-orenge-yellow px-4 py-2 font-semibold text-black" href={"mailto:" + profile.email}>
        ارسال ایمیل
      </a>
      <p dir="ltr" className="self-start break-all text-gray-300">{profile.email}</p>
    </PageFrame>
  );
}
