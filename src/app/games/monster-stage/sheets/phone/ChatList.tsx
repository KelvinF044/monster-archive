"use client";

import type { Locale } from "@/lib/i18n/config";

import { getP3Copy } from "../../content/p3-copy";
import type { GameState } from "../../engine";
import { expressionOf } from "../../expressions";
import { faceOf } from "../../face";
import { chatList, GROUP_CHAT } from "../../phone";
import { getP3ExtraCopy } from "../p3-extra-copy";
import { contactOf, dayLabel, firstNewLine, givenOf, lastLine } from "./data";
import { ChatFace, GroupFaces } from "./Face";

/** All the conversations, the newest first. `onPoint`: who the pointer or the focus is on (the person beside the phone changes). */
export default function ChatList({ game, locale, onOpen, onHome, onPoint }: { game: GameState; locale: Locale; onOpen: (key: string) => void; onHome: () => void; onPoint: (key: string | null) => void }) {
  const c = getP3Copy(locale).phone, p = getP3ExtraCopy(locale).phone, list = chatList(game);
  return (
    <div className="relative flex min-h-0 flex-1 flex-col text-[#2a1636]">
      <div aria-hidden="true" className="absolute inset-0 bg-cover" style={{ backgroundImage: "url(/games/monster-stage/bg/city.webp)", backgroundPosition: "80% 0" }} />
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgba(255,240,250,0.25),rgba(249,226,248,0.72)_26%,rgba(246,232,255,0.9)_60%)]" />
      <header className="relative z-10 flex shrink-0 items-center gap-1 pb-3 pl-1 pr-4 pt-[3.4rem] lg:pt-11">
        <button type="button" onClick={onHome} aria-label={p.home} title={p.home} className="grid h-11 w-10 place-items-center rounded-full text-[#5a1f74] hover:bg-white/60">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
        </button>
        <h3 className="font-display text-3xl font-normal text-[#4b1263] drop-shadow-[0_1px_0_rgba(255,255,255,0.8)]">{c.apps.chats}</h3>
      </header>
      <ul className="relative z-10 min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain px-3 pb-14 [scrollbar-width:thin]">
        {list.map(({ key, unread, last }, i) => {
          const who = contactOf(game, key), group = key === GROUP_CHAT, fresh = unread ? firstNewLine(game, locale, key) : null;
          // New messages show how they begin: the end is for when she says it.
          const line = who.gone ? p.left : fresh ? `${fresh.who ? `${givenOf(game, fresh.who)}: ` : ""}${fresh.text}` : lastLine(game, locale, key, c.you);
          return (
            <li key={key} className="ms-rise" style={{ animationDelay: `${Math.min(i, 7) * 45}ms` }}>
              <button type="button" data-testid="chat-row" data-chat={key} data-unread={unread || undefined} onClick={() => onOpen(key)} onPointerEnter={() => onPoint(key)} onFocus={() => onPoint(key)} onPointerLeave={() => onPoint(null)} onBlur={() => onPoint(null)}
                className={`flex min-h-[4.4rem] w-full items-center gap-3 rounded-[1.4rem] border-2 px-3 py-2 text-left shadow-[0_0.25rem_0.8rem_rgba(80,20,110,0.16)] transition-transform hover:-translate-y-0.5 ${who.gone ? "border-white/60 bg-white/55" : unread ? "border-[#ff5fa2] bg-white" : "border-white bg-white/85"}`}>
                {group ? <GroupFaces faces={game.trainees.slice(0, 3).map((t) => ({ face: faceOf(t.look), expression: expressionOf(t) }))} size="h-14 w-14" /> : <ChatFace face={who.face} expression={who.expression} colour={who.colour} size="h-14 w-14" gone={who.gone} />}
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-2">
                    <b className={`truncate text-[1rem] ${unread ? "font-extrabold" : "font-bold"} ${who.gone ? "text-[#5f5569]" : ""}`}>{group ? c.group : who.name}</b>
                    <span className={`ml-auto shrink-0 text-xs ${unread ? "font-bold text-[#b3125f]" : "font-medium text-[#6d5a7c]"}`}>{dayLabel(last.day, game.day, locale, p)}</span>
                  </span>
                  <span className="mt-0.5 flex items-center gap-2">
                    <span className={`line-clamp-1 min-w-0 flex-1 text-sm leading-snug ${unread ? "font-semibold text-[#3a2148]" : "text-[#6d5a7c]"}`}>{line}</span>
                    {unread ? <span className="grid h-6 min-w-6 shrink-0 place-items-center rounded-full bg-[#d81b78] px-1.5 text-xs font-extrabold tabular-nums text-white"><span className="sr-only">{c.unread(unread)}</span><span aria-hidden="true">{unread}</span></span> : null}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
        {list.length ? null : (
          <li className="mx-2 mt-10 rounded-[1.6rem] border-2 border-white bg-white/85 p-6 text-center shadow-[0_0.4rem_1.2rem_rgba(80,20,110,0.2)]">
            <GroupFaces faces={game.trainees.slice(0, 3).map((t) => ({ face: faceOf(t.look), expression: "happy" }))} size="mx-auto h-20 w-20" />
            <p className="mt-3 font-display text-xl">{c.empty}</p><p className="mt-1 text-sm text-[#5d4470]">{c.emptyHint}</p>
          </li>
        )}
      </ul>
    </div>
  );
}
