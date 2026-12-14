"use client";

import type { CSSProperties } from "react";

// A short pop of colour around a pill: it appears, then clears itself. Four looks to compare.
export const BURSTS = [
  { id: "confetti", label: "1 · Confetti" },
  { id: "marker", label: "2 · Marker" },
  { id: "doodles", label: "3 · Doodles" },
  { id: "sparkles", label: "4 · Sparkles" },
] as const;
export type BurstKind = (typeof BURSTS)[number]["id"];

const PALETTE = ["#1f3a9e", "#ff5a36", "#ffd23f", "#3ec7a5", "#b18cff", "#ff8fc7"];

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

function Confetti() {
  return (
    <>
      {Array.from({ length: 34 }, (_, i) => {
        const angle = (i / 34) * Math.PI * 2 + rand(i) * .3;
        const { left, top, c, s } = edge(angle);
        const reach = 1.6 + rand(i + 50) * 2.6;
        const style: Vars = {
          left, top,
          "--x": `${c * reach * 1.6}em`, "--y": `${s * reach - .6}em`,
          "--r": `${(rand(i + 7) - .5) * 900}deg`,
          "--delay": `${rand(i + 3) * .12}s`,
          background: PALETTE[i % PALETTE.length],
        };
        return <i key={i} className="bst-confetti" data-shape={i % 3} style={style} />;
      })}
    </>
  );
}

// Comic emphasis lines in the marker blue, drawn out from the pill and wiped away.
function Marker() {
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

const DOODLES = [
  { d: "M20 20m-2 0a2 2 0 1 0 4 0a5 5 0 1 0-10 0a9 9 0 1 0 18 0a13 13 0 1 0-26 0", left: "-7%", top: "-120%" },
  { d: "M20 3 L24 15 L37 15 L27 23 L31 36 L20 28 L9 36 L13 23 L3 15 L16 15 Z", left: "103%", top: "-110%" },
  { d: "M2 30 L10 10 L18 30 L26 10 L34 30", left: "96%", top: "105%" },
  { d: "M6 22 C6 6 34 6 34 20 C34 34 10 36 8 22 C6 12 24 8 30 16", left: "-9%", top: "95%" },
  { d: "M20 34 C8 24 2 16 8 9 C13 4 19 8 20 13 C21 8 27 4 32 9 C38 16 32 24 20 34 Z", left: "46%", top: "-145%" },
  { d: "M3 20 Q9 8 15 20 T27 20 T39 20", left: "58%", top: "125%" },
];

function Doodles() {
  return (
    <>
      {DOODLES.map((doodle, i) => {
        const style: Vars = { left: doodle.left, top: doodle.top, color: PALETTE[(i + 1) % PALETTE.length], "--delay": `${i * .06}s` };
        return (
          <svg key={i} className="bst-doodle" style={style} viewBox="0 0 40 40">
            <path pathLength={1} d={doodle.d} />
          </svg>
        );
      })}
    </>
  );
}

function Sparkles() {
  return (
    <>
      {Array.from({ length: 13 }, (_, i) => {
        const angle = (i / 13) * Math.PI * 2 + rand(i + 20) * .4;
        const { left, top, c, s } = edge(angle);
        const reach = .5 + rand(i + 30) * 1.6;
        const size = .55 + rand(i + 40) * .75;
        const style: Vars = {
          left, top,
          "--x": `${c * reach * 1.4}em`, "--y": `${s * reach}em`,
          "--s": `${size}em`,
          "--delay": `${rand(i + 60) * .35}s`,
          color: PALETTE[i % PALETTE.length],
        };
        return (
          <svg key={i} className="bst-spark" style={style} viewBox="0 0 20 20">
            <path d="M10 0 C11 7 13 9 20 10 C13 11 11 13 10 20 C9 13 7 11 0 10 C7 9 9 7 10 0 Z" />
          </svg>
        );
      })}
    </>
  );
}

export default function Burst({ kind }: { kind: BurstKind }) {
  return (
    <span className="bst" data-kind={kind} aria-hidden="true">
      {kind === "confetti" && <Confetti />}
      {kind === "marker" && <Marker />}
      {kind === "doodles" && <Doodles />}
      {kind === "sparkles" && <Sparkles />}
    </span>
  );
}
