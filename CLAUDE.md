# CLAUDE.md

Guidance for Claude Code in this repo: Otar Alasania's portfolio, a single-page Next.js App Router site.

## Owner's rules

- **Never commit or push without being asked.** Being asked once doesn't cover the next time.
- **No watermark** in commits or PRs: no `Co-Authored-By`, no "Generated with", no emojis. Short conventional messages (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`).
- **Every visible text and aria-label in EN and ES** (`app/i18n/translations.ts`).
- TypeScript strict, no `any`. No code comments; explain in chat instead.
- No new dependencies without asking.
- Don't invent or inflate facts about the owner's work. The client sites have 3D tour integration; don't claim the 3D itself was built by the owner.
- Keep working: EN/ES and theme switchers, music mode, project sheet, contact form, weather, CV cat and toast, signature, reduced motion.

## Before writing code

- Read `DESIGN_SYSTEM.md` before touching any component (local file, gitignored). Build from its tokens and patterns, and update it in the same change when a pattern changes. If it disagrees with the code, the code wins.
- Next.js 16.2 and React 19.2 differ from training data. Check `node_modules/next/dist/docs/` before using routing, config or unfamiliar APIs.

## Commands

`pnpm dev`, `pnpm build`, `pnpm start`, `pnpm lint`, `pnpm typecheck`. There is no test suite. Run lint, typecheck and build after a change.

**Lighthouse target: 90+ everywhere, mobile included**, measured on a production build. December 2026: mobile performance 95–99, desktop 100. If mobile drops below 90, simplify the glass on mobile first.

## Design system in short

- Tokens live in `app/globals.css`: `--text-*` (fluid type), `--leading-*`, `--space-N` (N × 4px), `--space-section`, `--radius-*`, `--page-width` (1100px), `--page-gutter`. Don't hardcode values the scale covers.
- `Section` (`app/components/ui.tsx`): title left, content right from 1024px (`split`), or `stacked`. The hero, footer and Work stage are full width. Breakpoints: 640px and 1024px only.
- **Satoshi** (`--font-sans`) comes from the Fontshare API, linked in `app/layout.tsx`. Its license forbids the files in this public repo: **never add them**. "Satoshi Fallback" is Arial with matched metrics. **Geist Mono** uses `next/font`, for small metadata.
- Glass is only for the drop and the dock.

## 3D glass drop (`app/components/GlassDrop/`)

- `GlassDrop` lazy loads `GlassScene` (three.js, React Three Fiber, drei) after page load, when idle. Used in the hero and, small, in the footer.
- WebGL can't refract HTML, so `paintText` draws the same letters into a canvas texture, passed to `MeshTransmissionMaterial` as `buffer`. That avoids an extra render pass per frame. The real `<h1>` stays in the DOM.
- The texture repaints on resize, font load and color changes only.
- It follows a mouse, floats by itself on touch, and shrinks into the dock's first button over the hero's scroll (`app/lib/glassDrop.ts`). It stops rendering offscreen and uses lighter settings on mobile.
- Fallbacks: no WebGL 2, lost context or an error shows a static CSS glass shape; reduced motion shows one still frame.

## Dock (`app/components/Dock/`)

- Always visible. Chromium bends the backdrop with an SVG displacement map (`GlassFilter.tsx`); Safari and Firefox get frosted blur; `prefers-reduced-transparency` gets a solid fill.
- Once the drop lands, a glass bead marks the current section.

## Page zoom

Large screens scale the whole page with `html { zoom: var(--page-zoom) }` (1.1, 1.2, 1.33). Rects and pointer coordinates are zoomed, inline `px` is not: use `cssRect()` and `pageZoom()` from `app/lib/pageZoom.ts`, and divide `vw`/`vh` lengths by `var(--page-zoom)`. Test cursor and canvas work at 1920px.

## Music mode ("Neurosis")

Playing the track in Personal recolors the site through `<html data-neurosis>` (`app/lib/neurosis.ts`), with three palettes in `globals.css`: lavender (`build`, `outro`), warm (`drop`) and cool (`peak`). Color only: nothing may move or reflow. The glass drop follows the palette.

## Architecture

- `app/page.tsx` renders `PortfolioHome`: Hero (with Header), Profile, Work, ProjectIndex, Experience, SideProjects, Stack, Personal, Contact, Footer, plus Dock, SmoothScroll and toasts. `Providers.tsx` holds `MotionConfig` and `LocaleProvider`.
- `/work/[slug]` is a direct page, and a sheet through `app/@modal/(.)work` on client navigation.
- **Copy** is in `translations.ts`, **structure** in `app/data.ts`. Projects match by slug, experience by `id`. Change both sides together.
- **i18n** is a React context (`useLocale()`), not routing. Metadata is English only (`app/lib/seo.ts`).
- **Smooth scroll**: Lenis for mouse and trackpad only; touch and reduced motion stay native. Inner scrollers need `data-lenis-prevent`. Jump with `scrollToSection()`.
- **Contact** posts to `app/actions/sendMessage.ts` (Resend). Env: `RESEND_API_KEY`, optional `CONTACT_FROM_EMAIL`. Has a honeypot, a minimum fill time and a rate limit.
- **Styling**: CSS Modules per component. No Tailwind or CSS-in-JS. **Animation**: `motion/react`, variants in `app/lib/motion.ts`.
- **SVGs**: simple icons in `icons.tsx`; logos in `public/assets/svgs/`, imported through `@assets/*` (SVGR, set up for Turbopack and webpack).
