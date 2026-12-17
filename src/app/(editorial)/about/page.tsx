import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import EditorialFooter from "@/components/editorial/EditorialFooter";
import EditorialNav from "@/components/editorial/EditorialNav";
import Ink, { Hand, Stroke } from "@/components/editorial/Ink";
import { site } from "@/content/site";
import { career } from "@/content/timeline";

export const metadata: Metadata = { title: "About · Carlos Mata", description: site.manifesto };

// Draft copy shaped from how Carlos described himself (13 Dec 2026).
// Two candidate pictures while Carlos picks one: ?foto=dia shows the day frame, otherwise the night one.
const SHOTS = {
  noche: { src: "/images/about/carlos-noche.webp", alt: "Carlos Mata at his desk at night, feet up, smiling at his laptop" },
  dia: { src: "/images/about/carlos-dia.webp", alt: "Carlos Mata at his desk, feet up, working on a laptop" },
};

export default async function AboutPage({ searchParams }: { searchParams: Promise<{ foto?: string }> }) {
  const shot = (await searchParams).foto === "dia" ? SHOTS.dia : SHOTS.noche;
  return (
    <>
      <EditorialNav />
      <header className="ed-page-head">
        <p className="ed-caps ed-soft" style={{ margin: 0 }}><Link href="/">← Home</Link></p>
        <h1 className="ed-h1">About</h1>
      </header>
      <section className="ab">
        <figure className="ab-shot">
          {/* Served as it is (720x1280 frame of the video), shown at 360x640 so it stays sharp. */}
          <Image src={shot.src} alt={shot.alt} width={720} height={1280} unoptimized priority />
        </figure>
        <div className="ab-text">
          <p className="ab-lead">{site.manifesto}</p>
          <p>I’m Carlos. I work as a data engineer at NFQ in Madrid, and I’m a partner at algoreto, the studio where I direct and build websites, brands and AI film.</p>
          <p>I like to understand what I’m doing, and to stay in control of it. AI makes me much faster and I use it every day. What I won’t do is hand over something I can’t explain: if a part is critical I want to know how it works, and I want to be able to defend every decision in my work as my own.</p>
          <p>The same goes for a brand or a film. To tell the story of a product you first have to soak in it: what it does, who it is for, why it exists, down to the last detail. You can’t tell a story you don’t understand. Know it perfectly first; that is how good stories get told.</p>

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
