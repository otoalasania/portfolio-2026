"use client";

import { createContext, useCallback, useContext, useId, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type Variants,
} from "motion/react";
import { featuredProjects, hostname } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { Section } from "../ui";
import { ArrowUpRight, LockIcon } from "../icons";
import styles from "./Showcase.module.css";

const AUTOPLAY_SECONDS = 6.5;
const TILT = 3;

const MotionLink = motion.create(Link);

type ShowcaseState = {
  index: number;
  userPicked: boolean;
  select: (index: number) => void;
  advance: () => void;
};

const ShowcaseContext = createContext<ShowcaseState | null>(null);

function useShowcase() {
  const value = useContext(ShowcaseContext);
  if (!value) throw new Error("useShowcase must be used inside ShowcaseProvider");
  return value;
}

export function ShowcaseProvider({ children }: { children: React.ReactNode }) {
  const [index, setIndex] = useState(0);
  const [userPicked, setUserPicked] = useState(false);

  const select = useCallback((next: number) => {
    setUserPicked(true);
    setIndex(next);
  }, []);

  const advance = useCallback(() => setIndex((i) => (i + 1) % featuredProjects.length), []);

  const value = useMemo(() => ({ index, userPicked, select, advance }), [index, userPicked, select, advance]);

  return <ShowcaseContext.Provider value={value}>{children}</ShowcaseContext.Provider>;
}

const swap: Variants = {
  enter: { opacity: 0, y: 10 },
  center: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 26 } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.15, ease: "easeIn" } },
};

export function BrowserShowcase() {
  const { t } = useLocale();
  const { index, userPicked, select, advance } = useShowcase();
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const inView = useInView(rootRef, { amount: 0.5 });
  const [hovering, setHovering] = useState(false);
  const id = useId();
  const panelId = `${id}-panel`;

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [TILT, -TILT]), { stiffness: 150, damping: 20 });
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-TILT, TILT]), { stiffness: 150, damping: 20 });

  const project = featuredProjects[index]!;
  const text = t.work.items[project.slug];
  const playing = inView && !hovering && !userPicked && !reduce;

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
  }

  function onPointerLeave() {
    setHovering(false);
    pointerX.set(0);
    pointerY.set(0);
  }

  function onTabKeyDown(e: React.KeyboardEvent) {
    const last = featuredProjects.length - 1;
    const keys: Record<string, number> = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    };
    const next = keys[e.key];
    if (next === undefined) return;
    e.preventDefault();
    select(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <motion.div
      ref={rootRef}
      className={styles.showcase}
      initial={{ opacity: 0, y: 48, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 70, damping: 18, mass: 0.9, delay: 0.35 }}
    >
      <motion.div
        className={styles.window}
        style={{ rotateX, rotateY, transformPerspective: 1400 }}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHovering(true)}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
      >
        <div className={styles.chrome}>
          <span className={styles.lights} aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <div className={styles.tabs} role="tablist" aria-label={t.work.title} onKeyDown={onTabKeyDown}>
            {featuredProjects.map((p, i) => {
              const active = i === index;
              return (
                <button
                  key={p.slug}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${id}-tab-${i}`}
                  aria-selected={active}
                  aria-controls={panelId}
                  tabIndex={active ? 0 : -1}
                  className={styles.tab}
                  data-active={active}
                  onClick={() => select(i)}
                >
                  {active && (
                    <motion.span
                      layoutId={`${id}-tab`}
                      className={styles.tabSurface}
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className={styles.tabLabel}>{p.tab ?? p.title}</span>
                  {active && playing && (
                    <motion.span
                      key={index}
                      className={styles.progress}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: AUTOPLAY_SECONDS, ease: "linear" }}
                      onAnimationComplete={advance}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.addressRow}>
          <span className={styles.address}>
            <LockIcon />
            <span className={styles.addressText}>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={project.slug} variants={swap} initial="enter" animate="center" exit="exit">
                  {hostname(project.href)}
                </motion.span>
              </AnimatePresence>
            </span>
          </span>
          <a href={project.href} target="_blank" rel="noopener noreferrer" className={styles.visit} title={project.href}>
            {t.work.visitSite}
            <ArrowUpRight size={14} />
          </a>
        </div>

        <MotionLink
          id={panelId}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${index}`}
          href={`/work/${project.slug}`}
          scroll={false}
          data-project-card={project.slug}
          className={styles.viewport}
          initial="rest"
          animate="rest"
          whileHover="hover"
          whileFocus="hover"
        >
          {featuredProjects.map((p, i) => {
            const offset = i === index ? 0 : i < index ? -1 : 1;
            return (
              <motion.span
                key={p.slug}
                className={styles.screen}
                initial={false}
                animate={{
                  opacity: offset === 0 ? 1 : 0,
                  x: `${offset * 5}%`,
                  scale: offset === 0 ? 1 : 1.04,
                  zIndex: offset === 0 ? 1 : 0,
                }}
                transition={{ type: "spring", stiffness: 90, damping: 20, mass: 0.8 }}
                aria-hidden={offset !== 0}
              >
                <Image
                  src={p.images[0]!}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 720px, 100vw"
                  priority={i === 0}
                  loading={i === 0 ? undefined : "eager"}
                  className={styles.screenImage}
                />
              </motion.span>
            );
          })}
          <motion.span
            className={styles.open}
            variants={{
              rest: { opacity: 0, y: 8 },
              hover: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 380, damping: 26 } },
            }}
          >
            {t.work.viewProject}
          </motion.span>
          <span className={styles.srOnly}>
            {t.work.viewProject}: {project.title}
          </span>
        </MotionLink>
      </motion.div>

      <p className={styles.caption}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={project.slug} variants={swap} initial="enter" animate="center" exit="exit">
            {text.tagline}
          </motion.span>
        </AnimatePresence>
      </p>
    </motion.div>
  );
}

