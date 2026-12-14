"use client";

import { useEffect, useRef, useState, type FocusEvent } from "react";

/**
 * Steps through `count` stages on its own and loops. `durations` is how long
 * each stage stays up (a single number applies to every stage). Plays only
 * while on screen, not keyboard-focused, and not manually paused.
 * It keeps playing under a reduced-motion preference: the stylesheet swaps
 * movement for quick fades, and the pause control is always available.
 */
export function useAutoplay(count: number, durations: number | number[]) {
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(
    () => typeof IntersectionObserver === "undefined",
  );
  const [held, setHeld] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || held || paused) return;
    const ms = Array.isArray(durations) ? durations[index] ?? 2000 : durations;
    const id = window.setTimeout(
      () => setIndex(index >= count - 1 ? 0 : index + 1),
      ms,
    );
    return () => window.clearTimeout(id);
  }, [visible, held, paused, index, count, durations]);

  return {
    ref,
    paused,
    togglePaused: () => setPaused((p) => !p),
    index: Math.min(index, count - 1),
    holdProps: {
      // Keyboard focus pauses playback; a mouse click does not.
      onFocus: (e: FocusEvent<HTMLElement>) => {
        try {
          if (e.target.matches(":focus-visible")) setHeld(true);
        } catch {
          setHeld(true);
        }
      },
      onBlur: () => setHeld(false),
    },
  };
}
