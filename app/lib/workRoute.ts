import type { Metadata } from "next";
import { allProjects, findProject, pageTitle } from "../data";
import { pageMetadata, projectDescription } from "./seo";

export type WorkParams = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return allProjects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: WorkParams): Promise<Metadata> {
  const project = findProject((await params).slug);
  if (!project) return {};
  const { slug, title } = project;
  return pageMetadata({
    title,
    description: projectDescription(project),
    path: `/work/${slug}`,
    image: { url: `/work/${slug}/opengraph-image`, width: 1200, height: 630, alt: pageTitle(title) },
  });
}