const spotlight: Variants = {
  enter: {},
  center: { transition: { staggerChildren: 0.06 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

const spotlightItem: Variants = {
  enter: { opacity: 0, y: 16 },
  center: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 160, damping: 22 } },
};

const chips: Variants = {
  enter: {},
  center: { transition: { staggerChildren: 0.03 } },
};

const chip: Variants = {
  enter: { opacity: 0, scale: 0.9 },
  center: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 400, damping: 24 } },
};

export function ProjectSpotlight() {
  const { t } = useLocale();
  const { index, select } = useShowcase();
  const project = featuredProjects[index]!;
  const text = t.work.items[project.slug];
  const id = useId();

  const picker = (
    <ul className={styles.picker}>
      {featuredProjects.map((p, i) => {
        const active = i === index;
        return (
          <li key={p.slug}>
            <button type="button" className={styles.pick} aria-pressed={active} onClick={() => select(i)}>
              {active && (
                <motion.span
                  layoutId={`${id}-pick`}
                  className={styles.pickMark}
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              {p.tab ?? p.title}
              <span className={styles.pickYear}>{p.year}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <Section id="work" title={t.work.title} subtitle={t.work.subtitle} aside={picker}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.article
          key={project.slug}
          className={styles.detail}
          variants={spotlight}
          initial="enter"
          animate="center"
          exit="exit"
        >
          <motion.header className={styles.detailHead} variants={spotlightItem}>
            <div>
              <h3 className={styles.detailTitle}>{project.title}</h3>
              <p className={styles.detailPeriod}>{project.period}</p>
            </div>
            <div className={styles.detailActions}>
              <motion.span whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                <Link
                  href={`/work/${project.slug}`}
                  scroll={false}
                  data-project-card={project.slug}
                  className={styles.primary}
                >
                  {t.work.viewProject}
                </Link>
              </motion.span>
              <motion.span whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                <a href={project.href} target="_blank" rel="noopener noreferrer" className={styles.secondary}>
                  {t.work.visitSite}
                  <ArrowUpRight size={14} />
                </a>
              </motion.span>
            </div>
          </motion.header>

          <motion.dl className={styles.meta} variants={spotlightItem}>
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

          <motion.p className={styles.description} variants={spotlightItem}>
            {text.description}
          </motion.p>

          <motion.h4 className={styles.subhead} variants={spotlightItem}>
            {t.work.highlightsLabel}
          </motion.h4>
          <ul className={styles.highlights}>
            {text.highlights.map((h) => (
              <motion.li key={h} variants={spotlightItem}>
                {h}
              </motion.li>
            ))}
          </ul>

          <motion.h4 className={styles.subhead} variants={spotlightItem}>
            {t.work.stackLabel}
          </motion.h4>
          <motion.ul className={styles.chips} variants={chips}>
            {project.stack.map((s) => (
              <motion.li key={s} variants={chip}>
                {s}
              </motion.li>
            ))}
          </motion.ul>
        </motion.article>
      </AnimatePresence>
    </Section>
  );
}
