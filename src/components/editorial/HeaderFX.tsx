"use client";

import { useEffect } from "react";

// The light pages keep their header on screen: it steps out of the way while you read down
// and comes back as soon as you scroll up, in the colour of whatever is under it.
export default function HeaderFX() {
  useEffect(() => {
    const html = document.documentElement;
    const hero = document.querySelector<HTMLElement>(".ed-hero");
    const page = document.querySelector<HTMLElement>(".ed-page-nav");
    let last = window.scrollY;
    let frame = 0;
    const tick = () => {
      frame = 0;
      const y = window.scrollY;
      html.toggleAttribute("data-scrolled", y > 40);
      if (Math.abs(y - last) > 6) { html.toggleAttribute("data-scroll-down", y > last && y > 240); last = y; }
      // Over the white hero the bar is white; over the rest of the page, the page's own colour.
      html.toggleAttribute("data-over-hero", !!hero && hero.getBoundingClientRect().bottom > 80);
    };
    // Inner pages: the header used to sit in the flow, so keep its room now that it floats.
    const room = () => { if (page && window.scrollY < 40) html.style.setProperty("--nav-h", `${page.offsetHeight}px`); };
    const queue = () => { if (!frame) frame = requestAnimationFrame(tick); };
    room();
    tick();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    window.addEventListener("resize", room);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      window.removeEventListener("resize", room);
      cancelAnimationFrame(frame);
      ["data-scrolled", "data-scroll-down", "data-over-hero"].forEach(name => html.removeAttribute(name));
    };
  }, []);
  return null;
}
