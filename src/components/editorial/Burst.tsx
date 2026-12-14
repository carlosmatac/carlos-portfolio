"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

// A quick marker flourish around a pill: it is drawn, then wiped away. Five looks to compare.
export const BURSTS = [
  { id: "lines", label: "1 · Lines" },
  { id: "border", label: "2 · Border" },
  { id: "circle", label: "3 · Circle" },
  { id: "underline", label: "4 · Underline" },
  { id: "corners", label: "5 · Corners" },
] as const;
export type BurstKind = (typeof BURSTS)[number]["id"];

// Deterministic pseudo-random numbers so every replay looks the same.
function rand(seed: number) {
  const x = Math.sin(seed * 999.13) * 43758.5453;
  return x - Math.floor(x);
}

// A point on the ellipse inscribed in the pill, plus the outward direction from it.
function edge(angle: number) {
  const c = Math.cos(angle), s = Math.sin(angle);
  return { left: `${50 + c * 50}%`, top: `${50 + s * 50}%`, c, s };
}

type Vars = CSSProperties & Record<`--${string}`, string | number>;

// Comic emphasis lines in the marker blue, drawn out from the pill and wiped away.
function Lines() {
  return (
    <>
      {/* Only the ends and the underside: lines shooting up would cross the pill above. */}
      {Array.from({ length: 12 }, (_, i) => {
        const angle = Math.PI * (-.22 + (i / 11) * 1.44); // right end, round the bottom, to the left end
        const { left, top, c, s } = edge(angle);
        const style: Vars = {
          left, top,
          "--a": `${Math.atan2(s * .45, c) * 180 / Math.PI}deg`,
          "--len": `${.9 + rand(i + 11) * .9}em`,
          "--delay": `${Math.abs(i - 5.5) * .03}s`,
        };
        return (
          <svg key={i} className="bst-line" style={style} viewBox="0 0 40 10" preserveAspectRatio="none">
            <path pathLength={1} d={`M2 5 Q20 ${3 + rand(i) * 4} 38 5`} />
          </svg>
        );
      })}
    </>
  );
}

// The pill's own edge lights up and a marker glow runs round it, like the journey pills, then fades.
function Border() {
  return (
    <>
      <Lines />
      <i className="bst-ring" />
    </>
  );
}

// The pill grows while it types, so the hand-drawn shapes are drawn in its real pixels
// (a stretched viewBox would squash the stroke and break the drawing animation).
function usePillSize() {
  const ref = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const pill = ref.current?.closest(".edx-pill");
    if (!pill) return;
    const read = () => setSize({ w: (pill as HTMLElement).offsetWidth, h: (pill as HTMLElement).offsetHeight });
    read();
    const observer = new ResizeObserver(read);
    observer.observe(pill);
    return () => observer.disconnect();
  }, []);
  return [ref, size] as const;
}

// A loop drawn round the whole pill, the way you would circle something on paper.
function Circle() {
  const [ref, { w, h }] = usePillSize();
  const pad = 9, W = w + pad * 2, H = h + pad * 2;
  const d = `M${W * .58} ${2} C${W * .86} 1 ${W - 2} ${H * .22} ${W - 2} ${H * .5} C${W - 3} ${H * .82} ${W * .76} ${H - 2} ${W * .5} ${H - 2} C${W * .22} ${H - 2} 2 ${H * .8} 2 ${H * .5} C2 ${H * .18} ${W * .22} 3 ${W * .48} 3 C${W * .62} 3 ${W * .74} ${H * .1} ${W * .82} ${H * .2}`;
  return (
    <svg ref={ref} className="bst-circle" width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ left: -pad, top: -pad }}>
      {w > 0 && <path pathLength={1} d={d} />}
    </svg>
  );
}

// Two quick strokes under the words.
function Underline() {
  const [ref, { w }] = usePillSize();
  const W = Math.max(0, w - 24);
  return (
    <svg ref={ref} className="bst-under" width={W} height={16} viewBox={`0 0 ${W} 16`}>
      {w > 0 && <path pathLength={1} d={`M2 5 C${W * .3} 2 ${W * .62} 3 ${W - 2} 4`} />}
      {w > 0 && <path pathLength={1} d={`M${W * .06} 12 C${W * .38} 10 ${W * .66} 10.5 ${W * .92} 12`} />}
    </svg>
  );
}

// Focus brackets snapping onto the four corners.
function Corners() {
  return (
    <>
      {["tl", "tr", "br", "bl"].map((corner, i) => (
        <svg key={corner} className="bst-corner" data-c={corner} style={{ "--delay": `${i * .05}s` } as Vars} viewBox="0 0 20 20">
          <path pathLength={1} d="M2 16 L2 5 Q2 2 5 2 L16 2" />
        </svg>
      ))}
    </>
  );
}

export default function Burst({ kind }: { kind: BurstKind }) {
  return (
    <span className="bst" data-kind={kind} aria-hidden="true">
      {kind === "lines" && <Lines />}
      {kind === "border" && <Border />}
      {kind === "circle" && <Circle />}
      {kind === "underline" && <Underline />}
      {kind === "corners" && <Corners />}
    </span>
  );
}
