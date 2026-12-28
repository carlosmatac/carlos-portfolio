"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import type { App, Show } from "@/content/apps";

export type Film = "silent" | "playing" | "paused" | "failed";
/** What a project asks of the stage. */
export type ProjectStage = { open: (app: number | null) => void; hop: (app: number) => void; listen: () => void; deep: (parts: number) => void; choose: (part: number, show: number) => void };

/** How much there is to scroll from one part to the next. */
const long = (roll: HTMLElement) => roll.querySelector<HTMLElement>(".mt-stop")!.offsetHeight || 1;

export const showsOf = (show: Show | Show[]) => (Array.isArray(show) ? show : [show]);

/**
 * A project that is open: the words that scroll by, next to the screen that the canvas draws. The words
 * stay in the same place and change with each part. The canvas draws a ball of the chosen material in each `.mt-ball`, and the big titles.
 */
export default function MetalProject({ app, at, next, part, film, stage }: { app: App; at: number; next: string; part: number; film: Film; stage: RefObject<ProjectStage | null> }) {
  const roll = useRef<HTMLDivElement>(null);
  /** The one that has been chosen in each part, if it has several. */
  const [picks, setPicks] = useState<Record<number, number>>({});
  const last = app.parts.length;
  const to = useCallback((k: number) => {
    if (roll.current) roll.current.scrollTop = Math.min(last, Math.max(0, k)) * long(roll.current); // the stage makes the way there soft
  }, [last]);

  useEffect(() => { roll.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") return stage.current?.hop(at + (event.key === "ArrowRight" ? 1 : -1));
      if (event.key === " " && (event.target as Element).closest?.("button, a")) return;
      const by = ({ ArrowDown: 1, PageDown: 1, " ": 1, ArrowUp: -1, PageUp: -1, Home: -last, End: last } as Record<string, number>)[event.key];
      if (!by) return;
      event.preventDefault();
      const box = roll.current!;
      to(Math.round(box.scrollTop / long(box)) + by);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [at, last, stage, to]);

  useEffect(() => {
    const onResize = () => to(part);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [part, to]);

  const place = (k: number) => ({ "data-on": part === k ? "yes" : "no", style: { "--k": k } as CSSProperties, onFocus: () => { if (part !== k) to(k); } });
  /** The film with its sound. Its light moves with what is heard. */
  const listen = (k: number) => app.film && (film === "failed"
    ? <a href={app.film} target="_blank" rel="noreferrer">Watch it on algoreto.com</a>
    : (
      <button className="mt-voice" type="button" data-film={film} onClick={() => stage.current?.listen()}>
        <i className="mt-ball" data-part={k} data-on="yes" data-voice />
        <svg viewBox="0 0 24 24" aria-hidden="true">{film === "playing" ? <path d="M7.5 5.5h3v13h-3zM13.5 5.5h3v13h-3z" /> : <path d="M8.5 5v14l11-7z" />}</svg>
        {film === "playing" ? "Pause" : film === "paused" ? "Play" : "Watch it with sound"}
      </button>
    ));
  const out = (link: { label: string; href: string }) => <a href={link.href} target="_blank" rel="noreferrer">{link.label}</a>;

  return (
    <section className="mt-project" role="dialog" aria-label={app.name}>
      <div className="mt-roll" ref={roll} tabIndex={-1} data-bare onScroll={event => stage.current?.deep(event.currentTarget.scrollTop / long(event.currentTarget))}>
        <div className="mt-stay" data-bare>
          <article className="mt-part" {...place(0)}>
            <p className="mt-kind">{app.kind}</p>
            <p>{app.line}</p>
            <div className="mt-doors">
              {listen(0)}
              {app.link && out(app.link)}
            </div>
          </article>
          {app.parts.map((it, i) => {
            const k = i + 1, shows = showsOf(it.show), on = picks[k] ?? 0;
            return (
              <article className="mt-part" key={k} {...place(k)}>
                <h2>{it.title.join(" ")}</h2>
                <p>{it.text}</p>
                {shows.length > 1 && (
                  <div className="mt-picks" role="group" aria-label="On the screen">
                    {shows.map((show, j) => (
                      <button key={show.label} type="button" aria-pressed={j === on} onClick={() => { setPicks({ ...picks, [k]: j }); stage.current?.choose(k, j); }}>
                        <i className="mt-ball" data-part={k} data-on={j === on ? "yes" : "no"} />
                        {show.label}
                      </button>
                    ))}
                  </div>
                )}
                {(it.link || k === last) && (
                  <div className="mt-doors">
                    {it.sound && listen(k)}
                    {it.link && out(it.link)}
                    {k === last && <button type="button" onClick={() => stage.current?.hop(at + 1)}>Next: {next}</button>}
                  </div>
                )}
              </article>
            );
          })}
        </div>
        {[0, ...app.parts].map((_, k) => <div className="mt-stop" key={k} data-bare />)}
      </div>

      <button className="mt-back" type="button" onClick={() => stage.current?.open(null)}><i className="mt-ball" data-arrow />All projects</button>
      <nav className="mt-dots" aria-label="Parts of this project">
        {["The film", ...app.parts.map(it => it.title.join(" "))].map((title, k) => (
          <button key={k} type="button" aria-label={title} aria-current={part === k ? "step" : undefined} onClick={() => to(k)}><i className="mt-ball" data-on={part === k ? "yes" : "no"} /></button>
        ))}
        <span data-on={part === 0 ? "yes" : "no"} aria-hidden="true">Scroll<i> to see how it was made</i></span>
      </nav>
    </section>
  );
}

/** The same without WebGL, one thing after another. */
export function PlainParts({ app, media }: { app: App; media: boolean }) {
  return app.parts.map(it => (
    <section key={it.title.join(" ")}>
      <h3>{it.title.join(" ")}</h3>
      <p>{it.text}</p>
      {media && showsOf(it.show).map((show, i) => {
        const file = "clip" in show ? show.clip : "still" in show ? show.still : "pair" in show ? show.pair : null, about = show.label ?? it.title.join(" ");
        return !file ? null : (
          <figure key={i}>
            {file.endsWith(".mp4")
              ? <video src={file} controls muted loop playsInline preload="metadata" aria-label={about} />
              // eslint-disable-next-line @next/next/no-img-element
              : <img src={file} alt={about} loading="lazy" />}
            {show.label && <figcaption>{show.label}</figcaption>}
          </figure>
        );
      })}
      {it.link && <a href={it.link.href}>{it.link.label}</a>}
    </section>
  ));
}
