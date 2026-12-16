"use client";

import { useEffect, useRef, useState } from "react";

// Photoreal orbit (generated video, every frame a keyframe) scrubbed by the pointer.
// Still loaded from the generator's CDN; a still of the front view sits underneath, so
// phones that will not fetch a video before it plays (iOS, data saver) never show an empty hero.
const SRC = "https://d2ol7oe51mr4n9.cloudfront.net/user_3BcIkTtOe2EhkIglpUWuZcXFYE4/8fc7c1c9-3408-4403-9e7d-7b9f3a1556c1.mp4";

export default function HeroOrbit() {
  const ref = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let frame = 0;
    let target = 0.5;
    let now = 0.5;
    let pointerSeen = false;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onMove = (event: PointerEvent) => {
      pointerSeen = true;
      target = Math.min(1, Math.max(0, event.clientX / window.innerWidth));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    // iOS ignores preload: a muted play, paused at once, is what makes it fetch the frames.
    const onData = () => setReady(true);
    video.addEventListener("loadeddata", onData);
    if (video.readyState >= 2) onData();
    video.muted = true;
    video.play().then(() => video.pause()).catch(() => {});
    const start = performance.now();
    const tick = () => {
      frame = requestAnimationFrame(tick);
      if (!video.duration) return;
      // Without a pointer (touch screens) the view sways slowly on its own.
      if (!pointerSeen && !reduce) target = 0.5 + Math.sin((performance.now() - start) / 1800) * 0.42;
      // Scroll proposal C: while the hero is pinned, scrolling turns him round instead of the pointer.
      const html = document.documentElement;
      if (html.dataset.scroll === "spin") {
        const sp = parseFloat(html.style.getPropertyValue("--sp")) || 0;
        if (sp > 0.004) target = sp < 0.35 ? 0.5 + (sp / 0.35) * 0.5 : 1 - Math.min(1, (sp - 0.35) / 0.5);
      }
      now += (target - now) * (reduce ? 1 : 0.09);
      const time = now * (video.duration - 0.05);
      if (!video.seeking && Math.abs(video.currentTime - time) > 0.012) video.currentTime = time;
    };
    tick();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      video.removeEventListener("loadeddata", onData);
    };
  }, []);

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ed-hero-orbit" data-covered={ready} src="/images/home/orbit-poster.webp" alt="" aria-hidden="true" />
      <video ref={ref} className="ed-hero-orbit" data-ready={ready} src={SRC} muted playsInline preload="auto" aria-label="Carlos, seen from the side the pointer is on" />
    </>
  );
}
