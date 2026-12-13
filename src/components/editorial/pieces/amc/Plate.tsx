"use client";

import type { MotionValue } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { approach, createRenderer, reducedMotion, trackPointer } from "./renderer";

/**
 * A project image that starts as an ink drawing and gets filled in: by itself when it comes into view or changes,
 * or with the scroll if `progress` is given. The picture itself is never altered. Plans are shown as they are.
 */
export default function Plate({
  src,
  alt,
  progress,
  plain = false,
  className = "",
}: {
  src: string;
  alt: string;
  progress?: MotionValue<number>;
  plain?: boolean;
  className?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [flat, setFlat] = useState(false);
  const show = useRef<(src: string, plain: boolean) => void>(() => {});

  useEffect(() => {
    const el = host.current!;
    const reduced = reducedMotion();
    const { pointer, stop } = trackPointer(el);
    let image: HTMLImageElement | null = null;
    let wanted = "";
    let dirty = false;
    let instant = false;
    let born = 0;
    const renderer = createRenderer(canvas.current!, () => {
      if (image) renderer!.upload(image);
      dirty = true;
    });
    if (!renderer) {
      setFlat(true);
      stop();
      return;
    }

    const at = { x: 0, y: 0 };
    let on = 0;
    let before = "";
    let frame = 0;
    let last = 0;

    // Nothing is downloaded until the plate is about to be seen
    let near = false;
    let waiting: (() => void) | null = null;
    const coming = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near = true;
        coming.disconnect();
        waiting?.();
      },
      { rootMargin: "700px" },
    );
    coming.observe(el);

    show.current = (next, asIs) => {
      if (!near) {
        waiting = () => show.current(next, asIs);
        return;
      }
      wanted = next;
      const img = new Image();
      img.src = next;
      img
        .decode()
        .then(() => {
          if (wanted !== next) return;
          image = img;
          renderer.upload(img);
          instant = asIs;
          born = 0; // the drawing starts to fill once it is on screen
          dirty = true;
        })
        .catch(() => wanted === next && setFlat(true));
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!image) return;
      born ||= now;
      const t = Math.min(Math.max((now - born) / 1000 - 0.25, 0) / 1.3, 1);
      const open = reduced || instant ? 1 : progress ? progress.get() : 1 - Math.pow(1 - t, 3);
      const over = pointer.inside && !reduced && !instant && open > 0.98;
      if (over) {
        const k = on < 0.02 ? 1 : approach(dt, 9);
        at.x += (pointer.x - at.x) * k;
        at.y += (pointer.y - at.y) * k;
      }
      on += ((over ? 1 : 0) - on) * approach(dt, 5);
      if (on < 0.001) on = 0;
      // Nothing to draw while nothing changes
      const state = [open.toFixed(4), on.toFixed(3), at.x.toFixed(1), at.y.toFixed(1), el.clientWidth, el.clientHeight].join();
      if (state === before && !dirty) return;
      before = state;
      dirty = false;
      const width = el.clientWidth;
      const height = el.clientHeight;
      renderer.render({ width, height, slot: { x: 0, y: 0, w: width, h: height }, open, on, ptr: at, graded: false });
    };

    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    });
    seen.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      coming.disconnect();
      stop();
      wanted = "";
      renderer.dispose();
    };
  }, [progress]);

  useEffect(() => show.current(src, plain), [src, plain, progress]);

  return (
    <div ref={host} className={`relative overflow-hidden bg-cal ${className}`}>
      <img src={src} alt={alt} loading="lazy" className={`absolute inset-0 w-full h-full object-cover ${flat ? "" : "opacity-0"}`} />
      {!flat && <canvas ref={canvas} className="absolute inset-0 w-full h-full" aria-hidden="true" />}
    </div>
  );
}
