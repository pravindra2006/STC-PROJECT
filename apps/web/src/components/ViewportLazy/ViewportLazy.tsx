import type { ReactNode } from "react";
import { useInView } from "react-intersection-observer";

export interface ViewportLazyProps {
  children: ReactNode;
  fallback: ReactNode;
  /** IntersectionObserver rootMargin — default `"1800px 0px"` (~2 viewports) preloads below-fold bands well ahead of scroll. */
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
  rootMargin = "1800px 0px",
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
