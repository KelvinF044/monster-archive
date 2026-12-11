"use client";

import { useEffect } from "react";
import { MEMBER_ACCENTS } from "@/lib/design/colors";
import { useBias } from "@/lib/design/bias";

/** Paints the site's small accents in the favorite member's color (set on <html>). */
export default function BiasTheme() {
  const [bias] = useBias();
  useEffect(() => {
    const root = document.documentElement;
    const color = bias ? MEMBER_ACCENTS[bias] : undefined;
    if (color) {
      root.dataset.bias = bias;
      root.style.setProperty("--bias", color);
    } else {
      delete root.dataset.bias;
      root.style.removeProperty("--bias");
    }
  }, [bias]);
  return null;
}
