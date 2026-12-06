import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getAdmin } from "@/auth";
import { readContent } from "@/lib/content/repository";
import { ProjectDetails } from "@/components/features/portfolio/details";

export default async function PreviewProject({ params }: { params: Promise<{ id: string }> }) {
  if (!await getAdmin()) redirect("/admin/login/");
  const { id } = await params;
  const { content } = await readContent();
  const project = content.projects.find((item) => item.id === id);
  if (!project) notFound();
  return (
    <section className="grid gap-5 rounded-2xl border border-light-gray bg-light-black p-6">
      <Link href={`/admin/projects/${id}/`} className="justify-self-start text-orenge-yellow underline">بازگشت به ویرایش پروژه</Link>
      <p className="text-sm text-gray-300">پیش‌نمایش پیش‌نویس</p>
      <ProjectDetails project={project.draft} preview />
    </section>
  );
}
