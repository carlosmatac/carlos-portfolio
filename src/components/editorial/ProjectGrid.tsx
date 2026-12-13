import Link from "next/link";
import Film from "@/components/editorial/Film";
import type { CaseStudy } from "@/content/projects";

// Three uneven columns: each tile has its own proportions and the columns start at different heights,
// so the wall looks loose but still closes into a block.
const SHAPES = ["4 / 3", "3 / 4", "4 / 5", "1 / 1", "3 / 4", "4 / 3"];
const COLUMN_OF = [1, 0, 2, 1, 2, 0];

/** The home page shows each project as one visual tile and nothing else; everything is told on the project's page. */
export default function ProjectGrid({ projects }: { projects: CaseStudy[] }) {
  const columns: { project: CaseStudy; shape: string }[][] = [[], [], []];
  projects.forEach((project, index) => columns[COLUMN_OF[index % COLUMN_OF.length]].push({ project, shape: SHAPES[index % SHAPES.length] }));
  return (
    <div className="pg">
      {columns.map((column, index) => (
        <ul className="pg-col" key={index}>
          {column.map(({ project, shape }) => {
            const cover = project.cover!;
            return (
              <li key={project.slug}>
                <Link className="pg-card" href={`/work/${project.slug}`} style={{ aspectRatio: shape }} aria-label={`${project.title}: view project`}>
                  <span className="pg-media">
                    {cover.video ? <Film src={cover.video} poster={cover.poster} /> : <img src={cover.wide && shape === "4 / 3" ? cover.wide : cover.poster} alt="" loading="lazy" />}
                  </span>
                  <span className="pg-name">{project.title}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      ))}
    </div>
  );
}
