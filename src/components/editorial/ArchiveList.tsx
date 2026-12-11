import Link from "next/link";
import { archiveProjects } from "@/content/projects";

/** Earlier engineering projects as plain rows: year, name, role and stack. */
export default function ArchiveList() {
  const years = archiveProjects.map(project => Number(project.year));
  return (
    <section className="ed-archive" id="archive" aria-labelledby="archive-title">
      <div className="ed-archive-head">
        <h2 className="ed-h2" id="archive-title">Archive</h2>
        <span className="ed-caps ed-soft">Engineering, {Math.min(...years)} — {Math.max(...years)}</span>
      </div>
      <ul className="ed-archive-list ed-caps">
        {archiveProjects.map(project => (
          <li key={project.slug}>
            <Link className="ed-archive-row" href={`/work/${project.slug}`}>
              <span>{project.year}</span>
              <span>{project.title}</span>
              <span>{project.role}</span>
              <span>{project.tags.slice(0, 2).join(" · ")}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
