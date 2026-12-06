import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdmin } from "@/auth";
import { readContent } from "@/lib/content/repository";
import { projectStatus } from "@/lib/content/projects";

export default async function ProjectList() {
  if (!await getAdmin()) redirect("/admin/login/");
  const { content: { projects } } = await readContent();
  return (
    <section className="grid gap-5 rounded-2xl border border-light-gray bg-light-black p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">پروژه‌ها</h1>
        <Link className="rounded-lg bg-orenge-yellow px-4 py-2 font-semibold text-black" href="/admin/projects/new/">پروژهٔ جدید</Link>
      </div>
      {projects.length === 0 && <p className="text-gray-300">هنوز پروژه‌ای ثبت نشده است.</p>}
      <ul className="grid gap-3">
        {[...projects].sort((a, b) => a.draft.order - b.draft.order || a.id.localeCompare(b.id)).map((project) => (
          <li key={project.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-dark-black p-4">
            <Link className="text-orenge-yellow underline" href={`/admin/projects/${project.id}/`}>{project.draft.title}</Link>
            <span className="text-sm text-gray-300">{projectStatus(project)} · {new Date(project.updatedAt).toLocaleDateString("fa-IR")}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
