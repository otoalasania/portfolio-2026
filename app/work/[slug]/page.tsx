import { notFound } from "next/navigation";
import { ProjectDetail } from "../../components/ProjectDetail/ProjectDetail";
import { findProject } from "../../data";
import type { WorkParams } from "../../lib/workRoute";

export { generateStaticParams, generateMetadata } from "../../lib/workRoute";
export const dynamicParams = false;

export default async function WorkPage({ params }: WorkParams) {
  const { slug } = await params;
  const project = findProject(slug);
  if (!project) notFound();
  return <ProjectDetail key={slug} project={project} />;
}
