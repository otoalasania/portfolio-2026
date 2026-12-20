"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { EMAIL, experience, pages, profile, selectedProjects } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { toggleTheme } from "../../lib/theme";
import type { Weather, WeatherKind } from "../../lib/weather";
import { CloudIcon, FogIcon, PartlyCloudyIcon, RainIcon, SnowIcon, StormIcon, SunIcon } from "../icons";
import { Scramble } from "../Scramble/Scramble";
import ui from "../ui.module.css";
import styles from "./Shell.module.css";

const weatherIcons: Record<WeatherKind, () => React.JSX.Element> = {
  sun: SunIcon,
  "partly-cloudy": PartlyCloudyIcon,
  cloud: CloudIcon,
  fog: FogIcon,
  rain: RainIcon,
  storm: StormIcon,
  snow: SnowIcon,
};

const madridTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Madrid",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

function everySecond(listener: () => void) {
  const id = setInterval(listener, 1000);
  return () => clearInterval(id);
}

function onScroll(listener: () => void) {
  window.addEventListener("scroll", listener, { passive: true });
  return () => window.removeEventListener("scroll", listener);
}

function Clock() {
  const time = useSyncExternalStore(
    everySecond,
    () => madridTime.format(new Date()),
    () => "--:--:--",
  );
  return <span className={styles.clock}>{time}</span>;
}

function Place({ weather }: { weather: Weather | null }) {
  const { t } = useLocale();
  const WeatherIcon = weather ? weatherIcons[weather.kind] : null;
  return (
    <span className={styles.place}>
      {t.footer.location}
      {weather && WeatherIcon && (
        <span className={styles.weather}>
          <WeatherIcon />
          {weather.temperatureC}°C
        </span>
      )}
    </span>
  );
}

function Switches() {
  const { t, locale, setLocale } = useLocale();
  return (
    <span className={styles.switches}>
      <button
        type="button"
        className={styles.switch}
        onClick={() => setLocale(locale === "en" ? "es" : "en")}
      >
        <span className={ui.hidden}>{t.header.switchLanguage}</span>
        <span data-on={locale === "en"}>EN</span>/<span data-on={locale === "es"}>ES</span>
      </button>
      <button type="button" className={`${styles.switch} ${styles.theme}`} onClick={toggleTheme}>
        <span className={ui.hidden}>{t.header.switchTheme}</span>
        <span className={styles.light}>{t.header.themeLight}</span>
        <span className={styles.dark}>{t.header.themeDark}</span>
      </button>
    </span>
  );
}

export function Shell({ weather }: { weather: Weather | null }) {
  const { t } = useLocale();
  const pathname = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const cardRef = useRef<HTMLElement>(null);
  const scrolled = useSyncExternalStore(onScroll, () => window.scrollY > window.innerHeight * 0.4, () => false);
  const folded = scrolled && !open && pathname.startsWith("/work/");

  useEffect(() => {
    const card = cardRef.current;
    if (!open || !card) return;
    function onPointerDown(e: PointerEvent) {
      if (e.target instanceof Node && !card!.contains(e.target)) setOpenOn(null);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpenOn(null);
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      card.scrollTop = 0;
    };
  }, [open]);

  return (
    <>
      <a href="#content" className={styles.skip}>
        {t.nav.skip}
      </a>

      <header ref={cardRef} className={styles.card} data-open={open} data-folded={folded}>
        <div className={styles.top}>
          <Link href="/" className={styles.identity}>
            <span>{profile.name}</span>
            <span className={styles.soft}>{t.profile.role}</span>
          </Link>

          <nav className={styles.nav} aria-label={t.nav.label}>
            {pages.map((page) => {
              const current = pathname === page.href || pathname.startsWith(`${page.href}/`);
              return (
                <Link
                  key={page.id}
                  href={page.href}
                  className={styles.navLink}
                  data-current={current}
                  aria-current={pathname === page.href ? "page" : undefined}
                  onClick={() => setOpenOn(null)}
                >
                  <Scramble text={t.nav[page.id]} />
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            className={styles.toggle}
            aria-expanded={open}
            aria-controls="card-more"
            onClick={() => setOpenOn(open ? null : pathname)}
          >
            <span className={styles.toggleSmall}>{open ? t.nav.close : t.nav.menu}</span>
            <span className={styles.toggleLarge}>{open ? t.nav.minimize : folded ? t.nav.menu : t.nav.expand}</span>
          </button>
        </div>

        <div className={styles.contact}>
          <p>
            {t.nav.openTo}
            <br />
            <span className={styles.soft}>{t.nav.where}</span>
          </p>
          <p>
            <span className={styles.soft}>{t.nav.write}</span>
            <br />
            <a href={`mailto:${EMAIL}`} className={ui.link}>
              {EMAIL}
            </a>
          </p>
        </div>

        <div id="card-more" className={styles.more}>
          <div className={styles.moreInner}>
            <div className={styles.moreRow}>
              <p className={styles.soft}>{t.nav.latest}</p>
              <ul>
                {selectedProjects.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/work/${p.slug}`} className={styles.moreLink} onClick={() => setOpenOn(null)}>
                      {p.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className={styles.moreRow}>
              <p className={styles.soft}>{t.experience.title}</p>
              <p>
                {t.experience.items["frontend-developer"].role} {t.experience.at}{" "}
                <a href={profile.company.url} target="_blank" rel="noopener noreferrer" className={ui.link}>
                  {profile.company.name}
                </a>{" "}
                <span className={styles.soft}>
                  {experience[0]!.start}–{experience[0]!.end}
                </span>
              </p>
            </div>
            <div className={`${styles.moreRow} ${styles.smallOnly}`}>
              <Place weather={weather} />
              <Switches />
            </div>
          </div>
        </div>
      </header>

      <div className={styles.strip}>
        <Place weather={weather} />
        <Clock />
        <Switches />
      </div>
    </>
  );
}
