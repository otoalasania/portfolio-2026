"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FIRST_PORTFOLIO_URL, allProjects } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { cssRect } from "../../lib/pageZoom";
import { Frame } from "../Frame/Frame";
import { FilmToggle, Screen } from "../Screen/Screen";
import ui from "../ui.module.css";
import styles from "./WorkIndex.module.css";

const SMALLEST = 0.3;

export function WorkIndex() {
  const { t } = useLocale();
  const stageRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const wide = window.matchMedia("(min-width: 1024px)");
    let frame = 0;

    function update() {
      frame = 0;
      const plates = Array.from(stage!.children).filter((el): el is HTMLElement => el instanceof HTMLElement);
      const rects = plates.map((plate) => cssRect(plate));
      const first = rects[0]!;
      const second = rects[1]!;
      const pitch = second.y - first.y;
      const line = wide.matches ? parseFloat(getComputedStyle(stage!.parentElement!).paddingTop) : first.height * 0.6;
      const position = Math.min(Math.max((line - first.y) / pitch, 0), plates.length - 1);

      let lift = 0;
      plates.forEach((plate, i) => {
        const grown = Math.min(Math.max(1 + position - i, 0), 1);
        plate.style.setProperty("--grown", grown.toFixed(4));
        const size = SMALLEST + (1 - SMALLEST) * grown;
        plate.style.setProperty("--size", size.toFixed(4));
        plate.style.setProperty("--lift", `${(-lift * 100).toFixed(2)}%`);
        lift += 1 - size;
      });
      if (barRef.current) barRef.current.style.transform = `translateY(${position * 100}%)`;
      setActive(Math.round(position));
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <Frame
      variant="pinned"
      side={
        <div>
          <h1 className={ui.hidden}>{t.work.title}</h1>
          <div className={styles.list}>
            <ul>
              {allProjects.map((p, i) => (
                <li key={p.slug}>
                  <Link
                    href={`/work/${p.slug}`}
                    className={styles.row}
                    data-active={i === active}
                    data-project-card={p.slug}
                  >
                    <span>{p.year}</span>
                    <span>{p.title}</span>
                    <span>{t.work.fields[p.field]}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <span ref={barRef} className={styles.bar} aria-hidden="true" />
          </div>
          <p className={styles.note}>
            {t.work.closingNote} {t.work.throwbackBefore}{" "}
            <a href={FIRST_PORTFOLIO_URL} target="_blank" rel="noopener noreferrer" className={ui.link}>
              {t.work.throwbackLink}
            </a>
          </p>
          <FilmToggle className={styles.toggle} />
        </div>
      }
    >
      <div ref={stageRef} className={styles.plates}>
        {allProjects.map((p, i) => (
          <Link key={p.slug} href={`/work/${p.slug}`} className={styles.plate} tabIndex={-1} aria-hidden="true">
            <span className={styles.shot}>
              <Screen project={p} play={i === active} priority={i === 0} />
            </span>
            <span className={styles.caption}>
              <span>{p.title}</span>
              <span className={styles.role}>{p.side ? t.work.sideLabel : t.work.roles[p.role]}</span>
            </span>
          </Link>
        ))}
      </div>
    </Frame>
  );
}
