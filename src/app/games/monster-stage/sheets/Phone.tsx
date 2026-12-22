"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getP3Copy } from "../content/p3-copy";
import type { GameState } from "../engine";
import { DUR, EASE } from "../motion-tokens";
import { chatList } from "../phone";
import { getP3ExtraCopy } from "./p3-extra-copy";
import Beside from "./phone/Beside";
import Chat from "./phone/Chat";
import ChatList from "./phone/ChatList";
import Device from "./phone/Device";
import Home from "./phone/Home";
import SheetFrame, { CloseButton } from "./SheetFrame";
import type { Sheet } from "./Sheets";

type View = { at: "home" } | { at: "chats" } | { at: "chat"; key: string };
const DEPTH = { home: 0, chats: 1, chat: 2 } as const;

/**
 * The manager's phone, at the end of the day. On a phone screen it is the whole window; on a computer it stands
 * on the desk by the window, with the person of the conversation beside it.
 */
export default function Phone({ game, setGame, locale, chat, onClose, onOpen }: {
  game: GameState; setGame: (g: GameState) => void; locale: Locale; chat?: string; onClose: () => void; onOpen: (s: Sheet) => void;
}) {
  const c = getP3Copy(locale).phone, x = getP3ExtraCopy(locale).phone;
  const [view, setView] = useState<View>(chat && game.phone?.chats[chat] ? { at: "chat", key: chat } : { at: "home" });
  const [forward, setForward] = useState(true);
  const [pointed, setPointed] = useState<string | null>(null);
  const [speaker, setSpeaker] = useState<string | null>(null);
  const go = (to: View) => { setForward(DEPTH[to.at] > DEPTH[view.at]); setView(to); setPointed(null); setSpeaker(null); };
  const list = chatList(game), beside = view.at === "chat" ? view.key : pointed ?? (view.at === "chats" ? list[0]?.key ?? null : null);
  return (
    <SheetFrame id="phone" label={c.title} onClose={onClose} className="lg:flex-row lg:items-center">
      <Desk />
      <Beside game={game} locale={locale} chat={beside} speaker={speaker} open={view.at === "chat" || beside !== null} />
      <Device game={game} home={() => go({ at: "home" })} homeLabel={x.home} dark={view.at !== "home"}>
        <AnimatePresence initial={false} mode="popLayout" custom={forward}>
          <m.div key={view.at === "chat" ? view.key : view.at} className="absolute inset-0 flex flex-col"
            initial={{ opacity: 0, x: forward ? "26%" : "-14%" }} animate={{ opacity: 1, x: 0, transition: { duration: DUR.panel, ease: EASE.out } }} exit={{ opacity: 0, transition: { duration: DUR.exit, ease: EASE.in } }}>
            {view.at === "home" ? <Home game={game} locale={locale} onChats={() => go({ at: "chats" })} onChat={(key) => go({ at: "chat", key })} onAlbum={() => onOpen({ id: "album" })} onDaily={() => onOpen({ id: "daily" })} />
              : view.at === "chats" ? <ChatList game={game} locale={locale} onOpen={(key) => go({ at: "chat", key })} onHome={() => go({ at: "home" })} onPoint={setPointed} />
              : <Chat key={view.key} game={game} setGame={setGame} locale={locale} chat={view.key} onBack={() => go({ at: "chats" })} onSpeaker={setSpeaker} />}
          </m.div>
        </AnimatePresence>
      </Device>
      <div aria-hidden="true" className="hidden w-[7vw] shrink-0 lg:block" />
      <CloseButton onClose={onClose} className="!absolute right-2 top-1.5 z-50 lg:right-6 lg:top-5" />
    </SheetFrame>
  );
}

/** The desk by the window, at night: the city blinks, the coffee is still hot, the screen lights the papers. */
function Desk() {
  return (
    <div aria-hidden="true" className="absolute inset-0 hidden overflow-hidden lg:block">
      <div className="absolute inset-0 bg-cover bg-[50%_100%]" style={{ backgroundImage: "url(/games/monster-stage/bg/phone.webp)" }} />
      <div className="absolute inset-0 bg-[radial-gradient(60%_70%_at_68%_60%,rgba(255,150,214,0.30),transparent_70%),linear-gradient(rgba(12,5,30,0.15),rgba(12,5,30,0.05)_45%,rgba(12,5,30,0.55))]" />
      {[[8, 34], [27, 42], [30, 27], [56, 40], [72, 36], [88, 31], [43, 45]].map(([x, y], i) => <i key={x} className="ms-twinkle absolute h-1.5 w-1.5 rounded-full bg-[#ffe6a6] shadow-[0_0_0.5rem_0.15rem_rgba(255,214,140,0.8)]" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-i * 0.9}s` }} />)}
    </div>
  );
}
