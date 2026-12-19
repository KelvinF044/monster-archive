import { useEffect } from "react";

/**
 * On computers the whole game is sized in rem and the root font size follows the window, so the
 * same layout fills a 1366×768 laptop or a 4K monitor without scrolling. Phones keep 16px.
 */
export function useFitRootFont() {
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.style.fontSize;
    const fit = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const factor = w < 1024 ? 1 : Math.min(1.5, Math.max(0.875, Math.min(w / 1920, h / 1080)));
      root.style.fontSize = `${16 * factor}px`;
    };
    fit();
    window.addEventListener("resize", fit);
    return () => {
      window.removeEventListener("resize", fit);
      root.style.fontSize = previous;
    };
  }, []);
}
