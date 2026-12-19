"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { selectedProjects } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { useClientValue } from "../../lib/useClientValue";
import { Frame } from "../Frame/Frame";
import ui from "../ui.module.css";
import styles from "./Home.module.css";

export function Home() {
  const { t } = useLocale();
  const mounted = useClientValue(() => true, false);
  const [active, setActive] = useState(0);

  return (
    <Frame variant="screen">
      <div className={styles.scene} aria-hidden="true">
        {selectedProjects.map((p, i) =>
          i === 0 || mounted ? (
            <div
              key={p.slug}
              className={styles.layer}
              data-active={i === active}
              style={{ "--tint": p.tint } as React.CSSProperties}
            >
              <Image src={p.images[0]!} alt="" fill sizes="100vw" priority={i === 0} className={styles.image} />
            </div>
          ) : null,
        )}
      </div>

      <div className={styles.index}>
        <h1 className={`${ui.prose} ${styles.intro}`}>{t.profile.bioShort}</h1>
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
      </div>
    </Frame>
  );
}
