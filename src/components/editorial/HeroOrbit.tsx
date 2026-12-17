"use client";

import { useEffect, useRef, useState } from "react";

// Photoreal full turn (generated video, every frame a keyframe, last frame meets the first)
// scrubbed by the pointer. A still of the front view sits underneath, so phones that will not
// fetch a video before it plays (iOS, data saver) never show an empty hero.
const SRC = "/videos/orbit-360.mp4";
// How far round the pointer takes him from the front view, in turns, at either edge of the window.
const REACH = 0.42;

export default function HeroOrbit() {
  const ref = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let frame = 0;
    // Both in turns: 0 is the front view, whole numbers are the front view again.
    let target = 0;
    let now = 0;
    let pointerSeen = false;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      // Drop the whole turns done while idle, so he comes to the pointer the short way.
      if (!pointerSeen) now -= Math.round(now);
      pointerSeen = true;
      target = (Math.min(1, Math.max(0, event.clientX / window.innerWidth)) - 0.5) * 2 * REACH;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    // iOS ignores preload: a muted play, paused at once, is what makes it fetch the frames.
    const onData = () => setReady(true);
    video.addEventListener("loadeddata", onData);
    if (video.readyState >= 2) onData();
    video.muted = true;
    video.play().then(() => video.pause()).catch(() => {});
    let last = performance.now();
    let idle = 0;
    const tick = () => {
      frame = requestAnimationFrame(tick);
      const t = performance.now();
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      if (!video.duration) return;
      // Without a pointer (touch screens) he keeps turning slowly on his own, all the way round.
      if (!pointerSeen && !reduce) idle += dt / 14;
      let aim = pointerSeen ? target : idle;
      // While the hero is pinned, scrolling takes him one whole turn round on top of that.
      const html = document.documentElement;
      if (html.dataset.scroll?.includes("spin")) {
        const sp = parseFloat(html.style.getPropertyValue("--sp")) || 0;
        if (sp > 0.004) aim += Math.min(1, sp / 0.85);
      }
      now += (aim - now) * (reduce ? 1 : 0.09);
      const turn = now - Math.floor(now);
      const time = turn * (video.duration - 0.05);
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
      <img className="ed-hero-orbit" data-covered={ready} src="/images/home/orbit-360-poster.webp" alt="" aria-hidden="true" />
      <video ref={ref} className="ed-hero-orbit" data-ready={ready} src={SRC} muted playsInline preload="auto" aria-label="Carlos, turning as the pointer moves" />
    </>
  );
}
