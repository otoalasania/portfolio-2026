"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useNeurosisPhase } from "../lib/neurosis";
import styles from "./ui.module.css";

const GLYPHS = "!<>-_\\/[]{}=+*^?#%&@01";
const SCRAMBLE_PHASES = new Set(["drop", "peak", "glitch"]);

function useScramble(text: string) {
  const phase = useNeurosisPhase();
  const reduce = useReducedMotion();
  const [scrambled, setScrambled] = useState<string | null>(null);

  useEffect(() => {
    if (reduce || !SCRAMBLE_PHASES.has(phase)) return;
    let frame = 0;
    const id = setInterval(() => {
      frame += 1;
      const settled = Math.floor(frame / 2);
      if (settled >= text.length) {
        clearInterval(id);
        setScrambled(null);
        return;
      }
      setScrambled(
        Array.from(text, (c, i) =>
          c === " " || i < settled ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
        ).join(""),
      );
    }, 40);
    return () => {
      clearInterval(id);
      setScrambled(null);
    };
  }, [phase, text, reduce]);

  return scrambled ?? text;
}

function ScrambleText({ text }: { text: string }) {
  return <>{useScramble(text)}</>;
}

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className={styles.sectionLabel}>
      {typeof children === "string" ? <ScrambleText text={children} /> : children}
    </p>
  );
}

export function Section({
  id,
  title,
  subtitle,
  layout = "split",
  className = "",
  children,
}: {
  id: string;
  title: string;
  subtitle?: React.ReactNode;
  layout?: "split" | "stacked";
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <motion.section
      id={id}
      className={`${styles.section} ${className}`}
      data-layout={layout}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15, margin: "0px 0px -10% 0px" }}
      transition={{ type: "spring", stiffness: 120, damping: 18, mass: 0.6 }}
    >
      <div className={styles.head}>
        <h2 className={styles.title} aria-label={title}>
          <ScrambleText text={title} />
        </h2>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
      <div className={styles.body}>{children}</div>
    </motion.section>
  );
}
