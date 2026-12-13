"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, type CSSProperties } from "react";
import { places } from "@/content/places";
import { site } from "@/content/site";
import { journeyAt } from "./journey";
import { JOURNEY, EARTH_STOP, anchorProgress, stopProgress } from "./journey-timeline";
import { damp } from "./motion";
import { ST_LOUIS_ART, stLouisComposition } from "./cities/st-louis-art";
import { LOGO } from "./intro-logo-art";
import { adjacentStop, JOURNEY_STOPS, createFlight, flightPosition, WheelGesture, createSeek, seekFrame, type JourneySeek, type JourneyFlight } from "./scroll-journey";
import type { DescentScene } from "./create-descent";
import { createIntroPattern } from "./intro-pattern";
import { JOURNEY_STOP_EVENT, STATIONS } from "@/content/stations";

/** Phones and tablets travel with buttons: native scrolling could leave them resting inside a transition. */
export const STEPPED_QUERY = "(hover: none) and (pointer: coarse)";

/** Fired on window to make the journey take one step (detail: 1 or -1), as its own buttons do. */
export const JOURNEY_STEP_EVENT = "journey:step";

/**
 * `withoutCover` starts the journey at the Earth and never goes above it: the old cover
 * (name and logo) is unreachable, whether by scrolling, the keyboard or the back button.
 */
