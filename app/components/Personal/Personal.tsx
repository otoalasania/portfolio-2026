"use client";

import { useLocale } from "../../i18n/LocaleContext";
import { Frame } from "../Frame/Frame";
import ui from "../ui.module.css";
import styles from "./Personal.module.css";

export function Personal() {
  const { t } = useLocale();

  return (
    <Frame
      backdrop="knight"
      side={
        <section className={ui.block}>
          <h1 className={ui.label}>{t.personal.title}</h1>
          <p className={ui.prose}>{t.personal.text}</p>
          <span className={styles.belt} role="img" aria-label={t.personal.belt} />
        </section>
      }
    />
  );
}
