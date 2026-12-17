"use client";

import { useEffect, useRef, useState } from "react";

// Photoreal figure (generated video, every frame a keyframe) scrubbed by the pointer: the camera
// stays put and he turns his head from the left edge to the right edge, so he looks where the
// pointer is. A still of the front view sits underneath, so phones that will not fetch a video
// before it plays (iOS, data saver) never show an empty hero.
const SRC = "/videos/look.mp4";
// Where in the clip he looks straight at the camera (share of its length).
const FRONT = 0.6;
// Pointer position across the window (0 to 1) to a point in the clip, front view in the middle.
const toClip = (x: number) => (x < 0.5 ? (x / 0.5) * FRONT : FRONT + ((x - 0.5) / 0.5) * (1 - FRONT));

export default function HeroOrbit() {
  const ref = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let frame = 0;
    let target = FRONT;
    let now = FRONT;
    let pointerSeen = false;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onMove = (event: PointerEvent) => {
      pointerSeen = true;
      target = toClip(Math.min(1, Math.max(0, event.clientX / window.innerWidth)));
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
      if (!pointerSeen && !reduce) target = toClip(0.5 + Math.sin((performance.now() - start) / 1800) * 0.42);
      // While the hero is pinned, scrolling turns his head instead of the pointer.
      const html = document.documentElement;
      if (html.dataset.scroll?.includes("spin")) {
        const sp = parseFloat(html.style.getPropertyValue("--sp")) || 0;
        if (sp > 0.004) target = toClip(sp < 0.35 ? 0.5 + (sp / 0.35) * 0.5 : 1 - Math.min(1, (sp - 0.35) / 0.5));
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
      <img className="ed-hero-orbit" data-covered={ready} src="/images/home/look-poster.webp" alt="" aria-hidden="true" />
      <video ref={ref} className="ed-hero-orbit" data-ready={ready} src={SRC} muted playsInline preload="auto" aria-label="Carlos, looking towards the pointer" />
    </>
  );
}
