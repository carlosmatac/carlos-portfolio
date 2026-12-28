"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { borrowed, climbed, isClimbing, want } from "@/components/journey/lend";
import { GitHubIcon, LinkedInIcon, MailIcon, XIcon } from "@/components/site/icons";
import { apps } from "@/content/apps";
import { site } from "@/content/site";
import "./metal.css";

type Matter = { id: string; name: string };
type Stage = {
  go: (place: number) => void;
  next: (by: number) => void;
  open: (app: number | null) => void;
  fall: () => void;
  listen: () => void;
  matters: Matter[];
  turn: (matter: string) => void;
  unbox: (open: boolean) => void;
  tempt: (near: boolean, ball?: number) => void;
  step: (seconds: number, fps?: number) => void;
  dispose: () => void;
};
type Frame = { open: number; falling: number; about: number; dark: number; hello: number; ready: number; words: number; ring: number };
type Film = "silent" | "playing" | "paused" | "failed";

const ABOUT = 6;
const SEEN = "metal-seen";
const MATTER = "metal-made-of";
const SOCIAL = [
  { href: site.links.github, label: "GitHub", Icon: GitHubIcon },
  { href: site.links.linkedin, label: "LinkedIn", Icon: LinkedInIcon },
  { href: site.links.x, label: "X", Icon: XIcon },
];
const placeOf = (hash: string) => (hash === "#about" || hash === "#contact" ? ABOUT : hash === "#work" ? 1 : apps.findIndex(app => `#${app.id}` === hash) + 1);

/** The films live in algoreto.com. They come through this address so that the metal can use their picture (see next.config.ts). */
const hosted = (film: string) => film.replace(/^https:\/\/www\.algoreto\.com\/portfolio/, "/films");

/** Without JavaScript nothing is drawn, so the words stop waiting for it. */
const PLAIN = `.mt { position: static !important; container-type: normal !important; overflow: visible !important; --hello: 1 !important; --about: 1 !important; --ready: 1 !important; padding: 110px 24px 60px; }
html:has(.mt) { overflow: auto !important; }
.mt-canvas, .mt-next { display: none; }
.mt-hello, .mt-about, .mt-apps ul, .mt-about ul, .mt-fall { position: static !important; translate: none !important; visibility: visible !important; transform: none !important; clip-path: none !important; width: auto !important; height: auto !important; margin: 0 0 48px !important; }`;

/**
 * The home page. All of it happens on one fixed screen: the metal is drawn on the canvas and the words are real text on top.
 * Without WebGL the same words make an ordinary page.
 */
