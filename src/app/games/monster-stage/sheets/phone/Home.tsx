"use client";

import type { ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getP3Copy } from "../../content/p3-copy";
import { dateOf, type GameState } from "../../engine";
import { FACE_BOX } from "../../face-box";
import { sparklePath } from "../../icons";
import MemoryPhoto from "../../memories/MemoryPhoto";
import { chatList, GROUP_CHAT } from "../../phone";
import Portrait, { faceOf } from "../../portrait";
import { getP3ExtraCopy } from "../p3-extra-copy";
import { contactOf, firstNewLine, givenOf, wallpaperOf } from "./data";
import { ChatFace, GroupFaces } from "./Face";

/** Home screen: the group on the wallpaper, the last message and the last photo as notes, and three apps. */
export default function Home({ game, locale, onChats, onChat, onAlbum, onDaily }: { game: GameState; locale: Locale; onChats: () => void; onChat: (key: string) => void; onAlbum: () => void; onDaily: () => void }) {
  const copy = getP3Copy(locale), c = copy.phone, x = getP3ExtraCopy(locale);
  const wall = wallpaperOf(game), date = dateOf(game.day);
  const list = chatList(game), unread = list.reduce((sum, v) => sum + v.unread, 0), fresh = list.find((v) => v.unread);
  const line = fresh ? firstNewLine(game, locale, fresh.key) : null, who = fresh ? contactOf(game, fresh.key) : null;
  const photo = game.memories?.at(-1), news = game.memories?.filter((m) => !m.seen).length ?? 0;
  return (
    <div data-testid="phone-home-screen" className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-[#3b1a5a] text-white">
      <div aria-hidden="true" className="absolute inset-0 scale-105 bg-cover" style={{ backgroundImage: `url(${wall.url})`, backgroundPosition: wall.at }} />
      <div aria-hidden="true" className="absolute inset-0" style={{ background: `linear-gradient(rgba(30,8,56,0.62), transparent 34%, transparent 58%, rgba(30,8,56,0.82)), ${wall.tint}` }} />
      <People who={wall.who} />
      <div className="relative z-10 px-6 pt-[4.6rem] lg:pt-[3.6rem]">
        <p className="text-sm font-semibold first-letter:uppercase drop-shadow-[0_1px_3px_rgba(20,6,40,0.9)]">{date.toLocaleDateString(locale, { weekday: "long", timeZone: "UTC" })}</p>
        <p className="font-display text-[2.7rem] leading-[1.05] drop-shadow-[0_3px_10px_rgba(20,6,40,0.8)]">{date.toLocaleDateString(locale, { day: "numeric", month: "long", timeZone: "UTC" })}</p>
      </div>
      <div className="relative z-10 mt-4 flex min-h-0 flex-1 flex-col gap-3 px-4">
        {fresh && who && line ? (
          <button type="button" data-testid="phone-note" onClick={() => onChat(fresh.key)} className="ms-rise flex min-h-[4.2rem] w-full items-center gap-3 rounded-[1.4rem] border border-white/60 bg-white/90 px-3 py-2 text-left text-[#2a1636] shadow-[0_0.5rem_1.2rem_rgba(20,4,40,0.4)] hover:bg-white">
            {fresh.key === GROUP_CHAT ? <GroupFaces faces={wall.who.map(({ t, face }) => ({ face: faceOf(t.look), expression: face }))} /> : <ChatFace face={who.face} expression={who.expression} colour={who.colour} />}
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline gap-2"><b className="truncate text-[0.95rem] font-extrabold">{fresh.key === GROUP_CHAT ? c.group : who.name}</b><span className="ml-auto shrink-0 text-xs font-bold text-[#b3125f]">{c.unread(fresh.unread)}</span></span>
              <span className="line-clamp-1 text-sm text-[#4d3a5c]">{line.who ? `${givenOf(game, line.who)}: ` : ""}{line.text}</span>
            </span>
          </button>
        ) : null}
        {photo ? (
          <button type="button" data-testid="phone-photo" onClick={onAlbum} aria-label={copy.album.title} className="ms-rise w-[9.4rem] -rotate-3 self-end transition-transform hover:rotate-0 hover:scale-105" style={{ animationDelay: "90ms" }}>
            <MemoryPhoto memory={photo} locale={locale} size="small" />
          </button>
        ) : null}
      </div>
      <nav aria-label={x.phone.home} className="relative z-10 mx-3 mb-9 grid grid-cols-3 gap-1 rounded-[2rem] border border-white/40 bg-white/20 px-2 pb-2.5 pt-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_0.6rem_1.6rem_rgba(20,4,40,0.4)] lg:mb-8">
        <App testId="phone-app-chats" label={c.apps.chats} badge={unread} badgeText={c.unread(unread)} onClick={onChats}><ChatsArt /></App>
        <App testId="phone-app-album" label={c.apps.album} badge={news} badgeText={`${news} ${copy.album.fresh}`} onClick={onAlbum}><AlbumArt /></App>
        <App testId="phone-app-daily" label={c.apps.daily} onClick={onDaily}><DailyArt /></App>
      </nav>
    </div>
  );
}

function App({ testId, label, badge = 0, badgeText, onClick, children }: { testId: string; label: string; badge?: number; badgeText?: string; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" data-testid={testId} onClick={onClick} className="group flex min-w-0 flex-col items-center gap-1.5 rounded-2xl px-0.5 py-1">
      <span className="relative block h-[4.1rem] w-[4.1rem] transition-transform group-hover:-translate-y-1 group-active:scale-95">
        <svg viewBox="0 0 64 64" aria-hidden="true" className="h-full w-full drop-shadow-[0_0.3rem_0.4rem_rgba(20,4,40,0.45)]">{children}</svg>
        {badge ? <span className="absolute -right-1.5 -top-1.5 grid h-6 min-w-6 place-items-center rounded-full border-2 border-white bg-[#d81b78] px-1 text-xs font-extrabold tabular-nums"><span className="sr-only">{badgeText}</span><span aria-hidden="true">{badge}</span></span> : null}
      </span>
      <span className="text-center text-[0.8rem] font-bold leading-tight drop-shadow-[0_1px_3px_rgba(20,6,40,0.95)]">{label}</span>
    </button>
  );
}

const INK = "#2a1636";
const Tile = ({ id, from, to }: { id: string; from: string; to: string }) => (
  <><defs><linearGradient id={id} x1="0" y1="0" x2="0.7" y2="1"><stop stopColor={from} /><stop offset="1" stopColor={to} /></linearGradient></defs><rect x="1.5" y="1.5" width="61" height="61" rx="17" fill={`url(#${id})`} stroke={INK} strokeWidth="2.2" /><path d="M8 18Q8 8 18 7H42" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity="0.75" /></>
);

function ChatsArt() {
  return (
    <><Tile id="ms-app-chats" from="#ff9ccb" to="#d81b78" />
      <path d="M28 14C15.5 14 10 20.5 10 28s5.500 12.500 12 13.700L21 50l10-7.700C42 41.500 47 35 47 28S40.500 14 28 14Z" fill="#fff" stroke={INK} strokeWidth="2.200" strokeLinejoin="round" />
      <path d="M20 26.500q2-3 4 0M32 26.500q2-3 4 0M24.500 31.500q3.600 3.600 7 0" fill="none" stroke={INK} strokeWidth="2.200" strokeLinecap="round" />
      <path d="M44 33c7 .4 11 4 11 9.500 0 4-2.400 6.700-6 8.200l.4 5.300-6.400-4.600C36 51 32.600 47.600 32.600 43" fill="#ffe27a" stroke={INK} strokeWidth="2.200" strokeLinejoin="round" />
      <path d="M44.500 47.600c-3-2-4-3.600-3.600-5 .5-1.700 2.600-1.700 3.600.1 1-1.800 3.100-1.800 3.600-.1.400 1.400-.6 3-3.600 5Z" fill="#d81b78" /></>
  );
}

function AlbumArt() {
  return (
    <><Tile id="ms-app-album" from="#ffe6a6" to="#ff9a5c" />
      <g transform="rotate(-9 30 32)"><rect x="13" y="13" width="31" height="37" rx="2.5" fill="#fff" stroke={INK} strokeWidth="2.200" /><rect x="17" y="17" width="23" height="21" fill="#7d5bd0" /><path d="M17 38V31l6-5 6 6 4-3.500 7 6V38Z" fill="#ff8fc0" /><circle cx="34.500" cy="22.500" r="3" fill="#ffe27a" /></g>
      <g transform="rotate(12 44 42)"><path d="M46 55c-8-5.600-10.500-9.400-9.500-13 1.300-4.300 7-4.300 9.500.4 2.500-4.700 8.200-4.700 9.500-.4 1 3.600-1.500 7.400-9.500 13Z" fill="#ff5fa2" stroke={INK} strokeWidth="2.200" strokeLinejoin="round" /></g>
      <path d="M22 9.500 33 7l1.600 6.600-11 2.600Z" fill="#8fe3d2" stroke={INK} strokeWidth="1.600" opacity="0.95" /></>
  );
}

function DailyArt() {
  return (
    <><Tile id="ms-app-daily" from="#8f7bff" to="#3a1a8a" />
      <path d="M32 9 13 51h38Z" fill="#fff6cf" opacity="0.38" /><ellipse cx="32" cy="51" rx="19" ry="4.600" fill="#fff6cf" opacity="0.8" />
      <path d={sparklePath(32, 31, 16.5, 0.34)} fill="#ffe27a" stroke={INK} strokeWidth="2.200" strokeLinejoin="round" />
      <path d="M28.300 31.500q1.300-2 2.600 0M33.400 31.500q1.300-2 2.600 0" stroke={INK} strokeWidth="1.900" fill="none" strokeLinecap="round" />
      <path d="M25 5.500h14v5.200l-7 3-7-3Z" fill="#ff8fc0" stroke={INK} strokeWidth="2" strokeLinejoin="round" /></>
  );
}

/** The three on the wallpaper: heads at the same height, the happiest in the middle and in front. */
function People({ who }: { who: ReturnType<typeof wallpaperOf>["who"] }) {
  const AT = [{ x: 50, y: 64, s: 1.16, z: 3 }, { x: 15, y: 59, s: 1, z: 2 }, { x: 86, y: 59.5, s: 1, z: 1 }];
  return (
    <div aria-hidden="true" className="ms-wall absolute inset-0 overflow-hidden [container-type:size]">
      {who.map(({ t, face }, i) => {
        const [fx, fy, chin] = FACE_BOX[faceOf(t.look)], half = 14.5 * AT[i].s, scale = half / (chin - fy); // cqw per picture px
        return (
          <span key={t.id} className="absolute block" style={{ width: `${448 * scale}cqw`, height: `${608 * scale}cqw`, left: `calc(${AT[i].x}cqw - ${fx * scale}cqw)`, top: `calc(${AT[i].y}cqh - ${fy * scale}cqw)`, zIndex: AT[i].z }}>
            <Portrait look={t.look} crop="full" cutout expression={face} className="ms-beside-row h-full w-full drop-shadow-[0_0_0.7rem_rgba(255,190,240,0.55)]" />
          </span>
        );
      })}
    </div>
  );
}
