"use client";

import Image from "next/image";
import { motion, type Variants } from "motion/react";
import FlagSpain from "@assets/svgs/flags/flag-spain.svg";
import VerifiedBadge from "@assets/svgs/badges/verified.svg";
import { profile } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { staggerContainer, staggerItem } from "../../lib/motion";
import { scrollToSection } from "../../lib/scrollToSection";
import { downloadCv } from "../../lib/cv";
import { CvCat } from "../CvCat/CvCat";
import { ArrowDownIcon } from "../icons";
import styles from "./Profile.module.css";

const arrowNudge: Variants = {
  rest: { y: 0 },
  hover: { y: 2, transition: { type: "spring", stiffness: 400, damping: 12 } },
};

function CurrentWork({ label }: { label: string }) {
  return (
    <motion.a
      href="#experience"
      className={styles.currentLink}
      onClick={(e) => {
        e.preventDefault();
        scrollToSection("experience");
      }}
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileFocus="hover"
    >
      {label}
      <motion.span className={styles.currentArrow} variants={arrowNudge}>
        <ArrowDownIcon />
      </motion.span>
    </motion.a>
  );
}

export function Profile() {
  const { t } = useLocale();

  return (
    <motion.div className={styles.wrapper} initial="hidden" animate="visible" variants={staggerContainer}>
      <motion.div className={styles.identity} variants={staggerItem}>
        <CvCat label={profile.name}>
          <Image
            src="/knight-in-chair.webp"
            alt=""
            width={60}
            height={60}
            className={styles.avatarInner}
          />
          <span className={styles.avatarGradient} />
          <span className={styles.statusDot} />
        </CvCat>
        <div>
          <div className={styles.nameRow}>
            <h1 className={styles.name}>{profile.name}</h1>
            <VerifiedBadge width={18} height={18} role="img" aria-label={t.profile.verified} />
          </div>
          <p className={styles.role}>{t.profile.role}</p>
        </div>
      </motion.div>

      <motion.p className={styles.bio} variants={staggerItem}>
        {t.profile.bioBefore}{" "}
        <span className={styles.location}>
          {t.profile.bioLocation}
          <FlagSpain className={styles.flag} aria-hidden="true" />
        </span>
        {t.profile.bioAfter}
      </motion.p>
      <motion.p className={styles.bioShort} variants={staggerItem}>
        {t.profile.bioShort}
      </motion.p>

      <motion.div className={styles.current} variants={staggerItem}>
        <CurrentWork label={t.profile.bioCurrent} />
      </motion.div>

      <motion.p className={styles.open} variants={staggerItem}>
        {t.profile.bioOpen}
      </motion.p>

      <motion.div className={styles.actions} variants={staggerItem}>
        <motion.button
          type="button"
          className={styles.primary}
          onClick={downloadCv}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: "spring", stiffness: 400, damping: 22 }}
        >
          <ArrowDownIcon size={16} />
          {t.cv.takeCv}
        </motion.button>
        <motion.button
          type="button"
          className={styles.secondary}
          onClick={() => scrollToSection("contact")}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: "spring", stiffness: 400, damping: 22 }}
        >
          {t.nav.contact}
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
