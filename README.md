<div align="center">

# Otar Alasania

Frontend developer portfolio. Built with Next.js, React and TypeScript.

[**otoalasania.com**](https://www.otoalasania.com)

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Motion](https://img.shields.io/badge/Motion-13-111111?logo=framer&logoColor=white)
![CSS Modules](https://img.shields.io/badge/CSS-Modules-1572B6?logo=cssmodules&logoColor=white)

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/screenshot-hero-dark.jpg">
  <img alt="Portfolio home page: an index card, a project list and a large screenshot" src=".github/assets/screenshot-hero-light.jpg">
</picture>

## About

This is my personal site: who I am, what I've built and how to reach me. It
shows client projects I worked on at Noxtton (real estate platforms, an
education platform live in four countries, a government website) plus side
projects, my stack and a contact form.

## Highlights

- **Index card.** A white card stays in the corner of every page with the
  navigation, my availability and my email. Everything else happens beside it.
- **Selected work.** The home page fits one screen. Each project fills the
  stage with a short screen recording of the real, live site.
- **Work index.** All projects in one list that follows the scroll position.
  Only the current project plays, in full color.
- **Project sheets.** Every project has its own page at `/work/[slug]`. When
  you open one from another page it slides in beside the card (Next.js
  intercepting routes), with Esc to close and Previous/Next between projects.
  A direct link opens it as a normal page.
- **Real recordings.** Short silent films captured from the live sites, with
  a still image when "reduce motion" is on, plus real phone screenshots.
- **English and Spanish.** All copy lives in one translations file. The site
  picks the visitor's language from the browser and remembers their choice.
- **Light and dark theme.** Follows the system by default, with a toggle that
  fades the colors and is applied before first paint, so there's
  no flash.
- **Contact form.** A server action sends messages through Resend, with a
  honeypot field, a minimum fill time and a per-IP rate limit against spam.
- **Small details.** A cat that steals the avatar to hand over the CV, a
  handwritten signature that draws itself, and live weather
  for Alicante.
- **SEO.** Generated Open Graph images for the home page and every project,
  plus sitemap and robots.
- **Accessible.** Real buttons and links, visible focus states, and every
  animation respects "reduce motion".

<table>
  <tr>
    <td width="66%"><img alt="Work page with the project list" src=".github/assets/screenshot-work-light.jpg"></td>
    <td width="34%"><img alt="Home page on a phone" src=".github/assets/screenshot-mobile-light.jpg"></td>
  </tr>
  <tr>
    <td colspan="2"><img alt="Project sheet opened beside the card" src=".github/assets/screenshot-sheet-light.jpg"></td>
  </tr>
</table>

## Tech stack

| Area      | Tools                                                             |
| --------- | ----------------------------------------------------------------- |
| Framework | Next.js 16 (App Router), React 19                                 |
| Language  | TypeScript                                                        |
| Styling   | CSS Modules, CSS custom properties, `light-dark()` theme tokens   |
| Animation | [Motion](https://motion.dev)                                      |
| Font      | Geist Mono via `next/font`                                        |
| Scroll    | [Lenis](https://lenis.darkroom.engineering)                       |
| Signature | [tegaki](https://tegaki.ink) handwriting animation                |
| Email     | [Resend](https://resend.com)                                      |
| Data      | [Open-Meteo](https://open-meteo.com) for the live weather        |
| Tooling   | ESLint, pnpm                                                      |

## Getting started

Requires Node.js 20+ and pnpm.

```bash
pnpm install
cp .env.example .env.local   # then fill in the values
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command          | What it does                      |
| ---------------- | --------------------------------- |
| `pnpm dev`       | Start the dev server              |
| `pnpm build`     | Production build                  |
| `pnpm start`     | Serve the production build        |
| `pnpm lint`      | ESLint                            |
| `pnpm typecheck` | TypeScript check (`tsc --noEmit`) |

### Environment variables

| Name                 | Required | Description                                                                                                                                         |
| -------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `RESEND_API_KEY`     | Yes      | [Resend](https://resend.com) API key used by the contact form. A "sending access" key is enough.                                                    |
| `CONTACT_FROM_EMAIL` | No       | Sender address, e.g. `Portfolio <hello@otoalasania.com>`. Must be on a domain verified in Resend. Defaults to Resend's sandbox sender `onboarding@resend.dev`. |

## Project structure

```
app/
  layout.tsx               card, top strip and toasts, shared by every page
  page.tsx                 home page
  work, about, personal, contact
  work/[slug]/             project page (direct visits)
  @modal/(.)work/[slug]/   project sheet (client navigation)
  actions/sendMessage.ts   contact form server action
  components/              one folder per page or part, CSS Module next to each component
  i18n/                    English and Spanish copy, locale provider
  lib/                     small stores, hooks, SEO and share-image helpers
  data.ts                  projects, links and other non-text data
  opengraph-image.tsx      share image (each project has its own too)
  robots.ts, sitemap.ts
public/media/[slug]/       film.mp4, poster.webp and two phone screenshots per project
```

To add a project, add its media to `public/media/[slug]/`, its data to `app/data.ts` and its copy (tagline,
description, highlights) to `app/i18n/translations.ts` under the same slug.

## Contact

- Website: [otoalasania.com](https://www.otoalasania.com)
- LinkedIn: [otar-alasania](https://www.linkedin.com/in/otar-alasania-437551217/)
- Email: otar.alasania@gmail.com

The code is here to read and learn from. Project screenshots and client work
belong to their owners, so please don't reuse them as your own.
