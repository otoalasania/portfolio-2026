"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { selectedProjects } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { Frame } from "../Frame/Frame";
import { Reel, type ReelHandle } from "../Reel/Reel";
import { FilmToggle } from "../Screen/Screen";
import ui from "../ui.module.css";
import styles from "./Home.module.css";

function Roll({ text, delay }: { text: string; delay: number }) {
  return (
    <span className={styles.roll}>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={text}
          initial={{ y: "100%" }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-100%", opacity: 0.45 }}
          transition={{ type: "spring", stiffness: 169, damping: 26, delay }}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function Home() {
  const { t } = useLocale();
  const [active, setActive] = useState(0);
  const reelRef = useRef<ReelHandle>(null);
  const project = selectedProjects[active]!;

  return (
    <Frame variant="screen">
      <div className={styles.home}>
        <section className={styles.index} aria-labelledby="selected-title">
          <h2 id="selected-title" className={ui.hidden}>
            {t.work.selected}
          </h2>
          <ul>
            {selectedProjects.map((p, i) => (
              <li key={p.slug}>
                <Link
                  href={`/work/${p.slug}`}
                  className={`${ui.row} ${styles.row}`}
                  data-active={i === active}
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
          <Reel ref={reelRef} projects={selectedProjects} active={active} onActive={setActive}>
            <p className={styles.caption}>
              <Roll text={project.title} delay={0} />
              <Roll text={t.work.fields[project.field]} delay={0.04} />
              <Roll text={String(project.year)} delay={0.08} />
            </p>
          </Reel>
        </div>

        <div className={styles.foot}>
          <h1 className={ui.prose}>{t.profile.bioShort}</h1>
          <div className={styles.controls}>
            <FilmToggle />
            <span className={styles.hint}>{t.work.dragHint}</span>
          </div>
        </div>
      </div>
    </Frame>
  );
}
