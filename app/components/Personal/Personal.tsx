"use client";

import { useLocale } from "../../i18n/LocaleContext";
import { Frame } from "../Frame/Frame";
import ui from "../ui.module.css";
import styles from "./Personal.module.css";

export function Personal() {
  const { t } = useLocale();

  return (
    <Frame
      backdrop="personal"
      side={
        <section className={ui.block}>
          <h1 className={ui.label}>{t.personal.title}</h1>
          <p className={ui.prose}>
            {t.personal.blurbBefore} {t.personal.blurbTag} <span className={styles.belt} aria-hidden="true" />
            {t.personal.blurbAfter}
          </p>
        </section>
      }
    />
  );
}
