import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { apps, type Show } from "./apps";
import { LIVE } from "@/components/metal/live";

const here = (file: string) => existsSync(join(process.cwd(), "public", file));
const showsOf = (show: Show | Show[]) => (Array.isArray(show) ? show : [show]);

describe("apps", () => {
  it.each(apps.map(app => [app.name, app] as const))("%s tells how it was made, with something to see in each part", (_, app) => {
    expect(app.parts.length).toBeGreaterThanOrEqual(3);
    expect(app.parts.length).toBeLessThanOrEqual(5);
    for (const part of app.parts) {
      expect(part.title.length).toBeLessThanOrEqual(2);
      expect(part.text.length).toBeLessThan(190);
      const shows = showsOf(part.show);
      if (shows.length > 1) for (const show of shows) expect(show.label).toBeTruthy();
      for (const show of shows) {
        if ("live" in show) expect(LIVE).toHaveProperty(show.live);
        else expect(here(Object.values({ ...show, label: "", shape: "", grid: "", pace: "" }).find(it => typeof it === "string" && it.startsWith("/")) as string)).toBe(true);
      }
    }
  });
});
