"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import HeroCharacter from "@/components/editorial/HeroCharacter";

// DEMO: three takes on the entrance. Pick one, then remove the switcher.
const LINES = ["Hello, I'm Carlos.", "I'm kind of a software engineer. But I also like designing cool stuff."];
const VARIANTS = [
  { id: "a", label: "A · One pill" },
  { id: "b", label: "B · Chat" },
  { id: "c", label: "C · Typed" },
] as const;
type Variant = (typeof VARIANTS)[number]["id"];

function Typed({ text, active }: { text: string; active: boolean }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!active) return setCount(0);
    const timer = window.setInterval(() => setCount(value => (value >= text.length ? value : value + 1)), 26);
    return () => window.clearInterval(timer);
  }, [active, text]);
  return (
    <span className="edx-typed" data-typing={active && count < text.length} aria-label={text}>
      {text.slice(0, count)}
    </span>
  );
}

export default function HeroIntro({ nav }: { nav: ReactNode }) {
  const [variant, setVariant] = useState<Variant>("a");
  const [phase, setPhase] = useState(0);
  const [run, setRun] = useState(0);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("v");
    if (VARIANTS.some(item => item.id === wanted)) setVariant(wanted as Variant);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setPhase(3);
    setPhase(0);
    timers.current = [[350, 1], [1900, 2], [5000, 3]].map(([delay, next]) => window.setTimeout(() => setPhase(next), delay));
    return () => timers.current.forEach(window.clearTimeout);
  }, [variant, run]);

  const skip = useCallback(() => {
    timers.current.forEach(window.clearTimeout);
    setPhase(3);
  }, []);

  const choose = (next: Variant) => {
    window.history.replaceState(null, "", `?v=${next}`);
    if (next === variant) setRun(value => value + 1);
    else setVariant(next);
  };

  return (
    <section className="ed-hero edx" data-v={variant} data-phase={phase} aria-label="Introduction" onClick={phase < 3 ? skip : undefined}>
      <h1 className="edx-sr">Carlos Mata</h1>
      <div className="edx-nav">{nav}</div>
      <div className="edx-figure"><HeroCharacter /></div>

      <div className="edx-msgs" key={`${variant}-${run}`}>
        {variant === "a" && (
          <p className="edx-pill edx-pill-solo"><span key={phase >= 2 ? 1 : 0} className="edx-swap">{LINES[phase >= 2 ? 1 : 0]}</span></p>
        )}
        {variant === "b" && (
          <>
            <p className="edx-pill edx-bubble" data-on={phase >= 1}>{LINES[0]}</p>
            <p className="edx-pill edx-bubble edx-bubble-dark" data-on={phase >= 2}>{LINES[1]}</p>
          </>
        )}
        {variant === "c" && (
          <>
            <p className="edx-type"><Typed text={LINES[0]} active={phase >= 1} /></p>
            <p className="edx-type edx-type-soft"><Typed text={LINES[1]} active={phase >= 2} /></p>
          </>
        )}
      </div>

      <p className="edx-loc ed-caps">Madrid · Partner at algoreto</p>

      <div className="edx-switch" onClick={event => event.stopPropagation()}>
        {VARIANTS.map(item => (
          <button key={item.id} type="button" data-active={item.id === variant} onClick={() => choose(item.id)}>{item.label}</button>
        ))}
        <button type="button" onClick={() => setRun(value => value + 1)}>Replay</button>
      </div>
    </section>
  );
}
