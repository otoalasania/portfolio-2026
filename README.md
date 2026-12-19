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
  <img alt="Portfolio home page: a giant name with a glass drop bending the letters" src=".github/assets/screenshot-hero-light.jpg">
</picture>

## About

This is my personal site: who I am, what I've built and how to reach me. It
shows client projects I worked on at Noxtton (real estate platforms, an
education platform live in four countries, a government website) plus side
projects, my stack and a contact form.

## Highlights

- **Glass drop.** A 3D drop of liquid glass floats over my name and bends the
  letters. It follows the cursor, shrinks into the dock on scroll and comes
  back in the footer. It loads after the page, pauses offscreen and has a
  static fallback.
- **Liquid glass dock.** The dock refracts what's behind it in Chromium and
  falls back to frosted glass in Safari and Firefox.
- **Project cards.** Featured work sits in a fanned stack of screenshot
  cards. Each card opens that project, and on phones they turn into a swipe
  row.
- **Project sheets.** Every project has its own page at `/work/[slug]`. When
  you open one from the home page it slides up as a sheet over the page
  (Next.js intercepting routes), with focus trap, Esc to close and
  Previous/Next between projects. A direct link opens it as a normal page.
- **Project index.** Older projects are a compact list. Hovering a row shows a
  floating screenshot preview; on touch screens rows open like an accordion.
- **Interactive stack.** Every logo in the stack has its own click effect,
  themed on the tool (the TypeScript logo shakes with an error and then finds
  0 errors, the Jira logo moves a ticket to Done, and so on).
- **English and Spanish.** All copy lives in one translations file. The site
  picks the visitor's language from the browser and remembers their choice.
- **Light and dark theme.** Follows the system by default, with a toggle that
  fades every color over 1.2s and is applied before first paint, so there's
  no flash.
- **Contact form.** A server action sends messages through Resend, with a
  honeypot field, a minimum fill time and a per-IP rate limit against spam.
- **Small details.** A cat that steals the avatar to hand over the CV, a
  music clip that recolors the whole site to the beat (Web Audio analyser),
  a handwritten signature that draws itself in the footer, and live weather
  for Alicante.
- **SEO.** Generated Open Graph images for the home page and every project,
  plus sitemap and robots.
- **Accessible.** Real buttons and links, visible focus states, and every
  animation respects "reduce motion".

<table>
  <tr>
    <td width="66%"><img alt="Project index with a hover preview" src=".github/assets/screenshot-work-light.jpg"></td>
    <td width="34%"><img alt="Home page on a phone" src=".github/assets/screenshot-mobile-light.jpg"></td>
  </tr>
  <tr>
    <td colspan="2"><img alt="Project sheet opened over the home page" src=".github/assets/screenshot-sheet-light.jpg"></td>
  </tr>
</table>

## Tech stack

| Area      | Tools                                                             |
| --------- | ----------------------------------------------------------------- |
| Framework | Next.js 16 (App Router), React 19                                 |
| Language  | TypeScript                                                        |
| Styling   | CSS Modules, CSS custom properties, `light-dark()` theme tokens   |
| Animation | [Motion](https://motion.dev)                                      |
| Fonts     | Satoshi via Fontshare, Geist Mono via `next/font`                 |
| 3D        | three.js, React Three Fiber, drei                                 |
| Scroll    | [Lenis](https://lenis.darkroom.engineering)                       |
| Signature | [tegaki](https://tegaki.ink) handwriting animation                |
| Email     | [Resend](https://resend.com)                                      |
| Data      | [Open-Meteo](https://open-meteo.com) for the footer weather      |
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
  page.tsx                 home page → components/PortfolioHome
  work/[slug]/             project page (direct visits)
  @modal/(.)work/[slug]/   project sheet (client navigation)
  actions/sendMessage.ts   contact form server action
  components/              one folder per section, CSS Module next to each component
  i18n/                    English and Spanish copy, locale provider
  lib/                     small stores, hooks, SEO and share-image helpers
  data.ts                  projects, links and other non-text data
  opengraph-image.tsx      share image (each project has its own too)
  robots.ts, sitemap.ts
public/assets/             screenshots and SVGs (imported as components via @assets/*)
```

To add a project, add its data to `app/data.ts` and its copy (tagline,
description, highlights) to `app/i18n/translations.ts` under the same slug.

## Contact

- Website: [otoalasania.com](https://www.otoalasania.com)
- LinkedIn: [otar-alasania](https://www.linkedin.com/in/otar-alasania-437551217/)
- Email: otar.alasania@gmail.com

The code is here to read and learn from. Project screenshots and client work
belong to their owners, so please don't reuse them as your own.
