"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";
import { canGoBack, forgetLastPage, haptic, isIOS, isTouchApp, parentPath, trackNavigation } from "@/lib/app/native";

const PULL_TRIGGER = 72; // px the finger must drag (after resistance) to refresh
const PULL_MAX = 110;
const EDGE = 24; // px from the left edge where the back swipe starts
const SWIPE_TRIGGER = 90;

/** True when the touch starts inside something that scrolls on its own (search results, a menu, a carousel). */
function insideScroller(target: EventTarget | null, axis: "x" | "y") {
  let element = target as HTMLElement | null;
  while (element && element !== document.body) {
    if (element.closest("dialog[open], [data-no-gestures]")) return true;
    const style = getComputedStyle(element);
    const overflow = axis === "y" ? style.overflowY : style.overflowX;
    if ((overflow === "auto" || overflow === "scroll")) {
      if (axis === "y" && element.scrollHeight > element.clientHeight && element.scrollTop > 0) return true;
      if (axis === "x" && element.scrollWidth > element.clientWidth && element.scrollLeft > 0) return true;
    }
    element = element.parentElement;
  }
  return false;
}

/**
 * Native-app gestures, only in the installed app on a phone:
 * - pull down at the top of a page to refresh it (iPhone apps from the home screen have no reload button);
 * - on iPhone, slide from the left edge to go back (Android already has its own back gesture).
 */
export default function AppGestures() {
  const router = useRouter();
  const pathname = usePathname();
  const { locale } = useLanguage();
  const pt = locale === "pt-BR";
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [swipe, setSwipe] = useState(0);
  const gesture = useRef<{ mode: "pull" | "swipe" | null; x: number; y: number; decided: boolean }>({ mode: null, x: 0, y: 0, decided: false });
  const pullRef = useRef(0);
  const swipeRef = useRef(0);
  const refreshingRef = useRef(false);

  useEffect(() => {
    trackNavigation(pathname);
  }, [pathname]);

  useEffect(() => {
    if (!isTouchApp() || pathname.startsWith("/admin")) return;
    const allowSwipe = isIOS();

    function start(event: TouchEvent) {
      if (event.touches.length !== 1 || refreshingRef.current) return;
      const touch = event.touches[0];
      const g = gesture.current;
      g.mode = null;
      if ((event.target as Element | null)?.closest?.("[data-no-gestures]")) return; // globe, games...
      g.x = touch.clientX;
      g.y = touch.clientY;
      g.decided = false;
      g.mode = null;
      if (allowSwipe && touch.clientX <= EDGE) g.mode = "swipe";
      else if (window.scrollY <= 0 && !insideScroller(event.target, "y") && !document.querySelector("dialog[open]")) g.mode = "pull";
    }

    function move(event: TouchEvent) {
      const g = gesture.current;
      if (!g.mode) return;
      const touch = event.touches[0];
      const dx = touch.clientX - g.x;
      const dy = touch.clientY - g.y;
      if (!g.decided) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        g.decided = true;
        // A pull must go down, a swipe must go right; anything else is normal scrolling.
        if (g.mode === "pull" && (dy <= 0 || Math.abs(dx) > Math.abs(dy))) g.mode = null;
        if (g.mode === "swipe" && (dx <= 0 || Math.abs(dy) > Math.abs(dx))) g.mode = null;
        if (!g.mode) return;
      }
      if (event.cancelable) event.preventDefault();
      if (g.mode === "pull") {
        const value = Math.min(PULL_MAX, dy * 0.5);
        if (value >= PULL_TRIGGER && pullRef.current < PULL_TRIGGER) haptic();
        pullRef.current = value;
        setPull(value);
      } else {
        const value = Math.max(0, dx);
        if (value >= SWIPE_TRIGGER && swipeRef.current < SWIPE_TRIGGER) haptic();
        swipeRef.current = value;
        setSwipe(value);
      }
    }

    function end() {
      const g = gesture.current;
      if (g.mode === "pull") {
        if (pullRef.current >= PULL_TRIGGER) {
          refreshingRef.current = true;
          setRefreshing(true);
          setPull(56);
          router.refresh();
          // router.refresh has no "done" signal: give the new data a moment, then settle.
          window.setTimeout(() => {
            refreshingRef.current = false;
            setRefreshing(false);
            setPull(0);
          }, 900);
        } else {
          setPull(0);
        }
        pullRef.current = 0;
      } else if (g.mode === "swipe") {
        if (swipeRef.current >= SWIPE_TRIGGER) {
          if (canGoBack()) {
            forgetLastPage();
            router.back();
          } else if (window.location.pathname !== "/") {
            router.push(parentPath(window.location.pathname));
          }
        }
        swipeRef.current = 0;
        setSwipe(0);
      }
      g.mode = null;
    }

    window.addEventListener("touchstart", start, { passive: true });
    window.addEventListener("touchmove", move, { passive: false });
    window.addEventListener("touchend", end);
    window.addEventListener("touchcancel", end);
    return () => {
      window.removeEventListener("touchstart", start);
      window.removeEventListener("touchmove", move);
      window.removeEventListener("touchend", end);
      window.removeEventListener("touchcancel", end);
    };
  }, [pathname, router]);

  const ready = pull >= PULL_TRIGGER || refreshing;
  const swipeReady = swipe >= SWIPE_TRIGGER;

  return (
    <>
      {(pull > 0 || refreshing) && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-x-0 z-[70] flex justify-center"
          style={{ top: `calc(env(safe-area-inset-top) + ${Math.max(8, pull - 28)}px)`, transition: pull === 0 || refreshing ? "top 200ms ease" : undefined }}
        >
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-full border shadow-lg backdrop-blur ${ready ? "border-violet-400/60 bg-violet-500/30" : "border-white/15 bg-zinc-900/90"}`}
          >
            <svg
              viewBox="0 0 24 24"
              className={`h-5 w-5 text-white ${refreshing ? "animate-spin" : ""}`}
              style={refreshing ? undefined : { transform: `rotate(${pull * 3}deg)` }}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M20 12a8 8 0 1 1-2.34-5.66" />
              <path d="M20 4v4h-4" />
            </svg>
            <span className="sr-only">{refreshing ? (pt ? "Atualizando" : "Refreshing") : ready ? (pt ? "Solte para atualizar" : "Release to refresh") : (pt ? "Puxe para atualizar" : "Pull to refresh")}</span>
          </span>
        </div>
      )}
      {swipe > 0 && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-y-0 left-0 z-[70] flex items-center">
          <span
            className={`flex h-11 w-11 items-center justify-center rounded-full border shadow-lg backdrop-blur ${swipeReady ? "border-violet-400/60 bg-violet-500/40" : "border-white/15 bg-zinc-900/90"}`}
            style={{ transform: `translateX(${Math.min(swipe, 130) * 0.6 - 30}px)`, opacity: Math.min(1, swipe / 60) }}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m15 5-7 7 7 7" /></svg>
          </span>
        </div>
      )}
    </>
  );
}
