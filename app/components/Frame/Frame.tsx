"use client";

import { socials } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { downloadCv } from "../../lib/cv";
import { Backdrop, type BackdropName } from "../Backdrop/Backdrop";
import { Scramble } from "../Scramble/Scramble";
import { Snow } from "../Snow/Snow";
import styles from "./Frame.module.css";

function Colophon() {
  const { t } = useLocale();

  return (
    <footer className={styles.colophon}>
      <button type="button" onClick={downloadCv} className={styles.item}>
        <Scramble text={t.cv.takeCv} />
      </button>
      {socials
        .filter((s) => s.href.startsWith("http"))
        .map((s) => (
          <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className={styles.item}>
            <Scramble text={s.label} />
          </a>
        ))}
    </footer>
  );
}

export function Frame({
  side,
  children,
  variant = "flow",
  backdrop,
  snow = false,
}: {
  side?: React.ReactNode;
  children?: React.ReactNode;
  variant?: "flow" | "pinned" | "screen" | "project";
  backdrop?: BackdropName;
  snow?: boolean;
}) {
  return (
    <div className={styles.frame} data-variant={variant}>
      {backdrop && <Backdrop name={backdrop} />}
      {snow && <Snow />}
      <main id="content" tabIndex={-1} className={styles.main}>
        {side && <div className={styles.side}>{side}</div>}
        {children && <div className={styles.stage}>{children}</div>}
      </main>
      <Colophon />
    </div>
  );
}
