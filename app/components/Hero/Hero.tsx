"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import VerifiedBadge from "@assets/svgs/badges/verified.svg";
import { profile } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { heroProgress, setDropDocked } from "../../lib/glassDrop";
import { GlassDrop } from "../GlassDrop/GlassDrop";
import { Header } from "../Header/Header";
import styles from "./Hero.module.css";

export function Hero() {
  const { t } = useLocale();
  const reduce = useReducedMotion();
  const trackRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const update = () => {
      const pinned = heroProgress(track);
      const passed = track.getBoundingClientRect().bottom < window.innerHeight * 0.6;
      setDropDocked(pinned >= 1 || passed);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      setDropDocked(false);
    };
  }, [reduce]);

  return (
    <section id="top" ref={trackRef} className={styles.track} aria-label={profile.name}>
      <div className={styles.screen}>
        <div className={styles.header}>
          <Header />
        </div>
        <h1 ref={nameRef} className={styles.name}>
          {profile.name.split(" ").map((word, i) => (
            <span key={word} className={styles.word}>
              {i > 0 && " "}
              {word}
            </span>
          ))}
        </h1>
        <div className={styles.meta}>
          <p className={styles.role}>
            {t.profile.role}
            <VerifiedBadge width={18} height={18} role="img" aria-label={t.profile.verified} />
          </p>
          <p className={styles.place}>{t.footer.location}</p>
        </div>
        <GlassDrop variant="hero" textRef={nameRef} trackRef={trackRef} />
      </div>
    </section>
  );
}
