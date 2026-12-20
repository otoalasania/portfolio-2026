import type { MetadataRoute } from "next";
import { SITE_URL, allProjects, pages } from "./data";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "monthly", priority: 1 },
    ...pages.map((page) => ({
      url: `${SITE_URL}${page.href}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...allProjects.map((project) => ({
      url: `${SITE_URL}/work/${project.slug}`,
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
  ];
}
