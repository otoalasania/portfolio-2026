import { About } from "../components/About/About";
import { pageMetadata } from "../lib/seo";
import { translations } from "../i18n/translations";

export const metadata = pageMetadata({
  title: translations.en.nav.about,
  description: "About Otar Alasania, a software engineer in Alicante, originally from Georgia: experience, stack and CV. Open to roles in Spain or remote.",
  path: "/about",
});

export default function AboutPage() {
  return <About />;
}
