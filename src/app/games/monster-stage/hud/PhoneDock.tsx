"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getMemoryText } from "../content/memories-copy";
import { getP3Copy } from "../content/p3-copy";
import type { GameState } from "../engine";
import { expressionOf } from "../expressions";
import { faceOf } from "../face";
import MemoryPhoto from "../memories/MemoryPhoto";
import { seeMemories, type Memory } from "../memories";
import { DUR, EASE, SPRING } from "../motion-tokens";
import { chatList, GROUP_CHAT, unreadCount } from "../phone";
import { useSfx } from "../sfx/useSfx";
import { contactOf, firstNewLine, givenOf } from "../sheets/phone/data";
import { ChatFace, GroupFaces } from "../sheets/phone/Face";
import type { Sheet } from "../sheets/Sheets";

/** Time to read a face, a name and a line; and to see a photo come out of the white. */
const MESSAGE_MS = 6500, PHOTO_MS = 7500;
/** A breath between one notice and the next. */
const GAP_MS = 700;

const newestOf = (game: GameState) => chatList(game).reduce((n, c) => Math.max(n, c.last.n), 0);

/**
 * The phone over the corner of the building: the button with its badge, the message that just arrived and the
 * photo of a new memory. They float, come one at a time and never stop the clock. `quiet` = a window, a popup or
 * the tutorial is on screen: only the button stays, and whatever was going to show waits for its turn.
 */
