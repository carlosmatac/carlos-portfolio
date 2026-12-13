"use client";

// Pieces of algoreto.com rebuilt for this page from the site's own code: the hero film cut into
// revolving strips, the title whose letters gain weight near the cursor, the spinning badge,
// the slogan poster, the signature and the footer film seen through filters written by hand.

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { prefersReducedMotion, useInView } from "../useInView";
import { LOGO_PATH, LOGO_VIEWBOX, SYMBOL_PATH, SYMBOL_VIEWBOX } from "./brand-paths";

/* ── The hero: the film is cut into strips, and each strip is a revolving door with a discipline behind it ── */

const WORDS = ["Web design", "Branding", "Video", "Art direction", "Launch films", "Digital products", "Motion", "Explainers"];

export function AlgoStrips() {
  const [host, inView] = useInView<HTMLDivElement>(0.2);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = host.current, video = videoRef.current;
    if (!el || !video || !inView || prefersReducedMotion()) return;
    const strips = [...el.querySelectorAll<HTMLElement>(".al-strip")];
    const canvases = strips.map(strip => strip.querySelector("canvas")!);
    const contexts = canvases.map(canvas => canvas.getContext("2d"));
    let frame = 0, lastTouch = performance.now() - 2500, auto = -1, autoAt = performance.now() + 1200;
    const size = () => canvases.forEach(canvas => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2), box = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(box.width * ratio));
      canvas.height = Math.max(1, Math.round(box.height * ratio));
    });
    const paint = (now: number) => {
      frame = requestAnimationFrame(paint);
      if (video.readyState < 2 || !video.videoWidth) return;
      el.dataset.live = "true";
      const scale = Math.max(el.clientWidth / video.videoWidth, el.clientHeight / video.videoHeight);
      const offsetX = (video.videoWidth * scale - el.clientWidth) / 2, offsetY = (video.videoHeight * scale - el.clientHeight) / 2;
      strips.forEach((strip, index) => {
        const context = contexts[index], canvas = canvases[index];
        if (!context || !strip.offsetWidth) return;
        context.drawImage(video, (strip.offsetLeft + offsetX) / scale, offsetY / scale, strip.offsetWidth / scale, el.clientHeight / scale, 0, 0, canvas.width, canvas.height);
      });
      // Left alone, one strip at random turns round for a moment.
      if (now - lastTouch > 3000 && now > autoAt) {
        if (auto >= 0) strips[auto].dataset.flip = "false";
        const shown = strips.filter(strip => strip.offsetWidth > 0);
        auto = strips.indexOf(shown[Math.floor(Math.random() * shown.length)]);
        strips[auto].dataset.flip = "true";
        autoAt = now + 1900;
      }
    };
    const reset = () => { if (auto >= 0) strips[auto].dataset.flip = "false"; auto = -1; lastTouch = performance.now(); };
    const cleanups = strips.map(strip => {
      const enter = (event: PointerEvent) => { if (event.pointerType !== "mouse") return; reset(); strip.dataset.flip = "true"; };
      const leave = (event: PointerEvent) => { if (event.pointerType !== "mouse") return; lastTouch = performance.now(); strip.dataset.flip = "false"; };
      const tap = () => { if (window.matchMedia("(hover: hover)").matches) return; reset(); strip.dataset.flip = strip.dataset.flip === "true" ? "false" : "true"; };
      strip.addEventListener("pointerenter", enter); strip.addEventListener("pointerleave", leave); strip.addEventListener("click", tap);
      return () => { strip.removeEventListener("pointerenter", enter); strip.removeEventListener("pointerleave", leave); strip.removeEventListener("click", tap); };
    });
    video.play().catch(() => {});
    size();
    window.addEventListener("resize", size);
    frame = requestAnimationFrame(paint);
    return () => {
      cleanups.forEach(cleanup => cleanup());
      window.removeEventListener("resize", size);
      cancelAnimationFrame(frame);
      video.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  return (
    <div className="al al-hero">
      <div className="al-strips" ref={host}>
        <video ref={videoRef} src="/videos/algoreto-hero.mp4" poster="/images/work/algoreto/hero.webp" muted loop playsInline preload="none" tabIndex={-1} aria-hidden="true" />
        <div className="al-strips-row" aria-hidden="true">
          {WORDS.map((word, index) => (
            <div className="al-strip" key={word} data-tone={index % 2}>
              <div className="al-strip-door">
                <canvas className="al-strip-face" />
                <div className="al-strip-face al-strip-back" style={{ "--n": word.length } as CSSProperties}><span>{word}</span></div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <p className="al-slogan">Made to be <span>noticed.</span></p>
    </div>
  );
}

/* ── The title: every letter changes weight with its distance to the cursor ── */

const TITLE = "Made to be noticed.";

export function AlgoTitle() {
  const [wrap, inView] = useInView<HTMLDivElement>(0.4);
  useEffect(() => {
    const el = wrap.current;
    if (!el || !inView || prefersReducedMotion()) return;
    const letters = [...el.querySelectorAll<HTMLElement>("i")];
    let raf = 0, pointer: { x: number; y: number } | null = null, left = 0;
    const move = (event: PointerEvent) => { pointer = { x: event.clientX, y: event.clientY }; };
    const leave = () => { pointer = null; left = performance.now(); };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const box = el.getBoundingClientRect();
      // With no cursor over it, an invisible one sweeps across so the effect still shows.
      const ghost = now - left > 600;
      const x = pointer?.x ?? (ghost ? box.left + box.width * (0.5 + 0.48 * Math.sin(now / 1100)) : -9999);
      const y = pointer?.y ?? box.top + box.height / 2;
      const reach = box.width * 0.24;
      for (const letter of letters) {
        const b = letter.getBoundingClientRect();
        const near = Math.max(0, 1 - Math.hypot(b.left + b.width / 2 - x, b.top + b.height / 2 - y) / reach);
        letter.style.fontVariationSettings = `"wght" ${Math.round(300 + 500 * near * near)}`;
      }
    };
    el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
    raf = requestAnimationFrame(frame);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); cancelAnimationFrame(raf); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);
  return (
    <div className="al al-title" ref={wrap}>
      <p aria-label={TITLE}>{Array.from(TITLE).map((char, index) => <i key={index} aria-hidden="true" data-lime={index > 10 || undefined}>{char === " " ? " " : char}</i>)}</p>
    </div>
  );
}

/* ── The badge: a lime circle with its call to action going round an arrow ── */

export function AlgoBadge() {
  return (
    <div className="al al-badge">
      <span className="al-spin">
        <svg className="al-spin-text" viewBox="0 0 200 200" aria-hidden="true">
          <defs><path id="al-spin-circle" d="M100 100 m-76 0 a76 76 0 1 1 152 0 a76 76 0 1 1 -152 0" /></defs>
          <text><textPath href="#al-spin-circle" textLength="468">Start a project ✦ Start a project ✦</textPath></text>
        </svg>
        <svg className="al-spin-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
      </span>
    </div>
  );
}

/* ── The slogan poster: three words that rise in turn, and three rings cut by the edge ── */

export function AlgoSlogan() {
  const [wrap, inView] = useInView<HTMLDivElement>(0.5);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (!inView || prefersReducedMotion()) return;
    const timer = window.setInterval(() => setRun(value => value + 1), 5200);
    return () => window.clearInterval(timer);
  }, [inView]);
  return (
    <div className="al al-poster" ref={wrap} data-on={inView}>
      <p key={run} aria-label="build. learn. repeat.">
        {["build.", "learn.", "repeat."].map((word, index) => <span key={word}><b style={{ animationDelay: `${0.25 + index * 0.45}s` }}>{word}</b></span>)}
      </p>
      <svg viewBox="0 0 570 265" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
        <g transform="translate(530 141)"><circle r="160" /><circle r="112" /><circle r="64" /></g>
      </svg>
    </div>
  );
}

