import type { Metadata } from "next";
import Link from "next/link";
import EditorialFooter from "@/components/editorial/EditorialFooter";
import EditorialNav from "@/components/editorial/EditorialNav";
import Ink, { Hand, Stroke } from "@/components/editorial/Ink";
import { site } from "@/content/site";
import { career } from "@/content/timeline";

export const metadata: Metadata = { title: "About · Carlos Mata", description: site.manifesto };

// PLACEHOLDER COPY: written from what the site already says about Carlos. He will rewrite it and add his photo.
export default function AboutPage() {
  return (
    <>
      <EditorialNav />
      <header className="ed-page-head">
        <p className="ed-caps ed-soft" style={{ margin: 0 }}><Link href="/">← Home</Link></p>
        <h1 className="ed-h1">About</h1>
      </header>
      <section className="ab">
        <div className="ab-photo" role="img" aria-label="A photo of Carlos will go here">
          <span className="ed-caps">Photo</span>
          <Ink><Hand>me, soon</Hand></Ink>
        </div>
        <div className="ab-text">
          <p className="ab-lead">{site.manifesto}</p>
          <p>I’m Carlos. I work as a data engineer at NFQ in Madrid, and I’m a partner at algoreto, the studio where I direct and build websites, brands and AI film.</p>
          <p>Before that I wrote software at HAT.tec in Munich and co-founded Aksum, an internal knowledge platform. I studied and lived in a few places on the way, from St. Louis to Granada and Brno; the journey tells that part.</p>
          <p>I like the point where the two jobs meet: deciding how something should look and feel, and then being the one who makes it work.</p>

          <h2 className="ed-caps">Where I’ve worked</h2>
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
          <div className="ab-actions">
            <Link className="ed-button ed-caps" href="/journey">See my journey →</Link>
            <Link className="ed-button ed-caps" href="/work">See my work →</Link>
          </div>
        </div>
      </section>
      <EditorialFooter />
    </>
  );
}
