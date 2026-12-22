let stop: (() => void) | null = null;

/**
 * Keeps the page where it is during a refresh. When a filter changed the address without reloading (setUrlParams),
 * the router takes the answer for a new page and goes back to the top. The first jump is undone before it is
 * painted, unless the visitor touched the page in the meantime.
 */
export function keepScroll() {
  stop?.();
  const top = window.scrollY;
  if (top === 0) return;
  const controller = new AbortController();
  const timer = window.setTimeout(() => stop?.(), 8000);
  stop = () => {
    controller.abort();
    window.clearTimeout(timer);
    stop = null;
  };
  const options = { passive: true, signal: controller.signal };
  window.addEventListener("scroll", () => {
    if (window.scrollY > 0) return;
    stop?.();
    window.scrollTo({ top, behavior: "instant" });
  }, options);
  for (const type of ["wheel", "touchmove", "pointerdown", "keydown"]) window.addEventListener(type, () => stop?.(), options);
}
