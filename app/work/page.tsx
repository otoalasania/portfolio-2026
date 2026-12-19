import { WorkIndex } from "../components/WorkIndex/WorkIndex";
import { pageMetadata } from "../lib/seo";
import { translations } from "../i18n/translations";

export const metadata = pageMetadata({
  title: translations.en.nav.work,
  description: translations.en.work.subtitle,
  path: "/work",
});

export default function WorkPage() {
  return <WorkIndex />;
}
