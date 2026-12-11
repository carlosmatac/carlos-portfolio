import Link from "next/link";
import ArchiveList from "@/components/editorial/ArchiveList";
import EditorialFooter from "@/components/editorial/EditorialFooter";
import EditorialNav from "@/components/editorial/EditorialNav";
import ProjectRows from "@/components/editorial/ProjectRows";
import { projects, selectedProjects } from "@/content/projects";
import { site } from "@/content/site";
import { timeline } from "@/content/timeline";

export default function HomePage() {
  return (
    <>
      <section className="ed-hero" aria-label="Introduction">
        <video className="ed-hero-video" src="/videos/carlos-mata.mp4" poster="/images/home/carlos-mata.webp" autoPlay muted loop playsInline
          aria-label="Portrait of Carlos Mata" />
        <EditorialNav overlay />
        <p className="ed-hero-loc ed-caps"><span>Located in {site.location.split(",")[0]}</span><span className="ed-soft">{site.coordinates}</span></p>
        <p className="ed-hero-role">{site.role[0]}<br />{site.role[1]}</p>
        <h1 className="ed-hero-name">{site.name}</h1>
      </section>

      <section className="ed-intro">
        <p className="ed-intro-statement">{site.manifesto}</p>
        <div className="ed-intro-side">
          <p>{site.bio}</p>
          <Link className="ed-button ed-caps" href="#about">About me</Link>
        </div>
      </section>

      <section aria-labelledby="work-title">
        <h2 className="ed-section-label ed-caps" id="work-title" style={{ margin: 0, fontWeight: 400 }}>Recent work</h2>
        <ProjectRows projects={selectedProjects} />
        <div className="ed-more"><Link className="ed-button ed-caps" href="/work">All projects ({projects.length})</Link></div>
      </section>

      <ArchiveList />

      <section className="ed-about" id="about" aria-labelledby="about-title">
        <h2 className="ed-h2" id="about-title">About</h2>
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
