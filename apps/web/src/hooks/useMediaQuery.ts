import { useEffect, useState } from "react";

/**
 * Tracks whether a CSS media query currently matches (`matchMedia`).
 * SSR-safe: defaults to `initialValue` when `window` is unavailable.
 */
export function useMediaQuery(query: string, initialValue = false): boolean {
  const [matches, setMatches] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.matchMedia(query).matches : initialValue,
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);

  return matches;
}
