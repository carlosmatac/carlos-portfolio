"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { CaseStudy } from "@/content/projects";

const cover = (project: CaseStudy) => (project.media?.kind === "video" ? project.media.poster : project.media?.src);

/** Big project names, one per row. With a mouse, the project's image follows the pointer; on touch it sits above the name. */
export default function ProjectRows({ projects }: { projects: CaseStudy[] }) {
  const [active, setActive] = useState<string | null>(null);
  const preview = useRef<HTMLDivElement>(null);

  const follow = (event: React.PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    preview.current?.style.setProperty("--x", `${event.clientX}px`);
    preview.current?.style.setProperty("--y", `${event.clientY}px`);
  };

  return (
    <>
      <ul className="ed-rows" onPointerMove={follow} onPointerLeave={() => setActive(null)}>
        {projects.map(project => (
          <li key={project.slug}>
            <Link className="ed-row" href={`/work/${project.slug}`} onPointerEnter={event => { if (event.pointerType === "mouse") setActive(project.slug); }}
              onFocus={() => setActive(null)}>
              {cover(project) && <img className="ed-row-thumb" src={cover(project)} alt="" loading="lazy" />}
              <span className="ed-row-title">{project.title}</span>
              <span className="ed-row-kind">{project.role} · {project.year}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="ed-preview" ref={preview} data-on={active !== null} aria-hidden="true">
        {projects.map(project => cover(project) && <img key={project.slug} src={cover(project)} alt="" data-on={active === project.slug} loading="lazy" />)}
      </div>
    </>
  );
}
