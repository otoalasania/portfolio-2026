"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { Section } from "../ui";
import { aiProjects } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { staggerContainer, staggerItem } from "../../lib/motion";
import styles from "./AiProjects.module.css";

export function AiProjects() {
  const { t } = useLocale();

  return (
    <Section id="ai" title={t.ai.title} subtitle={t.ai.subtitle}>
      <motion.ul
        className={styles.grid}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={staggerContainer}
      >
        {aiProjects.map((project) => (
          <motion.li key={project.slug} variants={staggerItem}>
            <Link href={`/work/${project.slug}`} className={styles.link} data-project-card={project.slug}>
              <span className={styles.frame}>
                <span className={styles.image}>
                  <Image
                    src={project.images[0]!}
                    alt=""
                    fill
                    sizes="(min-width: 640px) 280px, 100vw"
                    className={styles.imageEl}
                  />
                </span>
              </span>
              <span className={styles.text}>
                <span className={styles.title}>{project.title}</span>
                <span className={styles.tagline}>{t.work.items[project.slug].tagline}</span>
                <span className={styles.meta}>{t.work.roles[project.role]}</span>
              </span>
            </Link>
          </motion.li>
        ))}
      </motion.ul>
    </Section>
  );
}
