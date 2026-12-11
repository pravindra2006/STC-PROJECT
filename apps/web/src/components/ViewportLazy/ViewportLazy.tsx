import type { ReactNode } from "react";
import { useInView } from "react-intersection-observer";

export interface ViewportLazyProps {
  children: ReactNode;
  fallback: ReactNode;
  /** IntersectionObserver rootMargin — default `"500px 0px"` preloads below-fold bands ahead of scroll. */
  rootMargin?: string;
  /** Optional minimum height to prevent layout shift prior to hydration. */
  minHeight?: number | string;
}

/**
 * Defers mounting of heavy below-the-fold sections and data triggers until the
 * user scrolls within `rootMargin` of the viewport (`react-intersection-observer`).
 */
export function ViewportLazy({
  children,
  fallback,
  rootMargin = "500px 0px",
  minHeight,
}: ViewportLazyProps) {
  const { ref, inView } = useInView({
    rootMargin,
    triggerOnce: true,
    fallbackInView: true,
  });

  return (
    <div ref={ref} style={minHeight !== undefined && !inView ? { minHeight } : undefined}>
      {inView ? children : fallback}
    </div>
  );
}
