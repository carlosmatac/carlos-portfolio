"use client";

// Pieces of aksum.ai rebuilt for this page from the site's own code: the wordmark
// that collapses into a square, the button that fills with squares, the port that
// dissolves, and the isometric drawings. Nothing here is a screenshot.

import { memo, useEffect, useRef } from "react";
import { prefersReducedMotion, useInView } from "../useInView";
import { buildMap } from "./iso-map";
import { STEP_MS, attachMap } from "./iso-map-engine";
import { buildPillar } from "./iso-pillars";
import "./iso.css";

const IMG = "/images/work/aksum";
const PAPER = "#F3F2EE";

const hash = (x: number, y: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
/** Integer hash, same result everywhere. */
const pix = (x: number, y: number) => {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const clamp = (v: number) => Math.max(0, Math.min(1, v));

/* ── The wordmark: a front of loose squares eats it down to one square, which then rebuilds the name ── */

const RATIO = 612 / 137;
const ROWS = 10;
const COLS = Math.round(ROWS * RATIO);
const S = 3;
const BAND = 9;
const CYCLE = 7;

export function AksumLogo() {
  const [wrap, inView] = useInView<HTMLDivElement>();
  const mark = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!inView || prefersReducedMotion()) return;
    const cv = canvas.current!;
    const el = mark.current!;
    const still = el.querySelector("img")!;
    const ctx = cv.getContext("2d")!;
    const cells: [number, number, number][] = [];
    const on = new Set<number>();
    const src = new window.Image();
    src.src = `${IMG}/aksum-black.png`;
    src.onload = () => {
      const k = 4;
      const c = document.createElement("canvas");
      c.width = COLS * k;
      c.height = ROWS * k;
      const x = c.getContext("2d", { willReadFrequently: true })!;
      x.drawImage(src, 0, 0, c.width, c.height);
      const d = x.getImageData(0, 0, c.width, c.height).data;
      for (let r = 0; r < ROWS; r++)
        for (let q = 0; q < COLS; q++) {
          let s = 0;
          for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) s += d[((r * k + j) * c.width + q * k + i) * 4 + 3];
          if (s / (k * k) > 120) {
            cells.push([q, r, hash(q, r)]);
            on.add(r * COLS + q);
          }
        }
    };
    let raf = 0;
    let last = 0;
    const t0 = performance.now();
    const r0 = Math.round((ROWS - S) / 2);
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - last < 40 || !cells.length) return;
      last = now;
      const t = (now - t0) / 1000 - 0.9;
      const u = t < 0 ? 0 : (t % CYCLE) / CYCLE;
      let p = 0;
      const a = 2.0 / CYCLE, hold = 1.3 / CYCLE, b = 2.4 / CYCLE;
      if (t >= 0) {
        if (u < a) p = u / a;
        else if (u < a + hold) p = 1;
        else if (u < a + hold + b) p = 1 - (u - a - hold) / b;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const W = Math.round(el.clientWidth * dpr);
      const H = Math.round(el.clientHeight * dpr);
      if (cv.width !== W || cv.height !== H) {
        cv.width = W;
        cv.height = H;
      }
      ctx.clearRect(0, 0, W, H);
      if (p <= 0) return void (still.style.opacity = "1");
      const ink = "#151513";
      const acc = "#1E5A45";
      const cw = W / COLS;
      const ch = H / ROWS;
      const gap = Math.max(0.5, cw * 0.1);
      const sq = (q: number, r: number, alpha: number, col: string) => {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = col;
        ctx.fillRect(q * cw, r * ch, cw - gap, ch - gap);
      };
      const e = p * p * (3 - 2 * p);
      const f = COLS + BAND - (COLS + BAND * 2) * e;
      const k = clamp(p / 0.08);
      still.style.opacity = String(1 - k);
      const tick = Math.floor(t * 7);
      for (const [q, r, h] of cells) {
        if (q < S && r >= r0 && r < r0 + S) continue;
        if (q + BAND * (h - 0.5) < f) sq(q, r, k, ink);
      }
      for (let r = 0; r < ROWS; r++)
        for (let q = Math.max(S, Math.floor(f - BAND)); q < Math.min(COLS, f + BAND); q++) {
          const d = Math.abs(q - f) / BAND;
          const n = hash(q * 1.7 + tick * 0.13, r * 2.3 - tick * 0.07);
          if (n > 0.72 + 0.28 * d) sq(q, r, k * (1 - d) * 0.9, n > 0.95 ? acc : ink);
        }
      if (f < S + 3) {
        const g = 0.5 + 0.5 * Math.sin(t * 3.2);
        for (let r = r0 - 2; r < r0 + S + 2; r++)
          for (let q = 0; q < S + 5; q++) {
            if (q < S && r >= r0 && r < r0 + S) continue;
            const n = hash(q + Math.floor(t * 4) * 0.31, r);
            const d = Math.hypot(q - S / 2, r - ROWS / 2) / 6;
            if (n > 0.62 + 0.5 * d - 0.12 * g) sq(q, r, 0.85, n > 0.9 ? ink : acc);
          }
      }
      const fill = clamp((S + BAND * 1.2 - f) / (BAND * 1.2));
      for (let r = r0; r < r0 + S; r++)
        for (let q = 0; q < S; q++) {
          if (fill >= 1 || hash(q + 9, r + 3) < fill) sq(q, r, 1, acc);
          else if (on.has(r * COLS + q)) sq(q, r, k, ink);
        }
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      still.style.opacity = "1";
      ctx.clearRect(0, 0, cv.width, cv.height);
    };
  }, [inView]);

  return (
    <div ref={wrap} className="ak ak-logo">
      <span ref={mark} style={{ aspectRatio: RATIO }}>
        <img src={`${IMG}/aksum-black.png`} alt="The Aksum wordmark" />
        <canvas ref={canvas} aria-hidden="true" />
      </span>
    </div>
  );
}

