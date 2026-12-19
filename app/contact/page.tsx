import { Contact } from "../components/Contact/Contact";
import { pageMetadata } from "../lib/seo";
import { translations } from "../i18n/translations";

export const metadata = pageMetadata({
  title: translations.en.nav.contact,
  description: translations.en.contact.subtitle,
  path: "/contact",
});

export default function ContactPage() {
  return <Contact />;
}
