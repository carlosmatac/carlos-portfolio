import { describe, expect, it } from "vitest";
import { joints } from "../figure";

const pose = { yaw: 0, look: 0, phase: 0, walk: 0, push: 0, sit: 0, air: 0, time: 0, nod: 0 };

describe("joints", () => {
  it("never bends into something that cannot be drawn", () => {
    for (const change of [{}, { walk: 1 }, { push: 1, walk: 1 }, { sit: 1 }, { air: 1 }, { wave: 1 }, { sit: 0.5, air: 0.5 }])
      for (let phase = 0; phase < 7; phase += 0.5) expect([...joints({ ...pose, ...change, phase, yaw: phase }).J].every(Number.isFinite)).toBe(true);
  });

  it("stands with his feet on the ground and his head on top", () => {
    const { J } = joints(pose), height = (joint: number) => J[joint * 3 + 1];
    expect(height(2)).toBeCloseTo(0.046, 2);
    expect(height(15)).toBeGreaterThan(height(14));
  });

  it("says hello with one hand", () => {
    const { J } = joints({ ...pose, wave: 1 }), height = (joint: number) => J[joint * 3 + 1];
    expect(height(10)).toBeGreaterThan(height(8));
    expect(height(13)).toBeLessThan(height(11));
  });
});
