import { Home } from "./components/Home/Home";
import { JsonLd } from "./components/JsonLd";
import { siteJsonLd } from "./lib/seo";

export default function HomePage() {
  return (
    <>
      <JsonLd data={siteJsonLd} />
      <Home />
    </>
  );
}
