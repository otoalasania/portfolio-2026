"use client";

import { useRef } from "react";
import { profile } from "../../data";
import { GlassDrop } from "../GlassDrop/GlassDrop";
import styles from "./Footer.module.css";

export function FooterName() {
  const nameRef = useRef<HTMLParagraphElement>(null);

  return (
    <div className={styles.nameStage} aria-hidden="true">
      <p ref={nameRef} className={styles.name}>
        {profile.name}
      </p>
      <GlassDrop variant="footer" textRef={nameRef} />
    </div>
  );
}
