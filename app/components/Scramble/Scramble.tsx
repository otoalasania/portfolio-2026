"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import ui from "../ui.module.css";

const GLYPHS = "ABCDEFGHJKLMNPRSTUVXYZ0123456789/<>";
const STEP_MS = 32;

export function Scramble({ text }: { text: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const host = el?.closest("a, button");
    if (reduce || !el || !host || !window.matchMedia("(hover: hover)").matches) return;
    let timer = 0;

    function start() {
      let shown = 0;
      window.clearInterval(timer);
      timer = window.setInterval(() => {
        shown += 0.6;
        if (shown >= text.length) window.clearInterval(timer);
        el!.textContent = Array.from(text, (char, i) =>
          i < shown || char === " " ? char : GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
        ).join("");
      }, STEP_MS);
    }

    host.addEventListener("pointerenter", start);
    return () => {
      window.clearInterval(timer);
      host.removeEventListener("pointerenter", start);
      el.textContent = text;
    };
  }, [reduce, text]);

  return (
    <>
      <span className={ui.hidden}>{text}</span>
      <span key={text} ref={ref} aria-hidden="true">
        {text}
      </span>
    </>
  );
}