export default function MetalHome() {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), stage = useRef<Stage | null>(null);
  const [mode, setMode] = useState<"wait" | "live" | "plain">("wait");
  const [place, setPlace] = useState(0);
  const [opened, setOpened] = useState<number | null>(null);
  const [film, setFilm] = useState<Film>("silent");
  /** What everything can be made of, what it is made of and if the box to choose is open. */
  const [matters, setMatters] = useState<Matter[]>([]);
  const [worn, setWorn] = useState("");
  const [boxed, setBoxed] = useState(false);
  // Coming back up from the Journey, that is what is seen until the metal is ready.
  const [climbing] = useState(isClimbing);

  useEffect(() => {
    let over = false;
    const host = root.current!, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const climb = isClimbing() && !still;
    const start = isClimbing() ? ABOUT : Math.max(0, placeOf(window.location.hash));
    const intro = !still && !start && !sessionStorage.getItem(SEEN);
    // An address can ask for a material, but only to begin with: after that, the button is what counts.
    const asked = new URL(window.location.href), matter = asked.searchParams.get("made-of");
    if (matter) {
      sessionStorage.setItem(MATTER, matter);
      asked.searchParams.delete("made-of");
      window.history.replaceState(window.history.state, "", asked);
    }
    const run = async () => {
      const [{ mount }] = await Promise.all([import("./stage"), document.fonts.load("800 100px Geist").catch(() => null)]);
      if (over) return;
      const made = mount(canvas.current!, {
        apps: apps.map(({ id, word, dyes, loop, film }) => ({ id, word, dyes, loop, film: film && hosted(film) })),
        family: getComputedStyle(host).fontFamily,
        intro, still, start, climb, story: borrowed,
        matter: sessionStorage.getItem(MATTER),
        onPlace: (now: number) => {
          setPlace(now);
          window.history.replaceState(window.history.state, "", now === ABOUT ? "#about" : now ? `#${apps[now - 1].id}` : window.location.pathname + window.location.search);
        },
        onOpen: (app: number | null) => { setOpened(app); setBoxed(false); },
        onFilm: setFilm,
        onTouch: () => stage.current?.listen(),
        onReady: () => sessionStorage.setItem(SEEN, "1"),
        onFall: () => router.push("/journey"),
        onMatter: (now: { id: string }) => { sessionStorage.setItem(MATTER, now.id); setWorn(now.id); },
        onFrame: (f: Frame) => {
          const style = host.style;
          style.setProperty("--about", f.about.toFixed(3));
          style.setProperty("--dark", f.dark.toFixed(3));
          style.setProperty("--hello", (f.hello * f.ready).toFixed(3));
          style.setProperty("--ready", f.ready.toFixed(3));
          style.setProperty("--ring", `${(f.ring * 50).toFixed(2)}cqh`);
          style.setProperty("--words", `${f.words.toFixed(2)}cqh`);
          host.dataset.falling = f.falling ? "yes" : "no";
        },
      }) as Stage | null;
      if (!made) return setMode("plain");
      stage.current = made;
      setMatters(made.matters);
      climbed();
      setMode("live");
      router.prefetch("/journey");
      if (process.env.NODE_ENV !== "production") (window as unknown as { metal: Stage }).metal = made;
    };
    run().catch(() => { if (!over) setMode("plain"); });
    return () => { over = true; stage.current?.dispose(); stage.current = null; };
  }, [router]);

  // The Journey gets ready behind, so that he can fall into it without a cut. It takes a moment, so it waits until nothing moves.
  useEffect(() => {
    if (mode !== "live" || !place || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => want(true), 900);
    return () => clearTimeout(timer);
  }, [mode, place]);
  useEffect(() => { if (isClimbing()) want(true); return () => want(false); }, []);

  const close = useCallback(() => stage.current?.open(null), []);
  useEffect(() => {
    if (mode !== "live") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "Escape") return close();
      const by = ({ ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 } as Record<string, number>)[event.key];
      if (by) { event.preventDefault(); stage.current?.next(by); }
      else if (event.key === "Home") stage.current?.go(0);
      else if (event.key === "End") stage.current?.go(ABOUT);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, close]);

  // The box stays open while they are tried. Anything else that is done on the page closes it.
  useEffect(() => {
    stage.current?.unbox(boxed);
    if (!boxed) return;
    const onAway = (event: Event) => { if (!(event.target as Element).closest?.(".mt-box, .mt-matter")) setBoxed(false); };
    const onKey = (event: KeyboardEvent) => { if (/^(Escape|Arrow|Page|Home|End)/.test(event.key)) setBoxed(false); };
    window.addEventListener("pointerdown", onAway);
    window.addEventListener("wheel", onAway, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("pointerdown", onAway); window.removeEventListener("wheel", onAway); window.removeEventListener("keydown", onKey); };
  }, [boxed]);

  const app = place > 0 && place < ABOUT ? apps[place - 1] : null;
  const live = mode === "live";
  const shown = opened == null ? null : apps[opened];

  return (
    <div className="mt" ref={root} data-mode={mode} data-place={place} data-open={shown ? "yes" : "no"} data-boxed={boxed ? "yes" : "no"} data-climbing={climbing || undefined}>
      <noscript><style>{PLAIN}</style></noscript>
      <canvas ref={canvas} className="mt-canvas" aria-hidden="true" />

      <header className="mt-bar">
        <button className="mt-name" type="button" onClick={() => stage.current?.go(0)}>{site.name}</button>
        <nav className="mt-pills" aria-label="Main">
          <button type="button" aria-current={app ? "true" : undefined} onClick={() => stage.current?.go(1)}>Work</button>
          <button type="button" aria-current={place === ABOUT ? "true" : undefined} onClick={() => stage.current?.go(ABOUT)}>About</button>
          <Link href="/journey" onClick={event => { if (!live || event.metaKey || event.ctrlKey) return; event.preventDefault(); want(true); stage.current?.fall(); }}>Journey</Link>
        </nav>
        <a className="mt-mail" href={`mailto:${site.email}`}>Write to me</a>
      </header>

      <main>
        <section className="mt-hello" aria-label="Hello" inert={live && place !== 0}>
          <Image className="mt-face" src="/images/home/carlos-bw.webp" alt="Carlos Mata" width={160} height={160} priority />
          <h1><span><i>Hi, </i>I’m Carlos.</span> I build software and design cool stuff.</h1>
          <button className="mt-next" type="button" onClick={() => stage.current?.go(1)}>See my work <i aria-hidden="true">→</i></button>
        </section>

        <section className="mt-apps" aria-label="Work">
          <ul>
            {apps.map((it, i) => (
              <li key={it.id}>
                <button type="button" tabIndex={shown ? -1 : 0} onFocus={event => { if (event.currentTarget.matches(":focus-visible")) stage.current?.go(i + 1); }} onClick={() => stage.current?.open(i)}>
                  {it.name}<span>{it.kind}</span>
                </button>
                <p>{it.line}</p>
                {it.film && <a href={it.film}>Watch the film</a>}
                {it.link && <a href={it.link.href}>{it.link.label}</a>}
              </li>
            ))}
          </ul>
          {live && (
            <p className="mt-label" key={app?.id ?? "none"} aria-hidden="true" data-on={app && !shown ? "yes" : "no"}>
              <b>{app?.name}</b>{app?.kind}
            </p>
          )}
        </section>

        <section className="mt-about" aria-label="About" inert={live && place !== ABOUT}>
          <h2>I’m kind of a software engineer.</h2>
          <p>By day I’m a data engineer at Booking.com, through Nfq. The rest of the time I run algoreto, a creative studio, with Ventura Porcel, because I also like designing cool stuff.</p>
          <ul>
            <li><a href={`mailto:${site.email}`} aria-label="Write to me"><MailIcon /></a></li>
            {SOCIAL.map(({ href, label, Icon }) => <li key={label}><a href={href} target="_blank" rel="noreferrer" aria-label={label}><Icon /></a></li>)}
          </ul>
          <Link className="mt-fall" href="/journey" onClick={event => { if (!live || event.metaKey || event.ctrlKey) return; event.preventDefault(); stage.current?.fall(); }}>How I got here</Link>
        </section>
      </main>

      {live && (
        <>
          <button className="mt-matter" type="button" aria-expanded={boxed} aria-controls="mt-box" onClick={() => setBoxed(!boxed)} onPointerEnter={() => stage.current?.tempt(true)} onPointerLeave={() => stage.current?.tempt(false)}>
            <span key={String(boxed)}>{boxed ? "Close" : "Change the texture"}</span>
          </button>
          <div className="mt-box" id="mt-box" role="group" aria-label="What the page is made of" data-open={boxed ? "yes" : "no"} inert={!boxed}>
            {matters.map(({ id, name }, i) => (
              <button key={id} type="button" aria-pressed={id === worn} onClick={() => stage.current?.turn(id)} onPointerEnter={() => stage.current?.tempt(false, i)} onPointerLeave={() => stage.current?.tempt(false)} onFocus={() => stage.current?.tempt(false, i)}>{name}</button>
            ))}
          </div>
        </>
      )}

      {shown && (
        <section className="mt-project" role="dialog" aria-label={shown.name}>
          <p className="mt-kind">{shown.kind}</p>
          <p>{shown.line}</p>
          <div className="mt-doors">
            {shown.film && (film === "failed"
              ? <a href={shown.film} target="_blank" rel="noreferrer">Watch it on algoreto.com</a>
              : <button type="button" onClick={() => stage.current?.listen()}>{film === "playing" ? "Pause" : film === "paused" ? "Play" : "Watch it with sound"}</button>)}
            {shown.link && (shown.link.href.startsWith("/")
              ? <Link href={shown.link.href}>{shown.link.label}</Link>
              : <a href={shown.link.href} target="_blank" rel="noreferrer">{shown.link.label}</a>)}
            <button type="button" autoFocus onClick={close}>Close</button>
          </div>
        </section>
      )}
    </div>
  );
}
