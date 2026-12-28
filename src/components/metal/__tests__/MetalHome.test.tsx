import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { apps } from "@/content/apps";
import MetalHome from "../MetalHome";

const mount = vi.fn();
const router = { push: vi.fn(), prefetch: vi.fn() };
vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("../stage", () => ({ mount: (...args: unknown[]) => mount(...args) }));

describe("MetalHome", () => {
  beforeEach(() => {
    mount.mockReset();
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    Object.defineProperty(document, "fonts", { configurable: true, value: { load: () => Promise.resolve([]) } });
  });

  it("is an ordinary page with every project in it when there is no WebGL", async () => {
    mount.mockReturnValue(null);
    const { container } = render(<MetalHome />);
    await waitFor(() => expect(container.querySelector(".mt")).toHaveAttribute("data-mode", "plain"));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Hi, I’m Carlos.");
    for (const app of apps) expect(screen.getByRole("button", { name: new RegExp(`^${app.name}`) })).toBeInTheDocument();
  });

  it("opens a project and goes back with Escape", async () => {
    const open = vi.fn();
    mount.mockReturnValue({ go: vi.fn(), next: vi.fn(), open, fall: vi.fn(), step: vi.fn(), dispose: vi.fn() });
    const { container } = render(<MetalHome />);
    await waitFor(() => expect(container.querySelector(".mt")).toHaveAttribute("data-mode", "live"));
    const { onOpen } = mount.mock.calls[0][1];
    await waitFor(() => { onOpen(0); expect(screen.getByRole("dialog", { name: "Convexity" })).toBeInTheDocument(); });
    expect(within(screen.getByRole("dialog")).getByRole("button", { name: "Watch it with sound" })).toBeInTheDocument();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(open).toHaveBeenLastCalledWith(null);
  });

  it("offers to turn everything into the next material and remembers which one it is made of", async () => {
    const turn = vi.fn();
    mount.mockReturnValue({ turn, tempt: vi.fn(), go: vi.fn(), next: vi.fn(), open: vi.fn(), fall: vi.fn(), step: vi.fn(), dispose: vi.fn() });
    const { container } = render(<MetalHome />);
    await waitFor(() => expect(container.querySelector(".mt")).toHaveAttribute("data-mode", "live"));
    act(() => mount.mock.calls[0][1].onMatter({ id: "jelly" }, { ask: "Make it lava" }));
    fireEvent.click(screen.getByRole("button", { name: "Make it lava" }));
    expect(turn).toHaveBeenCalledWith();
    expect(sessionStorage.getItem("metal-made-of")).toBe("jelly");
  });
});
