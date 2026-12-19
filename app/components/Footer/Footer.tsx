import { getWeather } from "../../lib/weather";
import { FooterName } from "./FooterName";
import { Signature } from "./Signature";
import { FooterMeta } from "./FooterMeta";
import styles from "./Footer.module.css";

export async function Footer() {
  const weather = await getWeather();

  return (
    <footer className={styles.footer}>
      <Signature />
      <FooterName />
      <FooterMeta weather={weather} year={new Date().getFullYear()} />
    </footer>
  );
}
