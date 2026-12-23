import { useEffect } from "react";

/**
 * Listens for the Escape key while `active` is true and invokes `onEscape`.
 *
 * @param {boolean} active - Whether the listener should be attached.
 * @param {() => void} [onEscape] - Callback invoked when Escape is pressed.
 */
export function useEscapeKey(active, onEscape) {
  useEffect(() => {
    if (!active) return;
    const onKey = (e) => {
      if (e.key === "Escape") onEscape?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, onEscape]);
}
