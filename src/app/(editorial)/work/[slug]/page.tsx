import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import EditorialFooter from "@/components/editorial/EditorialFooter";
import EditorialNav from "@/components/editorial/EditorialNav";
import Film from "@/components/editorial/Film";
import PieceTile from "@/components/editorial/pieces/Pieces";
import { selectedProjects as projects } from "@/content/projects";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find(item => item.slug === slug);
  return project ? { title: `${project.title} · Carlos Mata`, description: project.oneLiner } : {};
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex(item => item.slug === slug);
  if (index < 0) notFound();
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  const { media, showcase } = project;
  type Visual = { kind: "film" | "image"; src: string; poster?: string; alt: string; caption?: string; tall?: boolean };
  const films: Visual[] = (showcase?.films ?? []).map(film => ({ kind: "film", ...film }));
  const stills: Visual[] = [
    ...(media?.kind === "image" ? [{ kind: "image" as const, src: media.src, alt: media.alt }] : []),
    ...(showcase?.gallery ?? []).map(image => ({ kind: "image" as const, src: image.src, alt: image.alt, caption: image.caption })),
    ...(showcase?.compare ? [
      { kind: "image" as const, src: showcase.compare.before, alt: `${showcase.compare.alt}, before`, caption: "Before" },
      { kind: "image" as const, src: showcase.compare.after, alt: `${showcase.compare.alt}, after`, caption: `After. ${showcase.compare.caption}` },
    ] : []),
  ];
  // Films and stills alternate, so there is something moving in every chapter that has one.
  const visuals: Visual[] = [];
  for (let i = 0; i < Math.max(films.length, stills.length); i++) {
    if (stills[i]) visuals.push(stills[i]);
    if (films[i]) visuals.push(films[i]);
  }
  // Portrait films travel in pairs, so both stay in the same chapter.
  const units: Visual[][] = [];
  for (const visual of visuals) {
    const last = units.at(-1);
    if (visual.tall && last?.length === 1 && last[0].tall) last.push(visual);
    else units.push([visual]);
  }
  const chapters = [
    { title: "Overview", text: [project.context] },
    { title: "Problem", text: project.problem },
    { title: "Approach", text: project.approach },
    { title: "Outcome", text: project.outcome },
  ];
  const share = Math.ceil(units.length / chapters.length);

  return (
    <>
      <EditorialNav />
      <article>
        <header className="ed-page-head cs-head">
          <p className="ed-caps ed-soft" style={{ margin: 0 }}><Link href="/#work-title">← All projects</Link></p>
          <h1 className="ed-h1">{project.title}</h1>
          <p className="ed-lede">{project.oneLiner}</p>
          <p className="ed-meta ed-caps">
            <span>{project.role}</span>
            <span>{project.duration ?? project.year}</span>
            {project.status && <span>{project.status}</span>}
          </p>
        </header>

        {chapters.map((chapter, index) => (
          <section className="cs-row" key={chapter.title}>
            <div className="cs-text">
              <h2 className="ed-caps"><span>{String(index + 1).padStart(2, "0")}</span>{chapter.title}</h2>
              {chapter.text.length === 1
                ? <p className={index === 0 ? "cs-context" : undefined}>{chapter.text[0]}</p>
                : <ul>{chapter.text.map(item => <li key={item}>{item}</li>)}</ul>}
              {index === 0 && showcase?.facts && (
                <dl className="cs-facts">{showcase.facts.map(fact => <div key={fact.label}><dt>{fact.value}</dt><dd>{fact.label}</dd></div>)}</dl>
              )}
              {index === 0 && project.links?.map(link => (
                <a key={link.href} className="ed-button ed-caps" href={link.href} target="_blank" rel="noopener noreferrer">{link.label} ↗</a>
              ))}
              {index === chapters.length - 1 && <ul className="ed-tags ed-caps">{project.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>}
            </div>
            {showcase?.pieces ? (
              <div className="cs-pieces" style={showcase.tint ? { ["--tint" as string]: showcase.tint } : undefined}>
                {showcase.pieces.filter(piece => piece.chapter === index).map(piece => <PieceTile key={piece.caption} piece={piece} />)}
              </div>
            ) : (
            <div className="cs-visuals">
              {units.slice(index * share, (index + 1) * share).flat().map(visual => (
                <figure key={visual.src} data-tall={visual.tall || undefined}>
                  {visual.kind === "film"
                    ? <Film src={visual.src} poster={visual.poster!} label={visual.alt} />
                    : <img src={visual.src} alt={visual.alt} loading="lazy" />}
                  {visual.caption && <figcaption>{visual.caption}</figcaption>}
                </figure>
              ))}
            </div>
            )}
          </section>
        ))}

        <Link className="ed-next" href={`/work/${next.slug}`}>
          <span className="ed-caps">Next project</span>
          <span className="ed-h2">{next.title} →</span>
        </Link>
      </article>
      <EditorialFooter />
    </>
  );
}
