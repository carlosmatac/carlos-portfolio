import Link from "next/link";
import ArchiveList from "@/components/editorial/ArchiveList";
import EditorialFooter from "@/components/editorial/EditorialFooter";
import Ink, { Hand, Stroke } from "@/components/editorial/Ink";
import HeroIntro from "@/components/editorial/HeroIntro";
import EditorialNav from "@/components/editorial/EditorialNav";
import ProjectRows from "@/components/editorial/ProjectRows";
import { projects, selectedProjects } from "@/content/projects";
import { site } from "@/content/site";
import { timeline } from "@/content/timeline";

export default function HomePage() {
  return (
    <>
      <HeroIntro nav={<EditorialNav overlay />} />

      <section className="ed-intro">
        <p className="ed-intro-statement">{site.manifesto}</p>
        <div className="ed-intro-side">
          <p>{site.bio}</p>
          <Link className="ed-button ed-caps" href="#about">About me</Link>
        </div>
      </section>

      <section className="ink-host" aria-labelledby="work-title">
        <Ink className="ink-start"><Hand>start here</Hand><Stroke shape="arrow" /></Ink>
        <h2 className="ed-section-label ed-caps" id="work-title" style={{ margin: 0, fontWeight: 400 }}>Recent work</h2>
        <ProjectRows projects={selectedProjects} />
        <div className="ed-more ink-host"><Ink className="ink-more"><Stroke shape="arrow" /><Hand>the rest is in here</Hand></Ink><Link className="ed-button ed-caps" href="/work">All projects ({projects.length})</Link></div>
      </section>

      <ArchiveList />

      <section className="ed-about" id="about" aria-labelledby="about-title">
        <h2 className="ed-h2" id="about-title"><span className="ink-wrap">About<Ink className="ink-around"><Stroke shape="circle" stretch /></Ink></span></h2>
        <div className="ed-about-text">
          <p>{site.manifesto}</p>
          <p>{site.bio}</p>
          <ul className="ed-timeline">
            {timeline.map(item => (
              <li key={item.year + item.event}><span>{item.year}</span><span>{item.event}</span><span>{item.role}</span></li>
            ))}
          </ul>
        </div>
      </section>

      <EditorialFooter />
    </>
  );
}
