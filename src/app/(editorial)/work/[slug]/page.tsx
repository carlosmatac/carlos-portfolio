import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import EditorialFooter from "@/components/editorial/EditorialFooter";
import EditorialNav from "@/components/editorial/EditorialNav";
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
  const blocks = [["Problem", project.problem], ["Approach", project.approach], ["Outcome", project.outcome]] as const;

  return (
    <>
      <EditorialNav />
      <article>
        <header className="ed-page-head">
          <p className="ed-caps ed-soft" style={{ margin: 0 }}><Link href="/work">← All projects</Link></p>
          <h1 className="ed-h1">{project.title}</h1>
          <p className="ed-lede">{project.oneLiner}</p>
          <p className="ed-meta ed-caps">
            <span>{project.year}</span><span>{project.role}</span>
            {project.status && <span>{project.status}</span>}
            {project.duration && <span>{project.duration}</span>}
          </p>
        </header>

        {media && (
          <div className="ed-media">
            {media.kind === "video"
              ? <video src={media.src} poster={media.poster} width={media.width} height={media.height} controls muted playsInline preload="none" aria-label={media.alt} />
              : <img src={media.src} alt={media.alt} width={media.width} height={media.height} />}
          </div>
        )}

        <div className="ed-case">
          <aside className="ed-case-side">
            <ul className="ed-tags ed-caps">{project.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
            {project.links?.map(link => (
              <a key={link.href} className="ed-button ed-caps" href={link.href} target="_blank" rel="noopener noreferrer">{link.label} ↗</a>
            ))}
          </aside>
          <div>
            <p className="ed-case-context">{project.context}</p>
            {showcase?.facts && (
              <p className="ed-meta ed-caps" style={{ marginTop: 28 }}>
                {showcase.facts.map(fact => <span key={fact.label}><strong style={{ color: "#111" }}>{fact.value}</strong> {fact.label}</span>)}
              </p>
            )}
            <div className="ed-case-blocks">
              {blocks.map(([title, items]) => (
                <section key={title}>
                  <h2 className="ed-caps">{title}</h2>
                  <ul>{items.map(item => <li key={item}>{item}</li>)}</ul>
                </section>
              ))}
            </div>
          </div>
        </div>

        {showcase?.gallery && (
          <div className="ed-gallery">
            {showcase.gallery.map(image => (
              <figure key={image.src}>
                <img src={image.src} alt={image.alt} width={image.width} height={image.height} loading="lazy" />
                <figcaption>{image.caption}</figcaption>
              </figure>
            ))}
          </div>
        )}

        <Link className="ed-next" href={`/work/${next.slug}`}>
          <span className="ed-caps">Next project</span>
          <span className="ed-h2">{next.title} →</span>
        </Link>
      </article>
      <EditorialFooter />
    </>
  );
}
