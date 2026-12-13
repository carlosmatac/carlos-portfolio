"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CaseStudy } from "@/content/projects";

// DEMO: three ways to show the projects as cards. Pick one, then remove the switcher.
const LAYOUTS = [
  { id: "posters", label: "1 · Posters" },
  { id: "reel", label: "2 · Reel" },
  { id: "stack", label: "3 · Stack" },
] as const;
type Layout = (typeof LAYOUTS)[number]["id"];

/** The project's film, playing only while its card is on screen. */
function Cover({ project }: { project: CaseStudy }) {
  const ref = useRef<HTMLVideoElement>(null);
  const cover = project.cover!;
  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    }, { threshold: 0.35 });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);
  return cover.video
    ? <video ref={ref} className="pc-media" src={cover.video} poster={cover.poster} muted loop playsInline preload="none" aria-hidden="true" />
    : <img className="pc-media" src={cover.poster} alt="" loading="lazy" />;
}

function Card({ project, index }: { project: CaseStudy; index: number }) {
  const cover = project.cover!;
  return (
    <li className="pc-item" style={{ "--n": index } as React.CSSProperties}>
      <Link className="pc-card" href={`/work/${project.slug}`} data-dark={cover.dark || undefined}>
        <Cover project={project} />
        <span className="pc-top ed-caps"><span>{project.title}</span><span>{project.year}</span></span>
        <span className="pc-headline">{cover.headline.map(line => <span key={line}>{line}</span>)}</span>
        <span className="pc-open ed-caps">View project</span>
      </Link>
      <p className="pc-caption"><strong>{project.title}</strong><span>{project.oneLiner}</span><em>{project.role}</em></p>
    </li>
  );
}

export default function ProjectCards({ projects, switcher = false }: { projects: CaseStudy[]; switcher?: boolean }) {
  const [layout, setLayout] = useState<Layout>("posters");
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("p");
    if (LAYOUTS.some(item => item.id === wanted)) setLayout(wanted as Layout);
  }, []);
  return (
    <div className="pc" data-layout={layout}>
      {switcher && (
        <div className="pc-switch ed-caps" role="group" aria-label="Card layout (demo)">
          {LAYOUTS.map(item => (
            <button key={item.id} type="button" data-active={item.id === layout} onClick={() => setLayout(item.id)}>{item.label}</button>
          ))}
        </div>
      )}
      <ul className="pc-list">
        {projects.filter(project => project.cover).map((project, index) => <Card key={project.slug} project={project} index={index} />)}
      </ul>
    </div>
  );
}
