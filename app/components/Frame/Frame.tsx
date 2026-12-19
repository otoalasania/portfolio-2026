"use client";

import { backdrops, socials, type BackdropName } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { downloadCv } from "../../lib/cv";
import { Backdrop } from "../Backdrop/Backdrop";
import { Scramble } from "../Scramble/Scramble";
import styles from "./Frame.module.css";

function Colophon({ backdrop }: { backdrop?: BackdropName }) {
  const { t } = useLocale();

  return (
    <footer className={styles.colophon}>
      {backdrop && (
        <p className={styles.credit}>
          {backdrops[backdrop].credit}
          <br />
          <a href={backdrops[backdrop].href} target="_blank" rel="noopener noreferrer" className={styles.source}>
            {backdrops[backdrop].source}
          </a>
        </p>
      )}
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
}: {
  side?: React.ReactNode;
  children?: React.ReactNode;
  variant?: "flow" | "pinned" | "screen";
  backdrop?: BackdropName;
}) {
  return (
    <div className={styles.frame} data-variant={variant} data-page-content>
      {backdrop && <Backdrop name={backdrop} />}
      <main id="content" tabIndex={-1} className={styles.main}>
        {side && <div className={styles.side}>{side}</div>}
        {children && <div className={styles.stage}>{children}</div>}
      </main>
      <Colophon backdrop={backdrop} />
    </div>
  );
}
