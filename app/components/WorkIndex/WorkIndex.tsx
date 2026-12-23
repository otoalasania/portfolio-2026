"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FIRST_PORTFOLIO_URL, allProjects } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { cssRect, pageZoom } from "../../lib/pageZoom";
import { useOpenProject } from "../../lib/useOpenProject";
import { Frame } from "../Frame/Frame";
import { FilmToggle, Screen } from "../Screen/Screen";
import ui from "../ui.module.css";
import styles from "./WorkIndex.module.css";

const SMALLEST = 0.28;
const FOCUS = 0.256;
const REACH = 0.4;

export function WorkIndex() {
  const { t } = useLocale();
  const open = useOpenProject();
  const stageRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const marked = hovered ?? active;

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const wide = window.matchMedia("(min-width: 1024px)");
    let frame = 0;

    function update() {
      frame = 0;
      const plates = Array.from(stage!.children).filter((el): el is HTMLElement => el instanceof HTMLElement);
      const screen = window.innerHeight / pageZoom();
      const focus = screen * FOCUS;
      const boxes = plates.map((plate) => cssRect(plate));
      let lift = 0;
      let nearest = 0;
      let shortest = Infinity;

      plates.forEach((plate, i) => {
        const { y, height } = boxes[i]!;
        const top = y - lift;
        let size = 1;
        if (wide.matches) {
          for (let pass = 0; pass < 6; pass++) {
            const away = (top + height * size * 0.12 - focus) / (screen * REACH);
            size = SMALLEST + (1 - SMALLEST) * (1 - Math.min(Math.max(away, 0), 1) ** 1.65);
          }
          plate.style.setProperty("--size", size.toFixed(4));
          plate.style.setProperty("--lift", `${-lift.toFixed(2)}px`);
          lift += height * (1 - size);
        }
        const distance = Math.abs(top + height * size * 0.12 - focus);
        if (distance < shortest) {
          shortest = distance;
          nearest = i;
        }
      });
      setActive(nearest);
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
      snow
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
                    data-active={i === marked}
                    onClick={(e) => open(e, p.slug, stageRef.current?.children[i])}
                  >
                    <span>{p.year}</span>
                    <span>{p.title}</span>
                    <span>{t.work.fields[p.field]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <p className={styles.note}>
            {t.work.closingNote} {t.work.throwbackBefore}{" "}
            <a href={FIRST_PORTFOLIO_URL} target="_blank" rel="noopener noreferrer" className={ui.link}>
              {t.work.throwbackLink}
            </a>
          </p>
        </div>
      }
    >
      <div ref={stageRef} className={styles.plates}>
        {allProjects.map((p, i) => (
          <div
            key={p.slug}
            className={styles.plate}
            data-hover={hovered === null ? undefined : hovered === i ? "target" : "other"}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(i)}
            onPointerLeave={() => setHovered(null)}
          >
            <div className={styles.shot}>
              <Link
                href={`/work/${p.slug}`}
                tabIndex={-1}
                aria-hidden="true"
                onClick={(e) => open(e, p.slug, e.currentTarget)}
              >
                <Screen project={p} play={Math.abs(i - active) <= 1} priority={i === 0} />
              </Link>
              {i === active && <FilmToggle />}
            </div>
            <p className={styles.caption} aria-hidden="true">
              <span>{p.title}</span>
              <span className={styles.role}>{p.side ? t.work.sideLabel : t.work.roles[p.role]}</span>
            </p>
          </div>
        ))}
      </div>
    </Frame>
  );
}
