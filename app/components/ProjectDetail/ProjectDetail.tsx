"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { ArrowUpRight, CloseIcon, LockIcon } from "../icons";
import { PROJECT_TITLE_ID, useSheet } from "../ProjectSheet/ProjectSheet";
import { findProject, hostname, pageTitle, type Project } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { clearProjectScreen, pendingProjectScreen } from "../../lib/projectScreen";
import styles from "./ProjectDetail.module.css";

function showTitle(title: string) {
  document.title = pageTitle(title);
}

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 160, damping: 22 } },
};

const springy = { type: "spring", stiffness: 400, damping: 22 } as const;

export function ProjectDetail({ slug }: { slug: string }) {
  const { t } = useLocale();
  const router = useRouter();
  const sheet = useSheet();
  const [activeScreen, setActiveScreen] = useState(pendingProjectScreen);
  const [direction, setDirection] = useState(1);

  const found = findProject(slug);
  const title = found?.project.title ?? null;

  useEffect(() => {
    clearProjectScreen();
  }, []);

  useEffect(() => {
    if (sheet && title) showTitle(title);
  }, [sheet, title]);

  if (!found) return null;
  const { project, index, group } = found;
  const text = t.work.items[project.slug];
  const total = group.length;
  const prev = group[(index - 1 + total) % total]!;
  const next = group[(index + 1) % total]!;
  const mainImage = project.images[activeScreen] ?? project.images[0];

  function pickScreen(i: number) {
    setDirection(i > activeScreen ? 1 : -1);
    setActiveScreen(i);
  }

  function navLink(target: Project, label: string) {
    const href = `/work/${target.slug}`;
    const content = (
      <>
        <span className={styles.navLabel}>{label}</span>
        <span className={styles.navTitle}>{target.title}</span>
      </>
    );
    return sheet ? (
      <motion.button
        type="button"
        className={styles.navCard}
        onClick={() => router.replace(href, { scroll: false })}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.98 }}
        transition={springy}
      >
        {content}
      </motion.button>
    ) : (
      <motion.a href={href} className={styles.navCard} whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} transition={springy}>
        {content}
      </motion.a>
    );
  }

  return (
    <article className={styles.detail}>
      <div className={styles.topBar}>
        <span className={styles.counter}>
          {index + 1} / {total}
        </span>
        {sheet ? (
          <button type="button" className={styles.close} onClick={sheet.close} aria-label={t.work.closeLabel}>
            <span className={styles.escHint}>Esc</span>
            <span className={styles.closeIcon}>
              <CloseIcon />
            </span>
          </button>
        ) : (
          <Link href="/" className={styles.close} aria-label={t.work.closeLabel}>
            <span className={styles.closeIcon}>
              <CloseIcon />
            </span>
          </Link>
        )}
      </div>

      <motion.div key={project.slug} className={styles.body} initial="hidden" animate="visible" variants={stagger}>
        <motion.header className={styles.heading} variants={rise}>
          <div className={styles.headingText}>
            <h2 id={PROJECT_TITLE_ID} className={styles.title}>
              {project.title}
            </h2>
            <p className={styles.summary}>{text.tagline}</p>
            {project.secondaryHref && (
              <a href={project.secondaryHref} target="_blank" rel="noopener noreferrer" className={styles.secondaryLink}>
                {hostname(project.secondaryHref)}
                <ArrowUpRight size={14} strokeWidth={1.75} />
              </a>
            )}
          </div>
          <motion.a
            href={project.href}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.visit}
            title={project.href}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            transition={springy}
          >
            {t.work.visitSite}
            <ArrowUpRight size={14} />
          </motion.a>
        </motion.header>

        {mainImage && (
          <motion.figure className={styles.window} variants={rise}>
            <div className={styles.chrome}>
              <span className={styles.lights} aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <span className={styles.address}>
                <LockIcon />
                {hostname(project.href)}
              </span>
            </div>
            <div className={styles.viewport}>
              <AnimatePresence initial={false} custom={direction}>
                <motion.span
                  key={mainImage}
                  className={styles.screen}
                  custom={direction}
                  variants={{
                    enter: (d: number) => ({ opacity: 0, x: `${d * 6}%` }),
                    center: { opacity: 1, x: 0 },
                    exit: (d: number) => ({ opacity: 0, x: `${d * -6}%` }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: "spring", stiffness: 120, damping: 22 }}
                >
                  <Image
                    src={mainImage}
                    alt={`${project.title}, ${t.work.screenLabel} ${activeScreen + 1}`}
                    fill
                    sizes="(min-width: 960px) 800px, 100vw"
                    className={styles.screenImage}
                    priority={activeScreen === 0}
                  />
                </motion.span>
              </AnimatePresence>
            </div>
          </motion.figure>
        )}

        {project.images.length > 1 && (
          <motion.div className={styles.thumbs} role="group" aria-label={t.work.screensLabel} variants={rise}>
            {project.images.map((image, i) => (
              <motion.button
                key={image}
                type="button"
                className={styles.thumb}
                aria-pressed={i === activeScreen}
                aria-label={`${t.work.screenLabel} ${i + 1}`}
                onClick={() => pickScreen(i)}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.96 }}
                transition={springy}
              >
                <Image src={image} alt="" fill sizes="120px" className={styles.screenImage} />
              </motion.button>
            ))}
          </motion.div>
        )}

        <motion.dl className={styles.meta} variants={rise}>
          <div>
            <dt>{t.work.yearLabel}</dt>
            <dd>{project.period}</dd>
          </div>
          <div>
            <dt>{t.work.roleLabel}</dt>
            <dd>{t.work.roles[project.role]}</dd>
          </div>
          <div>
            <dt>{t.work.statusLabel}</dt>
            <dd>{t.work.statuses[project.status]}</dd>
          </div>
          {project.languages && (
            <div>
              <dt>{t.work.languagesLabel}</dt>
              <dd>{project.languages.join(", ")}</dd>
            </div>
          )}
        </motion.dl>

        <motion.section className={styles.block} variants={rise}>
          <h3 className={styles.subhead}>{t.work.aboutLabel}</h3>
          <p className={styles.paragraph}>{text.description}</p>
        </motion.section>

        <motion.section className={styles.block} variants={rise}>
          <h3 className={styles.subhead}>{t.work.highlightsLabel}</h3>
          <ul className={styles.highlights}>
            {text.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </motion.section>

        <motion.section className={styles.block} variants={rise}>
          <h3 className={styles.subhead}>{t.work.stackLabel}</h3>
          <ul className={styles.chips}>
            {project.stack.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </motion.section>
      </motion.div>

      {total > 1 && (
        <footer className={styles.footer}>
          {navLink(prev, t.work.prevProject)}
          {navLink(next, t.work.nextProject)}
        </footer>
      )}
    </article>
  );
}
