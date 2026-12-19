"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useReducedMotion } from "motion/react";
import type { Project } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { toggleFilms, useFilmsPaused } from "../../lib/film";
import { useClientValue } from "../../lib/useClientValue";
import styles from "./Screen.module.css";

export function Film({ src, start = 0, onStart }: { src: string; start?: number; onStart?: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const paused = useFilmsPaused();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (paused) {
      video.pause();
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, [paused]);

  return (
    <video
      ref={ref}
      className={styles.film}
      data-ready={ready}
      src={src}
      muted
      loop
      playsInline
      preload="none"
      tabIndex={-1}
      aria-hidden="true"
      onLoadedMetadata={(e) => {
        if (start) e.currentTarget.currentTime = start;
      }}
      onPlaying={() => {
        setReady(true);
        onStart?.();
      }}
    />
  );
}

export function Screen({
  project,
  play,
  alt = "",
  priority = false,
  sizes = "(min-width: 1024px) 58vw, 96vw",
}: {
  project: Project;
  play: boolean;
  alt?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const reduce = useReducedMotion();
  const mounted = useClientValue(() => true, false);

  return (
    <span className={styles.screen} data-screen>
      <Image
        src={`/media/${project.slug}/poster.webp`}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        draggable={false}
        className={styles.poster}
      />
      {mounted && play && !reduce && <Film src={`/media/${project.slug}/film.mp4`} />}
    </span>
  );
}

export function FilmToggle({ className = "" }: { className?: string }) {
  const { t } = useLocale();
  const reduce = useReducedMotion();
  const mounted = useClientValue(() => true, false);
  const paused = useFilmsPaused();
  if (!mounted || reduce) return null;
  return (
    <button type="button" className={`${styles.toggle} ${className}`} onClick={toggleFilms}>
      {paused ? t.work.play : t.work.pause}
    </button>
  );
}

export function Phone({ project, n }: { project: Project; n: 1 | 2 }) {
  const { t } = useLocale();
  return (
    <div className={styles.phones}>
      <div className={styles.phone}>
        <Image
          src={`/media/${project.slug}/phone-${n}.webp`}
          alt={`${project.title}, ${t.work.phoneLabel} ${n}`}
          width={780}
          height={1688}
          sizes="(min-width: 1024px) 24vw, 60vw"
          className={styles.phoneImage}
        />
      </div>
    </div>
  );
}
