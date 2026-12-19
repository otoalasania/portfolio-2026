"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { dock } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { DROP_TARGET, useDropDocked } from "../../lib/glassDrop";
import { scrollToSection } from "../../lib/scrollToSection";
import { useClientValue } from "../../lib/useClientValue";
import { GlassFilter } from "./GlassFilter";
import styles from "./Dock.module.css";

type DockId = (typeof dock)[number]["id"];

const FILTER_ID = "dock-glass";
const spring = { type: "spring", stiffness: 320, damping: 30, mass: 0.8 } as const;

function bendsBackdrop() {
  return "userAgentData" in navigator && CSS.supports("backdrop-filter", `url(#${FILTER_ID})`);
}

function currentSection(): DockId {
  const atEnd = window.scrollY > 0 && document.body.getBoundingClientRect().bottom - window.innerHeight < 4;
  if (atEnd) return dock[dock.length - 1]!.id;
  const line = window.innerHeight * 0.2;
  let current: DockId = dock[0].id;
  for (const { id } of dock) {
    const top = document.getElementById(id)?.getBoundingClientRect().top;
    if (top !== undefined && top <= line) current = id;
  }
  return current;
}

function useCurrentSection() {
  const [current, setCurrent] = useState<DockId>(dock[0].id);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setCurrent(currentSection());
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return current;
}

export function Dock() {
  const { t } = useLocale();
  const rowRef = useRef<HTMLDivElement>(null);
  const current = useCurrentSection();
  const docked = useDropDocked();
  const bends = useClientValue(bendsBackdrop, false);

  return (
    <nav className={styles.nav} aria-label={t.nav.label}>
      {bends && <GlassFilter id={FILTER_ID} target={rowRef} />}
      <div ref={rowRef} className={styles.row} data-glass={bends ? "bend" : "frost"}>
        {dock.map((item, index) => {
          const label = t.nav[item.id];
          const ItemIcon = item.icon;
          const active = item.id === current;
          return (
            <span key={item.id} className={styles.itemWrap} {...(index === 0 && { [DROP_TARGET]: "" })}>
              <AnimatePresence>
                {docked && active && (
                  <motion.span
                    layoutId="dock-bead"
                    className={styles.bead}
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    transition={spring}
                    aria-hidden="true"
                  />
                )}
              </AnimatePresence>
              <button
                type="button"
                aria-label={label}
                aria-current={active ? "location" : undefined}
                onClick={() => scrollToSection(item.id)}
                className={styles.item}
              >
                <ItemIcon />
              </button>
              <span className={styles.tooltip} aria-hidden="true">
                {label}
              </span>
            </span>
          );
        })}
      </div>
    </nav>
  );
}
