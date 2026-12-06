import type { Metadata } from "next";
import { canonical, getPublicSite } from "@/lib/content/public-site";
import PageFrame from "@/components/ui/frame";

export function generateMetadata(): Metadata {
  return { title: "رزومه", alternates: canonical("/resume/") };
}

export default async function ResumePage() {
  const { resume } = await getPublicSite();
  return (
    <PageFrame>
      <h1 className="text-2xl font-bold text-white">رزومه</h1>
      {resume.pdfId && <a className="self-start rounded-lg bg-orenge-yellow px-4 py-2 font-semibold text-black"
        target="_blank" rel="noopener noreferrer" href={`/media/${resume.pdfId}/`}>دانلود PDF رزومه</a>}
      {!resume.pdfId && resume.entries.length === 0 && <p className="text-gray-300">هنوز رزومه‌ای منتشر نشده است.</p>}
      {(["work", "education"] as const).map((type) => {
        const entries = resume.entries.filter((item) => item.type === type).sort((a, b) => a.order - b.order);
        return entries.length > 0 && (
          <section key={type} className="grid gap-4">
            <h2 className="text-lg font-bold text-white">{type === "work" ? "سوابق کاری" : "تحصیلات"}</h2>
            {entries.map((item) => (
              <article key={item.id} className="grid gap-2 rounded-xl bg-dark-black p-4">
                <h3 className="font-bold text-white">{item.title}</h3>
                <p className="text-sm text-orenge-yellow">{item.organization} · {item.period}</p>
                <p className="whitespace-pre-wrap leading-7 text-gray-300">{item.description}</p>
              </article>
            ))}
          </section>
        );
      })}
    </PageFrame>
  );
}
