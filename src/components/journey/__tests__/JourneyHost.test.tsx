import { act, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import JourneyHost from "../JourneyHost";
import { borrowed, climbed, isClimbing, want } from "../lend";

const page = vi.hoisted(() => ({ path: "/", back: vi.fn(), push: vi.fn(), mount: vi.fn() }));
const made = { jump: vi.fn(), wake: vi.fn(), sleep: vi.fn(), paint: vi.fn(), dispose: vi.fn() };
vi.mock("next/navigation", () => ({ usePathname: () => page.path, useRouter: () => ({ back: page.back, push: page.push }) }));
vi.mock("../scene/scene", () => ({ mount: page.mount }));

const drawn = () => waitFor(() => expect(borrowed()).toBe(made));
const turn = (deltaY: number) => act(() => { window.dispatchEvent(new WheelEvent("wheel", { deltaY })); });

describe("JourneyHost", () => {
  beforeEach(() => { page.path = "/"; page.mount.mockReturnValue(made); window.scrollTo = vi.fn() as typeof window.scrollTo; });
  afterEach(() => { act(() => want(false)); climbed(); vi.clearAllMocks(); });

  it("keeps the same Journey from the home page to its own", async () => {
    const { container, rerender } = render(<JourneyHost />);
    expect(container).toBeEmptyDOMElement();
    act(() => want(true));
    await drawn();
    expect(page.mount.mock.calls[0][1].asleep).toBe(true);
    expect(container.querySelector(".jr")).toHaveAttribute("inert");
    page.path = "/journey";
    rerender(<JourneyHost />);
    expect(made.wake).toHaveBeenCalledOnce();
    expect(page.mount).toHaveBeenCalledOnce();
    expect(container.querySelector(".jr")).not.toHaveAttribute("inert");
  });

  it("goes back up to the home page with one notch, but not with what is left of the scroll that got to the top", async () => {
    vi.spyOn(performance, "now").mockReturnValue(1000);
    page.path = "/journey";
    render(<JourneyHost />);
    await drawn();
    turn(-100);
    expect(page.push).not.toHaveBeenCalled();
    vi.spyOn(performance, "now").mockReturnValue(1400);
    turn(-100);
    expect(page.push).toHaveBeenCalledWith("/#about");
    expect(isClimbing()).toBe(true);
    vi.restoreAllMocks();
  });
});
