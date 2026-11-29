"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { GlobeIcon, MoonIcon, SunIcon } from "../icons";
import { useLocale } from "../../i18n/LocaleContext";
import { navSections, profile } from "../../data";
import { scrollToSection } from "../../lib/scrollToSection";
import { toggleTheme } from "../../lib/theme";
import { useClientValue } from "../../lib/useClientValue";
import styles from "./Header.module.css";

type NavSection = (typeof navSections)[number];

function useActiveSection() {
  const [active, setActive] = useState<NavSection | null>(null);

  useEffect(() => {
    const visible = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) visible.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        let best: NavSection | null = null;
        let bestRatio = 0;
        for (const id of navSections) {
          const ratio = visible.get(id) ?? 0;
          if (ratio > bestRatio) {
            best = id;
            bestRatio = ratio;
          }
        }
        setActive(best);
      },
      { rootMargin: "-30% 0px -50% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    for (const id of navSections) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  return active;
}

export function Header() {
  const { t, locale, setLocale } = useLocale();
  const mounted = useClientValue(() => true, false);
  const reduce = useReducedMotion();
  const wakeUpRef = useRef<HTMLDivElement>(null);
  const active = useActiveSection();

  function switchTheme() {
    const el = wakeUpRef.current;
    if (toggleTheme() === "dark" || reduce || !el) return;
    el.getAnimations().forEach((a) => a.cancel());
    el.hidden = false;
    const flash = el.animate(
      [
        { opacity: 0, easing: "cubic-bezier(0.37, 0, 0.63, 1)" },
        { opacity: 0.42, offset: 0.4, easing: "cubic-bezier(0.37, 0, 0.63, 1)" },
        { opacity: 0 },
      ],
      1200
    );
    flash.finished.then(() => (el.hidden = true)).catch(() => {});
  }

  return (
    <div id="top" className={styles.bar}>
      <button type="button" className={styles.brand} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
        {profile.name}
      </button>
      <nav className={styles.nav} aria-label={t.nav.label}>
        {navSections.map((id) => (
          <button
            key={id}
            type="button"
            className={styles.navItem}
            aria-current={active === id ? "location" : undefined}
            onClick={() => scrollToSection(id)}
          >
            {active === id && (
              <motion.span
                layoutId="nav-active"
                className={styles.navMark}
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <span className={styles.navLabel}>{t.nav[id]}</span>
          </button>
        ))}
      </nav>
      <div className={styles.controls}>
        <button
          type="button"
          onClick={() => setLocale(locale === "en" ? "es" : "en")}
          className={styles.switcher}
          aria-label={t.header.switchLanguage}
        >
          <GlobeIcon />
          {locale.toUpperCase()}
        </button>
        <button type="button" onClick={switchTheme} className={styles.switcher} aria-label={t.header.switchTheme}>
          <span className={styles.light}>
            <SunIcon />
            {t.header.themeLight}
          </span>
          <span className={styles.dark}>
            <MoonIcon />
            {t.header.themeDark}
          </span>
        </button>
      </div>
      {mounted &&
        createPortal(
          <div ref={wakeUpRef} className={styles.wakeUp} hidden aria-hidden="true">
            <Image
              src="/wake-up.webp"
              alt=""
              width={600}
              height={595}
              unoptimized
              loading="eager"
              fetchPriority="low"
              onLoad={(e) => e.currentTarget.decode().catch(() => {})}
              className={styles.wakeUpImage}
            />
          </div>,
          document.body
        )}
    </div>
  );
}
