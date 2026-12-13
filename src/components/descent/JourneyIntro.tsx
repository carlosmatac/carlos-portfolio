"use client";

import { useEffect, useState } from "react";
import "./journey-intro.css";

const LINE = "Now you’re going to see my journey through the past years.";

/**
 * The way into the journey: the same typing pill as the home page, in black. When it has
 * said its line it dissolves and leaves a single button that takes you to the first stop.
 */
export default function JourneyIntro({ firstStop }: { firstStop: string }) {
  const [shown, setShown] = useState("");
  const [phase, setPhase] = useState<"typing" | "button" | "leaving" | "gone">("typing");

  useEffect(() => {
    // Arriving at a stop directly (a link to #granada) skips the intro.
    if (window.location.hash.length > 1) return setPhase("gone");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setPhase("button");
    let cancelled = false;
    const wait = (ms: number) => new Promise<void>(resolve => window.setTimeout(resolve, ms));
    (async () => {
      await wait(600);
      for (let i = 1; i <= LINE.length && !cancelled; i++) { setShown(LINE.slice(0, i)); await wait(22); }
      await wait(1500);
      for (let i = LINE.length - 1; i >= 0 && !cancelled; i -= 3) { setShown(LINE.slice(0, Math.max(i, 0))); await wait(12); }
      if (!cancelled) { setShown(""); setPhase("button"); }
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = phase === "gone" ? "" : "hidden";
    return () => { document.documentElement.style.overflow = ""; };
  }, [phase]);

  if (phase === "gone") return null;
  const go = () => {
    window.location.hash = firstStop;
    setPhase("leaving");
    window.setTimeout(() => setPhase("gone"), 900);
  };
  return (
    <div className="ji" data-phase={phase} onClick={phase === "typing" ? () => setPhase("button") : undefined}>
      {phase === "typing" && (
        <p className="ji-pill" data-empty={shown === ""} aria-label={LINE}>
          <span aria-hidden="true">{shown}</span><i aria-hidden="true" />
        </p>
      )}
      {phase !== "typing" && <button type="button" className="ji-button" onClick={go} autoFocus>First stop <span aria-hidden="true">→</span></button>}
    </div>
  );
}
