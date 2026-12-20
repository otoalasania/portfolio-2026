import { Contact } from "../components/Contact/Contact";
import { pageMetadata } from "../lib/seo";
import { translations } from "../i18n/translations";

export const metadata = pageMetadata({
  title: translations.en.nav.contact,
  description: "Contact Otar Alasania, a software engineer in Alicante, Spain, about a role or a project. Open to on-site work in Spain or remote.",
  path: "/contact",
});

export default function ContactPage() {
  return <Contact />;
}
