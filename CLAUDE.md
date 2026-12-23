# CLAUDE.md

Guidance for Claude Code in this repo: Otar Alasania's portfolio, a small multi-page Next.js App Router site.

## Owner's rules

- **Never commit or push without being asked.** Being asked once doesn't cover the next time.
- **No watermark** in commits or PRs: no `Co-Authored-By`, no "Generated with", no emojis. Short conventional messages (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`).
- **Every visible text and aria-label in EN and ES** (`app/i18n/translations.ts`).
- TypeScript strict, no `any`. No code comments; explain in chat instead.
- No new dependencies without asking.
- Don't invent or inflate facts about the owner's work. The client sites have 3D tour integration; don't claim the 3D itself was built by the owner.
- Keep working: EN/ES and theme switchers, project pages, contact form, weather, CV cat and toast, signature, reduced motion.

## Before writing code

- Read `DESIGN_SYSTEM.md` before touching any component (local file, gitignored). Build from its tokens and patterns, and update it in the same change when a pattern changes. If it disagrees with the code, the code wins.
- Next.js 16.2 and React 19.2 differ from training data. Check `node_modules/next/dist/docs/` before using routing, config or unfamiliar APIs.

## Commands

`pnpm dev`, `pnpm build`, `pnpm start`, `pnpm lint`, `pnpm typecheck`. There is no test suite. Run lint, typecheck and build after a change.

**Lighthouse target: 90+ everywhere, mobile included**, measured on a production build. December 2026: 99–100 on mobile and desktop.

## Design system in short

- An index card sits top left on every page; the rest of the screen is the stage. Details in `DESIGN_SYSTEM.md`.
- Tokens live in `app/globals.css`: `--page*` (follows the theme), `--card*` (always light), `--text-*`, `--space-N`, `--ease`. Breakpoints: 640px and 1024px only.
- **Fragment Mono** (`next/font`) is the only font. Uppercase for rows and labels, sentence case for sentences.
- Dark theme is the default. About and Personal have a photo `Backdrop` (CC0 photos only), are always dark and hide the theme switch. Home, Work and Contact have falling `Snow` and follow the theme.
- `ui.row` (`app/components/ui.module.css`) is the shared list line with the wiping highlight.
- Projects are shown as real recordings of the live sites in `public/media/[slug]/` (`film.mp4` 1920x1080, `film-small.mp4` 1280x720 for phones, picked by `filmSrc()` in `app/lib/film.ts`, `poster.webp` = its first frame, `phone-1.webp`, `phone-2.webp`, three film stills `still-1..3.webp`, a blurred crop `blur.webp`, optional tall `page.webp`), through `app/components/Screen` and `Plate` in `ProjectDetail`. Never invent or mock content in them.

## Page zoom

Large screens scale the whole page with `html { zoom: var(--page-zoom) }` (1.1, 1.2, 1.33). Rects and pointer coordinates are zoomed, inline `px` is not: use `cssRect()` and `pageZoom()` from `app/lib/pageZoom.ts`, and divide `vw`/`vh` lengths by `var(--page-zoom)`. Test cursor and canvas work at 1920px.

## Architecture

- Pages: `/` (Home), `/work`, `/about`, `/personal`, `/contact`. Each renders one component built on `Frame`. The root layout holds `Shell` (card and top strip), `SmoothScroll` and the toasts. `Providers.tsx` holds `MotionConfig` and `LocaleProvider`.
- `/work/[slug]` is a full page (`ProjectDetail`): a full-screen film, then the info. On desktop a click grows the clicked plate to full screen first (`app/lib/openProject.ts`, `useOpenProject`). The card folds after scrolling. No modal.
- **Copy** is in `translations.ts`, **structure** in `app/data.ts`. Projects match by slug, experience by `id`. Change both sides together.
- **Home** is `app/components/Reel`: a WebGL2 film strip on desktop that opens with a full-screen helmet photo splitting along its eye slit, while the strip behind pulls back from full screen, native scroll-snap on touch, reduced motion or no WebGL.
- **Films** play only while active and visible, never with reduced motion; `app/lib/film.ts` holds the shared pause state.
- **i18n** is a React context (`useLocale()`), not routing. Metadata is English only (`app/lib/seo.ts`).
- **Smooth scroll**: Lenis for mouse and trackpad only; touch and reduced motion stay native. Inner scrollers need `data-lenis-prevent`.
- **Contact** posts to `app/actions/sendMessage.ts` (Resend). Env: `RESEND_API_KEY`, optional `CONTACT_FROM_EMAIL`. Has a honeypot, a minimum fill time and a rate limit.
- **Styling**: CSS Modules per component. No Tailwind or CSS-in-JS. **Animation**: `motion/react`.
- **SVGs**: weather and CV icons are components in `icons.tsx`.
- **SEO**: `app/lib/seo.ts` holds page metadata and the JSON-LD data (Home and project pages). Every page needs its own description and a share image.
- **Site icon**: the "split O" in `app/icon.svg`, `app/favicon.ico` and `app/apple-icon.png`. Change all three together.
- **Profile photo**: only the small crop `public/profile.webp` is public, drawn as a CSS background. The original is in the gitignored `private/` folder; never move it to `public/`.
