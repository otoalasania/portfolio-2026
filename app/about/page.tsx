import { About } from "../components/About/About";
import { pageMetadata } from "../lib/seo";
import { translations } from "../i18n/translations";

export const metadata = pageMetadata({
  title: translations.en.nav.about,
  description: translations.en.profile.bioShort,
  path: "/about",
});

export default function AboutPage() {
  return <About />;
}
