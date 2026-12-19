"use client";

import { useState } from "react";
import Link from "next/link";
import { selectedProjects } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { useClientValue } from "../../lib/useClientValue";
import { Frame } from "../Frame/Frame";
import { FilmToggle, Screen } from "../Screen/Screen";
import ui from "../ui.module.css";
import styles from "./Home.module.css";

export function Home() {
  const { t } = useLocale();
  const mounted = useClientValue(() => true, false);
  const [active, setActive] = useState(0);
  const project = selectedProjects[active]!;

  return (
    <Frame
      variant="screen"
      side={
        <div className={styles.side}>
          <section aria-labelledby="selected-title">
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
                    data-project-card={p.slug}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                    onFocus={() => setActive(i)}
                  >
                    <span>{p.year}</span>
                    <span>{p.title}</span>
                    <span>{t.work.fields[p.field]}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/work" className={styles.all}>
              {t.work.allProjects}
            </Link>
          </section>
          <h1 className={`${ui.prose} ${styles.intro}`}>{t.profile.bioShort}</h1>
        </div>
      }
    >
      <div className={styles.stage}>
        <Link href={`/work/${project.slug}`} className={styles.scene} aria-label={project.title}>
          {selectedProjects.map((p, i) =>
            i === 0 || mounted ? (
              <span key={p.slug} className={styles.layer} data-active={i === active}>
                <Screen project={p} play={i === active} priority={i === 0} />
              </span>
            ) : null,
          )}
        </Link>
        <div className={styles.caption}>
          <p>{t.work.items[project.slug].tagline}</p>
          <FilmToggle />
        </div>
      </div>
    </Frame>
  );
}
