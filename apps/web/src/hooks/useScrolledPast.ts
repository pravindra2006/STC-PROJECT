import { useEffect, useState } from "react";

/**
 * Tracks whether `window.scrollY` has scrolled past `threshold` pixels using `requestAnimationFrame` throttling.
 */
export function useScrolledPast(threshold: number): boolean {
  const [scrolledPast, setScrolledPast] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.scrollY > threshold : false,
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    let ticking = false;
    const update = () => {
      ticking = false;
      const next = window.scrollY > threshold;
      setScrolledPast((prev) => (prev === next ? prev : next));
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);

  return scrolledPast;
}
