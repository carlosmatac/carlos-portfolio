import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Journey from "../Journey";
import { STEPS, stepOf } from "../story";

const scene = vi.hoisted(() => ({ mount: vi.fn(), jump: vi.fn(), dispose: vi.fn() }));
vi.mock("../scene/scene", () => ({ mount: scene.mount }));

const show = async () => {
  const page = render(<><a href="/journey#granada" data-journey-target="granada">Granada</a><Journey /></>);
  await act(() => vi.waitFor(() => expect(scene.mount).toHaveBeenCalled()));
  return page;
};

describe("Journey", () => {
  beforeEach(() => { scene.mount.mockReturnValue({ jump: scene.jump, dispose: scene.dispose }); });
  afterEach(() => { cleanup(); vi.clearAllMocks(); window.location.hash = ""; });

  it("has the whole story in the page, with a single title", async () => {
    await show();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("main").querySelectorAll("section")).toHaveLength(STEPS.length);
    expect(screen.getByRole("main")).toHaveTextContent("HAT.tec, a startup in Munich");
  });

  it("starts at the stop of the address and jumps to the ones of the header", async () => {
    window.location.hash = "#munich";
    await show();
    expect(scene.mount.mock.calls[0][1].start).toBe(stepOf("munich"));
    fireEvent.click(screen.getByRole("link", { name: "Granada" }));
    expect(scene.jump).toHaveBeenCalledWith(stepOf("granada"));
  });

  it("tells the header where it is", async () => {
    const heard = vi.fn();
    window.addEventListener("journey:stop", event => heard((event as CustomEvent).detail));
    await show();
    act(() => scene.mount.mock.calls[0][1].onStep(6));
    expect(heard).toHaveBeenCalledWith("brno");
  });

  it("builds the scene again when the screen changes shape, and takes it away on leaving", async () => {
    const { unmount } = await show();
    act(() => scene.mount.mock.calls[0][1].onReshape(5));
    await vi.waitFor(() => expect(scene.mount).toHaveBeenCalledTimes(2));
    expect(scene.mount.mock.calls[1][1].start).toBe(5);
    unmount();
    expect(scene.dispose).toHaveBeenCalledTimes(2);
  });

  it("falls back to the plain story when the browser cannot draw it", async () => {
    scene.mount.mockReturnValue(null);
    const { container } = await show();
    expect(container.querySelector(".jr")).toHaveAttribute("data-plain");
  });
});
