"use client";

import { useLocale } from "../../i18n/LocaleContext";
import { Frame } from "../Frame/Frame";
import ui from "../ui.module.css";
import styles from "./Personal.module.css";

export function Personal() {
  const { t } = useLocale();

  return (
    <Frame
      backdrop="wrestlers"
      side={
        <section className={`${ui.block} ${styles.block}`}>
          <h1 className={ui.label}>{t.personal.title}</h1>
          <div>
            <p className={ui.prose}>{t.personal.sport}</p>
            <p className={ui.prose}>{t.personal.idea}</p>
          </div>
          <span className={styles.belt} role="img" aria-label={t.personal.belt} />
        </section>
      }
    />
  );
}