/* ── The button: squares sweep across it on hover. Left alone, it shows itself off ── */

export function AksumButton() {
  const [wrap, inView] = useInView<HTMLDivElement>(0.5);
  const canvas = useRef<HTMLCanvasElement>(null);
  const button = useRef<HTMLSpanElement>(null);
  const state = useRef({ p: 0, target: 0, raf: 0, held: false });

  const run = () => {
    const s = state.current;
    if (s.raf) return;
    const step = () => {
      const cv = canvas.current;
      const el = button.current;
      if (!cv || !el) return void (s.raf = 0);
      s.p += (s.target - s.p) * 0.14;
      if (Math.abs(s.target - s.p) < 0.004) s.p = s.target;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = Math.round(cv.clientWidth * dpr);
      const H = Math.round(cv.clientHeight * dpr);
      if (cv.width !== W || cv.height !== H) {
        cv.width = W;
        cv.height = H;
      }
      const ctx = cv.getContext("2d")!;
      const c = 8 * dpr;
      const cols = Math.ceil(W / c);
      const rows = Math.ceil(H / c);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#1E5A45";
      for (let r = 0; r < rows; r++)
        for (let q = 0; q < cols; q++) if (s.p * 1.25 > 0.1 + 0.75 * (q / cols) + 0.25 * pix(q, r)) ctx.fillRect(q * c, r * c, c + 1, c + 1);
      el.style.color = s.p > 0.5 ? "#fff" : "";
      s.raf = s.p === s.target ? 0 : requestAnimationFrame(step);
    };
    s.raf = requestAnimationFrame(step);
  };
  const set = (v: number) => {
    state.current.target = v;
    run();
  };

  useEffect(() => {
    if (!inView || prefersReducedMotion()) return;
    const id = setInterval(() => {
      if (!state.current.held) set(state.current.target ? 0 : 1);
    }, 1700);
    return () => {
      clearInterval(id);
      cancelAnimationFrame(state.current.raf);
      state.current.raf = 0;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  return (
    <div ref={wrap} className="ak ak-button">
      <span
        ref={button}
        className="ak-btn"
        onPointerEnter={() => { state.current.held = true; set(1); }}
        onPointerLeave={() => { state.current.held = false; set(0); }}
      >
        <canvas ref={canvas} aria-hidden="true" />
        <b>Request demo</b>
      </span>
    </div>
  );
}

/* ── The hero: the painted port breaks into squares at its lower edge and under the cursor ── */

export function AksumHero() {
  const [wrap, inView] = useInView<HTMLDivElement>(0.2);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!inView) return;
    const el = wrap.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const small = document.createElement("canvas");
    const sctx = small.getContext("2d", { willReadFrequently: true })!;
    const img = new window.Image();
    img.src = `${IMG}/port.webp`;
    const heat = new Map<number, number>();
    const still = prefersReducedMotion();
    let raf = 0;
    let last = 0;
    let tick = 0;
    let cell = 10;

    const draw = (now: number) => {
      raf = still ? 0 : requestAnimationFrame(draw);
      if (now - last < 50) return;
      last = now;
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h || !img.complete || !img.naturalWidth) return;
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
      }
      cell = Math.max(6, Math.round(w / 90));
      const cols = Math.ceil(w / cell);
      const rows = Math.ceil(h / cell);
      small.width = cols;
      small.height = rows;
      const k = Math.max((cols * cell) / img.naturalWidth, (rows * cell) / img.naturalHeight);
      const cw = (cols * cell) / k;
      const chh = (rows * cell) / k;
      sctx.drawImage(img, (img.naturalWidth - cw) / 2, (img.naturalHeight - chh) / 2, cw, chh, 0, 0, cols, rows);
      const d = sctx.getImageData(0, 0, cols, rows).data;
      ctx.clearRect(0, 0, w, h);
      const drift = Math.floor(now / 900);
      for (let y = 0; y < rows; y++) {
        const t = y / (rows - 1);
        const p = Math.max(0, (t - 0.55) / 0.35);
        const q = Math.max(0, (t - 0.8) / 0.2) ** 1.5;
        if (p <= 0) continue;
        for (let x = 0; x < cols; x++) {
          const r = hash(x, y);
          const r2 = hash(x + 31, y + 17 + (hash(x, y + 5) > 0.93 ? drift : 0));
          if (r2 < q) ctx.fillStyle = PAPER;
          else if (r < p) {
            const i = (y * cols + x) * 4;
            ctx.fillStyle = `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`;
          } else continue;
          ctx.fillRect(x * cell, y * cell, cell, cell);
        }
      }
      for (const [key, v] of heat) {
        const q = key % 4096;
        const r = Math.floor(key / 4096);
        const i = (r * cols + q) * 4;
        if (q < cols && r < rows) {
          ctx.globalAlpha = Math.min(1, v * 1.4);
          ctx.fillStyle = pix(q, r) > 0.9 ? PAPER : `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`;
          ctx.fillRect(q * cell, r * cell, cell, cell);
        }
        if (v - 0.05 <= 0) heat.delete(key);
        else heat.set(key, v - 0.05);
      }
      ctx.globalAlpha = 1;
    };
    const move = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect();
      const q0 = Math.floor((e.clientX - b.left) / cell);
      const r0 = Math.floor((e.clientY - b.top) / cell);
      tick++;
      for (let r = r0 - 3; r <= r0 + 3; r++)
        for (let q = q0 - 3; q <= q0 + 3; q++) {
          const dist = Math.hypot(q - q0, r - r0);
          if (q >= 0 && r >= 0 && dist < 3.4 && pix(q + tick, r) > dist / 4.2) heat.set(r * 4096 + q, 1);
        }
    };
    img.onload = () => draw(performance.now() + 100);
    raf = requestAnimationFrame(draw);
    el.addEventListener("pointermove", move);
    return () => {
      el.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  return (
    <div ref={wrap} className="ak ak-hero">
      <img src={`${IMG}/port.webp`} alt="" />
      <i aria-hidden="true" />
      <canvas ref={canvas} aria-hidden="true" />
      <div className="ak-hero-copy">
        <span>[ Internal knowledge platform ]</span>
        <strong>What your organisation knows, <em>finally put to work</em></strong>
      </div>
    </div>
  );
}

