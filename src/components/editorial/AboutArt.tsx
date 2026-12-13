"use client";

import { useRef } from "react";
import { LogoMark } from "@/components/site/icons";

/** The picture of the About page: the logo, perfectly sharp, over a metro station blurred past recognition. */
export default function AboutArt() {
  const root = useRef<HTMLDivElement>(null);
  const move = (event: React.PointerEvent) => {
    const box = root.current?.getBoundingClientRect();
    if (!box) return;
    root.current!.style.setProperty("--mx", `${((event.clientX - box.left) / box.width) * 100}%`);
    root.current!.style.setProperty("--my", `${((event.clientY - box.top) / box.height) * 100}%`);
  };
  return (
    <div className="ab-art-wrap">
      <div className="ab-art" ref={root} data-idea="station" role="img" aria-label="The C logo over a blurred picture" onPointerMove={move}>
        <div className="ab-art-back" />
        <div className="ab-art-grain" />
        <LogoMark className="ab-art-logo" />
        <span className="ab-art-note ed-caps">Carlos Mata · Madrid</span>
      </div>
    </div>
  );
}
