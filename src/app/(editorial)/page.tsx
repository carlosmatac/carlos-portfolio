import Link from "next/link";
import EditorialFooter from "@/components/editorial/EditorialFooter";
import Ink, { Hand, Stroke } from "@/components/editorial/Ink";
import HeroIntro from "@/components/editorial/HeroIntro";
import EditorialNav from "@/components/editorial/EditorialNav";
import ProjectGrid from "@/components/editorial/ProjectGrid";
import ScrollFX from "@/components/editorial/ScrollFX";
import { selectedProjects } from "@/content/projects";
import { site } from "@/content/site";
import { career } from "@/content/timeline";

export default function HomePage() {
  return (
    <>
      <EditorialNav overlay />
      <HeroIntro />

      <section className="ed-intro">
        <p className="ed-intro-statement">{site.manifesto}</p>
        <div className="ed-intro-side">
          <p>{site.bio}</p>
          <Link className="ed-button ed-caps" href="/about">About me</Link>
        </div>
      </section>

      <section className="ink-host" aria-labelledby="work-title">
        <Ink className="ink-start"><Hand>start here</Hand><Stroke shape="arrow" /></Ink>
        <h2 className="ed-section-label ed-caps" id="work-title" style={{ margin: 0, fontWeight: 400 }}>Recent work</h2>
        <ProjectGrid projects={selectedProjects} />
      </section>

      <section className="ed-about" id="about" aria-labelledby="about-title">
        <h2 className="ed-h2" id="about-title"><span className="ink-wrap">About<Ink className="ink-around"><Stroke shape="circle" stretch /></Ink></span></h2>
        <div className="ed-about-text">
          <p>{site.manifesto}</p>
          <p>{site.bio}</p>
          <ul className="ed-career">
            {career.map(item => (
              <li key={item.place}>
                <span className="ed-caps">{item.when}</span>
                <span><strong>{item.role}</strong><em>{item.place}</em></span>
                <span className="ed-career-note">{item.note}</span>
                {item.current && <Ink className="ink-current"><Hand>currently here</Hand><Stroke shape="arrow" /></Ink>}
              </li>
            ))}
          </ul>
          <Link className="ed-button ed-caps ed-about-more" href="/about">See more about me →</Link>
        </div>
      </section>

      <EditorialFooter />
      <ScrollFX />
    </>
  );
}
