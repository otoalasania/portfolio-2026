"use client";

import { profile, socials } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { downloadCv } from "../../lib/cv";
import styles from "./Frame.module.css";

function Colophon() {
  const { t } = useLocale();

  return (
    <footer className={styles.colophon}>
      <button type="button" onClick={downloadCv} className={styles.item}>
        {t.cv.takeCv}
      </button>
      {socials
        .filter((s) => s.href.startsWith("http"))
        .map((s) => (
          <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className={styles.item}>
            {s.label}
          </a>
        ))}
      <span className={styles.copyright}>
        © {new Date().getFullYear()} {profile.name}
      </span>
    </footer>
  );
}

export function Frame({
  side,
  children,
  variant = "flow",
}: {
  side: React.ReactNode;
  children: React.ReactNode;
  variant?: "flow" | "pinned" | "screen";
}) {
  return (
    <div className={styles.frame} data-variant={variant} data-page-content>
      <main id="content" tabIndex={-1} className={styles.main}>
        <div className={styles.side}>{side}</div>
        <div className={styles.stage}>{children}</div>
      </main>
      <Colophon />
    </div>
  );
}
