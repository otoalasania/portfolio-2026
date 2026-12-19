"use client";

import Image from "next/image";
import Link from "next/link";
import { Section } from "../ui";
import { heroCards } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { openProjectAt } from "../../lib/projectScreen";
import styles from "./Work.module.css";

export function Work() {
  const { t } = useLocale();

  return (
    <Section id="work" title={t.work.title} subtitle={t.work.subtitle} layout="stacked" className={styles.section}>
      <div className={styles.stage}>
        <div className={styles.canvas}>
          {heroCards.map((card) => (
            <div key={card.src} className={styles.cardSlot}>
              <Link
                href={`/work/${card.slug}`}
                scroll={false}
                className={styles.card}
                aria-label={card.title}
                data-project-card={card.slug}
                onClick={() => openProjectAt(card.image)}
              >
                <span className={styles.cardImage}>
                  <Image
                    src={card.src}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 380px, (min-width: 640px) 340px, 80vw"
                    className={styles.cardImageEl}
                  />
                </span>
              </Link>
              <p className={styles.caption} aria-hidden="true">
                <span className={styles.captionTitle}>{card.title}</span>
                {t.work.items[card.slug].tagline}
              </p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
