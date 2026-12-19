import type { translations } from "./i18n/translations";

export const SITE_URL = "https://www.otoalasania.com";
export const EMAIL = "otar.alasania@gmail.com";
export const FIRST_PORTFOLIO_URL = "https://otoalasania.github.io/portfolio-website/";

export const profile = {
  name: "Otar Alasania",
  company: { name: "Noxtton", url: "https://noxtton.com/" },
};

export function pageTitle(title: string) {
  return `${title} — ${profile.name}`;
}

export type ExperienceId = keyof (typeof translations)["en"]["experience"]["items"];

export const experience: { id: ExperienceId; start: number; end: number }[] = [
  { id: "frontend-developer", start: 2022, end: 2026 },
  { id: "intern", start: 2022, end: 2022 },
];

export const stack = ["React", "Next.js", "TypeScript", "CSS Modules", "Claude Code", "VS Code", "Figma", "GitHub", "Bitbucket", "Jira"];

type ProjectSlug = keyof (typeof translations)["en"]["work"]["items"];

export type Project = {
  slug: ProjectSlug;
  title: string;
  year: number;
  period: string;
  selected?: boolean;
  role: "built" | "main-contributor" | "contributor";
  languages?: string[];
  href: string;
  secondaryHref?: string;
  stack: string[];
  side?: boolean;
  field: keyof (typeof translations)["en"]["work"]["fields"];
};

export const allProjects: Project[] = [
  {
    slug: "white-square",
    field: "realEstate",
    title: "White Square",
    year: 2026,
    period: "2026",
    selected: true,
    role: "built",
    languages: ["KA", "EN", "RU"],
    href: "https://w2.ge/",
    stack: [
      "Next.js 15 (App Router)",
      "React 19",
      "TypeScript",
      "CSS Modules",
      "framer-motion",
      "React Hook Form",
      "Zod",
      "MapLibre",
      "Puppeteer",
      "in-house CMS",
    ],
  },
  {
    slug: "digital-academy",
    field: "education",
    title: "Digital Academy / XPUP",
    year: 2025,
    period: "2025–2026",
    selected: true,
    role: "main-contributor",
    href: "https://xpup.com",
    secondaryHref: "https://digitaledu.ge",
    stack: ["Next.js", "TypeScript", "in-house CMS", "TBC and BOG installment payments"],
  },
  {
    slug: "maqro-city",
    field: "realEstate",
    title: "Maqro City Tbilisi",
    year: 2025,
    period: "2025–2026",
    selected: true,
    role: "built",
    languages: ["EN", "KA", "TR", "RU"],
    href: "https://maqrocitytbilisi.com/en/",
    stack: [
      "Next.js 13 (Pages Router)",
      "React 18",
      "TypeScript",
      "styled-jsx",
      "React Hook Form",
      "Zod",
      "Swiper",
      "pdf.js",
      "in-house CMS",
    ],
  },
  {
    slug: "namr-gov",
    field: "government",
    title: "National Agency of Mineral Resources",
    year: 2022,
    period: "2022–2023",
    selected: true,
    role: "built",
    languages: ["KA", "EN"],
    href: "https://www.namr.gov.ge/",
    stack: ["Next.js", "TypeScript", "Swiper", "AOS", "in-house CMS"],
  },
  {
    slug: "maqro",
    field: "realEstate",
    title: "Maqro",
    year: 2025,
    period: "2025–2026",
    role: "built",
    languages: ["EN", "KA", "TR", "RU"],
    href: "https://maqro.ge/",
    stack: [
      "Next.js 13 (Pages Router)",
      "TypeScript",
      "styled-jsx",
      "Tailwind",
      "Radix UI",
      "Zod",
      "Swiper",
      "in-house CMS",
    ],
  },
  {
    slug: "maqro-promo",
    field: "realEstate",
    title: "Maqro City Promo",
    year: 2025,
    period: "2025",
    role: "built",
    languages: ["KA", "EN"],
    href: "https://promo.maqrocitytbilisi.com/",
    stack: [
      "Next.js 13 (Pages Router)",
      "TypeScript",
      "styled-jsx",
      "React Hook Form",
      "Zod",
      "Swiper",
      "in-house CMS",
    ],
  },
  {
    slug: "efes-georgia",
    field: "drinks",
    title: "Efes Georgia",
    year: 2022,
    period: "2022–2024",
    role: "main-contributor",
    languages: ["EN", "KA"],
    href: "https://efesgeorgia.com/",
    stack: ["Next.js 12", "TypeScript", "Swiper", "in-house CMS"],
  },
  {
    slug: "healthy-water",
    field: "drinks",
    title: "Healthy Water",
    year: 2022,
    period: "2022–2026",
    role: "contributor",
    languages: ["KA", "EN"],
    href: "https://healthywater.ge/",
    stack: ["Next.js 12", "TypeScript", "in-house CMS"],
  },
  {
    slug: "nabeghlavi",
    field: "drinks",
    title: "Nabeghlavi",
    year: 2022,
    period: "2022–2024",
    role: "contributor",
    languages: ["KA", "EN"],
    href: "https://nabeghlavi.ge/history",
    stack: ["Next.js 12", "TypeScript", "AOS", "Swiper", "in-house CMS"],
  },
  {
    slug: "jobtrack",
    field: "jobSearch",
    title: "JobTrack",
    year: 2026,
    period: "2026",
    selected: true,
    side: true,
    role: "built",
    href: "https://jobtrack-tau-rouge.vercel.app",
    secondaryHref: "https://github.com/otoalasania/jobtrack",
    stack: [
      "Claude Code",
      "Next.js 16 (App Router)",
      "TypeScript",
      "Postgres (Neon)",
      "Drizzle ORM",
      "Better Auth",
      "Zod",
      "Tailwind + shadcn/ui",
      "Gemini (AI SDK)",
      "Vitest",
      "Playwright",
      "GitHub Actions",
    ],
  },
];

export const selectedProjects = allProjects.filter((p) => p.selected);

export const pages = [
  { id: "work", href: "/work" },
  { id: "about", href: "/about" },
  { id: "personal", href: "/personal" },
  { id: "contact", href: "/contact" },
] as const;

export function findProject(slug: string) {
  return allProjects.find((p) => p.slug === slug);
}

export const contactReasons = ["role", "project", "other"] as const;

export type ContactReason = (typeof contactReasons)[number];

export const socials = [
  { label: "Email", value: EMAIL, href: `mailto:${EMAIL}` },
  { label: "GitHub", value: "@otoalasania", href: "https://github.com/otoalasania" },
  {
    label: "LinkedIn",
    value: "/in/oto-alasania",
    href: "https://www.linkedin.com/in/otar-alasania-437551217/",
  },
];
