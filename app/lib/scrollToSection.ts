import type Lenis from "lenis";

let lenis: Lenis | null = null;

export function setSmoothScroller(next: Lenis | null) {
  lenis = next;
}

export function scrollToSection(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  if (lenis) {
    lenis.scrollTo(target, { lerp: 0.1 });
    return;
  }
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
}
