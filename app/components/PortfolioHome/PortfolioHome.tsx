import { Hero } from "../Hero/Hero";
import { Profile } from "../Profile/Profile";
import { Work } from "../Work/Work";
import { ProjectIndex } from "../ProjectIndex/ProjectIndex";
import { Experience } from "../Experience/Experience";
import { SideProjects } from "../SideProjects/SideProjects";
import { Stack } from "../Stack/Stack";
import { Personal } from "../Personal/Personal";
import { Contact } from "../Contact/Contact";
import { Footer } from "../Footer/Footer";
import { Dock } from "../Dock/Dock";
import { SmoothScroll } from "../SmoothScroll";
import { ToastRegion } from "../Toast/Toast";
import { NeurosisToast } from "../NeurosisToast/NeurosisToast";
import { CvToast } from "../CvToast/CvToast";
import styles from "./PortfolioHome.module.css";

export default function PortfolioHome() {
  return (
    <div className={styles.page} data-neurosis-beat>
      <main>
        <Hero />
        <div className={styles.content}>
          <Profile />
          <Work />
          <ProjectIndex />
          <Experience />
          <SideProjects />
          <Stack />
          <Personal />
          <Contact />
        </div>
      </main>
      <Footer />

      <SmoothScroll />
      <Dock />
      <ToastRegion>
        <NeurosisToast />
        <CvToast />
      </ToastRegion>
    </div>
  );
}
