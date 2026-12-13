"use client";

import { useEffect, useRef, useState } from "react";
import { places } from "@/content/places";
import { JOURNEY_STOP_EVENT } from "@/content/stations";
import "./journey-intro.css";

const LEAVE_MS = 620;

type Card = { text: string; kind: "label" | "city" | "title" | "story" | "facts" };

function cardsFor(stop: string): Card[] {
  if (stop === "earth") return [{ kind: "title", text: "A few places that made me." }];
  const index = places.findIndex(place => place.id === stop);
  if (index < 0) return [];
  const place = places[index];
  return [
    { kind: "label", text: `${String(index + 1).padStart(2, "0")} / ${String(places.length).padStart(2, "0")} · ${place.period}` },
    { kind: "city", text: `${place.city}, ${place.country}.` },
    { kind: "title", text: place.title },
    ...place.story.map(text => ({ kind: "story" as const, text })),
    { kind: "facts", text: place.facts.map(fact => `${fact.label}: ${fact.value}`).join("  ·  ") },
  ];
}

/**
 * Each stop tells its story in the same pills as the intro: once the journey lands,
 * they appear one under another at the side and type themselves out.
 */
export default function JourneyCards() {
  const [stop, setStop] = useState("");
  const [landed, setLanded] = useState(false);
  const [done, setDone] = useState(0); // cards fully written
  const [count, setCount] = useState(0); // letters of the card being written
  const [leaving, setLeaving] = useState(false);
  const skipped = useRef(false);
  const started = useRef(0);
  const leavingUntil = useRef(0);

  useEffect(() => {
    let pending = 0;
    const onStop = (event: Event) => {
      const next = String((event as CustomEvent<string>).detail);
      // Let the cards of the stop being left finish folding away before the next ones take over.
      window.clearTimeout(pending);
      pending = window.setTimeout(() => {
        setStop(next);
        setLanded(false); setLeaving(false); setDone(0); setCount(0);
        skipped.current = false; started.current = 0;
      }, Math.max(0, leavingUntil.current - performance.now()));
    };
    window.addEventListener(JOURNEY_STOP_EVENT, onStop);
    const current = document.documentElement.dataset.journeyStop;
    if (current) setStop(current);
    return () => { window.clearTimeout(pending); window.removeEventListener(JOURNEY_STOP_EVENT, onStop); };
  }, []);

  // The moment the journey moves on, the cards fold into one point and go; they never ride along.
  useEffect(() => {
    if (!landed || leaving) return;
    const timer = window.setInterval(() => {
      const stage = document.querySelector<HTMLElement>(".descent-viewport");
      if (stage?.dataset.travelling === "true" || (stage?.dataset.stop && stage.dataset.stop !== stop)) {
        leavingUntil.current = performance.now() + LEAVE_MS;
        setLeaving(true);
      }
    }, 80);
    return () => window.clearInterval(timer);
  }, [landed, leaving, stop]);
  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => { setLanded(false); setLeaving(false); setDone(0); setCount(0); started.current = 0; }, LEAVE_MS);
    return () => window.clearTimeout(timer);
  }, [leaving]);

  // Wait until the flight is over and the intro has left before saying anything.
  useEffect(() => {
    if (!stop || landed) return;
    const timer = window.setInterval(() => {
      const stage = document.querySelector<HTMLElement>(".descent-viewport");
      if (stage?.dataset.travelling === "false" && stage.dataset.stop === stop && !document.querySelector(".ji")) setLanded(true);
    }, 160);
    return () => window.clearInterval(timer);
  }, [stop, landed]);

  const cards = cardsFor(stop);
  useEffect(() => {
    if (!landed || leaving || done >= cards.length) return;
    const text = cards[done].text;
    if (skipped.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setDone(cards.length); return; }
    if (count >= text.length) {
      const timer = window.setTimeout(() => { started.current = 0; setDone(value => value + 1); setCount(0); }, 320);
      return () => window.clearTimeout(timer);
    }
    // Written by the clock, not by the frame, so a busy 3D scene cannot slow the words down.
    if (!started.current) started.current = performance.now();
    const perLetter = cards[done].kind === "story" ? 9 : 14;
    const timer = window.setTimeout(() => setCount(Math.min(text.length, Math.max(count + 1, Math.floor((performance.now() - started.current) / perLetter)))), 24);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [landed, leaving, done, count, stop]);

  if (!landed || !cards.length) return null;
  return (
    <div className="jc" key={stop} data-leaving={leaving || undefined} onClick={() => { skipped.current = true; setDone(cards.length); }}>
      {cards.slice(0, Math.min(cards.length, done + 1)).map((card, index) => (
        <p key={card.text} className="jc-card" data-kind={card.kind} data-writing={index === done || undefined} aria-label={card.text} style={{ "--i": index } as React.CSSProperties}>
          <span aria-hidden="true">{index < done ? card.text : card.text.slice(0, count)}</span>
          {index === done && <i aria-hidden="true" />}
        </p>
      ))}
    </div>
  );
}
