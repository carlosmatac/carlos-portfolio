"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Ink, { Stroke } from "@/components/editorial/Ink";
import type { CaseStudy } from "@/content/projects";

/** A small looping film, playing only while it is on screen. */
function Film({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    }, { threshold: 0.4 });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);
  return <video ref={ref} src={src} poster={poster} muted loop playsInline preload="none" aria-hidden="true" />;
}

/**
 * Projects in two columns: the words stay put on the left while small visuals scroll by on the right.
 * The name of the project on screen is underlined by hand.
 */
export default function ProjectSplit({ projects }: { projects: CaseStudy[] }) {
  const [active, setActive] = useState(0);
  const groups = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
    }, { rootMargin: "-45% 0px -45% 0px" });
    groups.current.forEach(group => group && observer.observe(group));
    return () => observer.disconnect();
  }, []);

  const current = projects[active];
  return (
    <div className="ps">
      <aside className="ps-text">
        <ol className="ps-names">
          {projects.map((project, index) => (
            <li key={project.slug} data-active={index === active}>
              <a href={`#project-${project.slug}`}>
                <span className="ink-wrap">{project.title}<Ink className="ink-under" on={index === active}><Stroke shape="underline" stretch /></Ink></span>
              </a>
            </li>
          ))}
        </ol>
        <div className="ps-detail" key={current.slug}>
          <p className="ps-line">{current.oneLiner}</p>
          <p className="ps-meta ed-caps"><span>{current.role}</span><span>{current.duration ?? current.year}</span></p>
          <Link className="ed-button ed-caps" href={`/work/${current.slug}`}>View project</Link>
        </div>
      </aside>

      <div className="ps-visuals">
        {projects.map((project, index) => {
          const cover = project.cover!;
          return (
            <article key={project.slug} id={`project-${project.slug}`} className="ps-group" data-index={index} ref={node => { groups.current[index] = node; }}>
              <header className="ps-head">
                <h3>{project.title}</h3>
                <p>{project.oneLiner}</p>
              </header>
              <Link className="ps-shot ps-cover" href={`/work/${project.slug}`} aria-label={`${project.title}: view project`}>
                {cover.video ? <Film src={cover.video} poster={cover.poster} /> : <img src={cover.poster} alt="" loading="lazy" />}
              </Link>
              {(project.showcase?.gallery ?? []).slice(0, 2).map(image => (
                <figure className="ps-shot" key={image.src}>
                  <img src={image.src} alt={image.alt} width={image.width} height={image.height} loading="lazy" />
                  <figcaption>{image.caption}</figcaption>
                </figure>
              ))}
            </article>
          );
        })}
      </div>
    </div>
  );
}
