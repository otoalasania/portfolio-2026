import { WorkIndex } from "../components/WorkIndex/WorkIndex";
import { pageMetadata } from "../lib/seo";
import { translations } from "../i18n/translations";

export const metadata = pageMetadata({
  title: translations.en.nav.work,
  description: "Websites and web apps Otar Alasania has worked on: real estate platforms, an education platform live in four countries, a government website and more.",
  path: "/work",
});

export default function WorkPage() {
  return <WorkIndex />;
}