/* ── The signature: the symbol and the hand-drawn lettering, and the name in outline with a light crossing it ── */

export function AlgoLogo() {
  return (
    <div className="al al-logo">
      <svg className="al-logo-symbol" viewBox={SYMBOL_VIEWBOX} role="img" aria-label="The algoreto symbol"><path d={SYMBOL_PATH} fillRule="evenodd" /></svg>
      <svg className="al-logo-word" viewBox={LOGO_VIEWBOX} role="img" aria-label="The algoreto logo"><path d={LOGO_PATH} fillRule="evenodd" /></svg>
      <svg className="al-logo-outline" viewBox={LOGO_VIEWBOX} aria-hidden="true"><path d={LOGO_PATH} pathLength={400} /></svg>
    </div>
  );
}

/* ── The footer film, never shown as it is: four filters written by hand take turns ── */

const FILTERS = ["pixel", "ascii", "dots", "crt"] as const;
type Fx = (typeof FILTERS)[number];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
const RAMP: [number, number, number][] = [[2, 13, 6], [6, 24, 13], [16, 52, 20], [48, 104, 24], [112, 176, 32], [195, 251, 44]];
const GLYPHS = " .·:;+*aoe#@";
const CELL: Record<Fx, number> = { pixel: 5, ascii: 8, dots: 8, crt: 5 };

