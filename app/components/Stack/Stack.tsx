"use client";

import { motion } from "motion/react";
import { Section } from "../ui";
import { stack } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { staggerContainer, staggerItem } from "../../lib/motion";
import styles from "./Stack.module.css";

export function Stack() {
  const { t } = useLocale();

  return (
    <Section id="stack" title={t.stack.title}>
      <motion.ul
        className={styles.grid}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        variants={staggerContainer}
      >
        {stack.map(({ Icon, name }) => (
          <motion.li
            key={name}
            className={styles.tile}
            variants={staggerItem}
            whileHover={{ y: -3 }}
            transition={{ type: "spring", stiffness: 400, damping: 22 }}
          >
            <motion.span
              className={styles.icon}
              whileHover={{ rotate: -8, scale: 1.12 }}
              transition={{ type: "spring", stiffness: 400, damping: 12 }}
            >
              <Icon width="100%" height="100%" aria-hidden="true" />
            </motion.span>
            <span className={styles.name}>{name}</span>
          </motion.li>
        ))}
      </motion.ul>
    </Section>
  );
}
