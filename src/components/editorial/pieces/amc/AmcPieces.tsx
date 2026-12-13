"use client";

// Pieces of the architecture studio's site rebuilt for this page from its own code: the drawing sheet with
// its construction lines, the picture that arrives as an ink drawing (the site's WebGL shader), the wordmark
// and the hand-drawn footer that trembles.

import { useMotionValue } from "framer-motion";
import { useEffect, useState } from "react";
import { prefersReducedMotion, useInView } from "../useInView";
import { AMC_LOGO_PATHS, AMC_LOGO_VIEWBOX } from "./logo-paths";
import Plate from "./Plate";

const IMG = "/images/work/andres-mata-arquitectura";

/* ── The sheet: two construction lines, hairlines, and a headline that rises from its mask ── */

export function AmcSheet() {
  const [wrap, inView] = useInView<HTMLDivElement>(0.4);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (!inView || prefersReducedMotion()) return;
    const timer = window.setInterval(() => setRun(value => value + 1), 6500);
    return () => window.clearInterval(timer);
  }, [inView]);
  return (
    <div className="am am-sheet" ref={wrap} key={run} data-on={inView}>
      <i className="am-v" style={{ left: "25%" }} /><i className="am-v" style={{ left: "62.5%" }} />
      <i className="am-h" style={{ top: "18%" }} /><i className="am-h" style={{ top: "82%" }} />
      <span className="am-cap" style={{ left: "3%", top: "21%" }}>Lám. 01 Trazo</span>
      <p className="am-head" style={{ left: "27%", top: "26%" }}><span><b>Arquitectura</b></span></p>
      <p className="am-head" style={{ left: "64.5%", top: "52%" }}><span><b style={{ animationDelay: ".25s" }}>que nace</b></span><span><b style={{ animationDelay: ".4s" }}>del <em>lugar.</em></b></span></p>
      <span className="am-cap" style={{ left: "3%", top: "85%" }}>Estudio de arquitectura · Granada, desde 1993</span>
    </div>
  );
}

/* ── "Dibujo": the photograph arrives as an ink drawing and is filled in; under the cursor it turns back into drawing ── */

export function AmcDrawing() {
  const [wrap, inView] = useInView<HTMLDivElement>(0.35);
  const progress = useMotionValue(0);
  useEffect(() => {
    if (!inView) return;
    if (prefersReducedMotion()) return void progress.set(1);
    let raf = 0;
    const start = performance.now();
    const CYCLE = 11000;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const t = ((now - start) % CYCLE) / CYCLE;
      // Draw, fill in, rest as a photograph, and go back to the drawing.
      const open = t < 0.12 ? 0 : t < 0.42 ? (t - 0.12) / 0.3 : t < 0.9 ? 1 : 1 - (t - 0.9) / 0.1;
      progress.set(open * open * (3 - 2 * open));
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [inView, progress]);
  return (
    <div className="am am-drawing" ref={wrap}>
      <Plate src={`${IMG}/house.webp`} alt="A holiday home in Nigüelas, Granada, by the studio: it arrives as an ink drawing and fills in as a photograph" progress={progress} className="am-plate" />
    </div>
  );
}

/* ── The wordmark ── */

export function AmcLogo() {
  return (
    <div className="am am-logo">
      <svg viewBox={AMC_LOGO_VIEWBOX} role="img" aria-label="Andrés Mata · Arquitectura" fill="currentColor" fillRule="evenodd">
        {AMC_LOGO_PATHS.map(d => <path key={d} d={d} />)}
      </svg>
    </div>
  );
}

/* ── The footer: four redrawings of the same ink sketch shown in turn, so the lines tremble and the figures walk ── */

const FRAMES = [1, 2, 3, 4].map(n => `${IMG}/footer/casa-${n}.webp`);

export function AmcBoil() {
  const [wrap, inView] = useInView<HTMLDivElement>(0.3);
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    if (!inView || prefersReducedMotion()) return;
    const timer = window.setInterval(() => setFrame(value => (value + 1) % FRAMES.length), 170);
    return () => window.clearInterval(timer);
  }, [inView]);
  return (
    <div className="am am-boil" ref={wrap} role="img" aria-label="Ink sketch of a house with a glazed pavilion, two trees and two people walking">
      <div>{FRAMES.map((src, index) => <img key={src} src={src} alt="" decoding="async" style={{ visibility: index === frame ? "visible" : "hidden" }} />)}</div>
    </div>
  );
}

/* ── Type: a light serif for what is said, one or two words in red earth ── */

export function AmcType() {
  return (
    <div className="am am-type">
      <strong>Del primer croquis a la última <em>piedra.</em></strong>
      <p><span>Source Serif 4 Light</span><span>Geist</span></p>
    </div>
  );
}
