/**
 * Calls `callback` the first time `el` scrolls into view, then stops watching.
 * Replaces the old site's useIntersectionObserver hook, with the same
 * one-shot behavior: it fires once, as soon as any part of the element is
 * visible past `threshold`.
 */
export function onFirstView(
  el: Element | null,
  callback: () => void,
  { threshold = 0, rootMargin = "0%" }: { threshold?: number; rootMargin?: string } = {},
): void {
  if (!el) return;
  const observer = new IntersectionObserver(
    (entries, obs) => {
      if (entries[0] && entries[0].intersectionRatio > 0) {
        obs.unobserve(el);
        callback();
      }
    },
    { threshold, rootMargin },
  );
  observer.observe(el);
}
