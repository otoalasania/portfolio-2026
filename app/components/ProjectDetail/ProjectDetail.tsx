"use client";

import { useEffect, useState } from "react";
import { getImageProps } from "next/image";
import Link from "next/link";
import { allProjects, type Project } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { settle, takeStart } from "../../lib/openProject";
import { useOpenProject } from "../../lib/useOpenProject";
import { Frame } from "../Frame/Frame";
import { Film, FilmToggle, Phone, Screen } from "../Screen/Screen";
import ui from "../ui.module.css";
import styles from "./ProjectDetail.module.css";

const WIDE = "(min-width: 1024px)";

function Hero({ project }: { project: Project }) {
  const { t } = useLocale();
  const [start, setStart] = useState<number | null>(null);
  const media = `/media/${project.slug}`;
  const image = { alt: "", sizes: "100vw" };
  const wide = getImageProps({ ...image, src: `${media}/poster.webp`, width: 1920, height: 1080 }).props;
  const tall = getImageProps({ ...image, src: `${media}/phone-1.webp`, width: 780, height: 1688 }).props;

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const time = takeStart();
      if (!window.matchMedia(`${WIDE} and (prefers-reduced-motion: no-preference)`).matches) return;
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
      <picture>
        <source media={WIDE} srcSet={wide.srcSet} sizes="100vw" />
        <img {...tall} alt="" loading="eager" fetchPriority="high" className={styles.cover} />
      </picture>
      {start !== null && <Film src={`${media}/film.mp4`} start={start} onStart={settle} />}
      <div className={styles.names}>
        <span>{project.period}</span>
        <h1>{project.title}</h1>
      </div>
      <a href="#about-project" className={styles.hint}>
        {t.work.scrollHint}
      </a>
    </div>
  );
}

export function ProjectDetail({ project }: { project: Project }) {
  const { t } = useLocale();
  const open = useOpenProject();
  const text = t.work.items[project.slug];
  const index = allProjects.findIndex((p) => p.slug === project.slug);
  const more = [1, 2].map((step) => allProjects[(index + step) % allProjects.length]!);

  const facts = [
    { label: t.work.yearLabel, value: [project.period] },
    { label: t.work.roleLabel, value: [t.work.roles[project.role]] },
    ...(project.languages ? [{ label: t.work.languagesLabel, value: [project.languages.join(", ")] }] : []),
    { label: t.work.stackLabel, value: project.stack },
  ];

  return (
    <Frame variant="project">
      <Hero project={project} />

      <section id="about-project" className={styles.about}>
        <h2 className={styles.label}>{t.work.aboutLabel}</h2>
        <div>
          <p className={styles.tagline}>{text.tagline}</p>
          <p className={ui.prose}>{text.description}</p>
        </div>
      </section>

      <div className={styles.phones}>
        <Phone project={project} n={1} />
        <Phone project={project} n={2} />
      </div>

      <div className={styles.info}>
        <section className={styles.part}>
          <h2 className={styles.label}>{t.work.highlightsLabel}</h2>
          <ul className={styles.highlights}>
            {text.highlights.map((item) => (
              <li key={item} className={ui.prose}>
                {item}
              </li>
            ))}
          </ul>
        </section>
        <div className={styles.side}>
          <dl className={styles.facts}>
            {facts.map((fact) => (
              <div key={fact.label} className={styles.part}>
                <dt className={styles.label}>{fact.label}</dt>
                <dd>
                  {fact.value.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
          <p className={styles.links}>
            <a href={project.href} target="_blank" rel="noopener noreferrer" className={styles.button}>
              {t.work.visitSite}
            </a>
            {project.secondaryHref && (
              <a href={project.secondaryHref} target="_blank" rel="noopener noreferrer" className={styles.button}>
                {new URL(project.secondaryHref).hostname}
              </a>
            )}
          </p>
        </div>
      </div>

      <div className={styles.film}>
        <Screen project={project} play alt={`${project.title}, ${t.work.filmLabel}`} sizes="100vw" />
        <FilmToggle className={styles.toggle} />
      </div>

      <section className={styles.more}>
        <div className={styles.moreHead}>
          <h2 className={styles.tagline}>{t.work.moreWork}</h2>
          <Link href="/work" className={styles.button}>
            {t.work.allProjects}
          </Link>
        </div>
        <ul className={styles.next}>
          {more.map((p) => (
            <li key={p.slug}>
              <Link href={`/work/${p.slug}`} onClick={(e) => open(e, p.slug, e.currentTarget)}>
                <Screen project={p} play={false} sizes="(min-width: 1024px) 50vw, 100vw" />
                <span className={styles.caption}>
                  <span>{p.title}</span>
                  <span>{t.work.fields[p.field]}</span>
                  <span>{p.year}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </Frame>
  );
}
