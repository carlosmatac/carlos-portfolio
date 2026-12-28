import { afterEach, describe, expect, it, vi } from "vitest";
import { ears } from "../voice";

/** An AudioContext that hears whatever the test tells it. */
const made = (level: (hz: number) => number) => {
  const source = vi.fn(() => ({ connect: vi.fn() }));
  class Fake {
    sampleRate = 48000;
    destination = {};
    createAnalyser = () => ({
      fftSize: 1024, frequencyBinCount: 512, connect: vi.fn(),
      getByteFrequencyData: (to: Uint8Array) => to.forEach((_, i) => { to[i] = level((i * 48000) / 1024) * 255; }),
    });
    createMediaElementSource = source;
    resume = vi.fn();
    close = () => Promise.resolve();
  }
  vi.stubGlobal("AudioContext", Fake);
  return source;
};
const hear = (it_: ReturnType<typeof ears>) => { for (let i = 0; i < 60; i++) it_.listen(1 / 60); return it_.voice; };

describe("ears", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("tells the low notes from the high ones, even when they are quiet", () => {
    made(hz => (hz < 180 ? 0.4 : 0));
    const it_ = ears();
    it_.follow(document.createElement("video"), "/films/dust.mp4");
    const { bands, loud } = hear(it_);
    expect(bands[0]).toBeGreaterThan(0.7);
    expect(bands[6]).toBeLessThan(0.05);
    expect(loud).toBeGreaterThan(0.1);
  });

  it("stays still when nothing sounds", () => {
    made(() => 0);
    const it_ = ears();
    it_.follow(document.createElement("video"), "/films/dust.mp4");
    expect(hear(it_).loud).toBe(0);
  });

  it("takes the sound of a film only once and leaves alone one from another address", () => {
    const source = made(() => 0), it_ = ears(), film = document.createElement("video");
    it_.follow(film, "https://example.com/film.mp4");
    expect(source).not.toHaveBeenCalled();
    it_.follow(film, "/films/dust.mp4");
    it_.follow(film, "/films/aksum.mp4");
    expect(source).toHaveBeenCalledTimes(1);
  });
});
