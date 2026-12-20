"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { allProjects, type Project } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { filmSrc } from "../../lib/film";
import { settle, takeStart } from "../../lib/openProject";
import { useOpenProject } from "../../lib/useOpenProject";
import { Frame } from "../Frame/Frame";
import { Film, FilmToggle, Screen } from "../Screen/Screen";
import styles from "./ProjectDetail.module.css";

function Hero({ project }: { project: Project }) {
  const { t } = useLocale();
  const [start, setStart] = useState<number | null>(null);
  const media = `/media/${project.slug}`;

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const time = takeStart();
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      setStart(time);
    });
    const fallback = setTimeout(settle, 1500);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(fallback);
      settle();
    };
  }, []);

  return (
    <div className={styles.hero} data-hero>
      <Image src={`${media}/blur.webp`} alt="" fill sizes="50vw" className={styles.ground} />
      <div className={styles.film}>
        <Image src={`${media}/poster.webp`} alt="" fill sizes="100vw" priority className={styles.cover} />
        {start !== null && <Film src={filmSrc(project.slug)} start={start} onStart={settle} />}
      </div>
      <div className={styles.names}>
        <span>{project.period}</span>
        <h1>{project.title}</h1>
      </div>
      <a href="#about-project" className={styles.hint}>
        {t.work.scrollHint}
      </a>
      {start !== null && <FilmToggle />}
    </div>
  );
}

function Plate({
  project,
  tone,
  className = "",
  children,
}: {
  project: Project;
  tone: "photo" | "color";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`${styles.plate} ${className}`} style={{ backgroundColor: project.color }}>
      {tone === "photo" && (
        <Image src={`/media/${project.slug}/blur.webp`} alt="" fill sizes="50vw" className={styles.photo} />
      )}
      {children}
    </div>
  );
}

function Shot({
  project,
  file,
  alt,
  sizes,
  width = 1920,
  height = 1080,
}: {
  project: Project;
  file: string;
  alt: string;
  sizes: string;
  width?: number;
  height?: number;
}) {
  return (
    <Image
      src={`/media/${project.slug}/${file}.webp`}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      className={styles.shot}
    />
  );
}

function Arrow() {
  return (
    <svg width="9" height="13" viewBox="0 0 9 13" fill="currentColor" aria-hidden="true">
      <path d="M0 0 9 6.5 0 13 3 6.5Z" />
    </svg>
  );
}

export function ProjectDetail({ project }: { project: Project }) {
  const { t } = useLocale();
  const open = useOpenProject();
  const text = t.work.items[project.slug];
  const index = allProjects.findIndex((p) => p.slug === project.slug);
  const more = [1, 2].map((step) => allProjects[(index + step) % allProjects.length]!);

  const phone = { width: 780, height: 1688 };
  const shown = (n: number) => `${project.title}, ${t.work.pageLabel} ${n}`;

  const facts = [
    { label: t.work.roleLabel, value: [t.work.roles[project.role]] },
    { label: t.work.yearLabel, value: [project.period] },
    { label: t.work.stackLabel, value: project.stack },
    ...(project.languages ? [{ label: t.work.languagesLabel, value: [project.languages.join(", ")] }] : []),
  ];

  return (
    <Frame variant="project">
      <Hero project={project} />

      <section id="about-project" className={styles.about}>
        <h2 className={styles.label}>{t.work.aboutLabel}</h2>
        <p>{text.description}</p>
      </section>

      <div className={styles.pair}>
        <Plate project={project} tone="photo" className={styles.phoneLarge}>
          <Shot project={project} file="phone-1" alt={`${project.title}, ${t.work.phoneLabel} 1`} sizes="(min-width: 1024px) 26vw, 60vw" {...phone} />
        </Plate>
        <Plate project={project} tone="color" className={styles.phoneSmall}>
          <Shot project={project} file="phone-2" alt={`${project.title}, ${t.work.phoneLabel} 2`} sizes="(min-width: 1024px) 20vw, 50vw" {...phone} />
        </Plate>
      </div>

      <div className={styles.info}>
        <section>
          <h2 className={styles.label}>{t.work.highlightsLabel}</h2>
          <ul className={styles.highlights}>
            {text.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <dl className={styles.facts}>
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className={styles.label}>{fact.label}</dt>
              <dd>
                {fact.value.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </dd>
            </div>
          ))}
          <div className={styles.links}>
            <dt className={styles.label}>{t.work.linksLabel}</dt>
            <dd>
              <a href={project.href} target="_blank" rel="noopener noreferrer" className={styles.button}>
                {t.work.visitSite}
                <Arrow />
              </a>
              {project.secondaryHref && (
                <a href={project.secondaryHref} target="_blank" rel="noopener noreferrer" className={styles.button}>
                  {new URL(project.secondaryHref).hostname}
                  <Arrow />
                </a>
              )}
            </dd>
          </div>
        </dl>
      </div>

      {project.fullPage && (
        <Plate project={project} tone="photo" className={styles.tall}>
          <Shot project={project} file="page" alt={shown(1)} sizes="(min-width: 1024px) 37vw, 78vw" {...project.fullPage} />
        </Plate>
      )}

      <Plate project={project} tone={project.fullPage ? "color" : "photo"} className={styles.wide}>
        <Shot project={project} file="still-1" alt={shown(2)} sizes="(min-width: 1024px) 67vw, 88vw" />
      </Plate>

      <div className={styles.duo}>
        <Plate project={project} tone={project.fullPage ? "photo" : "color"}>
          <Shot project={project} file="still-2" alt={shown(3)} sizes="(min-width: 1024px) 40vw, 82vw" />
        </Plate>
        <Plate project={project} tone={project.fullPage ? "color" : "photo"}>
          <Shot project={project} file="still-3" alt={shown(4)} sizes="(min-width: 1024px) 40vw, 82vw" />
        </Plate>
      </div>

      <section className={styles.more}>
        <div className={styles.moreHead}>
          <h2>{t.work.moreWork}</h2>
          <Link href="/work" className={styles.button}>
            {t.work.allProjects}
            <Arrow />
          </Link>
        </div>
        <ul className={styles.next}>
          {more.map((p) => (
            <li key={p.slug}>
              <Link href={`/work/${p.slug}`} onClick={(e) => open(e, p.slug, e.currentTarget)}>
                <Plate project={p} tone="photo">
                  <span className={styles.shot}>
                    <Screen project={p} play={false} sizes="(min-width: 1024px) 40vw, 82vw" />
                  </span>
                </Plate>
                <span className={styles.caption}>
                  <span>{p.year}</span>
                  <span>{p.title}</span>
                  <span>{t.work.fields[p.field]}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </Frame>
  );
}
