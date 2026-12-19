"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { Section } from "../ui";
import { sideProjects } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { staggerContainer, staggerItem } from "../../lib/motion";
import styles from "./SideProjects.module.css";

export function SideProjects() {
  const { t } = useLocale();

  return (
    <Section id="side-projects" title={t.side.title} subtitle={t.side.subtitle}>
      <motion.ul
        className={styles.grid}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={staggerContainer}
      >
        {sideProjects.map((project) => (
          <motion.li key={project.slug} variants={staggerItem}>
            <Link href={`/work/${project.slug}`} scroll={false} className={styles.link} data-project-card={project.slug}>
              <span className={styles.frame}>
                <span className={styles.image}>
                  <Image
                    src={project.images[0]!}
                    alt=""
                    fill
                    sizes="(min-width: 640px) 420px, 100vw"
                    className={styles.imageEl}
                  />
                </span>
              </span>
              <span className={styles.text}>
                <span className={styles.title}>{project.title}</span>
                <span className={styles.tagline}>{t.work.items[project.slug].tagline}</span>
              </span>
            </Link>
          </motion.li>
        ))}
      </motion.ul>
    </Section>
  );
}
