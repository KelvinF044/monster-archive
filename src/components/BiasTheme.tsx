"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { MEMBER_ACCENTS } from "@/lib/design/colors";
import { useBias, useMarathon } from "@/lib/design/bias";
import { ACCOUNT_SYNC_EVENT, loadAccountPrefs, saveAccountPref } from "@/lib/design/accountPrefs";

/**
 * Paints the site's small accents in the favorite member's color (set on <html>), and keeps the
 * device choices (bias, marathon) in step with the signed-in account: the account wins when it has a value.
 */
export default function BiasTheme() {
  const [bias, setBias] = useBias();
  const [marathon, setMarathon] = useMarathon();
  const pathname = usePathname();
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
