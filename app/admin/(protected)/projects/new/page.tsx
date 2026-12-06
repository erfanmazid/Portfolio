import { redirect } from "next/navigation";
import { getAdmin } from "@/auth";
import { readContent } from "@/lib/content/repository";
import { ProjectEditor } from "../editor";

export default async function NewProject() {
  if (!await getAdmin()) redirect("/admin/login/");
  const { revision } = await readContent();
  return <ProjectEditor revision={revision} />;
}