/* ── The map, drawn in code: an interview goes in, entities and relations come out, a question lights the answer ── */

const MAP = buildMap("p", false);
const MapSvg = memo(function MapSvg({ svgRef }: { svgRef: React.RefObject<SVGSVGElement | null> }) {
  return <svg ref={svgRef} viewBox="-372 -410 744 648" className="iso-scene iso-map" aria-hidden dangerouslySetInnerHTML={{ __html: MAP.html }} />;
});

export function AksumMap() {
  const [wrap, inView] = useInView<HTMLDivElement>(0.35);
  const svg = useRef<SVGSVGElement>(null);
  const engine = useRef<ReturnType<typeof attachMap>>(null);

  useEffect(() => {
    if (!svg.current) return;
    engine.current = attachMap(svg.current, MAP, { bubble: true, reduce: prefersReducedMotion() });
    return () => engine.current?.stop();
  }, []);

  useEffect(() => {
    const e = engine.current;
    if (!inView || !e) return;
    if (prefersReducedMotion()) return void e.rest();
    let timer: ReturnType<typeof setTimeout>;
    const run = (i: number) => {
      e.go(i);
      timer = setTimeout(() => run((i + 1) % 4), STEP_MS[i] + (i === 3 ? 2400 : 0));
    };
    run(0);
    return () => {
      clearTimeout(timer);
      e.stop();
    };
  }, [inView]);

  return (
    <div ref={wrap} className="ak ak-map" role="img" aria-label="The Aksum map: an interview becomes people, companies and topics, and a question lights up the path to its answer">
      <MapSvg svgRef={svg} />
    </div>
  );
}

/* ── Capture, prepare, activate: the three capabilities as isometric objects ── */

const GLYPHS = [0, 1, 2].map(buildPillar);
const LABELS = ["Capture", "Prepare", "Activate"];

export function AksumPillars() {
  return (
    <div className="ak ak-pillars">
      {GLYPHS.map((html, i) => (
        <div key={LABELS[i]}>
          <svg viewBox="-165 -128 330 244" className="iso-scene" role="img" aria-label={LABELS[i]} dangerouslySetInnerHTML={{ __html: html }} />
          <span>0{i + 1} · {LABELS[i]}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Colour and type ── */

const SWATCHES = [
  ["Paper", "#F3F2EE"], ["Band", "#E9E6DC"], ["Highland green", "#1E5A45"], ["Deep", "#0F2A24"], ["Ochre", "#EDBE72"], ["Ink", "#151513"],
];

export function AksumPalette() {
  return (
    <div className="ak ak-palette">
      <ul>
        {SWATCHES.map(([name, hex]) => (
          <li key={hex}><i style={{ background: hex }} /><span>{name}</span><span>{hex}</span></li>
        ))}
      </ul>
    </div>
  );
}

export function AksumType() {
  return (
    <div className="ak ak-type">
      <strong>Knowledge, <em>put to work</em></strong>
      <p><span>Hedvig Letters Serif</span><span>Geist</span><span>Geist Mono</span></p>
    </div>
  );
}
