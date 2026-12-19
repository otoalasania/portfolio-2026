"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { useNeurosisPhase } from "../lib/neurosis";

const GLYPHS = "!<>-_\\/[]{}=+*^?#%&@01";
const SCRAMBLE_PHASES = new Set(["drop", "peak", "glitch"]);

export function ScrambleText({ text }: { text: string }) {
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

  return <>{scrambled ?? text}</>;
}
