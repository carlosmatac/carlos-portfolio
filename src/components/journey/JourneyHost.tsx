"use client";

import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { climb, isWanted, subscribe } from "./lend";

const Journey = dynamic(() => import("./Journey"));
const HERE = "/journey", HOME = "/";
/** How far the wheel has to go up, with the story at its beginning, to climb back out. One notch of a mouse is 100. */
const CLIMB = 90;

/**
 * Keeps the Journey on while the address goes from the home page to it and back.
 * It lives in the layout and not in its page because he falls into it from the home page, without a cut.
 */
export default function JourneyHost() {
  const path = usePathname(), router = useRouter();
  const wanted = useSyncExternalStore(subscribe, isWanted, () => false);
  const here = path === HERE, before = useRef<string | null>(null), fell = useRef(false);

  useEffect(() => {
    if (here) fell.current = before.current === HOME;
    before.current = path;
    if (!here) return;
    document.documentElement.toggleAttribute("data-fell", fell.current);
    // The scroll goes on in both directions: up from the beginning is back to where he jumped from.
    let up = 0, heard = performance.now(), quiet = false, leaving = false;
    const onWheel = (event: WheelEvent) => {
      const now = performance.now(), pause = now - heard > 180;
      heard = now;
      if (event.ctrlKey || leaving) return;
      if (window.scrollY > 1 || event.deltaY > 0) { up = 0; quiet = false; return; }
      if (pause) quiet = true;
      if (!quiet) return;
      up -= event.deltaY * (event.deltaMode === 1 ? 32 : 1);
      if (up < CLIMB) return;
      leaving = true;
      climb();
      if (fell.current) router.back();
      else router.push("/#about");
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => { window.removeEventListener("wheel", onWheel); document.documentElement.removeAttribute("data-fell"); };
  }, [here, path, router]);

  return here || (wanted && path === HOME) ? <Journey asleep={!here} /> : null;
}
