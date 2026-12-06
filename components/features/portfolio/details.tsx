import Image from "next/image";
import type { SiteContent } from "@/lib/content/schema";

type Project = SiteContent["projects"][number]["draft"];

export function ProjectDetails({ project, preview = false }: { project: Project; preview?: boolean }) {
  const media = preview ? "/admin/media/" : "/media/";
  const sections = [
    ["مسئله", project.problem], ["نقش من", project.role],
    ["راه‌حل", project.solution], ["نتیجه", project.result],
  ];
  return (
    <article className="grid gap-5 text-white">
      <h1 className="text-3xl font-bold">{project.title}</h1>
      <p className="text-gray-300">{project.summary}</p>
      {project.cover && (
        <figure>
          <Image unoptimized src={media + project.cover.id + "/"} alt={project.cover.alt}
            width={1200} height={675} className="h-auto w-full rounded-xl" />
          {project.cover.caption && <figcaption className="mt-2 text-sm text-gray-300">{project.cover.caption}</figcaption>}
        </figure>
      )}
      <p className="whitespace-pre-wrap break-words leading-8 text-gray-200">{project.description}</p>
      {sections.filter(([, description]) => description).map(([label, description]) => (
        <section key={label}>
          <h2 className="mb-2 text-lg font-bold">{label}</h2>
          <p className="whitespace-pre-wrap break-words leading-8 text-gray-200">{description}</p>
        </section>
      ))}
      {project.technologies.length > 0 && (
        <ul aria-label="فناوری‌ها" className="flex flex-wrap gap-2">
          {project.technologies.map((item, index) => <li key={index} className="rounded-lg bg-dark-black px-3 py-2">{item}</li>)}
        </ul>
      )}
      {project.gallery.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {project.gallery.map((image, index) => (
            <figure key={index}>
              <Image unoptimized src={media + image.id + "/"} alt={image.alt} width={760} height={430}
                className="h-auto w-full rounded-lg" />
              {image.caption && <figcaption className="mt-2 text-sm text-gray-300">{image.caption}</figcaption>}
            </figure>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        {project.liveUrl && <a className="rounded-lg bg-orenge-yellow px-4 py-2 font-semibold text-black"
          href={project.liveUrl} target="_blank" rel="noopener noreferrer">مشاهدهٔ نسخهٔ زنده</a>}
        {project.sourceUrl && <a className="rounded-lg border border-light-gray px-4 py-2"
          href={project.sourceUrl} target="_blank" rel="noopener noreferrer">مشاهدهٔ کد منبع</a>}
      </div>
    </article>
  );
}
