import { describe, expect, it } from "vitest";
import { STATIONS } from "@/content/stations";
import { hand } from "../scene/hand.js";
import { FIRST_DAY, LAST, POSITIONS, STEPS, TODAY, changes, hintFor, stepAt, stepOf, told } from "../story";

describe("The journey's story", () => {
  it("gives every station of the header, and the ending, a step to start at, in the same order", () => {
    const starts = [...STATIONS.map(station => station.id), "next"].map(stepOf);
    expect(starts).not.toContain(-1);
    expect(starts).toEqual([...starts].sort((a, b) => a - b));
    expect(stepOf("earth")).toBe(-1);
  });

  it("goes back in time without ever turning round, until the ending", () => {
    const days = STEPS.slice(0, LAST).map(step => step.day);
    expect(days).toEqual([...days].sort((a, b) => b - a));
    expect(days.at(-1)).toBe(1);
    expect(STEPS[LAST].day).toBe(TODAY);
    expect(TODAY).toBeGreaterThan(FIRST_DAY.madrid);
  });

  it("turns the scroll into steps and stays inside the story", () => {
    POSITIONS.forEach((screens, step) => expect(stepAt(screens)).toBeCloseTo(step));
    expect(stepAt((POSITIONS[2] + POSITIONS[3]) / 2)).toBeCloseTo(2.5);
    expect(stepAt(-3)).toBe(0);
    expect(stepAt(999)).toBe(LAST);
    expect(changes(0)).toBe(false);
    expect(changes(1)).toBe(true);
  });

  it("can be told in plain words, with the names of the companies", () => {
    expect(told(STEPS[0])).toBe("I'm a data engineer at Booking.com. Why?");
    expect(told(STEPS[1])).toBe("Because I work at Nfq, a consulting firm that takes me inside other companies. But why data?");
    for (const step of STEPS) expect(told(step)).not.toMatch(/[*~{}|]/);
  });

  it("says how to go on at every step, and knows how to write it by hand", () => {
    const written = STEPS.flatMap((step, i) => [step.ask, step.answer, hintFor(i, false), hintFor(i, true)]);
    for (const words of [...written, "↓"]) if (words) expect(hand(words)).toContain("<path");
    expect([hintFor(0, false), hintFor(0, true), hintFor(1, true)]).toEqual(["Click or scroll|to find out", "Tap or scroll|to find out", "Keep|scrolling"]);
  });
});
