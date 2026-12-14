"use client";

import { useEffect, useRef, useState } from "react";
import { JOURNEY_STEP_EVENT } from "./DescentExperience";
import "./journey-intro.css";

const LINES = ["Now you’re going to see my journey", "through the past years."];
const LINE = LINES.join(" ");

/**
 * The way into the journey: the home page's typing pill, in black, over the blurred planet.
 * When it has said its line it steps aside and leaves one button; pressing it clears the
 * blur and flies from the Earth down to the first stop.
 */
export default function JourneyIntro() {
  const [shown, setShown] = useState(["", ""]);
  const [second, setSecond] = useState(false);
  const [phase, setPhase] = useState<"typing" | "button" | "leaving" | "gone">("typing");
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Arriving at a stop directly (a link to #granada) skips the intro.
    if (window.location.hash.length > 1) return setPhase("gone");
    root.current?.focus();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(LINES); setSecond(true); return setPhase("button"); }
    let cancelled = false;
    const wait = (ms: number) => new Promise<void>(resolve => window.setTimeout(resolve, ms));
    (async () => {
      await wait(700);
      for (let i = 1; i <= LINES[0].length && !cancelled; i++) { setShown([LINES[0].slice(0, i), ""]); await wait(22); }
      await wait(500);
      if (cancelled) return;
      setSecond(true);
      await wait(480);
      for (let i = 1; i <= LINES[1].length && !cancelled; i++) { setShown([LINES[0], LINES[1].slice(0, i)]); await wait(22); }
      await wait(1100);
      if (!cancelled) setPhase(current => (current === "typing" ? "button" : current));
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = phase === "gone" ? "" : "hidden";
    return () => { document.documentElement.style.overflow = ""; };
  }, [phase]);

  if (phase === "gone") return null;
  const go = () => {
    setPhase("leaving");
    window.dispatchEvent(new CustomEvent(JOURNEY_STEP_EVENT, { detail: 1 }));
    window.setTimeout(() => setPhase("gone"), 1300);
  };
  // Back to where the visitor came from on this site, or to the home page.
  const back = () => {
    const fromHere = document.referrer && new URL(document.referrer).origin === window.location.origin;
    if (fromHere && window.history.length > 1) window.history.back();
    else window.location.assign("/");
  };
  // The journey listens for wheel, keys and touches on the window: while the intro is up they stop here.
  const hold = (event: React.SyntheticEvent) => event.stopPropagation();
  return (
    <div
      className="ji" ref={root} tabIndex={-1} data-phase={phase}
      onWheel={hold} onTouchStart={hold} onTouchEnd={hold}
      onKeyDown={event => { if (!["Enter", " ", "Tab"].includes(event.key) || event.target === event.currentTarget) event.stopPropagation(); }}
      onClick={phase === "typing" ? () => { setShown(LINES); setSecond(true); setPhase("button"); } : undefined}
    >
      <div className="ji-stack" aria-label={LINE}>
        <p className="ji-pill" data-writing={(phase === "typing" && !second) || undefined} aria-hidden="true">
          <span>{phase === "typing" ? shown[0] : LINES[0]}</span>{phase === "typing" && !second && <i />}
        </p>
        <div className="ji-grow" data-on={second || phase !== "typing" || undefined}>
          <div>
            <p className="ji-pill" data-writing={second || phase !== "typing" || undefined} aria-hidden="true">
              <span>{phase === "typing" ? shown[1] : LINES[1]}</span>{phase === "typing" && second && <i />}
            </p>
          </div>
        </div>
      </div>
      {phase !== "typing" && (
        <div className="ji-actions">
          <button type="button" className="ji-back" onClick={back}><span aria-hidden="true">←</span> Go back</button>
          <button type="button" className="ji-button" onClick={go} autoFocus>First stop <span aria-hidden="true">→</span></button>
        </div>
      )}
    </div>
  );
}
