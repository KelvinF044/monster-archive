"use client";

import { useEffect, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { placeOf } from "../../agency/place-of";
import { getP3Copy } from "../../content/p3-copy";
import type { GameState } from "../../engine";
import { expressionOf } from "../../expressions";
import { faceOf } from "../../face";
import { IconCheck, IconEnergy, IconMood } from "../../icons";
import { GROUP_CHAT } from "../../phone";
import { colourOf, roomUrl } from "../look";
import { getP3ExtraCopy } from "../p3-extra-copy";
import { answerChat, chatView, contactOf, dayLabel, givenOf, readChat } from "./data";
import { ChatFace, GroupFaces } from "./Face";

/** The names in the group are read on a light wall: their colour, with ink in it. */
const inkOf = (colour: string) => `color-mix(in srgb, ${colour} 36%, #2a1636)`;

/**
 * One conversation. What was already read is just there; what is new arrives line by line, with the typing dots
 * before each one (a tap brings it all). An answer goes out as my bubble and hers come back the same way.
 */
export default function Chat({ game, setGame, locale, chat, onBack, onSpeaker }: {
  game: GameState; setGame: (g: GameState) => void; locale: Locale; chat: string; onBack: () => void;
  /** Who is typing or has just spoken (id), for the people beside the phone. */
  onSpeaker?: (id: string | null) => void;
}) {
  const c = getP3Copy(locale).phone, x = getP3ExtraCopy(locale), p = x.phone;
  const group = chat === GROUP_CHAT, who = contactOf(game, chat);
  const items = chatView(game, locale, chat);
  const [shown, setShown] = useState<Record<number, number>>(() => {
    const readTo = game.phone?.chats[chat]?.readTo ?? 0;
    return Object.fromEntries(items.map((i) => [i.n, i.n > readTo ? 0 : i.bubbles.length]));
  });
  const next = items.find((i) => (shown[i.n] ?? 0) < i.bubbles.length), at = next ? shown[next.n] ?? 0 : 0;
  const coming = next?.bubbles[at] ?? null, speaker = coming?.from === "them" ? coming.who?.id ?? chat : null;
  /** The one that can still be answered: the newest with a choice in it. */
  const open = coming || who.gone ? null : [...items].reverse().find((i) => i.replies.length && !i.answered) ?? null;
  const total = items.reduce((sum, i) => sum + Math.min(shown[i.n] ?? 0, i.bubbles.length), 0);

  // Everything in here counts as read from the moment it opens.
  const unread = (game.phone?.chats[chat]?.entries.at(-1)?.n ?? 0) > (game.phone?.chats[chat]?.readTo ?? 0);
  useEffect(() => { if (unread) { const g = readChat(game, chat); if (g !== game) setGame(g); } }, [unread, chat, game, setGame]);

  const n = next?.n, text = coming?.text, mine = coming?.from === "me";
  useEffect(() => {
    if (n === undefined || text === undefined) return;
    const ms = mine ? 90 : Math.min(1500, 520 + text.length * 15);
    const id = window.setTimeout(() => setShown((s) => ({ ...s, [n]: (s[n] ?? 0) + 1 })), ms);
    return () => window.clearTimeout(id);
  }, [n, at, text, mine]);
  useEffect(() => { onSpeaker?.(speaker); }, [speaker, onSpeaker]);

  // The newest line stays in sight.
  const end = useRef<HTMLDivElement>(null), first = useRef(true);
  useEffect(() => {
    const calm = first.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    end.current?.scrollIntoView({ block: "end", behavior: calm ? "auto" : "smooth" });
    first.current = false;
  }, [total, coming, open]);

  const skip = () => { if (coming) setShown(Object.fromEntries(items.map((i) => [i.n, i.bubbles.length]))); };
  const answer = (index: number) => { if (open) setGame(answerChat(game, chat, open.n, index)); };

  const members = game.trainees.map((t, i) => ({ t, colour: colourOf(i) }));
  const colourBy = (id?: string) => members.find((v) => v.t.id === id)?.colour ?? "#a8a2b8";
  const wall = who.trainee ? `${placeOf(who.trainee, game.building)}-night` : group ? (game.building?.done.includes("cafe") ? "cafe-night" : "practice-night") : "street-night";
  const lastMine = [...items].reverse().find((i) => i.bubbles.some((b) => b.from === "me"));

  return (
    <div data-testid="chat-view" data-chat={chat} className="relative flex min-h-0 flex-1 flex-col text-[#2a1636]">
      <div aria-hidden="true" className={`absolute inset-0 bg-cover bg-center ${who.gone ? "grayscale" : ""}`} style={{ backgroundImage: roomUrl(wall) }} />
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgba(243,230,255,0.8),rgba(250,226,243,0.74)_60%,rgba(255,232,244,0.92))]" />
      <header className="relative z-20 flex shrink-0 items-center gap-2 border-b-2 border-white/70 bg-white/85 pb-2 pl-1 pr-3 pt-[3.4rem] shadow-[0_0.3rem_1rem_rgba(80,20,110,0.14)] lg:pt-10" style={{ boxShadow: `inset 0 -0.22rem 0 ${group ? "#ff5fa2" : who.colour}` }}>
        <button type="button" data-testid="chat-back" onClick={onBack} aria-label={p.back} title={p.back} className="grid h-11 w-10 shrink-0 place-items-center rounded-full text-[#6b2a86] hover:bg-[#f0dcff]">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
        </button>
        {group ? <GroupFaces faces={members.slice(0, 3).map(({ t }) => ({ face: faceOf(t.look), expression: expressionOf(t) }))} size="h-12 w-12" /> : <ChatFace face={who.face} expression={who.expression} colour={who.colour} title={who.name} gone={who.gone} />}
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-sans text-[1.05rem] font-extrabold leading-tight">{group ? c.group : who.name}</h3>
          {group ? <p className="truncate text-xs font-medium text-[#6d5a7c]">{c.groupSub(game.trainees.length)}</p>
            : who.trainee ? (
              <p className="flex items-center gap-2 text-xs font-medium text-[#6d5a7c]">
                <span className="truncate">{x.mood[who.expression]} · {p.place[placeOf(who.trainee, game.building)]}</span>
                <span className="ml-auto flex shrink-0 items-center gap-2 tabular-nums lg:hidden"><span className="flex items-center gap-0.5"><IconEnergy size={14} className="text-[#0d8a5b]" />{Math.round(who.trainee.energy)}</span><span className="flex items-center gap-0.5"><IconMood size={14} className="text-[#1f6fd0]" />{Math.round(who.trainee.mood)}</span></span>
              </p>
            ) : <p className="truncate text-xs font-medium text-[#6d5a7c]">{p.left}</p>}
        </div>
      </header>

      <div role="log" aria-live="polite" onClick={skip} className="relative z-10 min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 [scrollbar-width:thin]">
        <div className="flex min-h-full flex-col justify-end gap-1 pb-2 pt-4">
          {items.map((item, k) => {
            const count = Math.min(shown[item.n] ?? 0, item.bubbles.length), here = next?.n === item.n && coming;
            if (!count && !here) return null;
            const list = item.bubbles.slice(0, count), day = k === 0 || items[k - 1].day !== item.day;
            return (
              <div key={item.n} className="contents">
                {day ? <p className="mx-auto my-2 rounded-full bg-[#5a3a78]/75 px-3 py-0.5 text-xs font-semibold text-white">{c.day(dayLabel(item.day, game.day, locale, p))}</p> : null}
                {list.map((b, i) => {
                  const me = b.from === "me", after = list[i + 1] ?? (here && coming ? coming : undefined);
                  const same = after && after.from === b.from && after.who?.id === b.who?.id, begins = i === 0 || list[i - 1].from !== b.from || list[i - 1].who?.id !== b.who?.id;
                  return me ? (
                    <div key={i} className="ml-auto flex max-w-[80%] flex-col items-end">
                      <p data-testid="chat-bubble" data-from="me" className="ms-bubble rounded-[1.25rem] rounded-br-[0.35rem] bg-gradient-to-br from-[#d81b78] to-[#9b2bbd] px-3.5 py-2 text-[0.95rem] leading-snug text-white shadow-[0_0.2rem_0.5rem_rgba(120,20,90,0.35)]"><span className="sr-only">{c.you}: </span>{b.text}</p>
                      {item === lastMine && !same ? <span className="mr-1 mt-0.5 flex items-center gap-0.5 text-[0.7rem] font-semibold text-[#7a5a8c]"><IconCheck size={12} duo={false} strokeWidth={3} />{c.read}</span> : null}
                    </div>
                  ) : (
                    <div key={i} className="flex max-w-[88%] items-end gap-1.5">
                      <span className="w-8 shrink-0">{same ? null : <Mini game={game} id={b.who?.id ?? chat} face={b.who?.face ?? who.face} colour={group ? colourBy(b.who?.id) : who.colour} gone={who.gone} />}</span>
                      <div className="min-w-0">
                        {group && begins && b.who ? <p className="ml-2 mt-1.5 text-xs font-extrabold" style={{ color: inkOf(colourBy(b.who.id)) }}>{givenOf(game, b.who)}</p> : null}
                        <p data-testid="chat-bubble" data-from="them" className={`ms-bubble w-fit rounded-[1.25rem] bg-white px-3.5 py-2 text-[0.95rem] leading-snug shadow-[0_0.2rem_0.5rem_rgba(80,20,110,0.16)] ${same ? "" : "rounded-bl-[0.35rem]"} ${who.gone ? "text-[#5f5569]" : ""}`} style={group && b.who ? { boxShadow: `inset 0.22rem 0 0 ${colourBy(b.who.id)}, 0 0.2rem 0.5rem rgba(80,20,110,0.16)` } : undefined}>{b.text}</p>
                      </div>
                    </div>
                  );
                })}
                {here && coming?.from === "them" ? (
                  <div data-testid="chat-typing" className="flex items-end gap-1.5">
                    <span className="w-8 shrink-0"><Mini game={game} id={coming.who?.id ?? chat} face={coming.who?.face ?? who.face} colour={group ? colourBy(coming.who?.id) : who.colour} gone={who.gone} /></span>
                    <span className="flex h-9 items-center gap-1 rounded-[1.25rem] rounded-bl-[0.35rem] bg-white px-3.5 shadow-[0_0.2rem_0.5rem_rgba(80,20,110,0.16)]">
                      {[0, 1, 2].map((d) => <i key={d} aria-hidden="true" className="ms-typing h-2 w-2 rounded-full bg-[#b04fc0]" style={{ animationDelay: `${d * 0.16}s` }} />)}
                      <span className="sr-only">{coming.who ? `${givenOf(game, coming.who)} ${c.groupTyping}` : c.typing(who.given)}</span>
                    </span>
                    {at === 0 ? <span className="mb-2 text-[0.7rem] font-medium text-[#6d5a7c]">{p.skip}</span> : null}
                  </div>
                ) : null}
              </div>
            );
          })}
          <div ref={end} className="h-px shrink-0" />
        </div>
      </div>

      <footer className="relative z-20 shrink-0 border-t-2 border-white/70 bg-white/80 px-3 pb-[max(2.1rem,calc(env(safe-area-inset-bottom)+1.6rem))] pt-2.5 lg:pb-9">
        {open ? (
          <>
            <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#8a2f9e]"><span>{c.pick}</span>{open !== items.at(-1) ? <span className="min-w-0 truncate font-medium text-[#6d5a7c]">· {p.about}: “{open.bubbles.at(-1)?.text}”</span> : null}</p>
            <div className="grid gap-2">
              {open.replies.slice(0, 2).map((r, i) => (
                <button key={r.index} type="button" data-testid={`chat-reply-${r.index}`} onClick={() => answer(r.index)} style={{ animationDelay: `${i * 70}ms` }}
                  className="ms-rise min-h-11 rounded-2xl border-2 border-[#d81b78] bg-white px-4 py-2 text-left text-[0.95rem] font-bold leading-snug text-[#a3135b] shadow-[0_0.2rem_0_#f2a9cf] transition-transform hover:-translate-y-0.5 hover:bg-[#fff0f8] active:translate-y-0.5">{r.label}</button>
              ))}
            </div>
          </>
        ) : (
          <p className="flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-[#efe0fb] px-4 text-center text-sm font-medium text-[#5d4470]">{who.gone ? c.gone(who.name) : coming ? (coming.who ? `${givenOf(game, coming.who)} ${c.groupTyping}` : coming.from === "me" ? "" : c.typing(who.given)) : p.nothing}</p>
        )}
      </footer>
    </div>
  );
}

function Mini({ game, id, face, colour, gone }: { game: GameState; id: string; face: number; colour: string; gone: boolean }) {
  const t = game.trainees.find((v) => v.id === id);
  return <ChatFace face={t ? faceOf(t.look) : face} expression={t ? expressionOf(t) : "normal"} colour={colour} size="h-8 w-8" gone={gone} />;
}
