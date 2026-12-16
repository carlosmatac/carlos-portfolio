"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

// Ways to make scrolling the home page more fun without touching what is on it.
// Temporary: ?scroll=<id> turns one on and shows a picker to compare them.
export const SCROLLS = [
  { id: "reveal", label: "A · Reveal" },
  { id: "stack", label: "B · Stack" },
  { id: "spin", label: "C · Spin" },
  { id: "marker", label: "D · Marker" },
  { id: "none", label: "Now" },
] as const;
type ScrollKind = (typeof SCROLLS)[number]["id"];

const noop = () => () => {};
const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** A: each word darkens as it is read past; project tiles rise in and the columns drift apart. */
function reveal() {
  const blocks = [...document.querySelectorAll<HTMLElement>(".ed-intro-statement, .ed-intro-side > p, .ed-about-text > p")];
  const words = blocks.map(block => {
    const text = block.textContent ?? "";
    block.textContent = "";
    return text.split(/(\s+)/).map(part => {
      if (!part.trim()) { block.append(part); return null; }
      const span = document.createElement("span");
      span.className = "sfx-w";
      span.textContent = part;
      block.append(span);
      return span;
    }).filter((span): span is HTMLSpanElement => span !== null);
  });
  const reveals = document.querySelectorAll<HTMLElement>(".pg-card, .ed-career li, .ed-section-label, .ed-h2");
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { (entry.target as HTMLElement).dataset.in = ""; observer.unobserve(entry.target); }
  }), { rootMargin: "0px 0px -12% 0px" });
  reveals.forEach(node => { node.dataset.rise = ""; observer.observe(node); });
  const grid = document.querySelector<HTMLElement>(".pg");
  return {
    frame() {
      const vh = window.innerHeight;
      blocks.forEach((block, index) => {
        const box = block.getBoundingClientRect();
        const read = clamp((vh * 0.82 - box.top) / (box.height + vh * 0.3));
        const list = words[index];
        list.forEach((word, i) => { word.style.opacity = String(0.14 + 0.86 * clamp(read * list.length - i)); });
      });
      if (grid) {
        const box = grid.getBoundingClientRect();
        grid.style.setProperty("--drift", String(Math.max(-1, Math.min(1, (vh / 2 - (box.top + box.height / 2)) / vh))));
      }
    },
    stop() { observer.disconnect(); },
  };
}

/** D: one marker line runs down the page, drawn as far as you have scrolled, weaving between sections. */
function marker(svg: SVGSVGElement) {
  const path = svg.querySelector("path")!;
  const nib = svg.querySelector("circle")!;
  let table: { y: number; at: number }[] = [];
  let total = 1;
  let top = 0;
  const layout = () => {
    const root = svg.parentElement!;
    const rootTop = root.getBoundingClientRect().top + window.scrollY;
    const at = (node: Element | null) => (node ? node.getBoundingClientRect().top + window.scrollY - rootTop : 0);
    const end = (node: Element | null) => (node ? node.getBoundingClientRect().bottom + window.scrollY - rootTop : 0);
    const hero = document.querySelector(".ed-hero");
    const sections = [".ed-intro", ".ink-host", ".ed-about", ".ed-footer"].map(selector => document.querySelector(selector));
    const width = root.clientWidth;
    const gutter = Math.max(9, Math.min(24, width * 0.016));
    top = end(hero);
    const height = at(sections[3]) + 90 - top;
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.style.top = `${top}px`;
    svg.style.height = `${height}px`;
    // Down a gutter beside each section; across in the white space between them.
    const side = (i: number) => (i % 2 ? width - gutter : gutter);
    let d = `M${width / 2} 0 C${width / 2} 60 ${side(0)} 30 ${side(0)} 110`;
    for (let i = 0; i < 3; i++) {
      const bottom = end(sections[i]) - top;
      const next = at(sections[i + 1]) - top;
      const from = side(i), to = side(i + 1);
      const gap = Math.max(60, next - bottom);
      const y1 = bottom - Math.min(70, gap * 0.4), y2 = next + Math.min(70, gap * 0.4);
      d += ` L${from} ${y1} C${from} ${y1 + 80} ${to} ${y2 - 80} ${to} ${y2}`;
    }
    d += ` L${side(3)} ${height - 40} C${side(3)} ${height} ${width * 0.42} ${height - 70} ${width * 0.5} ${height - 20}`;
    path.setAttribute("d", d);
    total = path.getTotalLength();
    table = [];
    for (let length = 0; length <= total; length += 8) table.push({ y: path.getPointAtLength(length).y, at: length });
  };
  layout();
  const resize = new ResizeObserver(layout);
  resize.observe(document.body);
  return {
    frame() {
      const reach = window.scrollY + window.innerHeight * 0.72 - top;
      let length = 0;
      for (const point of table) { if (point.y > reach) break; length = point.at; }
      path.style.strokeDashoffset = String(1 - length / total);
      const head = path.getPointAtLength(length);
      nib.setAttribute("cx", String(head.x));
      nib.setAttribute("cy", String(head.y));
      nib.style.opacity = length > 4 && length < total - 4 ? "1" : "0";
    },
    stop() { resize.disconnect(); },
  };
}

export default function ScrollFX() {
  const wanted = useSyncExternalStore(noop, () => new URLSearchParams(window.location.search).get("scroll"), () => null);
  const kind: ScrollKind | null = wanted === null ? null : SCROLLS.find(item => item.id === wanted)?.id ?? "reveal";
  const trail = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!kind || kind === "none") return;
    const html = document.documentElement;
    html.dataset.scroll = kind;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => { delete html.dataset.scroll; };
    const pin = document.querySelector<HTMLElement>(".edx-pin");
    const extra = kind === "marker" && trail.current ? marker(trail.current) : kind === "reveal" ? reveal() : null;
    let frame = 0;
    const tick = () => {
      frame = 0;
      const vh = window.innerHeight;
      // --sp: how far the hero has been left behind, 0 to 1.
      const span = kind === "spin" && pin ? pin.offsetHeight - vh : vh;
      html.style.setProperty("--sp", String(clamp(window.scrollY / Math.max(1, span))));
      extra?.frame();
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(tick); };
    tick();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      cancelAnimationFrame(frame);
      extra?.stop();
      delete html.dataset.scroll;
      html.style.removeProperty("--sp");
    };
  }, [kind]);

  if (!kind) return null;
  return (
    <>
      {kind === "marker" && (
        <svg ref={trail} className="sfx-trail" aria-hidden="true">
          <path pathLength={1} />
          <circle r="5" />
        </svg>
      )}
      <nav className="bst-pick sfx-pick" aria-label="Scroll proposals">
        {SCROLLS.map(item => (
          <a key={item.id} href={`?scroll=${item.id}`} aria-current={kind === item.id || undefined}>{item.label}</a>
        ))}
      </nav>
    </>
  );
}
