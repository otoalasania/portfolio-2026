"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { findProject, pageTitle, type Project } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { PROJECT_TITLE_ID, useSheet } from "../ProjectSheet/ProjectSheet";
import ui from "../ui.module.css";
import styles from "./ProjectDetail.module.css";

const pad = (n: number) => String(n).padStart(2, "0");

function showTitle(title: string) {
  document.title = pageTitle(title);
}

function Article({ project, index, group }: { project: Project; index: number; group: Project[] }) {
  const { t } = useLocale();
  const router = useRouter();
  const sheet = useSheet();
  const text = t.work.items[project.slug];
  const total = group.length;
  const prev = group[(index - 1 + total) % total]!;
  const next = group[(index + 1) % total]!;

  useEffect(() => {
    if (sheet) showTitle(project.title);
  }, [sheet, project.title]);

  function step(target: Project, label: string) {
    const href = `/work/${target.slug}`;
    const content = (
      <>
        <span className={styles.soft}>{label}</span>
        <span>{target.title}</span>
      </>
    );
    return sheet ? (
      <button type="button" className={styles.step} onClick={() => router.replace(href, { scroll: false })}>
        {content}
      </button>
    ) : (
      <a href={href} className={styles.step}>
        {content}
      </a>
    );
  }

  function screen(i: number) {
    return (
      <Image
        key={i}
        src={project.images[i]!}
        alt={`${project.title}, ${t.work.screenLabel} ${i + 1}`}
        width={1600}
        height={project.slug === "jobtrack" ? 1200 : 917}
        sizes="(min-width: 1024px) 54vw, 96vw"
        priority={i === 0}
        className={styles.screen}
      />
    );
  }

  const facts = [
    { label: t.work.yearLabel, value: project.period },
    { label: t.work.roleLabel, value: t.work.roles[project.role] },
    { label: t.work.statusLabel, value: t.work.statuses[project.status] },
    ...(project.languages ? [{ label: t.work.languagesLabel, value: project.languages.join(", ") }] : []),
    { label: t.work.stackLabel, value: project.stack.join(", ") },
  ];

  return (
    <article className={styles.detail}>
      <div className={styles.bar}>
        <span className={styles.soft}>
          {t.work.fields[project.field]} {pad(index + 1)}/{pad(total)}
        </span>
        {sheet ? (
          <button type="button" className={styles.close} onClick={sheet.close}>
            {t.work.closeLabel} <kbd className={styles.esc}>Esc</kbd>
          </button>
        ) : (
          <Link href="/work" className={styles.close}>
            {t.work.closeLabel}
          </Link>
        )}
      </div>

      <header className={styles.heading}>
        <h1 id={PROJECT_TITLE_ID} className={ui.title}>
          {project.title}
        </h1>
        <div>
          <p className={ui.prose}>{text.tagline}</p>
          <p className={styles.links}>
            <a href={project.href} target="_blank" rel="noopener noreferrer" className={ui.link}>
              {t.work.visitSite}
            </a>
            {project.secondaryHref && (
              <a href={project.secondaryHref} target="_blank" rel="noopener noreferrer" className={ui.link}>
                {new URL(project.secondaryHref).hostname}
              </a>
            )}
          </p>
        </div>
      </header>

      {screen(0)}

      <section className={styles.block}>
        <h2 className={ui.label}>{t.work.aboutLabel}</h2>
        <p className={ui.prose}>{text.description}</p>
      </section>

      <section className={styles.block}>
        <h2 className={ui.label}>{t.work.highlightsLabel}</h2>
        <ul className={styles.highlights}>
          {text.highlights.map((item) => (
            <li key={item} className={ui.prose}>
              {item}
            </li>
          ))}
        </ul>
      </section>

      <dl className={styles.facts}>
        {facts.map((fact) => (
          <div key={fact.label} className={styles.fact}>
            <dt className={ui.label}>{fact.label}</dt>
            <dd>{fact.value}</dd>
          </div>
        ))}
      </dl>

      {project.images.slice(1).map((_, i) => screen(i + 1))}

      {total > 1 && (
        <nav className={styles.nav}>
          {step(prev, t.work.prevProject)}
          {step(next, t.work.nextProject)}
        </nav>
      )}
    </article>
  );
}

export function ProjectDetail({ slug }: { slug: string }) {
  const sheet = useSheet();
  const found = findProject(slug);
  if (!found) return null;
  if (sheet) return <Article {...found} />;
  return (
    <main id="content" tabIndex={-1} className={styles.page} data-page-content>
      <div className={styles.panel}>
        <Article {...found} />
      </div>
    </main>
  );
}
