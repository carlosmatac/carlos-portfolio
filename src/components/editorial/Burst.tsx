"use client";

import type { CSSProperties } from "react";

// The marker flourish when the "designing cool stuff" pill grows in: comic emphasis lines are
// drawn and wiped away while the pill's edge carries the journey pills' travelling light, then fades.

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

export default function Burst() {
  return (
    <span className="bst" aria-hidden="true">
      <Lines />
      <i className="bst-ring" />
    </span>
  );
}
