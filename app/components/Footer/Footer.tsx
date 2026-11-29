import { getWeather } from "../../lib/weather";
import { FooterMeta } from "./FooterMeta";
import styles from "./Footer.module.css";

export async function Footer() {
  const weather = await getWeather();

  return (
    <footer className={styles.footer}>
      <FooterMeta weather={weather} year={new Date().getFullYear()} />
    </footer>
  );
}
