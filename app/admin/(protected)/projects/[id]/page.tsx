import { notFound, redirect } from "next/navigation";
import { getAdmin } from "@/auth";
import { readContent } from "@/lib/content/repository";
import { ProjectEditor } from "../editor";

export default async function EditProject({ params }: { params: Promise<{ id: string }> }) {
  if (!await getAdmin()) redirect("/admin/login/");
  const { id } = await params;
  const { content, revision } = await readContent();
  const project = content.projects.find((item) => item.id === id);
  if (!project) notFound();
  return <ProjectEditor key={project.id} project={project} revision={revision} />;
}
