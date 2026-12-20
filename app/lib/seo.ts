import type { Metadata } from "next";
import { SITE_URL, pageTitle, profile, socials, stack, type Project } from "../data";
import { translations } from "../i18n/translations";

const { role } = translations.en.profile;

export const siteTitle = `${profile.name} — ${role}`;
const siteDescription = `${profile.name} is a software engineer in Alicante, Spain, building production web apps with React, Next.js and TypeScript. See selected work and get in touch.`;
const shareImage = { url: "/opengraph-image", width: 1200, height: 630, alt: siteTitle };

const openGraphBase = {
  type: "website" as const,
  siteName: profile.name,
  locale: "en_US",
  alternateLocale: ["es_ES"],
};

export const rootMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: siteTitle, template: pageTitle("%s") },
  description: siteDescription,
  alternates: { canonical: "/" },
  robots: { "max-image-preview": "large" },
  openGraph: { ...openGraphBase, url: "/", title: siteTitle, description: siteDescription },
  twitter: { card: "summary_large_image", title: siteTitle, description: siteDescription },
};

type PageMetadata = { title: string; description: string; path: string; image?: typeof shareImage };

export function pageMetadata({ title, description, path, image = shareImage }: PageMetadata): Metadata {
  const fullTitle = pageTitle(title);
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { ...openGraphBase, url: path, title: fullTitle, description, images: [image] },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [image] },
  };
}

const personId = `${SITE_URL}/#person`;
const websiteId = `${SITE_URL}/#website`;

export const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": personId,
      name: profile.name,
      url: SITE_URL,
      jobTitle: "Software Engineer",
      address: { "@type": "PostalAddress", addressLocality: "Alicante", addressCountry: "ES" },
      knowsAbout: stack.slice(0, 4),
      sameAs: socials.filter((social) => social.href.startsWith("https://")).map((social) => social.href),
    },
    {
      "@type": "WebSite",
      "@id": websiteId,
      url: SITE_URL,
      name: profile.name,
      description: siteDescription,
      inLanguage: "en",
      publisher: { "@id": personId },
    },
  ],
};

export function projectDescription(project: Project) {
  const { tagline } = translations.en.work.items[project.slug];
  return `${tagline} A project in the portfolio of ${profile.name}: role, highlights, screenshots and stack.`;
}

export function projectJsonLd(project: Project) {
  const url = `${SITE_URL}/work/${project.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${url}#project`,
        name: project.title,
        description: translations.en.work.items[project.slug].description,
        url,
        sameAs: project.href,
        image: `${SITE_URL}/media/${project.slug}/poster.webp`,
        contributor: { "@type": "Person", "@id": personId, name: profile.name, url: SITE_URL },
        isPartOf: { "@id": websiteId },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: translations.en.nav.work, item: `${SITE_URL}/work` },
          { "@type": "ListItem", position: 3, name: project.title, item: url },
        ],
      },
    ],
  };
}
