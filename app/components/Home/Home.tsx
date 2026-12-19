"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { selectedProjects } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { useClientValue } from "../../lib/useClientValue";
import { Frame } from "../Frame/Frame";
import ui from "../ui.module.css";
import styles from "./Home.module.css";

const HOLD_MS = 6000;
const total = selectedProjects.length;

export function Home() {
  const { t } = useLocale();
  const reduce = useReducedMotion();
  const mounted = useClientValue(() => true, false);
  const [{ active, previous }, setShown] = useState({ active: 0, previous: -1 });
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const running = mounted && !reduce && !paused && !held;

  function show(index: number) {
    setShown((s) => (s.active === index ? s : { active: index, previous: s.active }));
  }

  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => {
      if (document.querySelector("[data-project-panel]")) return;
      setShown((s) => ({ active: (s.active + 1) % total, previous: s.active }));
    }, HOLD_MS);
    return () => clearTimeout(id);
  }, [running, active]);

  const project = selectedProjects[active]!;
  const text = t.work.items[project.slug];
  const next = (active + 1) % total;

  return (
    <Frame
      variant="screen"
      side={
        <div className={styles.side}>
          <h1 className={ui.title}>{t.profile.bioShort}</h1>
          <div className={styles.caption}>
            <p className={ui.prose}>{text.tagline}</p>
            <p className={styles.role}>
              {t.work.roles[project.role]}
              <br />
              {project.stack[0] === "Claude Code" ? project.stack[1] : project.stack[0]}
            </p>
          </div>
        </div>
      }
    >
      <section className={styles.stage} aria-labelledby="selected-title">
        {selectedProjects.map((p, i) => {
          const state = i === active ? "active" : i === previous ? "previous" : "idle";
          if (state === "idle" && !(mounted && i === next)) return null;
          return (
            <div
              key={p.slug}
              className={styles.layer}
              data-state={state}
              data-still={previous === -1}
              style={{ background: p.tint }}
            >
              <div className={styles.shot}>
                <Image
                  src={p.images[0]!}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 62vw, 96vw"
                  priority={i === 0}
                  className={styles.image}
                />
              </div>
            </div>
          );
        })}

        <div className={styles.index} onPointerLeave={() => setHeld(false)}>
          <div className={styles.head}>
            <h2 id="selected-title" className={styles.heading}>
              {t.work.selected}
            </h2>
            {!reduce && (
              <button type="button" className={styles.pause} onClick={() => setPaused((p) => !p)}>
                {paused ? t.work.play : t.work.pause}
              </button>
            )}
          </div>
          <ul
            onFocus={() => setHeld(true)}
            onBlur={() => setHeld(false)}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
          >
            {selectedProjects.map((p, i) => (
              <li key={p.slug}>
                <Link
                  href={`/work/${p.slug}`}
                  className={`${ui.row} ${styles.row}`}
                  data-active={i === active}
                  data-project-card={p.slug}
                  onPointerEnter={(e) => e.pointerType === "mouse" && show(i)}
                  onFocus={() => show(i)}
                >
                  <span>{p.title}</span>
                  <span>{t.work.fields[p.field]}</span>
                  <span className={styles.year}>{p.year}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/work" className={styles.all}>
            {t.work.allProjects}
          </Link>
        </div>
      </section>
    </Frame>
  );
}