export default function PhoneDock({ game, setGame, locale, quiet, onOpen }: {
  game: GameState; setGame: (g: GameState) => void; locale: Locale; quiet: boolean; onOpen: (s: Sheet) => void;
}) {
  const copy = getP3Copy(locale), c = copy.phone;
  const { play } = useSfx();
  const unread = unreadCount(game);
  /** Messages up to this one were already announced (or were there when the agency opened). */
  const [told, setTold] = useState(() => newestOf(game));
  const [resting, setResting] = useState(false);
  const [held, setHeld] = useState(false);
  const latest = useRef(game);
  useEffect(() => { latest.current = game; }, [game]);

  // A pair that clicked or clashed has the word first (sheets/Moment.tsx).
  const wait = quiet || resting || Boolean(game.moment);
  const fresh = chatList(game).filter((v) => v.unread && v.last.n > told).at(-1) ?? null;
  const memory = fresh ? null : game.memories?.find((v) => !v.seen) ?? null;
  const now = wait ? null : fresh ? `m${fresh.last.n}` : memory ? `p${memory.id}` : null;

  const isPhoto = memory !== null, last = fresh?.last.n ?? 0, photoId = memory?.id;
  const done = () => {
    if (photoId && isPhoto) setGame(seeMemories(latest.current, [photoId]));
    else setTold(last);
    setResting(true);
  };
  const finish = useRef(done);
  useEffect(() => { finish.current = done; });
  useEffect(() => {
    if (!now || held) return;
    const id = window.setTimeout(() => finish.current(), now[0] === "p" ? PHOTO_MS : MESSAGE_MS);
    return () => window.clearTimeout(id);
  }, [now, held]);
  useEffect(() => { if (now) play(now[0] === "p" ? "reveal" : "tick"); }, [now, play]);
  useEffect(() => {
    if (!resting) return;
    const id = window.setTimeout(() => setResting(false), GAP_MS);
    return () => window.clearTimeout(id);
  }, [resting]);

  const hold = { onPointerEnter: () => setHeld(true), onPointerLeave: () => setHeld(false), onFocus: () => setHeld(true), onBlur: () => setHeld(false) };
  const openChat = () => { if (fresh) { setTold(last); setHeld(false); onOpen({ id: "phone", chat: fresh.key }); } };
  const openPhoto = () => { if (memory) { setHeld(false); setGame(seeMemories(game, [memory.id])); onOpen({ id: "album", memory: memory.id }); } };

  return (
    // The same box as the building, so the phone sits on its corner at any window size.
    <div className="pointer-events-none absolute inset-2 z-[21] flex items-center justify-center [container-type:size] lg:inset-3">
      <div className="relative" style={{ width: "min(100cqw, 160cqh)", aspectRatio: "16 / 10" }}>
        <div className="absolute right-[0.6%] top-[5.6%] h-[3.1rem] w-[3.1rem] -translate-y-1/2 lg:h-[4.6rem] lg:w-[4.6rem]">
          <button type="button" data-testid="phone-button" onClick={() => onOpen({ id: "phone" })} aria-label={unread ? `${c.open}. ${c.unread(unread)}` : c.open} title={unread ? c.unread(unread) : c.open}
            className="ms-dock group pointer-events-auto relative block h-full w-full rounded-[1.1rem]">
            <i aria-hidden="true" className={`absolute inset-[-18%] rounded-full bg-[radial-gradient(closest-side,rgba(255,110,180,0.75),transparent)] ${unread ? "ms-twinkle" : "opacity-40"}`} />
            <span key={now?.[0] === "m" ? now : "still"} className={`relative block h-full w-full ${now?.[0] === "m" ? "ms-buzz" : ""}`}><PhoneArt lit={unread > 0} /></span>
            {unread ? (
              <m.span key={unread} data-testid="phone-badge" initial={{ scale: 0.4 }} animate={{ scale: 1, transition: SPRING.pop }}
                className="absolute -right-1.5 -top-1.5 grid h-6 min-w-6 place-items-center rounded-full border-2 border-white bg-[#d81b78] px-1 text-xs font-extrabold tabular-nums text-white shadow-lg lg:h-7 lg:min-w-7 lg:text-sm">{unread > 99 ? "99+" : unread}</m.span>
            ) : null}
          </button>

          <div aria-live="polite">
            <AnimatePresence>
              {now && fresh ? <Message key={now} game={game} locale={locale} chat={fresh.key} onOpen={openChat} label={c} hold={hold} /> : null}
              {now && memory ? <Photo key={now} memory={memory} locale={locale} onOpen={openPhoto} label={copy.album.newPhoto} see={copy.album.see} hold={hold} /> : null}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

type Hold = { onPointerEnter: () => void; onPointerLeave: () => void; onFocus: () => void; onBlur: () => void };

/** What just arrived: who, and how it begins. A tap opens that chat. */
function Message({ game, locale, chat, onOpen, label, hold }: { game: GameState; locale: Locale; chat: string; onOpen: () => void; label: ReturnType<typeof getP3Copy>["phone"]; hold: Hold }) {
  const who = contactOf(game, chat), line = firstNewLine(game, locale, chat), group = chat === GROUP_CHAT;
  return (
    <m.button type="button" data-testid="phone-buzz" data-chat={chat} onClick={onOpen} {...hold} aria-label={`${label.newMessage(group ? label.group : who.name)}: ${line?.text ?? ""}`}
      initial={{ opacity: 0, x: 26, scale: 0.88 }} animate={{ opacity: 1, x: 0, scale: 1, transition: SPRING.modal }} exit={{ opacity: 0, x: 18, transition: { duration: DUR.exit, ease: EASE.in } }}
      className="pointer-events-auto absolute right-[calc(100%+0.75rem)] top-1/2 -mt-[1.9rem] flex min-h-[3.8rem] w-[min(18rem,100cqw-4.6rem)] origin-right items-center gap-2.5 rounded-[1.35rem] border-2 border-white bg-white px-2.5 py-1.5 text-left text-[#2a1636] shadow-[0_0.7rem_1.6rem_rgba(10,2,30,0.6)] lg:-mt-[2.2rem] lg:min-h-[4.4rem] lg:w-[21rem] lg:gap-3 lg:px-3">
      <i aria-hidden="true" className="absolute -right-[0.42rem] top-1/2 h-3.5 w-3.5 -translate-y-1/2 rotate-45 rounded-[0.2rem] bg-white" />
      {group ? <GroupFaces faces={game.trainees.slice(0, 3).map((t) => ({ face: faceOf(t.look), expression: expressionOf(t) }))} size="h-11 w-11 lg:h-14 lg:w-14" /> : <ChatFace face={who.face} expression={who.expression} colour={who.colour} size="h-11 w-11 lg:h-14 lg:w-14" />}
      <span className="min-w-0 flex-1">
        <b className="block truncate text-[0.88rem] font-extrabold lg:text-base">{group ? label.group : who.name}</b>
        <span className="line-clamp-2 text-[0.8rem] leading-snug text-[#4d3a5c] lg:text-[0.95rem]">{line?.who ? `${givenOf(game, line.who)}: ` : ""}{line?.text}</span>
      </span>
    </m.button>
  );
}

/** An instant photo that comes out of the phone and develops. */
function Photo({ memory, locale, onOpen, label, see, hold }: { memory: Memory; locale: Locale; onOpen: () => void; label: string; see: string; hold: Hold }) {
  return (
    <m.button type="button" data-testid="memory-pop" data-memory={memory.id} onClick={onOpen} {...hold} aria-label={`${label}: ${getMemoryText(locale, memory.id).title}. ${see}`}
      initial={{ opacity: 0, y: -34, scale: 0.4, rotate: 14 }} animate={{ opacity: 1, y: 0, scale: 1, rotate: -4, transition: SPRING.modal }} exit={{ opacity: 0, y: -46, scale: 0.25, rotate: 10, transition: { duration: 0.32, ease: EASE.in } }}
      className="pointer-events-auto absolute right-0 top-[calc(100%+0.5rem)] block w-[8.6rem] origin-top-right lg:w-[13.5rem]">
      <span className="relative block">
        <MemoryPhoto memory={memory} locale={locale} size="small" fresh />
        <span className="absolute -left-3 -top-3 -rotate-6 rounded-full border-2 border-white bg-[#d81b78] px-2.5 py-0.5 text-xs font-extrabold text-white shadow-lg lg:text-sm">{label}</span>
      </span>
    </m.button>
  );
}

const INK = "#2a1636";
/** A sticker of the same phone that opens: pearl body, a bubble on the screen, the strap with beads. */
function PhoneArt({ lit }: { lit: boolean }) {
  return (
    <svg viewBox="0 0 72 72" aria-hidden="true" className="h-full w-full overflow-visible drop-shadow-[0_0.3rem_0.35rem_rgba(10,2,30,0.6)]">
      <defs>
        <linearGradient id="ms-dock-body" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff2fb" /><stop offset="0.35" stopColor="#d9b8ff" /><stop offset="0.65" stopColor="#ff9fcf" /><stop offset="1" stopColor="#a98bff" /></linearGradient>
        <linearGradient id="ms-dock-screen" x1="0" y1="0" x2="0.4" y2="1"><stop stopColor={lit ? "#ff7ab8" : "#8f6fe0"} /><stop offset="1" stopColor={lit ? "#7a2bd0" : "#2f1a5e"} /></linearGradient>
      </defs>
      <g transform="rotate(9 36 36)">
        <rect x="16" y="2" width="38" height="66" rx="10.500" fill="#fff" stroke="#fff" strokeWidth="5.500" />
        <rect x="16" y="2" width="38" height="66" rx="10.500" fill="url(#ms-dock-body)" stroke={INK} strokeWidth="2.400" />
        <rect x="20.500" y="7" width="29" height="56" rx="6.500" fill="url(#ms-dock-screen)" stroke={INK} strokeWidth="1.800" />
        <rect x="30" y="9.600" width="10" height="3" rx="1.500" fill={INK} />
        <path d="M35 21c-7 0-11.500 4.200-11.500 9.700 0 5 3.500 8.400 8 9.300l-1 5.500 6.600-5.100c6-.4 9.900-4.300 9.900-9.700C47 25.200 42 21 35 21Z" fill="#fff" stroke={INK} strokeWidth="1.900" strokeLinejoin="round" />
        <path d="M35.200 36c-4.300-2.900-5.700-5-5.100-7.100.7-2.300 3.700-2.300 5.100.2 1.400-2.500 4.400-2.500 5.100-.2.6 2.100-.8 4.200-5.100 7.100Z" fill="#ff2e88" />
        <path d="M27 57.500h16" stroke="#fff" strokeWidth="2.200" strokeLinecap="round" opacity="0.85" />
        <path d="M24.500 13v12" stroke="#fff" strokeWidth="2.200" strokeLinecap="round" opacity="0.55" />
      </g>
      <path d="M17 20C9 20 8 27 8 33" fill="none" stroke={INK} strokeWidth="3.600" strokeLinecap="round" /><path d="M17 20C9 20 8 27 8 33" fill="none" stroke="#ffd9ec" strokeWidth="1.600" strokeLinecap="round" />
      {["#ff5fa2", "#ffe27a", "#5fd4ff"].map((f, i) => <circle key={f} cx={8 - i * 0.500} cy={36 + i * 7.400} r="3.800" fill={f} stroke={INK} strokeWidth="1.500" />)}
    </svg>
  );
}
