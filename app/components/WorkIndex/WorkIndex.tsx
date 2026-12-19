"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FIRST_PORTFOLIO_URL, allProjects } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { Frame } from "../Frame/Frame";
import ui from "../ui.module.css";
import styles from "./WorkIndex.module.css";

export function WorkIndex() {
  const { t } = useLocale();
  const stageRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(0);
  const [pointed, setPointed] = useState<number | null>(null);
  const active = pointed ?? inView;

  useEffect(() => {
    function update() {
      const plates = Array.from(stageRef.current?.children ?? []);
      const root = document.documentElement;
      const range = root.scrollHeight - window.innerHeight;
      const line = range > 0 ? (window.scrollY / range) * window.innerHeight : 0;
      const index = plates.findIndex((plate) => plate.getBoundingClientRect().bottom >= line);
      setInView(index === -1 ? plates.length - 1 : index);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <Frame
      variant="pinned"
      side={
        <div>
          <h1 className={ui.hidden}>{t.work.title}</h1>
          <ul onPointerLeave={() => setPointed(null)}>
            {allProjects.map((p, i) => (
              <li key={p.slug}>
                <Link
                  href={`/work/${p.slug}`}
                  className={`${ui.row} ${styles.row}`}
                  data-active={i === active}
                  data-project-card={p.slug}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setPointed(i)}
                  onFocus={() => setPointed(i)}
                  onBlur={() => setPointed(null)}
                >
                  <span>{p.year}</span>
                  <span>{p.title}</span>
                  <span>{t.work.fields[p.field]}</span>
                </Link>
              </li>
            ))}
          </ul>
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
          <Link
            key={p.slug}
            href={`/work/${p.slug}`}
            className={styles.plate}
            onPointerEnter={(e) => e.pointerType === "mouse" && setPointed(i)}
            onPointerLeave={() => setPointed(null)}
          >
            <span className={styles.shot} data-active={i === active}>
              <Image
                src={p.images[0]!}
                alt=""
                fill
                sizes="(min-width: 1024px) 54vw, 96vw"
                priority={i === 0}
                className={styles.image}
              />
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
