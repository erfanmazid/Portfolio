import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { cache } from "react";
import { canonical, getPublicSite } from "@/lib/content/public-site";
import PageFrame from "@/components/ui/frame";
import { ProjectDetails } from "@/components/features/portfolio/details";

export const dynamic = "force-dynamic";

const getProject = cache(async (slug: string) => {
  const { projects } = await getPublicSite();
  return projects.find((project) => project.slug === slug);
});

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getProject((await params).slug);
  return project ? { title: project.title, description: project.summary, alternates: canonical(`/portfolio/${project.slug}/`) } : {};
}

export default async function ProjectPage({ params }: Props) {
  const project = await getProject((await params).slug);
  if (!project) notFound();
  return (
    <PageFrame>
      <Link href="/portfolio/" className="self-start text-orenge-yellow underline">بازگشت به نمونه‌کارها</Link>
      <ProjectDetails project={project} />
    </PageFrame>
  );
}