export default function DescentExperience({ withoutCover = false }: { withoutCover?: boolean } = {}) {
  const floor = withoutCover ? EARTH_STOP : 0;
  const journey = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLCanvasElement>(null);
  const identity = useRef<HTMLDivElement>(null);
  const story = useRef<HTMLDivElement>(null);
  const router = useRef(useRouter());

  useEffect(() => {
    const section = journey.current!;
    const stage = viewport.current!;
    const display = identity.current!;
    const chapters = Array.from(story.current!.querySelectorAll<HTMLElement>(".earth-chapter"));
    const navigation = Array.from(stage.querySelectorAll<HTMLAnchorElement>(".journey-nav a"));
    const tourControls = Array.from(stage.querySelectorAll<HTMLElement>(".journey-nav, .earth-footer, .station-controls"));
    const nextButton = stage.querySelector<HTMLButtonElement>(".station-next")!;
    const nextLabel = nextButton.querySelector<HTMLElement>(".station-next-name")!;
    const backButton = stage.querySelector<HTMLButtonElement>(".station-back")!;
    const fallbackCity = stage.querySelector<HTMLElement>(".fallback-city")!;
    const fallbackArch = fallbackCity.querySelector<HTMLElement>(".fallback-city-arch")!;
    const fallbackClouds = Array.from(fallbackCity.querySelectorAll<HTMLElement>(".fallback-city-cloud"));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stepped = window.matchMedia(STEPPED_QUERY);
    let scene: DescentScene | null = null;
    const pattern = createIntroPattern(backdrop.current!);
    let disposed = false, raf = 0, last = 0, progress = 0, target = 0;
    let pageHeight = 1, sectionTop = 0, lastRender = 0;
    let flight: JourneyFlight | null = null;
    let seek: JourneySeek | null = null;
    let measured = false;
    let writtenScroll = -1;
    let announcedStop = "";
    /** Mirrors the journey into the page scroll, except in stepped mode where the page never scrolls. */
    function writeScroll(position: number) {
      writtenScroll = sectionTop + position * pageHeight;
      if (!stepped.matches) window.scrollTo({ top: writtenScroll, behavior: "instant" });
    }
    const wheelGesture = new WheelGesture();
    let hiddenAt = 0;
    // Touch scrolls natively; once the finger and momentum stop, the journey finishes the step.
    let touching = false, touchedAt = -Infinity, swiped = false, swipeDirection = 0, scrolledAt = -Infinity;
    const touchScrolling = () => touching || performance.now() - touchedAt < 2500;
    function onVisibility() {
      const now = performance.now();
      if (document.hidden) hiddenAt = now;
      else {
        if (flight && hiddenAt) flight.started += now - hiddenAt;
        if (seek && hiddenAt) seek.started += now - hiddenAt;
        hiddenAt = 0;
        last = now;
      }
    }
    function onMotionPreference() {
      if (reduced.matches && (flight || seek)) {
        target = (flight ?? seek)!.to;
        progress = target;
        flight = null; seek = null;
        writeScroll(progress);
      }
      measure();
    }

    function moveTo(destination: number, explicit = false) {
      destination = Math.max(floor, destination);
      flight = null; seek = null;
      target = progress;
      if (reduced.matches) {
        progress = target = destination;
        writeScroll(destination);
        return;
      }
      if (Math.abs(progress - destination) < 0.0001) return;
      const adjacent = Math.abs(adjacentStop(progress, Math.sign(destination - progress)) - destination) < 1e-8;
      const nextFlight = createFlight(progress, destination, performance.now());
      if (explicit && !(adjacent && nextFlight.profile === "passage")) seek = createSeek(progress, destination, performance.now());
      else flight = nextFlight;
    }
    function busy() { return flight !== null || seek !== null; }
    function canGuide(event: Event) {
      const element = event.target instanceof Element ? event.target : null;
      return !reduced.matches && !element?.closest("input, textarea, select, [contenteditable=true], [data-native-scroll]")
        && window.scrollY >= sectionTop - 1 && window.scrollY <= sectionTop + pageHeight + 1;
    }
    function onWheel(event: WheelEvent) {
      if (!canGuide(event) || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      event.preventDefault();
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1);
      const direction = wheelGesture.push(delta, performance.now(), busy());
      if (direction) moveTo(adjacentStop(progress, direction));
    }
    function onKey(event: KeyboardEvent) {
      if (!canGuide(event) || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.target instanceof Element && event.target.closest("a, button")) return;
      const direction = ["ArrowDown", "PageDown", " "].includes(event.key) ? (event.shiftKey ? -1 : 1)
        : ["ArrowUp", "PageUp"].includes(event.key) ? -1 : 0;
      if (!direction && event.key !== "Home" && event.key !== "End") return;
      event.preventDefault();
      if (event.repeat) return;
      if (event.key === "Home" || event.key === "End") moveTo(event.key === "Home" ? 0 : stopProgress(places.length - 1), true);
      else if (!busy()) moveTo(adjacentStop(progress, direction));
    }
    function onTouchStart() {
      if (stepped.matches) return;
      touching = true;
      touchedAt = performance.now();
      swiped = false; swipeDirection = 0;
      // Touching the screen during a flight hands control back to the finger.
      if (flight || seek) { flight = null; seek = null; target = progress; }
    }
    function onTouchEnd() {
      if (stepped.matches) return;
      touching = false;
      touchedAt = performance.now();
    }
    function finishSwipe(now: number) {
      if (!swiped || touching || busy() || reduced.matches || now - scrolledAt < 180) return;
      swiped = false;
      // Resting within a hair of a stop is already an arrival.
      if (!swipeDirection || JOURNEY_STOPS.some(stop => Math.abs(stop - target) * JOURNEY.totalH < 0.15)) return;
      moveTo(adjacentStop(target, swipeDirection));
    }
    /** One station along the way; past the last station lies the next, still unknown one. */
    function step(direction: number) {
      if (busy()) return;
      if (direction > 0 && Math.abs(progress - JOURNEY_STOPS.at(-1)!) < 1e-6) router.current.push("/next-station");
      else moveTo(adjacentStop(progress, direction));
    }
    function onNavigate(event: MouseEvent) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      const element = event.target instanceof Element ? event.target : null;
      const control = element?.closest<HTMLElement>("[data-journey-step]");
      if (control && stage.contains(control)) {
        event.preventDefault();
        step(Number(control.dataset.journeyStep));
        return;
      }
      // Header links (/#granada) and the in-stage navigation (#granada) share one entry point.
      const link = element?.closest<HTMLAnchorElement>('a[href^="#"], a[data-journey-target]');
      if (!link || link.pathname !== location.pathname) return;
      const id = link.dataset.journeyTarget ?? link.hash.slice(1);
      if (id === "top") {
        event.preventDefault();
        history.replaceState(null, "", location.pathname + location.search);
        moveTo(0, true);
        return;
      }
      const destination = anchorProgress(id);
      if (destination === undefined) return;
      event.preventDefault();
      history.replaceState(null, "", `#${id}`);
      moveTo(destination, true);
    }

    function onHashChange() {
      const destination = anchorProgress(location.hash.slice(1));
      if (destination !== undefined) moveTo(destination, true);
    }
    function measure() {
      const previousHeight = pageHeight, previousTop = sectionTop;
      pageHeight = Math.max(1, section.offsetHeight - (stage.clientHeight || window.innerHeight));
      sectionTop = section.getBoundingClientRect().top + window.scrollY;
      scene?.resize();
      pattern.resize(stage.clientWidth || window.innerWidth, stage.clientHeight || window.innerHeight);
      const width = stage.clientWidth || window.innerWidth, height = stage.clientHeight || window.innerHeight;
      const composition = stLouisComposition(width, height), images = ST_LOUIS_ART[width < 700 ? "mobile" : "desktop"];
      fallbackCity.style.setProperty("--arch-image", `url(${images.arch})`);
      fallbackCity.style.setProperty("--cloud-image", `url(${images.clouds})`);
      fallbackArch.style.left = `${composition.arch.x * 100}%`;
      fallbackArch.style.top = `${composition.arch.y * 100}%`;
      fallbackArch.style.height = `${composition.arch.height * 100}%`;
      fallbackClouds.forEach((cloud, index) => {
        const layout = composition.clouds[index];
        cloud.style.left = `${layout.x * 100}%`;
        cloud.style.top = `${layout.y * 100}%`;
        cloud.style.width = `${layout.width * 100}%`;
      });
      if (measured && (pageHeight !== previousHeight || sectionTop !== previousTop)) {
        writeScroll(busy() ? progress : target);
      } else if (!measured) {
        target = Math.max(floor, Math.min(1, (window.scrollY - sectionTop) / pageHeight));
        measured = true;
      }
    }
    function onScroll() {
      if (stepped.matches || Math.abs(window.scrollY - writtenScroll) < 2) return;
      // Mobile browsers nudge programmatic scrolls (rounding, toolbar); only a finger may interrupt a touch-started flight.
      if (busy() && touchScrolling() && !touching && Math.abs(window.scrollY - writtenScroll) < window.innerHeight / 2) return;
      // Scrollbar dragging, browser history and native accessibility navigation remain usable.
      flight = null; seek = null;
      const raw = (window.scrollY - sectionTop) / pageHeight;
      const destination = Math.max(floor, Math.min(1, raw));
      // Nothing lies above the floor: a scroll that tries to go there is put back.
      if (raw < floor - 2 / pageHeight && !busy()) writeScroll(floor);
      if (touchScrolling() && destination !== target) {
        swiped = true;
        swipeDirection = Math.sign(destination - target);
        scrolledAt = performance.now();
      } else if (!reduced.matches && Math.abs(destination - target) * JOURNEY.totalH > 4) {
        seek = createSeek(progress, destination, performance.now());
      }
      target = destination;
    }
    function draw(now: number) {
      if (disposed) return;
      raf = requestAnimationFrame(draw);
      if (document.hidden) { last = now; return; }
      const delta = (now - last) / 1000; last = now;
      finishSwipe(now);
      const travelling = busy();
      let seekOpacity = 0;
      if (seek) {
        const frame = seekFrame(seek, now);
        const switching = progress !== frame.position;
        seekOpacity = switching ? 1 : frame.opacity;
        if (switching) seek.started = now - 180;
        progress = target = frame.position;
        writeScroll(progress);
        if (frame.done && !switching) seek = null;
      } else if (flight && !reduced.matches) {
        progress = flightPosition(flight, now);
        target = progress;
        writeScroll(progress);
        if (now >= flight.started + flight.duration) {
          flight = null;
        }
      } else {
        if (flight) { target = flight.to; flight = null; }
        progress = reduced.matches ? target : damp(progress, target, delta);
        if (Math.abs(target - progress) < 0.00005) progress = target;
      }
      const frame = journeyAt(progress, reduced.matches);
      stage.dataset.phase = frame.timeline.phase.kind;
      stage.dataset.cityBlend = frame.timeline.blend.toFixed(4);
      stage.dataset.position = progress.toFixed(6);
      stage.style.setProperty("--seek-opacity", seekOpacity.toFixed(4));
      const stopId = frame.timeline.phase.kind === "intro" ? "intro" : frame.earth.overview > 0 ? "earth" : places[frame.earth.active].id;
      stage.dataset.stop = stopId;
      if (stopId !== announcedStop) {
        announcedStop = stopId;
        document.documentElement.dataset.journeyStop = stopId;
        window.dispatchEvent(new CustomEvent(JOURNEY_STOP_EVENT, { detail: stopId }));
        const index = STATIONS.findIndex(station => station.id === stopId);
        const last = index === STATIONS.length - 1;
        nextLabel.textContent = last ? "Next station?" : STATIONS[index + 1].label;
        nextButton.dataset.last = String(last);
      }
      stage.dataset.city = frame.timeline.city?.id ?? "";
      stage.style.setProperty("--identity-opacity", frame.identity.toFixed(4));
      stage.style.setProperty("--prompt-opacity", frame.prompt.toFixed(4));
      stage.style.setProperty("--logo-opacity", frame.logo.toFixed(4));
      stage.style.setProperty("--field-opacity", frame.field.toFixed(4));
      pattern.update({ seconds: now / 1000, dt: delta, opacity: frame.field, warp: frame.warp, reduced: reduced.matches });
      stage.style.setProperty("--earth-opacity", frame.earth.visible.toFixed(4));
      stage.style.setProperty("--city-opacity", String(Number(frame.timeline.passage?.scene === "city")));
      stage.style.setProperty("--passage-opacity", (frame.timeline.passage?.cover ?? 0).toFixed(4));
      stage.style.setProperty("--earth-intro", `${frame.earth.visible * frame.earth.overview * (1 - (frame.timeline.passage?.cover ?? 0))}`);
      stage.style.setProperty("--shade-opacity", `${frame.earth.navigation * (1 - frame.earth.overview) * (1 - (frame.timeline.passage?.cover ?? 0))}`);
      stage.style.setProperty("--nav-opacity", frame.earth.navigation.toFixed(4));
      display.inert = frame.identity < 0.01;
      display.setAttribute("aria-hidden", String(frame.identity < 0.01));
      chapters.forEach((chapter,index)=>{
        const opacity = index === frame.earth.active ? frame.earth.text : 0;
        // Each line of the chapter staggers in and out from this single value (see .earth-chapter in CSS).
        chapter.style.setProperty("--reveal", opacity.toFixed(4));
        chapter.style.visibility = opacity > 0 ? "visible" : "hidden";
        chapter.inert = opacity < 0.5;
        chapter.setAttribute("aria-hidden", String(opacity < 0.5));
      });
      navigation.forEach(link=>{
        link.setAttribute("aria-current",link.hash===`#${stopId}`?"step":"false");
        link.tabIndex=frame.earth.navigation>0.5?0:-1;
      });
      tourControls.forEach(control=>{
        control.inert = frame.earth.navigation < 0.5;
        control.setAttribute("aria-hidden", String(frame.earth.navigation < 0.5));
      });
      stage.dataset.travelling = String(travelling);
      nextButton.setAttribute("aria-disabled", String(travelling));
      backButton.setAttribute("aria-disabled", String(travelling));
      // Full frame rate while anything moves, streamers included; 30 fps while resting on a scene.
      if (travelling || progress !== target || frame.field > 0 || now - lastRender >= 1000 / 30) {
        scene?.render(frame, now / 1000, reduced.matches);
        lastRender = now;
      }
    }
    measure(); progress = target;
    const initialDestination = anchorProgress(location.hash.slice(1));
    if (initialDestination !== undefined) {
      progress = target = Math.max(floor, initialDestination);
      writeScroll(progress);
    } else if (floor > 0) writeScroll(progress);
    function onStepRequest(event: Event) { step(Number((event as CustomEvent<number>).detail) || 1); }
    window.addEventListener(JOURNEY_STEP_EVENT, onStepRequest);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onVisibility);
    reduced.addEventListener("change", onMotionPreference);
    stepped.addEventListener("change", measure);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    document.addEventListener("click", onNavigate);
    const observer = new ResizeObserver(measure); observer.observe(section);
    raf = requestAnimationFrame(draw);
    import("./create-descent").then(({ createDescent }) => {
      if (disposed || !host.current) return;
      scene = createDescent(host.current, () => {
        stage.dataset.renderer = "fallback";
        scene?.dispose(); scene = null;
      });
      scene.render(journeyAt(progress, reduced.matches), performance.now() / 1000, reduced.matches);
      stage.dataset.renderer = "webgl";
    }).catch(() => {
      stage.dataset.renderer = "fallback";
    });
    return () => {
      disposed = true; cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", measure);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener(JOURNEY_STEP_EVENT, onStepRequest);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVisibility);
      reduced.removeEventListener("change", onMotionPreference);
      stepped.removeEventListener("change", measure);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      document.removeEventListener("click", onNavigate);
      delete document.documentElement.dataset.journeyStop;
      observer.disconnect(); scene?.dispose(); pattern.dispose();
    };
  }, [floor]);

  return (
    <main className="descent-journey" ref={journey} data-cards={withoutCover || undefined} style={{
      "--journey-height": `${(JOURNEY.totalH + 1) * 100}svh`,
      "--journey-reduced-height": `${(JOURNEY.totalH / 2 + 1) * 100}svh`,
    } as CSSProperties}>
      <div className="descent-viewport" ref={viewport} data-renderer="fallback" data-phase="intro">
        <canvas className="intro-pattern" ref={backdrop} aria-hidden="true" />
        <div className="descent-canvas" ref={host} />
        <svg className="intro-logo" viewBox={`0 0 ${LOGO.viewBox} ${LOGO.viewBox}`} aria-hidden="true">{LOGO.paths.map(d => <path key={d} d={d} />)}</svg>
        <div className="intro-identity" ref={identity}>
          <div className="intro-meta" aria-hidden="true">
            <p><span>Portfolio</span><span>©{new Date().getFullYear()}</span></p>
            <p><span>{site.coordinates}</span><span>{site.location}</span></p>
          </div>
          <div className="intro-lead">
            <p className="intro-statement">{site.statement.map(line => <span key={line}>{line}</span>)}</p>
            <a className="scroll-invitation" href="#earth" data-journey-step="1"><span className="scroll-stem" aria-hidden="true" /><span className="invitation-scroll">Scroll to start the journey</span><span className="invitation-tap">Tap to start the journey</span></a>
          </div>
          <h1 className="intro-name"><span>Carlos</span> <span>Mata<i aria-hidden="true">.</i></span></h1>
        </div>
        <div className="fallback-earth" aria-hidden="true" />
        <div className="fallback-city" aria-hidden="true">
          <div className="fallback-city-cloud fallback-city-cloud-back" />
          <div className="fallback-city-arch" />
          <div className="fallback-city-cloud fallback-city-cloud-front" />
          <div className="fallback-city-cloud fallback-city-cloud-near" />
        </div>
        <div className="fallback-granada" aria-hidden="true" />
        <div className="fallback-brno" aria-hidden="true" />
        <div className="fallback-munich" aria-hidden="true" />
        <div className="fallback-madrid" aria-hidden="true" />
        <div className="earth-shade" aria-hidden="true" />
        <p className="earth-intro" aria-hidden="true">A few places that made me.</p>
        <div className="fallback-passage" aria-hidden="true" />
        <div className="earth-story" ref={story}>
          {places.map((place,index)=>(
            <section className="earth-chapter" key={place.id} aria-labelledby={`${place.id}-title`} aria-hidden="true" inert style={{ "--place-accent": place.accent } as CSSProperties}>
              <div className="chapter-route">
                <span className="chapter-index">{String(index+1).padStart(2,"0")}<span> / {String(places.length).padStart(2,"0")}</span></span>
                <span className="chapter-track" aria-hidden="true">
                  {places.map((stop,stopIndex)=><i key={stop.id} data-state={stopIndex<index?"past":stopIndex===index?"here":"ahead"} />)}
                  <i data-state="unknown" />
                </span>
                <span className="chapter-kicker">{place.chapter}</span>
              </div>
              <p className="chapter-place"><b>{place.code}</b>{place.region} · {place.country}</p>
              <h2 id={`${place.id}-title`}>{place.city}<span>.</span></h2>
              <p className="chapter-period">{place.period}<span>{place.type}</span><span className="chapter-coordinates">{place.coordinates}</span></p>
              <h3>{place.title}</h3>
              <div className="chapter-story">{place.story.map(paragraph=><p key={paragraph}>{paragraph}</p>)}</div>
              <dl className="chapter-facts">
                {place.facts.map(fact=><div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}
              </dl>
              {index===places.length-1 && <Link className="chapter-link" href="/next-station">Next station <span aria-hidden="true">?</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9.5M8.5 3.5 13 8l-4.5 4.5" /></svg></Link>}
            </section>
          ))}
        </div>
        <nav className="journey-nav" aria-label="Places along the way" inert aria-hidden="true">
          <a href="#earth" tabIndex={-1}><span className="journey-dot" aria-hidden="true" /><span>Earth</span></a>
          {places.map(place=><a key={place.id} href={`#${place.id}`} tabIndex={-1}><span className="journey-dot" aria-hidden="true" /><span>{place.city}</span></a>)}
          <Link className="journey-next" href="/next-station" tabIndex={-1} aria-label="Next station"><span className="journey-dot" aria-hidden="true" /><span aria-hidden="true">?</span></Link>
        </nav>
        <div className="station-controls" inert aria-hidden="true">
          <button type="button" className="station-back" data-journey-step="-1" aria-label="Previous station">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg>
          </button>
          <button type="button" className="station-next" data-journey-step="1">
            <span className="station-next-kicker">Go to the next station</span>
            <span className="station-next-name">Earth</span>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9.5M8.5 3.5 13 8l-4.5 4.5" /></svg>
          </button>
        </div>
        <div className="earth-footer" inert aria-hidden="true"><span>SCROLL TO TRAVEL</span><a href="/textures/earth/ATTRIBUTION.md" target="_blank" rel="noopener noreferrer">Earth imagery · Solar System Scope</a></div>
        <div className="scene-vignette" aria-hidden="true" />        <div className="journey-seek" aria-hidden="true" />
      </div>
      <div className="arrival-anchor" id="earth" style={{top:`calc((100% - 100svh) * ${EARTH_STOP})`}} aria-hidden="true" />
      {places.map((place,index)=><div key={place.id} className="arrival-anchor" id={place.id} style={{top:`calc((100% - 100svh) * ${stopProgress(index)})`}} aria-hidden="true" />)}
      <noscript><style>{`.descent-viewport{display:none}.descent-journey{height:auto!important}.noscript-story{padding:8vw;max-width:800px}.noscript-story section{margin:60px 0}`}</style><div className="noscript-story"><h1>Carlos Mata</h1>{places.map(place=><section key={place.id}><h2>{place.city} · {place.country}</h2><p>{place.period}</p><p>{place.description}</p></section>)}<a href={site.links.linkedin}>LinkedIn ↗</a></div></noscript>
    </main>
  );
}
