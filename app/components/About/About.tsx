"use client";

import { experience, profile, stack } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { CvCat } from "../CvCat/CvCat";
import { Frame } from "../Frame/Frame";
import { Signature } from "../Signature/Signature";
import ui from "../ui.module.css";
import styles from "./About.module.css";

export function About() {
  const { t } = useLocale();

  return (
    <Frame
      backdrop="armor"
      side={
        <section className={ui.block}>
          <div className={styles.identity}>
            <h1 className={ui.label}>{t.nav.about}</h1>
            <CvCat label={profile.name}>
              <span className={styles.avatar} />
            </CvCat>
          </div>
          <div>
            <p className={ui.prose}>
              {t.profile.bioBefore} {t.profile.bioLocation}
              {t.profile.bioAfter}
            </p>
            <p className={ui.prose}>{t.profile.bioOpen}</p>
            <div className={styles.sign}>
              <Signature />
            </div>
          </div>
        </section>
      }
    >
      <div className={styles.lists}>
        <section className={styles.section}>
          <h2 className={styles.heading}>{t.experience.title}</h2>
          <ul className={styles.jobs}>
            {experience.map((e) => {
              const text = t.experience.items[e.id];
              return (
                <li key={e.id}>
                  <p className={styles.jobHead}>
                    <span>{text.role}</span>
                    <span className={styles.soft}>
                      {e.end === e.start ? e.start : `${e.start}–${e.end}`}
                    </span>
                  </p>
                  <p className={styles.company}>{profile.company.name}</p>
                  <p className={ui.prose}>{text.desc}</p>
                </li>
              );
            })}
          </ul>
        </section>

        <section className={styles.section}>
          <h2 className={styles.heading}>{t.stack.title}</h2>
          <ul className={styles.stack}>
            {stack.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </section>
      </div>
    </Frame>
  );
}
