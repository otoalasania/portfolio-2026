"use client";

import { motion, type Variants } from "motion/react";
import styles from "./ui.module.css";

const ruleReveal: Variants = {
  hidden: { scaleX: 0 },
  visible: { scaleX: 1, transition: { duration: 1.1, ease: [0.22, 1, 0.36, 1] } },
};

const sectionReveal: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 120, damping: 18, mass: 0.6, delay: 0.1 },
  },
};

export function Section({
  id,
  title,
  subtitle,
  aside,
  style,
  className = "",
  children,
}: {
  id: string;
  title: string;
  subtitle?: React.ReactNode;
  aside?: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <motion.section
      id={id}
      className={`${styles.section} ${className}`}
      style={style}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15, margin: "0px 0px -10% 0px" }}
    >
      <motion.span className={styles.rule} variants={ruleReveal} aria-hidden="true" />
      <motion.div className={styles.aside} variants={sectionReveal}>
        <h2 className={styles.title}>{title}</h2>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        {aside}
      </motion.div>
      <motion.div className={styles.body} variants={sectionReveal}>
        {children}
      </motion.div>
    </motion.section>
  );
}
