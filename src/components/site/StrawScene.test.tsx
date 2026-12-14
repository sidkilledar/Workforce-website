import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { StrawScene } from "./StrawScene";
import { StrawRuleExample } from "./StrawRuleExample";
import { sceneConfigs, sceneDurations, sceneScenes } from "./straw-scene-data";

class VisibleObserver {
  constructor(private cb: IntersectionObserverCallback) {}
  observe = (el: Element) =>
    this.cb([{ isIntersecting: true, target: el } as IntersectionObserverEntry], this as never);
  unobserve = () => {};
  disconnect = () => {};
  takeRecords = () => [];
}

function advance(ms: number) {
  for (let t = 0; t < ms; t += 100) {
    act(() => {
      vi.advanceTimersByTime(Math.min(100, ms - t));
    });
  }
}
const scene = (c: HTMLElement) => c.querySelector(".scene")!.getAttribute("data-scene");

beforeEach(() => {
  vi.stubGlobal("IntersectionObserver", VisibleObserver);
  vi.useFakeTimers();
});
afterEach(() => vi.useRealTimers());

describe("StrawScene", () => {
  it("plays through every scene on its own and loops, with no step buttons", () => {
    const { container } = render(<StrawScene />);
    const seen = [scene(container)];
    sceneDurations.forEach((ms) => {
      advance(ms);
      seen.push(scene(container));
    });
    expect(seen).toEqual(["0", "1", "2", "3", "4", "5", "0"]);
    expect(screen.queryByRole("button", { name: /next|approve|reset|replay/i })).not.toBeInTheDocument();
  });

  it("is quick: the whole loop is under 16 seconds and no scene lingers over 3.5s", () => {
    expect(sceneDurations).toHaveLength(sceneScenes);
    expect(sceneDurations.reduce((a, b) => a + b, 0)).toBeLessThan(16000);
    expect(Math.max(...sceneDurations)).toBeLessThanOrEqual(3500);
  });

  it("explains each step with a caption, and approval comes before 'approved'", () => {
    const { container } = render(<StrawScene industry="catering" />);
    const captions = sceneConfigs.catering.captions;
    for (let i = 0; i < sceneScenes; i += 1) {
      expect(screen.getByText(captions[i])).toBeInTheDocument();
      advance(sceneDurations[i]);
    }
    expect(captions[4]).toMatch(/approve/i);
    expect(scene(container)).toBe("0");
  });

  it("has industry-specific content on each page", () => {
    const { unmount } = render(<StrawScene industry="campus" />);
    expect(screen.getByText("Student shifts")).toBeInTheDocument();
    expect(screen.queryByText(/oat milk|cold brew/i)).not.toBeInTheDocument();
    unmount();
    render(<StrawScene industry="catering" />);
    expect(screen.getByText("Event crews")).toBeInTheDocument();
    expect(screen.queryByText(/oat milk|cold brew|lifeguard/i)).not.toBeInTheDocument();
  });

  it("keeps playing while the mouse is over it, and pauses only via the control", () => {
    const { container } = render(<StrawScene />);
    const root = container.querySelector(".scene")!;
    fireEvent.mouseEnter(root);
    fireEvent.mouseOver(root);
    advance(sceneDurations[0]);
    expect(scene(container)).toBe("1");
    fireEvent.click(screen.getByRole("button", { name: "Pause animation" }));
    advance(10000);
    expect(scene(container)).toBe("1");
    fireEvent.click(screen.getByRole("button", { name: "Play animation" }));
    advance(sceneDurations[1]);
    expect(scene(container)).toBe("2");
  });
});

describe("StrawRuleExample", () => {
  it("asks first, takes the confirmation, then reports the rule saved", () => {
    render(<StrawRuleExample />);
    expect(screen.queryByText("Rule saved")).not.toBeInTheDocument();
    advance(1300);
    expect(screen.getByText(/Save this as a rule\?/)).toBeInTheDocument();
    expect(screen.queryByText("Rule saved")).not.toBeInTheDocument();
    advance(1500);
    expect(screen.getByText("Yes, save it.")).toBeInTheDocument();
    expect(screen.queryByText("Rule saved")).not.toBeInTheDocument();
    advance(1300);
    expect(screen.getByText("Rule saved")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("reduced motion", () => {
  it("keeps playing and keeps the pause control when the user prefers reduced motion", () => {
    vi.stubGlobal("matchMedia", (q: string) => ({
      matches: q.includes("prefers-reduced-motion"),
      media: q, addEventListener() {}, removeEventListener() {},
      addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false,
    }));
    const { container } = render(<StrawScene />);
    advance(sceneDurations[0]);
    expect(scene(container)).toBe("1");
    expect(screen.getByRole("button", { name: "Pause animation" })).toBeInTheDocument();
  });
});
