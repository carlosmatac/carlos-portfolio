"use client";

import { useEffect, useRef } from "react";

// DEMO: photoreal orbit (generated video, every frame a keyframe) scrubbed by
// the pointer. Loaded from the generator's CDN; host it in /public before shipping.
const SRC = "https://d2ol7oe51mr4n9.cloudfront.net/user_3BcIkTtOe2EhkIglpUWuZcXFYE4/b909ac8d-2284-4854-b778-962fdb4fe095.mp4";

export default function HeroOrbit() {
  const ref = useRef<HTMLVideoElement>(null);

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
    const start = performance.now();
    const tick = () => {
      frame = requestAnimationFrame(tick);
      if (!video.duration) return;
      // Without a pointer (touch screens) the view sways slowly on its own.
      if (!pointerSeen && !reduce) target = 0.5 + Math.sin((performance.now() - start) / 1800) * 0.42;
      now += (target - now) * (reduce ? 1 : 0.09);
      const time = now * (video.duration - 0.05);
      if (!video.seeking && Math.abs(video.currentTime - time) > 0.012) video.currentTime = time;
    };
    tick();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <video ref={ref} className="ed-hero-orbit" src={SRC} muted playsInline preload="auto" aria-label="Carlos, seen from the side the pointer is on" />;
}
