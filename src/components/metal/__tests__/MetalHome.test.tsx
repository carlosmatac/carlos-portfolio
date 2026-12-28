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
    mount.mockReturnValue({ matters: [], unbox: vi.fn(), go: vi.fn(), next: vi.fn(), open, fall: vi.fn(), step: vi.fn(), dispose: vi.fn() });
    const { container } = render(<MetalHome />);
    await waitFor(() => expect(container.querySelector(".mt")).toHaveAttribute("data-mode", "live"));
    const { onOpen } = mount.mock.calls[0][1];
    await waitFor(() => { onOpen(0); expect(screen.getByRole("dialog", { name: "Convexity" })).toBeInTheDocument(); });
    expect(within(screen.getByRole("dialog")).getByRole("button", { name: "Watch it with sound" })).toBeInTheDocument();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(open).toHaveBeenLastCalledWith(null);
  });

  it("opens a box to choose what everything is made of and remembers it", async () => {
    const turn = vi.fn(), unbox = vi.fn();
    const matters = [{ id: "soft", name: "Soft" }, { id: "jelly", name: "Jelly" }];
    mount.mockReturnValue({ matters, turn, unbox, tempt: vi.fn(), go: vi.fn(), next: vi.fn(), open: vi.fn(), fall: vi.fn(), step: vi.fn(), dispose: vi.fn() });
    const { container } = render(<MetalHome />);
    await waitFor(() => expect(container.querySelector(".mt")).toHaveAttribute("data-mode", "live"));
    const { onMatter } = mount.mock.calls[0][1];
    act(() => onMatter(matters[0]));
    fireEvent.click(screen.getByRole("button", { name: "Change the texture" }));
    expect(unbox).toHaveBeenLastCalledWith(true);
    fireEvent.click(screen.getByRole("button", { name: "Jelly" }));
    expect(turn).toHaveBeenCalledWith("jelly");
    act(() => onMatter(matters[1]));
    expect(screen.getByRole("button", { name: "Jelly" })).toHaveAttribute("aria-pressed", "true");
    expect(sessionStorage.getItem("metal-made-of")).toBe("jelly");
    // it stays open to try another one, and closes with Escape
    expect(screen.getByRole("button", { name: "Close" })).toHaveAttribute("aria-expanded", "true");
    act(() => { window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })); });
    expect(unbox).toHaveBeenLastCalledWith(false);
  });
});
