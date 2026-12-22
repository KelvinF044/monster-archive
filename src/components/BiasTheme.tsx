"use client";

import { useSitePath } from "@/lib/i18n/navigation";
import { useEffect, useRef } from "react";
import { MEMBER_ACCENTS } from "@/lib/design/colors";
import { useBias, useMarathon } from "@/lib/design/bias";
import { ACCOUNT_SYNC_EVENT, loadAccountPrefs, saveAccountPref } from "@/lib/design/accountPrefs";

const NIGHT = "#07060b";

/** Mixes 22% of a member color into the site's night color (readable white status-bar icons). */
function tintNight(hex: string) {
  const parse = (value: string) => [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16));
  const [r, g, b] = parse(hex.length === 7 ? hex : NIGHT);
  const [nr, ng, nb] = parse(NIGHT);
  const mix = (a: number, n: number) => Math.round(n + (a - n) * 0.22).toString(16).padStart(2, "0");
  return `#${mix(r, nr)}${mix(g, ng)}${mix(b, nb)}`;
}

/**
 * Paints the site's small accents in the favorite member's color (set on <html>), and keeps the
 * device choices (bias, marathon) in step with the signed-in account: the account wins when it has a value.
 */
export default function BiasTheme() {
  const [bias, setBias] = useBias();
  const [marathon, setMarathon] = useMarathon();
  const pathname = useSitePath();
  const lastSync = useRef(0);
  const local = useRef({ bias, marathon });
  useEffect(() => { local.current = { bias, marathon }; }, [bias, marathon]);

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
    // Phone status bar / browser bar: the night color with a hint of the bias color.
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.content = color ? tintNight(color) : NIGHT;
  }, [bias]);

  useEffect(() => {
    let alive = true;
    const sync = async (force: boolean) => {
      const now = Date.now();
      if (!force && now - lastSync.current < 60_000) return;
      lastSync.current = now;
      const prefs = await loadAccountPrefs();
      if (!alive || !prefs?.signedIn) return;
      const current = local.current;
      if (prefs.hasProfile && prefs.bias !== null && prefs.bias !== current.bias) setBias(prefs.bias);
      if (prefs.marathon !== null) {
        const mode = prefs.marathon ? "on" : "off";
        if (mode !== current.marathon) setMarathon(mode);
      } else if (current.marathon === "on") {
        void saveAccountPref({ marathon: true });
      }
    };
    void sync(pathname.startsWith("/account"));
    const onRequest = () => void sync(true);
    const onFocus = () => void sync(false);
    window.addEventListener(ACCOUNT_SYNC_EVENT, onRequest);
    window.addEventListener("focus", onFocus);
    return () => {
      alive = false;
      window.removeEventListener(ACCOUNT_SYNC_EVENT, onRequest);
      window.removeEventListener("focus", onFocus);
    };
  }, [pathname, setBias, setMarathon]);

  return null;
}
