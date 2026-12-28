import { beforeEach, describe, expect, it, vi } from "vitest";
import { reel } from "../reel";

const away = { on: false, x: 0, y: 0, dx: 0, hit: false };
type Any = Parameters<typeof reel>[0];

describe("reel", () => {
  beforeEach(() => {
    vi.stubGlobal("Image", class { src = ""; naturalWidth = 1280; naturalHeight = 1440; decode() { return Promise.resolve(); } });
  });

  it("puts two halves one next to the other and lets the hand move the cut", async () => {
    const it_ = reel({ pair: "/a.webp" } as Any, { still: false, family: "x", from: null });
    await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
    expect(it_.asp).toBeCloseTo(16 / 9, 2);
    for (let i = 0; i < 60; i++) it_.think(1 / 60, { ...away, on: true, x: -0.5 });
    expect(it_.cut).toBeCloseTo(-0.5, 2);
    expect(it_.next(0, away)).toBeTruthy();
    expect(it_.next(0, away)).toBeNull();
  });

  it("goes round and starts again, and the next one goes on from the same side", () => {
    const one = reel({ turn: "/b.webp", grid: [6, 6, 36], pace: 10 } as Any, { still: false, family: "x", from: null });
    for (let i = 0; i < 300; i++) one.think(1 / 60, away);
    expect(one.turned).toBeCloseTo(14, 0);
    const [x, y, w, h] = one.cell;
    expect(x + w).toBeLessThanOrEqual(1.0001);
    expect(y + h).toBeLessThanOrEqual(1.0001);
    const two = reel({ turn: "/c.webp", grid: [6, 6, 36] } as Any, { still: true, family: "x", from: one });
    two.think(0, away);
    expect(two.turned).toBeCloseTo(one.turned, 5);
  });

  it("does not move by itself for who asked for less motion", () => {
    const it_ = reel({ roll: "/d.webp" } as Any, { still: true, family: "x", from: null });
    for (let i = 0; i < 60; i++) it_.think(1 / 10, away);
    expect(it_.far).toBeCloseTo(0, 5);
  });
});
