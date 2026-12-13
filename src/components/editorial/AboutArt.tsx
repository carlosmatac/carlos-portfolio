"use client";

import { useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/site/icons";

const IDEAS = [
  { id: "station", name: "Station" },
  { id: "film", name: "Moving" },
  { id: "light", name: "Light" },
  { id: "mono", name: "Mono" },
] as const;

/**
 * The picture of the About page: the logo, perfectly sharp, over something blurred past recognition.
 * Four ideas to compare; the switcher goes once one is chosen.
 */
export default function AboutArt() {
  const [idea, setIdea] = useState<string>("station");
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("art");
    if (asked && IDEAS.some(item => item.id === asked)) setIdea(asked);
  }, []);
  const move = (event: React.PointerEvent) => {
    const box = root.current?.getBoundingClientRect();
    if (!box) return;
    root.current!.style.setProperty("--mx", `${((event.clientX - box.left) / box.width) * 100}%`);
    root.current!.style.setProperty("--my", `${((event.clientY - box.top) / box.height) * 100}%`);
  };
  return (
    <div className="ab-art-wrap">
      <div className="ab-art" ref={root} data-idea={idea} role="img" aria-label="The C logo over a blurred picture" onPointerMove={move}>
        <div className="ab-art-back">
          {idea === "film" && <video src="/videos/carlos-mata.mp4" autoPlay muted loop playsInline aria-hidden="true" />}
          {idea === "light" && <><i /><i /><i /></>}
        </div>
        <div className="ab-art-grain" />
        <LogoMark className="ab-art-logo" />
        {idea === "mono" && <LogoMark className="ab-art-ghost" />}
        <span className="ab-art-note ed-caps">Carlos Mata · Madrid</span>
      </div>
      <div className="ab-art-pick ed-caps" role="group" aria-label="Picture idea (demo)">
        {IDEAS.map(item => (
          <button key={item.id} type="button" aria-pressed={idea === item.id} onClick={() => setIdea(item.id)}>{item.name}</button>
        ))}
      </div>
    </div>
  );
}
