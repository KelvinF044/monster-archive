"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import type { Howl } from "howler";

import {
  SFX_BASE, SFX_DEFAULT_VOLUME, SFX_FILES, SFX_GAIN, SFX_PREF_KEY,
  readSfxPref, soundOffByDefault, type SfxName,
} from "./sounds";

type PlayOptions = {
  /** This sound already tells the player about money (e.g. a contract): skip the money sound. */
  coversMoney?: boolean;
};

export type Sfx = {
  /** False until the preference was read in the browser. */
  ready: boolean;
  muted: boolean;
  volume: number;
  play: (name: SfxName, options?: PlayOptions) => void;
  /** Money in/out sound, unless another sound just covered it. */
  money: (delta: number) => void;
  setMuted: (muted: boolean) => void;
  toggleMuted: () => void;
  setVolume: (volume: number) => void;
};

const NOOP: Sfx = {
  ready: false, muted: true, volume: SFX_DEFAULT_VOLUME,
  play: () => {}, money: () => {}, setMuted: () => {}, toggleMuted: () => {}, setVolume: () => {},
};

const SfxContext = createContext<Sfx>(NOOP);

/** Sound effects for the game: play(name), mute and volume. Outside the provider it does nothing. */
export function useSfx() {
  return useContext(SfxContext);
}

/**
 * Loads howler only in the browser and only once sound is on. The preference (muted + volume) is
 * saved in localStorage when the player changes it; until then phones start muted.
 */
export function SfxProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [muted, setMutedState] = useState(true);
  const [volume, setVolumeState] = useState(SFX_DEFAULT_VOLUME);
  const howls = useRef<Partial<Record<SfxName, Howl>>>({});
  const howler = useRef<typeof import("howler") | null>(null);
  const lastPlayed = useRef<Partial<Record<SfxName, number>>>({});
  const moneyCoveredUntil = useRef(0);
  const state = useRef({ muted: true, volume: SFX_DEFAULT_VOLUME });

  useEffect(() => {
    const saved = readSfxPref(window.localStorage.getItem(SFX_PREF_KEY));
    const pref = saved ?? { muted: soundOffByDefault(window), volume: SFX_DEFAULT_VOLUME };
    state.current = pref;
    /* eslint-disable react-hooks/set-state-in-effect -- one-time read of the browser preference */
    setMutedState(pref.muted);
    setVolumeState(pref.volume);
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // Load the sounds the first time sound is on.
  useEffect(() => {
    if (!ready || muted || howler.current) return;
    let cancelled = false;
    void import("howler").then((mod) => {
      if (cancelled || howler.current) return;
      howler.current = mod;
      mod.Howler.volume(state.current.volume);
      for (const [name, file] of Object.entries(SFX_FILES) as [SfxName, string][]) {
        howls.current[name] = new mod.Howl({
          src: [`${SFX_BASE}${file}.ogg`, `${SFX_BASE}${file}.mp3`],
          volume: SFX_GAIN[name],
          preload: true,
        });
      }
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [ready, muted]);

  useEffect(() => {
    howler.current?.Howler.volume(volume);
  }, [volume]);

  const save = (pref: { muted: boolean; volume: number }) => {
    state.current = pref;
    try {
      window.localStorage.setItem(SFX_PREF_KEY, JSON.stringify(pref));
    } catch {
      // Private mode or full storage: the setting just won't be remembered.
    }
  };

  const play = useCallback((name: SfxName, options?: PlayOptions) => {
    if (options?.coversMoney) moneyCoveredUntil.current = Date.now() + 400;
    if (state.current.muted) return;
    const now = Date.now();
    // The same sound twice within 60 ms sounds like a glitch: skip it.
    if (now - (lastPlayed.current[name] ?? 0) < 60) return;
    lastPlayed.current[name] = now;
    howls.current[name]?.play();
  }, []);

  const money = useCallback((delta: number) => {
    if (!delta || Date.now() < moneyCoveredUntil.current) return;
    play(delta > 0 ? "moneyIn" : "moneyOut");
  }, [play]);

  const setMuted = useCallback((next: boolean) => {
    save({ muted: next, volume: state.current.volume });
    setMutedState(next);
  }, []);

  const toggleMuted = useCallback(() => setMuted(!state.current.muted), [setMuted]);

  const setVolume = useCallback((next: number) => {
    const v = Math.min(1, Math.max(0, next));
    save({ muted: state.current.muted, volume: v });
    setVolumeState(v);
  }, []);

  const value = useMemo<Sfx>(() => ({ ready, muted, volume, play, money, setMuted, toggleMuted, setVolume }),
    [ready, muted, volume, play, money, setMuted, toggleMuted, setVolume]);

  return <SfxContext.Provider value={value}>{children}</SfxContext.Provider>;
}
