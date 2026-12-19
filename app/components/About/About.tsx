"use client";

import Image from "next/image";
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
      side={
        <>
          <section className={ui.block}>
            <div className={styles.identity}>
              <h1 className={ui.label}>{t.nav.about}</h1>
              <CvCat label={profile.name}>
                <Image src="/knight-in-chair.webp" alt="" width={72} height={72} className={styles.avatar} />
              </CvCat>
            </div>
            <div>
              <p className={ui.prose}>
                {t.profile.bioBefore} {t.profile.bioLocation}
                {t.profile.bioAfter}{" "}
                <a href={profile.company.url} target="_blank" rel="noopener noreferrer" className={ui.link}>
                  {t.profile.bioCurrent}
                </a>
                .
              </p>
              <p className={ui.prose}>{t.profile.bioOpen}</p>
            </div>
          </section>
          <section className={`${ui.block} ${styles.sign}`}>
            <p className={ui.label}>{profile.name}</p>
            <Signature />
          </section>
        </>
      }
    >
      <div className={styles.stage}>
        <div className={styles.lists}>
          <section>
            <h2 className={styles.heading}>{t.experience.title}</h2>
            <ul className={styles.jobs}>
              {experience.map((e) => {
                const text = t.experience.items[e.id];
                return (
                  <li key={e.id} className={styles.job}>
                    <p className={styles.jobHead}>
                      <span>{text.role}</span>
                      <span className={styles.soft}>
                        {e.end === e.start ? e.start : `${e.start}–${e.end ?? t.experience.present}`}
                      </span>
                    </p>
                    <p className={styles.company}>{profile.company.name}</p>
                    <p className={ui.prose}>{text.desc}</p>
                  </li>
                );
              })}
            </ul>
          </section>

          <section>
            <h2 className={styles.heading}>{t.stack.title}</h2>
            <ul className={styles.stack}>
              {stack.map(({ Icon, name }) => (
                <li key={name} className={styles.tool}>
                  <Icon width={16} height={16} aria-hidden="true" />
                  {name}
                </li>
              ))}
            </ul>
          </section>
        </div>
        <div className={styles.portrait} aria-hidden="true" />
      </div>
    </Frame>
  );
}
