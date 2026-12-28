import { describe, expect, it } from "vitest";
import { DYES, lightOf, MATTERS, matterOf } from "../matter";
import { APP, BOY, METAL, WINDOW, WORD } from "../shaders";

describe("what the page is made of", () => {
  it("is born of soft plastic, and goes back to it when it does not know what it is asked for", () => {
    expect(MATTERS[0].id).toBe("soft");
    expect(matterOf(null)).toBe(0);
    expect(matterOf("cheese")).toBe(0);
    expect(MATTERS[matterOf("cake")].id).toBe("cake");
  });

  it("has every material different and with its own name", () => {
    expect(new Set(MATTERS.map(it => it.id)).size).toBe(MATTERS.length);
    expect(new Set(MATTERS.map(it => it.name)).size).toBe(MATTERS.length);
  });

  it("can pour every piece in every material", () => {
    for (const matter of MATTERS) for (const piece of [APP, METAL, WORD, BOY, WINDOW]) {
      const code = piece(matter.glsl ? matter : null);
      expect(code).toMatch(/^#version 300 es/);
      expect(code).not.toMatch(/undefined|\[object/);
      if (!matter.glsl) expect(code).not.toContain("struct Skin");
      else expect(code).toContain(matter.furry ? "combed(" : "vec3 matter(Skin k)");
    }
  });
});

describe("lightOf", () => {
  it("gives every sound four colours, from the deepest to the hottest", () => {
    const bright = (c: number[]) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
    MATTERS.forEach((_, i) => {
      for (const dye of ["#4f9bf5", "#1f6b55", "#b4ec28", "#ff8a3d"]) {
        const light = lightOf(i, DYES.of(dye));
        expect(light).toHaveLength(4);
        for (const v of light.flat()) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(1); }
        expect(bright(light[3])).toBeGreaterThan(bright(light[1]));
        expect(bright(light[1])).toBeGreaterThan(bright(light[0]));
      }
    });
  });
});
