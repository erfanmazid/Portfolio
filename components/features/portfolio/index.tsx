import Image from "next/image";
import Link from "next/link";
import PageFrame from "@/components/ui/frame";
import { readPublicContent } from "@/lib/content/repository";
import EmptyState from "../emptyState";

export default async function PortfolioPageContent() {
  const { projects } = await readPublicContent();
  return (
    <PageFrame>
      <h1 className="text-2xl font-bold text-white">نمونه‌کارها</h1>
      {projects.length === 0 ? <EmptyState message="هنوز پروژه‌ای منتشر نشده است." /> : (
        <div className="grid gap-4 sm:grid-cols-2">
          {projects.map((project) => (
            <article key={project.id} className="grid content-start gap-3 rounded-xl bg-dark-black p-4">
              {project.cover && <Image unoptimized src={`/media/${project.cover.id}/`} alt={project.cover.alt}
                width={760} height={430} className="aspect-video w-full rounded-lg object-cover" />}
              <h2 className="text-lg font-bold text-white">
                <Link className="hover:underline" href={`/portfolio/${project.slug}/`}>{project.title}</Link>
              </h2>
              <p className="text-gray-300">{project.summary}</p>
              <div className="flex flex-wrap gap-4 text-orenge-yellow">
                <Link href={`/portfolio/${project.slug}/`}>جزئیات پروژه</Link>
                {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">نسخهٔ زنده</a>}
              </div>
            </article>
          ))}
        </div>
      )}
    </PageFrame>
  );
}
