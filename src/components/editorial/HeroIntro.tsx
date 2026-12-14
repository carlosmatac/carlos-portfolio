"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import HeroOrbit from "@/components/editorial/HeroOrbit";
import Ink, { Hand, Stroke } from "@/components/editorial/Ink";
import Burst, { BURSTS, type BurstKind } from "@/components/editorial/Burst";

// The entrance. Variant A with no colour is the chosen one; ?v= and ?c= still show the others.
const LINES = ["Hello, I'm Carlos.", "I'm kind of a software engineer. But I also like designing cool stuff."]; // B and C still use the long line
const VARIANTS = [
  { id: "a", label: "A · Motion" },
  { id: "b", label: "B · Chat" },
  { id: "c", label: "C · Typed" },
] as const;
type Variant = (typeof VARIANTS)[number]["id"];
const GLASS = [
  { id: "solid", label: "Solid" },
  { id: "frost", label: "Frosted" },
  { id: "liquid", label: "Liquid" },
  { id: "dark", label: "Dark" },
] as const;
type Glass = (typeof GLASS)[number]["id"];
const COLORS = [
  { id: "aurora", label: "Aurora" },
  { id: "edges", label: "Edges" },
  { id: "halo", label: "Halo" },
  { id: "none", label: "No colour" },
] as const;
type Colors = (typeof COLORS)[number]["id"];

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

// Variant A: "Hello" types and closes; then two pills, one per side of the work.
// The first one rises as the second grows in below it.
const SPLIT = ["I'm kind of a software engineer.", "But I also like designing cool stuff."];

