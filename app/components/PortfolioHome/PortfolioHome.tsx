import { Header } from "../Header/Header";
import { Profile } from "../Profile/Profile";
import { BrowserShowcase, ProjectSpotlight, ShowcaseProvider } from "../Showcase/Showcase";
import { ProjectIndex } from "../ProjectIndex/ProjectIndex";
import { Experience } from "../Experience/Experience";
import { AiProjects } from "../AiProjects/AiProjects";
import { Stack } from "../Stack/Stack";
import { Personal } from "../Personal/Personal";
import { Contact } from "../Contact/Contact";
import { Footer } from "../Footer/Footer";
import { ToastRegion } from "../Toast/Toast";
import { NeurosisToast } from "../NeurosisToast/NeurosisToast";
import { CvToast } from "../CvToast/CvToast";
import styles from "./PortfolioHome.module.css";

export default function PortfolioHome() {
  return (
    <div className={styles.page} data-neurosis-beat>
      <div className={styles.content}>
        <Header />
        <ShowcaseProvider>
          <div className={styles.hero}>
            <Profile />
            <BrowserShowcase />
          </div>
          <ProjectSpotlight />
        </ShowcaseProvider>
        <ProjectIndex />
        <Experience />
        <AiProjects />
        <Stack />
        <Personal />
        <Contact />
        <Footer />
      </div>

      <ToastRegion>
        <NeurosisToast />
        <CvToast />
      </ToastRegion>
    </div>
  );
}
