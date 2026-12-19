"use client";

import { PinIcon, SunIcon, PartlyCloudyIcon, CloudIcon, FogIcon, RainIcon, StormIcon, SnowIcon } from "../icons";
import { useLocale } from "../../i18n/LocaleContext";
import type { Weather, WeatherKind } from "../../lib/weather";
import styles from "./Footer.module.css";

const weatherIcons: Record<WeatherKind, () => React.JSX.Element> = {
  sun: SunIcon,
  "partly-cloudy": PartlyCloudyIcon,
  cloud: CloudIcon,
  fog: FogIcon,
  rain: RainIcon,
  storm: StormIcon,
  snow: SnowIcon,
};

export function FooterMeta({ weather, year }: { weather: Weather | null; year: number }) {
  const { t } = useLocale();
  const WeatherIcon = weather ? weatherIcons[weather.kind] : null;

  return (
    <div className={styles.meta}>
      <span className={styles.metaItem}>
        <PinIcon />
        {t.footer.location}
      </span>
      <span className={styles.copyright}>© {year}</span>
      <span className={styles.metaItem}>
        {weather && WeatherIcon && (
          <>
            <WeatherIcon />
            {weather.temperatureC}°C
          </>
        )}
      </span>
    </div>
  );
}
