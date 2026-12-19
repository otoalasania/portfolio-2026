"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { useReducedMotion } from "motion/react";
import styles from "./Backdrop.module.css";

export type BackdropName = "armor" | "wrestlers" | "reader";

const DRIFT = 10;

export function Backdrop({ name }: { name: BackdropName }) {
  const reduce = useReducedMotion();
  const driftRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduce || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    function onMove(e: PointerEvent) {
      const x = (0.5 - e.clientX / window.innerWidth) * 2 * DRIFT;
      const y = (0.5 - e.clientY / window.innerHeight) * 2 * DRIFT;
      if (driftRef.current) driftRef.current.style.transform = `translate(${x}px, ${y}px)`;
    }
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce]);

  return (
    <div className={styles.backdrop} data-name={name} data-backdrop aria-hidden="true">
      <div ref={driftRef} className={styles.drift}>
        <Image src={`/backdrops/${name}.webp`} alt="" fill sizes="(max-width: 1023px) 180vw, 100vw" priority className={styles.image} />
      </div>
    </div>
  );
}