function Island({ done, onDone, burst }: { done: boolean; onDone: () => void; burst: BurstKind | null }) {
  const [hello, setHello] = useState("");
  const [first, setFirst] = useState("");
  const [second, setSecond] = useState("");
  const [step, setStep] = useState(0); // 0 hello, 1 hello closing, 2 first pill, 3 second pill
  const [boom, setBoom] = useState(false);
  const finish = useRef(onDone);
  finish.current = onDone;
  useEffect(() => {
    let cancelled = false;
    const wait = (ms: number) => new Promise<void>(resolve => window.setTimeout(resolve, ms));
    const type = async (text: string, set: (value: string) => void, ms: number) => {
      for (let i = 1; i <= text.length && !cancelled; i++) { set(text.slice(0, i)); await wait(ms); }
    };
    (async () => {
      await wait(650);
      await type(LINES[0], setHello, 26);
      await wait(900);
      if (cancelled) return;
      setStep(1);
      await wait(420);
      if (cancelled) return;
      setStep(2);
      await wait(260);
      await type(SPLIT[0], setFirst, 22);
      await wait(550);
      if (cancelled) return;
      setStep(3);
      await wait(520);
      if (!cancelled) setBoom(true); // the pill has grown in: pop of colour around it
      await type(SPLIT[1], setSecond, 22);
      await wait(1300);
      if (!cancelled) finish.current();
    })();
    return () => { cancelled = true; };
  }, []);
  const now = done ? 3 : step;
  return (
    <>
      {now < 2 && (
        <p className="edx-pill edx-island" data-closing={now === 1 || undefined} aria-label={LINES[0]}>
          <span aria-hidden="true">{hello}</span><i className="edx-caret" aria-hidden="true" />
        </p>
      )}
      {now >= 2 && (
        <p className="edx-pill edx-island" aria-label={SPLIT[0]}>
          <span aria-hidden="true">{done ? SPLIT[0] : first}</span>{now === 2 && <i className="edx-caret" aria-hidden="true" />}
        </p>
      )}
      {now >= 2 && (
        <div className="edx-grow" data-on={now >= 3 || undefined}>
          <div>
            <p className="edx-pill edx-island" aria-label={SPLIT[1]}>
              <span aria-hidden="true">{done ? SPLIT[1] : second}</span><i className="edx-caret" aria-hidden="true" />
              {boom && burst && <Burst kind={burst} />}
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export default function HeroIntro({ nav }: { nav: ReactNode }) {
  const [variant, setVariant] = useState<Variant>("a");
  const [glass, setGlass] = useState<Glass>("solid");
  const [colors, setColors] = useState<Colors>("none");
  const [phase, setPhase] = useState(0);
  const [run, setRun] = useState(0);
  const [burst, setBurst] = useState<BurstKind | null>(null);
  const [picking, setPicking] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("v");
    if (VARIANTS.some(item => item.id === wanted)) setVariant(wanted as Variant);
    const look = new URLSearchParams(window.location.search).get("g");
    if (GLASS.some(item => item.id === look)) setGlass(look as Glass);
    const tint = new URLSearchParams(window.location.search).get("c");
    if (COLORS.some(item => item.id === tint)) setColors(tint as Colors);
    // Temporary: ?burst= shows the four bursts with a picker to compare them.
    const pop = new URLSearchParams(window.location.search).get("burst");
    if (pop !== null) { setPicking(true); setBurst(BURSTS.find(item => item.id === pop)?.id ?? "confetti"); }
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setPhase(3);
    setPhase(0);
    if (variant === "a") return; // the pill drives its own sequence
    timers.current = [[350, 1], [1900, 2], [5000, 3]].map(([delay, next]) => window.setTimeout(() => setPhase(next), delay));
    return () => timers.current.forEach(window.clearTimeout);
  }, [variant, run]);

  // Until the entrance has said its lines the page stays put: no scrolling, nothing below peeks in.
  // A tap anywhere still cuts it short.
  useEffect(() => {
    if (phase >= 3) return;
    // Coming back to the page already scrolled: skip the entrance instead of trapping the visitor mid-page.
    if (window.scrollY > 40) { setPhase(3); return; }
    const html = document.documentElement, body = document.body;
    const before = [html.style.overflow, body.style.overflow, body.style.touchAction];
    html.style.overflow = "hidden"; body.style.overflow = "hidden"; body.style.touchAction = "none";
    const block = (event: Event) => event.preventDefault();
    const keys = (event: KeyboardEvent) => { if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "End", "Home", " "].includes(event.key)) event.preventDefault(); };
    window.addEventListener("wheel", block, { passive: false });
    window.addEventListener("touchmove", block, { passive: false });
    window.addEventListener("keydown", keys);
    return () => {
      [html.style.overflow, body.style.overflow, body.style.touchAction] = before;
      window.removeEventListener("wheel", block);
      window.removeEventListener("touchmove", block);
      window.removeEventListener("keydown", keys);
    };
  }, [phase]);

  const skip = useCallback(() => {
    timers.current.forEach(window.clearTimeout);
    setPhase(3);
  }, []);

  return (
    <section className="ed-hero edx" data-v={variant} data-g={glass} data-c={colors} data-phase={phase} aria-label="Introduction" onClick={phase < 3 ? skip : undefined}>
      <div className="edx-veil" aria-hidden="true" />
      <div className="edx-colors" aria-hidden="true"><i /><i /><i /><i /></div>
      <h1 className="edx-sr">Carlos Mata</h1>
      <div className="edx-nav">{nav}</div>
      <div className="edx-figure" data-figure="orbit"><HeroOrbit /></div>

      <div className="edx-msgs" key={`${variant}-${run}`}>
        {variant === "a" && (
          <Island done={phase >= 3} onDone={() => setPhase(3)} burst={burst} />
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

      <Ink className="ink-me" on={phase >= 3}><Stroke shape="arrow" /><Hand>that’s me</Hand></Ink>
      <Ink className="ink-both" on={phase >= 3}><Stroke shape="arrow" /><Hand>both. really.</Hand></Ink>
      <Ink className="ink-scroll" on={phase >= 3}><Hand>there’s more down here</Hand><Stroke shape="arrow" /></Ink>

      {picking && (
        <div className="bst-pick" onClick={event => event.stopPropagation()}>
          {BURSTS.map(item => (
            <button key={item.id} type="button" aria-pressed={burst === item.id} onClick={() => { setBurst(item.id); setRun(value => value + 1); }}>{item.label}</button>
          ))}
          <button type="button" onClick={() => setRun(value => value + 1)}>↻ Replay</button>
        </div>
      )}

    </section>
  );
}
