"use client";

import { useEffect } from "react";

// Scrolling the home page: the hero holds while he turns round (HeroOrbit reads --sp),
// then each word darkens as it is read past and the project tiles rise in.
const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Each word darkens as it is read past; project tiles rise in and the columns drift apart. */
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

export default function ScrollFX() {
  useEffect(() => {
    const html = document.documentElement;
    html.dataset.scroll = "reveal spin";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => { delete html.dataset.scroll; };
    const pin = document.querySelector<HTMLElement>(".edx-pin");
    const words = reveal();
    let frame = 0;
    const tick = () => {
      frame = 0;
      // --sp: how far through the pinned hero you are, 0 to 1.
      const span = pin ? pin.offsetHeight - window.innerHeight : window.innerHeight;
      html.style.setProperty("--sp", String(clamp(window.scrollY / Math.max(1, span))));
      words.frame();
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(tick); };
    tick();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      cancelAnimationFrame(frame);
      words.stop();
      delete html.dataset.scroll;
      html.style.removeProperty("--sp");
    };
  }, []);
  return null;
}
