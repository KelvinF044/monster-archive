"use client";

import { AnimatePresence } from "motion/react";
import { useEffect, useRef, useState, type MouseEvent } from "react";

import { useLanguage } from "@/components/LanguageProvider";

import { getCopy } from "./copy";
import { SAVE_KEY, newGame, type GameState } from "./engine";
import { useFitRootFont } from "./hooks/useFitRootFont";
import TopBar from "./hud/TopBar";
import BackTab from "./lab/testes/BackTab";
import SaveModal from "./modals/SaveModal";
import SettingsMenu from "./modals/SettingsMenu";
import { ConfirmModal } from "./proposal";
import { loadGame } from "./save";
import ScreenRouter from "./screens/ScreenRouter";
import Feedback from "./sheets/Feedback";
import { SfxProvider, useSfx } from "./sfx/useSfx";
import MotionRoot from "./ui/MotionRoot";

/**
 * Monster Stage root: keeps the one GameState, saves it in localStorage and shows the top bar
 * plus the screen for the current step. Screens live in ./screens, the top bar and time
 * controls in ./hud, the management tabs in ./panels and the popups in ./modals.
 */
export default function MonsterStageGame() {
  return (
    <SfxProvider>
      <MotionRoot>
        <GameRoot />
      </MotionRoot>
    </SfxProvider>
  );
}

/** The management tabs of the agency (re-exported for the HUD). */
export type { Tab } from "./ui/shared";

function GameRoot() {
  const { locale, setLocale } = useLanguage();
  const copy = getCopy(locale);
  const [game, setGame] = useState<GameState | null>(null);
  const sfx = useSfx();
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

  // Money sound: whenever the balance changes inside the same game (not on load or a new game).
  const money = game?.money;
  const lastMoney = useRef<number | null>(null);
  const skipMoney = useRef(false);
  const playMoney = sfx.money;
  useEffect(() => {
    if (money === undefined) return;
    const prev = lastMoney.current;
    lastMoney.current = money;
    if (prev === null || skipMoney.current) { skipMoney.current = false; return; }
    if (money !== prev) playMoney(money - prev);
  }, [money, playMoney]);

  // Save / load window. Importing swaps the whole game and remounts the screens.
  const [saveOpen, setSaveOpen] = useState(false);
  const [session, setSession] = useState(0);
  const doImport = (imported: GameState) => {
    skipMoney.current = true;
    setGame(imported);
    setSession((n) => n + 1);
    setSaveOpen(false);
  };

  // ⚙ Settings menu (language, sound, save/load, new game). `onOpenSettings` is what the top bar's
  // ⚙ button calls; the clock stops while the menu is open.
  const [settingsOpen, setSettingsOpen] = useState(false);
  const onOpenSettings = () => setSettingsOpen(true);

  // The opinion card of the testers, from the settings, the agency or the end of a Fase.
  const [opinionOpen, setOpinionOpen] = useState(false);

  const [confirming, setConfirming] = useState(false);
  const reset = () => setConfirming(true);
  const doReset = () => {
    window.localStorage.removeItem(SAVE_KEY);
    skipMoney.current = true;
    setGame(newGame());
    setConfirming(false);
  };

  // A soft click for every button and clickable card in the game.
  const playClick = sfx.play;
  const onClickCapture = (e: MouseEvent) => {
    const el = (e.target as HTMLElement).closest("button, [role=button], a, input[type=checkbox]");
    if (el && !(el as HTMLButtonElement).disabled) playClick("click");
  };

  return (
    <div data-testid="monster-stage" data-step={game?.step} onClickCapture={onClickCapture} className="fixed inset-0 z-[100] flex h-dvh flex-col overflow-hidden bg-[#0b0814] text-zinc-100">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.22),transparent_60%),radial-gradient(ellipse_at_bottom_right,rgba(255,46,136,0.12),transparent_55%)]" />

      <TopBar game={game} copy={copy} locale={locale} setLocale={setLocale} onReset={reset} onOpenSave={() => setSaveOpen(true)} onOpenSettings={onOpenSettings} />

      <main className="relative flex min-h-0 flex-1 flex-col">
        {!game ? null : <ScreenRouter key={session} game={game} setGame={setGame} copy={copy} locale={locale} reset={reset}
          frozen={saveOpen || settingsOpen || opinionOpen} openSave={() => setSaveOpen(true)} openFeedback={() => setOpinionOpen(true)} />}
      </main>
      <AnimatePresence>{opinionOpen && game ? <Feedback key="feedback" game={game} locale={locale} onClose={() => setOpinionOpen(false)} /> : null}</AnimatePresence>
      {settingsOpen ? (
        <SettingsMenu locale={locale} setLocale={setLocale} hasGame={Boolean(game)} onClose={() => setSettingsOpen(false)}
          onOpenSave={() => setSaveOpen(true)} onOpenFeedback={() => setOpinionOpen(true)} onNewGame={reset} />
      ) : null}
      {saveOpen && game ? (
        <SaveModal game={game} locale={locale} cancel={copy.cancel} onImport={doImport} onClose={() => setSaveOpen(false)} />
      ) : null}
      {confirming ? (
        <ConfirmModal title={copy.confirmTitle} text={copy.confirmText} yes={copy.confirmYes} no={copy.cancel}
          onYes={doReset} onNo={() => setConfirming(false)} />
      ) : null}
      <BackTab locale={locale} />
    </div>
  );
}