export function AlgoFilters() {
  const [wrap, inView] = useInView<HTMLDivElement>(0.25);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fx, setFx] = useState<Fx>("pixel");
  const current = useRef<Fx>("pixel");
  current.current = fx;

  useEffect(() => {
    if (!inView || prefersReducedMotion()) return;
    const timer = window.setInterval(() => setFx(value => FILTERS[(FILTERS.indexOf(value) + 1) % FILTERS.length]), 3600);
    return () => window.clearInterval(timer);
  }, [inView]);

  useEffect(() => {
    const video = videoRef.current, canvas = canvasRef.current, el = wrap.current;
    if (!video || !canvas || !el || !inView) return;
    const ctx = canvas.getContext("2d")!;
    const sample = document.createElement("canvas");
    const sctx = sample.getContext("2d", { willReadFrequently: true })!;
    const still = new window.Image();
    still.src = video.poster;
    const luma = (data: Uint8ClampedArray, i: number) => (54 * data[i] + 183 * data[i + 1] + 19 * data[i + 2]) / 65280;
    let raf = 0, last = 0;
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (now - last < 1000 / 15) return;
      last = now;
      const mode = current.current;
      const ready = video.readyState >= 2;
      const src: CanvasImageSource | null = ready ? video : still.complete && still.naturalWidth ? still : null;
      if (mode === "crt" || !src) return;
      const sw = ready ? video.videoWidth : still.naturalWidth, sh = ready ? video.videoHeight : still.naturalHeight;
      const width = el.clientWidth, height = el.clientHeight;
      if (!width || !height) return;
      const cellW = CELL[mode], cellH = mode === "ascii" ? cellW * 1.55 : cellW;
      const cols = Math.ceil(width / cellW), rows = Math.ceil(height / cellH);
      sample.width = cols; sample.height = rows;
      const ratio = width / height;
      let cw = sw, ch = sh;
      if (sw / sh > ratio) cw = sh * ratio; else ch = sw / ratio;
      sctx.drawImage(src, (sw - cw) / 2, (sh - ch) * 0.62, cw, ch, 0, 0, cols, rows);
      const data = sctx.getImageData(0, 0, cols, rows).data;
      if (mode === "pixel") {
        if (canvas.width !== cols || canvas.height !== rows) { canvas.width = cols; canvas.height = rows; }
        const out = ctx.createImageData(cols, rows), px = new Uint32Array(out.data.buffer), steps = RAMP.length - 1;
        for (let y = 0, k = 0; y < rows; y++) for (let x = 0; x < cols; x++, k++) {
          const step = Math.floor(Math.sqrt(luma(data, k * 4)) * steps + 0.5 + BAYER[(y & 3) * 4 + (x & 3)] * 0.9);
          const [r, g, b] = RAMP[Math.max(0, Math.min(steps, step))];
          px[k] = ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
        }
        ctx.putImageData(out, 0, 0);
        return;
      }
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
      ctx.fillStyle = "rgb(2 13 6)";
      ctx.fillRect(0, 0, width, height);
      if (mode === "dots") {
        ctx.fillStyle = "rgb(195 251 44)";
        ctx.beginPath();
        for (let y = 0, k = 0; y < rows; y++) for (let x = 0; x < cols; x++, k++) {
          const radius = Math.pow(luma(data, k * 4), 0.7) * cellW * 0.62;
          if (radius < 0.35) continue;
          const cx = (x + 0.5 + (y & 1) * 0.5) * cellW, cy = (y + 0.5) * cellH;
          ctx.moveTo(cx + radius, cy);
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        }
        ctx.fill();
        return;
      }
      ctx.font = `600 ${Math.round(cellH * 0.92)}px "IBM Plex Mono", ui-monospace, monospace`;
      ctx.textBaseline = "top";
      const lastGlyph = GLYPHS.length - 1, tones = ["rgb(60 120 26)", "rgb(130 196 36)", "rgb(195 251 44)"];
      for (let tone = 0; tone < 3; tone++) {
        ctx.fillStyle = tones[tone];
        for (let y = 0, k = 0; y < rows; y++) for (let x = 0; x < cols; x++, k++) {
          const g = Math.min(lastGlyph, Math.floor(Math.pow(luma(data, k * 4), 0.6) * (lastGlyph + 1)));
          if (!g || Math.min(2, Math.floor((g * 3) / (lastGlyph + 1))) !== tone) continue;
          ctx.fillText(GLYPHS[g], x * cellW, y * cellH);
        }
      }
    };
    if (!prefersReducedMotion()) video.play().catch(() => {});
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); video.pause(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  return (
    <div className="al al-filters" ref={wrap} data-fx={fx}>
      <video ref={videoRef} src="/videos/algoreto-footer.mp4" poster="/images/work/algoreto/footer.webp" muted loop playsInline preload="none" tabIndex={-1} aria-hidden="true" />
      <canvas ref={canvasRef} aria-hidden="true" />
      <i aria-hidden="true" />
      <ul aria-hidden="true">{FILTERS.map(name => <li key={name} data-active={name === fx}>{name}</li>)}</ul>
    </div>
  );
}
