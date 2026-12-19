import { Personal } from "../components/Personal/Personal";
import { pageMetadata } from "../lib/seo";
import { translations } from "../i18n/translations";

export const metadata = pageMetadata({
  title: translations.en.nav.personal,
  description: `${translations.en.personal.blurbBefore} ${translations.en.personal.blurbTag}.`,
  path: "/personal",
});

export default function PersonalPage() {
  return <Personal />;
}
