"use client";

import { useEffect, useSyncExternalStore } from "react";

// The light pages keep their header on screen. Four looks for it once you scroll, to compare.
// Temporary: ?header=<id> picks one (remembered while you browse) and shows a picker.
export const HEADERS = [
  { id: "pill", label: "1 · Pill" },
  { id: "island", label: "2 · Island" },
  { id: "hide", label: "3 · Hide" },
  { id: "blend", label: "4 · Blend" },
] as const;
type HeaderKind = (typeof HEADERS)[number]["id"];
const KEY = "header-proposal";

function read(): string | null {
  const wanted = new URLSearchParams(window.location.search).get("header");
  if (wanted) sessionStorage.setItem(KEY, wanted);
  return wanted ?? sessionStorage.getItem(KEY);
}
const noop = () => () => {};

export default function HeaderFX() {
  const chosen = useSyncExternalStore(noop, read, () => null);
  const kind: HeaderKind = HEADERS.find(item => item.id === chosen)?.id ?? "pill";

  useEffect(() => {
    const html = document.documentElement;
    html.dataset.header = kind;
    let last = window.scrollY;
    let frame = 0;
    const tick = () => {
      frame = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      html.toggleAttribute("data-scrolled", y > 40);
      // Hide: away while you read down, back as soon as you scroll up.
      if (Math.abs(y - last) > 6) { html.toggleAttribute("data-scroll-down", y > last && y > 240); last = y; }
      html.style.setProperty("--read", String(max > 0 ? Math.min(1, y / max) : 0));
      if (y > 40) html.removeAttribute("data-nav-open");
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(tick); };
    // Island: on touch screens the first tap opens it; hovering does it on desktop.
    const open = (event: MouseEvent) => {
      const nav = (event.target as Element).closest(".ed-nav");
      if (!nav || html.dataset.header !== "island" || !html.hasAttribute("data-scrolled")) return;
      if (html.hasAttribute("data-nav-open") || window.matchMedia("(hover: hover)").matches) return;
      event.preventDefault();
      html.setAttribute("data-nav-open", "");
    };
    // Inner pages: the header used to sit in the flow, so keep its room now that it floats.
    const page = document.querySelector<HTMLElement>(".ed-page-nav");
    const room = () => { if (page && !html.hasAttribute("data-scrolled")) html.style.setProperty("--nav-h", `${page.offsetHeight}px`); };
    room();
    tick();
    window.addEventListener("resize", room);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    document.addEventListener("click", open, true);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      window.removeEventListener("resize", room);
      document.removeEventListener("click", open, true);
      cancelAnimationFrame(frame);
      ["data-header", "data-scrolled", "data-scroll-down", "data-nav-open"].forEach(name => html.removeAttribute(name));
    };
  }, [kind]);

  if (!chosen) return null;
  return (
    <nav className="sfx-pick" aria-label="Header proposals">
      {HEADERS.map(item => (
        <a key={item.id} href={`?header=${item.id}`} aria-current={kind === item.id || undefined}>{item.label}</a>
      ))}
    </nav>
  );
}
