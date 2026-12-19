"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { selectedProjects } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { Frame } from "../Frame/Frame";
import { Reel, type ReelHandle } from "../Reel/Reel";
import { FilmToggle } from "../Screen/Screen";
import ui from "../ui.module.css";
import styles from "./Home.module.css";

export function Home() {
  const { t } = useLocale();
  const [active, setActive] = useState(0);
  const reelRef = useRef<ReelHandle>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const project = selectedProjects[active]!;

  const onActive = useCallback((index: number) => {
    setActive(index);
    listRef.current?.style.setProperty("--played", "0%");
  }, []);

  const onProgress = useCallback((progress: number) => {
    listRef.current?.style.setProperty("--played", `${progress * 100}%`);
  }, []);

  return (
    <Frame variant="screen">
      <div className={styles.home}>
        <section className={styles.index} aria-labelledby="selected-title">
          <h2 id="selected-title" className={ui.hidden}>
            {t.work.selected}
          </h2>
          <ul ref={listRef}>
            {selectedProjects.map((p, i) => (
              <li key={p.slug}>
                <Link
                  href={`/work/${p.slug}`}
                  className={`${ui.row} ${styles.row}`}
                  data-active={i === active}
                  data-project-card={p.slug}
                  onPointerEnter={(e) => e.pointerType === "mouse" && reelRef.current?.go(i)}
                  onFocus={() => reelRef.current?.go(i)}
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
        </section>

        <div className={styles.show}>
          <Reel
            ref={reelRef}
            projects={selectedProjects}
            active={active}
            onActive={onActive}
            onProgress={onProgress}
          />
          <div className={styles.caption}>
            <p key={project.slug} className={styles.roll}>
              <span>{t.work.items[project.slug].tagline}</span>
            </p>
            <FilmToggle />
          </div>
        </div>

        <div className={styles.foot}>
          <h1 className={ui.prose}>{t.profile.bioShort}</h1>
          <p className={styles.hint}>{t.work.dragHint}</p>
        </div>
      </div>
    </Frame>
  );
}
