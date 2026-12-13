"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/** Marker identity: hand-drawn strokes and notes that draw themselves when they scroll into view. */
const SHAPES = {
  underline: { box: "0 0 200 16", paths: ["M4 9c60-6 130 6 192-3"] },
  circle: { box: "0 0 200 130", paths: ["M20 70C10 20 80 6 130 10s66 30 56 70-70 44-120 38S24 96 22 60"] },
  arrow: { box: "0 0 80 70", paths: ["M4 6c30 0 58 18 66 52", "M54 50l16 8 6-17"] },
  star: { box: "0 0 100 100", paths: ["M50 8l11 28 30 2-23 19 8 30-26-17-26 17 8-30L9 38l30-2z"] },
} as const;

export function Stroke({ shape, stretch = false, className = "", style }: { shape: keyof typeof SHAPES; stretch?: boolean; className?: string; style?: CSSProperties }) {
  const { box, paths } = SHAPES[shape];
  return (
    <svg className={`ink-stroke ${className}`} data-shape={shape} viewBox={box} preserveAspectRatio={stretch ? "none" : "xMidYMid meet"} style={style} aria-hidden="true">
      {paths.map((d, index) => <path key={d} d={d} pathLength={1} style={{ "--i": index } as CSSProperties} />)}
    </svg>
  );
}

export function Hand({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return <span className={`ink-hand ${className}`} style={style}>{children}</span>;
}

/** Wraps strokes and notes; `on` forces the state, otherwise it draws once when seen. */
export default function Ink({ children, on, className = "", style }: { children: ReactNode; on?: boolean; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (on !== undefined || !node) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setSeen(true); observer.disconnect(); }
    }, { threshold: 0.6 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [on]);
  return <span ref={ref} className={`ink ${className}`} data-on={on ?? seen} style={style}>{children}</span>;
}
