import Link from "next/link";
import Film from "@/components/editorial/Film";
import type { CaseStudy } from "@/content/projects";

/** The home page shows each project as one small visual card; everything else lives on the project's page. */
export default function ProjectGrid({ projects }: { projects: CaseStudy[] }) {
  return (
    <ul className="pg">
      {projects.map(project => {
        const cover = project.cover!;
        return (
          <li key={project.slug}>
            <Link className="pg-card" href={`/work/${project.slug}`}>
              <span className="pg-media">
                {cover.video ? <Film src={cover.video} poster={cover.poster} /> : <img src={cover.poster} alt="" loading="lazy" />}
              </span>
              <span className="pg-top ed-caps"><span>{project.title}</span><span>{project.year}</span></span>
              <span className="pg-headline">{cover.headline.map(line => <span key={line}>{line}</span>)}</span>
            </Link>
            <p className="pg-caption"><strong>{project.title}</strong><span className="ed-caps">{project.role}</span></p>
          </li>
        );
      })}
    </ul>
  );
}
