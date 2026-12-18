"use client";

import { useEffect, useState } from "react";

import { useLanguage } from "@/components/LanguageProvider";

import { getCopy } from "./copy";
import { SAVE_KEY, loadGame, newGame, type GameState } from "./engine";
import { useFitRootFont } from "./hooks/useFitRootFont";
import TopBar from "./hud/TopBar";
import { ConfirmModal } from "./proposal";
import ScreenRouter from "./screens/ScreenRouter";

/**
 * Monster Stage root: keeps the one GameState, saves it in localStorage and shows the top bar
 * plus the screen for the current step. Screens live in ./screens, the top bar and time
 * controls in ./hud, the management tabs in ./panels and the popups in ./modals.
 */
export default function MonsterStageGame() {
  const { locale, setLocale } = useLanguage();
  const copy = getCopy(locale);
  const [game, setGame] = useState<GameState | null>(null);
  useFitRootFont();

  // Load the save only in the browser so the server render never disagrees with it.
  useEffect(() => {
    const saved = loadGame(window.localStorage.getItem(SAVE_KEY));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the browser save
    setGame(saved ?? newGame());
  }, []);

  useEffect(() => {
    if (game) window.localStorage.setItem(SAVE_KEY, JSON.stringify(game));
  }, [game]);

  const [confirming, setConfirming] = useState(false);
  const reset = () => setConfirming(true);
  const doReset = () => {
    window.localStorage.removeItem(SAVE_KEY);
    setGame(newGame());
    setConfirming(false);
  };

  return (
    <div data-testid="monster-stage" data-step={game?.step} className="fixed inset-0 z-[100] flex h-dvh flex-col overflow-hidden bg-[#0b0814] text-zinc-100">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.22),transparent_60%),radial-gradient(ellipse_at_bottom_right,rgba(255,46,136,0.12),transparent_55%)]" />

      <TopBar game={game} copy={copy} locale={locale} setLocale={setLocale} onReset={reset} />

      <main className="relative flex min-h-0 flex-1 flex-col">
        {!game ? null : <ScreenRouter game={game} setGame={setGame} copy={copy} locale={locale} reset={reset} />}
      </main>
      {confirming ? (
        <ConfirmModal title={copy.confirmTitle} text={copy.confirmText} yes={copy.confirmYes} no={copy.cancel}
          onYes={doReset} onNo={() => setConfirming(false)} />
      ) : null}
    </div>
  );
}
