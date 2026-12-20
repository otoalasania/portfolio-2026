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
  <img alt="Portfolio home page: an index card and a film strip of projects" src=".github/assets/screenshot-hero-light.jpg">
</picture>

## About

This is my personal site: who I am, what I've built and how to reach me. It
shows client projects I worked on at Noxtton (real estate platforms, an
education platform live in four countries, a government website) plus side
projects, my stack and a contact form.

## Highlights

- **Index card.** A white card stays in the corner of every page with the
  navigation, my availability and my email. Everything else happens beside it.
- **Opening.** A full-screen knight's helmet splits along its eye slit and
  reveals the work behind it.
- **Selected work.** The home page is a film strip of real screen recordings
  that bends as you drag it, drawn with plain WebGL. Phones get a native
  swipe strip with the same opening.
- **Work index.** Projects grow from small to full size as you scroll, and the
  list marks the current one.
- **Project pages.** Click a project and its recording grows to fill the
  screen. Scroll down for the story, phone and page screenshots, highlights
  and stack.
- **Real recordings.** Short silent films captured from the live sites, with
  a still image when "reduce motion" is on and smaller files for phones.
- **English and Spanish.** All copy lives in one translations file. The site
  picks the visitor's language from the browser and remembers their choice.
- **Light and dark theme.** Dark by default, with a toggle that
  fades the colors and is applied before first paint, so there's
  no flash.
- **Contact form.** A server action sends messages through Resend, with a
  honeypot field, a minimum fill time and a per-IP rate limit against spam.
- **Small details.** A cat that steals the avatar to hand over the CV, a
  profile photo that breaks into dust and comes back, a handwritten signature
  that draws itself, and live weather for Alicante.
- **SEO.** A share image and description for every page, structured data for
  the site and each project, plus sitemap and robots.
- **Accessible.** Real buttons and links, visible focus states, and every
  animation respects "reduce motion".

<table>
  <tr>
    <td colspan="2"><img alt="Opening: a knight's helmet splitting along its eye slit" src=".github/assets/screenshot-intro.jpg"></td>
  </tr>
  <tr>
    <td width="66%"><img alt="Work page with the project list" src=".github/assets/screenshot-work-light.jpg"></td>
    <td width="34%" rowspan="2"><img alt="Home page on a phone" src=".github/assets/screenshot-mobile-light.jpg"></td>
  </tr>
  <tr>
    <td><img alt="About page with a suit of armor in the background" src=".github/assets/screenshot-about.jpg"></td>
  </tr>
  <tr>
    <td colspan="2"><img alt="Project page with its full-screen recording" src=".github/assets/screenshot-project.jpg"></td>
  </tr>
</table>

## Tech stack

| Area      | Tools                                                             |
| --------- | ----------------------------------------------------------------- |
| Framework | Next.js 16 (App Router), React 19                                 |
| Language  | TypeScript                                                        |
| Styling   | CSS Modules, CSS custom properties, `light-dark()` theme tokens   |
| Animation | [Motion](https://motion.dev)                                      |
| Font      | Fragment Mono via `next/font`                                     |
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
  work/[slug]/             project page
  actions/sendMessage.ts   contact form server action
  components/              one folder per page or part, CSS Module next to each component
  i18n/                    English and Spanish copy, locale provider
  lib/                     small stores, hooks, SEO and share-image helpers
  data.ts                  projects, links and other non-text data
  opengraph-image.tsx      share image (each project has its own too)
  robots.ts, sitemap.ts
public/media/[slug]/       film.mp4, film-small.mp4 (phones), poster, stills and phone screenshots per project
```

To add a project, add its media to `public/media/[slug]/`, its data to `app/data.ts` and its copy (tagline,
description, highlights) to `app/i18n/translations.ts` under the same slug.

## Contact

- Website: [otoalasania.com](https://www.otoalasania.com)
- LinkedIn: [otar-alasania](https://www.linkedin.com/in/otar-alasania-437551217/)
- Email: otar.alasania@gmail.com

The code is here to read and learn from. Project screenshots and client work
belong to their owners, so please don't reuse them as your own.
