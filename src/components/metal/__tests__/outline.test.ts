import { describe, expect, it } from "vitest";
import { outline } from "../outline";

describe("the outline of his profile", () => {
  const { data, n, reach } = outline(64);
  const at = (x: number, y: number) => data[Math.round(((y + 0.5) / reach + 1) * n / 2 - 0.5) * n + Math.round((x / reach + 1) * n / 2 - 0.5)];

  it("leaves room for the words in the middle of the head", () => {
    for (const x of [-0.6, 0, 0.6]) for (const y of [-0.4, 0, 0.4]) expect(at(x, y)).toBeLessThan(-0.1);
  });

  it("is open air in front of the face and over the hair", () => {
    expect(at(1.4, -0.3)).toBeGreaterThan(0.2);
    expect(at(0, 1.08)).toBeGreaterThan(0);
  });

  it("goes on down through the shoulders without closing", () => {
    expect(at(0, -2)).toBeLessThan(-0.5);
  });
});
