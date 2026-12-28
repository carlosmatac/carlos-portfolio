"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { JOURNEY_STOP_EVENT } from "@/content/stations";
import { borrowed, lend, type Scene } from "./lend";
import { LAST, POSITIONS, STEPS, stepOf, told } from "./story";
import "./journey.css";

/** Without JavaScript the words stop being hidden and make a page of their own. */
const PLAIN = `.jr-track { max-width: 34em; margin: 0 auto; padding: 120px 24px 80px; }
.jr-track section { height: auto !important; }
.jr-track p, .jr-track h1 { position: static !important; width: auto !important; height: auto !important; margin: 0 0 1.1em !important; clip-path: none !important; font-size: 24px; line-height: 1.3; }`;


/**
 * The journey: a story told backwards, one question after another, on a fixed black stage that the scroll drives.
 * The words of every step are in the page from the start; the drawing is loaded on top of them.
 * Asleep, it waits behind the home page, which borrows its pictures until he has fallen into it.
 */
export default function Journey({ asleep = false }: { asleep?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const sleeps = useRef(asleep);
  const [plain, setPlain] = useState(false);

  useEffect(() => {
    const host = root.current!;
    const part = <T extends HTMLElement>(name: string) => host.querySelector<T>(`.jr-${name}`)!;
    let scene: Scene | null = null, over = false;
    const put = (made: Scene | null) => { scene = made; lend(made); };
    const { scrollRestoration } = window.history;
    window.history.scrollRestoration = "manual";

    const show = async (start: number | null) => {
      const { mount } = await import("./scene/scene");
      if (over) return;
      put(mount(
        {
          root: host, track: part("track"), visible: part("visible"), top: part("top"), ask: part("ask"), not: part("not"),
          count: part("count"), write: part("write"), tip: part("tip"),
        },
        {
          start,
          asleep: sleeps.current,
          onStep: (step: number) => window.dispatchEvent(new CustomEvent(JOURNEY_STOP_EVENT, { detail: STEPS[step].stop })),
          // A tablet that is turned gets the other layout, at the same point of the story.
          onReshape: (step: number) => { scene?.dispose(); put(null); show(step); },
        },
      ));
      if (!scene) setPlain(true);
      // The first picture is the slow one, and nobody is waiting for it yet.
      else if (sleeps.current) (scene as Scene).paint(0);
    };
    const linked = sleeps.current ? -1 : stepOf(window.location.hash.slice(1));
    if (linked < 0) window.scrollTo(0, 0);
    show(linked < 0 ? null : linked).catch(() => { if (!over) setPlain(true); });

    // The header's stations lead to their part of the story without loading the page again.
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest<HTMLElement>("a[data-journey-target]");
      const step = link ? stepOf(link.dataset.journeyTarget!) : -1;
      if (step < 0 || !scene || event.metaKey || event.ctrlKey) return;
      event.preventDefault();
      scene.jump(step);
    };
    document.addEventListener("click", onClick);
    return () => {
      over = true;
      scene?.dispose();
      put(null);
      document.removeEventListener("click", onClick);
      window.history.scrollRestoration = scrollRestoration;
    };
  }, []);

  useEffect(() => {
    if (sleeps.current === asleep) return;
    sleeps.current = asleep;
    const scene = borrowed();
    if (asleep) scene?.sleep();
    else scene?.wake();
  }, [asleep]);

  return (
    <div className="jr" ref={root} data-plain={plain || undefined} data-behind={asleep || undefined} inert={asleep} aria-hidden={asleep || undefined}>
      <noscript><style>{PLAIN}</style></noscript>
      <div className="jr-visible" aria-hidden="true" />
      <div className="jr-count" />
      <div className="jr-words jr-top" aria-hidden="true" />
      <div className="jr-words jr-not" aria-hidden="true" />
      <button className="jr-ask" type="button" aria-label="Why?" tabIndex={-1} />
      <a className="jr-write" href={`mailto:${site.email}`} tabIndex={plain ? undefined : -1}><span>Write to me</span></a>
      <div className="jr-tip" aria-hidden="true" />
      <main className="jr-track">
        {STEPS.map((step, i) => {
          const Line = i ? "p" : "h1";
          return (
            <section key={i} style={{ height: `${i === LAST ? 100 : (POSITIONS[i + 1] - POSITIONS[i]) * 100}vh` }}>
              <Line>{told(step)}</Line>
            </section>
          );
        })}
      </main>
    </div>
  );
}
