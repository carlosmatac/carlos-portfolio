"use client";

import { useEffect, useState } from "react";

const STYLES = [
  { id: "halo", name: "Halo" },
  { id: "glass", name: "Glass" },
  { id: "paper", name: "Paper" },
  { id: "bare", name: "No box" },
] as const;

/** Demo only: switches the look of the journey's boxes so the styles can be compared. Remove once one is chosen. */
export default function JourneyBoxes() {
  const [style, setStyle] = useState<string>("halo");
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("boxes");
    if (asked && STYLES.some(item => item.id === asked)) setStyle(asked);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.jbox = style;
    return () => { delete document.documentElement.dataset.jbox; };
  }, [style]);
  return (
    <div className="jb" role="group" aria-label="Box style (demo)">
      <span>Boxes</span>
      {STYLES.map(item => (
        <button key={item.id} type="button" aria-pressed={style === item.id} onClick={() => setStyle(item.id)}>{item.name}</button>
      ))}
    </div>
  );
}
