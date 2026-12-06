import { redirect } from "next/navigation";
import { getAdmin } from "@/auth";
import { managedContent } from "@/lib/content/management";
import { readContent } from "@/lib/content/repository";
import { ContentEditor } from "./editor";

export default async function ContentPage() {
  if (!await getAdmin()) redirect("/admin/login/");
  const { content, revision } = await readContent();
  return <ContentEditor initial={managedContent(content)} initialRevision={revision} />;
}
