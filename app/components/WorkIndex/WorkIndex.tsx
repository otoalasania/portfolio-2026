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
    const plates = stageRef.current?.children;
    if (!plates) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setInView(Number((entry.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-35% 0px -64% 0px" },
    );
    for (const plate of plates) observer.observe(plate);
    return () => observer.disconnect();
  }, []);

  return (
    <Frame
      variant="pinned"
      side={
        <div className={styles.side}>
          <h1 className={ui.hidden}>{t.work.title}</h1>
          <ul className={styles.list} onPointerLeave={() => setPointed(null)}>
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
                  <span className={styles.field}>{t.work.fields[p.field]}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className={styles.note}>{t.work.closingNote}</p>
          <p className={styles.note}>
            {t.work.throwbackBefore}{" "}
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
            data-index={i}
            data-pointed={pointed === i}
            style={{ background: p.tint }}
          >
            <span className={styles.shot}>
              <Image
                src={p.images[0]!}
                alt=""
                fill
                sizes="(min-width: 1024px) 60vw, 94vw"
                priority={i === 0}
                className={styles.image}
              />
            </span>
            <span className={styles.caption}>
              <span className={styles.title}>{p.title}</span>
              <span className={styles.tagline}>{t.work.items[p.slug].tagline}</span>
              <span className={styles.role}>{p.side ? t.work.sideLabel : t.work.roles[p.role]}</span>
            </span>
          </Link>
        ))}
      </div>
    </Frame>
  );
}
