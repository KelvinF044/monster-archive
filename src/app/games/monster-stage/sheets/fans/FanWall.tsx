import * as m from "motion/react-m";
import { useEffect, useMemo, useState, type CSSProperties } from "react";

import type { Locale } from "@/lib/i18n/config";

import { Fans, HORN_STAR, Lightstick } from "../../agency/fans";
import { echoText } from "../../content/fan-echoes";
import { getWallCopy, wallTexts, whyFans } from "../../content/fan-wall";
import { debutWork, theSeven, type Concept } from "../../debut";
import type { GameState } from "../../engine";
import { faceOf } from "../../face";
import { readWall, wallOf, type WallPost } from "../../fanwall";
import { IconFans, IconHeart } from "../../icons";
import { SETS, type MvSet } from "../../mv";
import { SPRING } from "../../motion-tokens";
import { FILM_LOOK } from "../../mv/scene/look";
import { fansOf, sharedFans } from "../../popularity";
import Portrait from "../../portrait";
import { EXPRESSIONS, SHOWS, type Expression, type ShowId } from "../../promo";
import { fanTones } from "../../road";
import { Snow } from "../../screens/debut/night-parts";
import { CeilingBeams, PosePerson, setOf, SLOT_LOOK, smallBg, Trophy } from "../../screens/promo/promo-parts";
import { Autograph, Thing } from "../../screens/promo/signing-parts";
import { useSfx } from "../../sfx/useSfx";
import { givenName } from "../../stage/cast";
import { smallSet } from "../debut/mv-parts";
import { useWide } from "../debut/place";
import Person from "../road/person";
import SheetFrame, { SheetHead } from "../SheetFrame";
import type { Sheet } from "../Sheets";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const PAPERS = ["#fff3a8", "#ffd0e4", "#d9f5d6", "#ffe0bd", "#eadcff"], PINS = ["#ff3f8e", "#ffb02e", "#22b58a", "#7b5bff", "#ff6a3d"];

/**
 * The wall where the fans leave their notes: each one is something that happened in this game. The seven are always in the
 * same order and with the number of people whose favourite they are; one tap shows only what was written about her.
 * Without `onOpen` it is a visit in the middle of something else, so it has no doors.
 */
export default function FanWall({ game, setGame, locale, onClose, onOpen }: { game: GameState; setGame: (g: GameState) => void; locale: Locale; onClose: () => void; onOpen?: (s: Sheet | null) => void }) {
  const c = getWallCopy(locale), { play } = useSfx(), wide = useWide(), posts = wallOf(game), seven = theSeven(game), concept = debutWork(game).concept ?? "elegant";
  // What was new when the wall was opened stays new until it is closed.
  const [seen] = useState(() => debutWork(game).wallSeen ?? 0), [who, setWho] = useState<string | null>(null), fresh = posts.filter((p) => p.n > seen).length;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when it opens
  useEffect(() => { const now = readWall(game); if (now !== game) setGame(now); }, []);
  const her = seven.find((t) => t.id === who) ?? null, shown = her ? posts.filter((p) => p.who?.id === her.id) : posts, why = her ? whyFans(locale, game, her.id) : [];
  const said = useMemo(() => wallTexts(locale, wallOf(game)), [locale, game]);
  const cols = wide ? 3 : 2, num = (n: number) => n.toLocaleString(locale), tones = fanTones(game);
  const pick = (id: string | null) => { play("click"); setWho((now) => (now === id ? null : id)); };

  const detail = (
    <m.div key={who ?? "all"} data-testid="fans-detail" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: SPRING.pop }} className="rounded-2xl border-[3px] border-[#160c28] bg-[#fffaf0] px-3 py-1.5 text-[#2a1636] shadow-[0_0.4rem_1rem_rgba(20,4,30,0.4)] lg:px-4 lg:py-2.5">
      {her ? <><b className="block text-sm font-extrabold text-[#c2126a] lg:text-lg">{why.length ? c.why : c.of(givenName(her))}</b>{(why.length ? why : [c.favourite(num(fansOf(game, her.id)))]).map((t) => <span key={t} className="mt-0.5 flex items-start gap-1.5 text-sm font-semibold leading-snug lg:text-lg lg:leading-snug"><IconHeart size={16} duo={false} className="mt-0.5 shrink-0 text-[#e01b74]" /><span className="min-w-0">{t}</span></span>)}</>
        : <><b className="flex items-center gap-1.5 text-sm font-extrabold text-[#c2126a] lg:text-lg"><IconFans size={20} />{c.total(num(game.fans))}</b><span className="block text-xs font-semibold leading-snug lg:text-base">{c.allHint}</span></>}
    </m.div>
  );
  const everybody = (
    <div role="group" aria-label={c.title} className="flex gap-1.5 overflow-x-auto px-3 pb-1.5 pt-1 lg:grid lg:grid-cols-2 lg:gap-2 lg:overflow-visible lg:p-0">
      {seven.map((t) => { const on = who === t.id, n = fansOf(game, t.id); return (
        <button key={t.id} type="button" data-testid={`fans-member-${t.id}`} data-fans={n} aria-pressed={on} aria-label={`${givenName(t)}: ${c.favourite(num(n))}`} onClick={() => pick(t.id)}
          className={`flex w-[4.9rem] shrink-0 flex-col items-center gap-0.5 rounded-2xl border-[3px] px-1 py-1 text-center text-[#2a1636] transition-transform lg:w-auto lg:flex-row lg:gap-2.5 lg:px-2 lg:py-1.5 lg:text-left ${on ? "border-[#160c28] bg-[#ffc9e2] shadow-[0_0.25rem_0_#160c28]" : "border-[#160c28]/70 bg-[#fffaf0]/95 hover:-translate-y-0.5 hover:bg-white"}`}>
          <Portrait look={t.look} expression={on ? "excited" : "happy"} className="h-11 w-11 shrink-0 rounded-full border-2 border-[#160c28] bg-[#e6dcff] lg:h-[3.9rem] lg:w-[3.9rem]" />
          <span className="min-w-0 max-lg:w-full"><b className="block truncate text-xs font-extrabold leading-tight lg:text-lg">{givenName(t)}</b><span className="flex items-center justify-center gap-0.5 text-xs font-bold leading-tight tabular-nums text-[#a3145c] lg:hidden"><IconHeart size={12} duo={false} />{num(n)}</span><span className="hidden text-sm font-semibold leading-tight text-[#5a3f63] lg:block">{c.favourite(num(n))}</span></span>
        </button>
      ); })}
      <button type="button" data-testid="fans-shared" data-fans={sharedFans(game)} aria-pressed={who === null} onClick={() => pick(null)} title={c.sharedHint}
        className={`flex w-[7.4rem] shrink-0 flex-col items-center justify-center gap-0.5 rounded-2xl border-[3px] px-1.5 py-1 text-center text-[#2a1636] lg:w-auto lg:flex-row lg:justify-start lg:gap-2.5 lg:px-2 lg:py-1.5 lg:text-left ${who === null ? "border-[#160c28] bg-[#ffe27a] shadow-[0_0.25rem_0_#160c28]" : "border-[#160c28]/70 bg-[#fffaf0]/95 hover:bg-white"}`}>
        <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-[#160c28] bg-[#8f7bff] text-white lg:h-[3.9rem] lg:w-[3.9rem]"><IconFans size={wide ? 34 : 18} duo={false} /></span>
        <span className="min-w-0"><b className="block text-xs font-extrabold leading-tight lg:text-lg">{who === null || wide ? num(sharedFans(game)) : c.all}</b><span className="block text-xs font-semibold leading-tight text-[#5a3f63] lg:text-sm">{who === null || wide ? c.shared : num(sharedFans(game))}</span></span>
      </button>
    </div>
  );
  const doors = onOpen ? (
    <div className="grid grid-cols-2 gap-2 lg:gap-3">{([["fans-room", c.room, { id: "debut" }], ["fans-road", c.road, { id: "road" }]] as const).map(([id, name, to]) => <button key={id} type="button" data-testid={id} onClick={() => { play("click"); onOpen(to as Sheet); }} className="flex min-h-12 items-center justify-center rounded-full border-[3px] border-[#160c28] bg-[#e01b74] px-3 text-sm font-extrabold leading-tight text-white shadow-[0_0.25rem_0_#160c28] transition-transform hover:-translate-y-0.5 hover:bg-[#f0338a] lg:min-h-14 lg:text-lg">{name}</button>)}</div>
  ) : null;
  return (
    <SheetFrame id="fans" label={c.title} onClose={onClose} className="bg-[#2a1420]">
      <div className="absolute inset-0 overflow-hidden [container-type:size]">
        <div className="ms-fanwall">
          {/* The window, the lamp and the light on the cork. */}
          <i aria-hidden="true" className="ms-softlight absolute left-[4%] top-[-6%] block h-[74%] w-[62%] bg-[radial-gradient(closest-side,rgba(255,226,160,0.45),transparent)]" />
          <span aria-hidden="true" className="ms-fanwindow absolute block overflow-hidden [container-type:size]"><Snow n={14} /></span>
          <i aria-hidden="true" className="ms-fansticks absolute flex items-end">{range(3).map((i) => <i key={i} className="ms-stick relative -ml-[8%] block h-full" style={{ "--a": "4deg", rotate: `${-12 + i * 12}deg`, animationDelay: `${-i * 0.6}s` } as CSSProperties}><Lightstick tones={tones ?? ["#ff8fc0", "#ffe9a8", "#c9b6ff"]} className="h-full w-auto" /></i>)}</i>
        </div>
      </div>
      <i aria-hidden="true" className="absolute inset-x-0 top-0 block h-40 bg-[linear-gradient(rgba(34,10,30,0.92)_40%,transparent)] lg:h-32 lg:bg-[linear-gradient(#2a1420_2.4rem,rgba(42,20,32,0.7)_4.4rem,transparent)]" />
      <SheetHead title={c.title} hint={wide ? c.hint : undefined} onClose={onClose}>{fresh ? <span data-testid="fans-fresh" className="mt-1 shrink-0 rounded-full border-2 border-[#160c28] bg-[#ffe27a] px-2.5 py-0.5 text-xs font-extrabold text-[#3a2400] lg:px-4 lg:py-1 lg:text-base">{c.fresh(fresh)}</span> : null}</SheetHead>
      {wide ? null : <div className="relative z-10 shrink-0">{everybody}<div className="px-3 pb-1">{detail}</div></div>}

      {/* The notes, on the cork. */}
      <div className="absolute inset-0 overflow-hidden [container-type:size] max-lg:relative max-lg:inset-auto max-lg:min-h-0 max-lg:flex-1">
        <div className={wide ? "ms-fancork" : "absolute inset-0"}>
          <div data-testid="fans-posts" tabIndex={0} aria-label={her ? c.of(givenName(her)) : c.title} className="ms-fanscroll absolute inset-0 overflow-y-auto overflow-x-hidden px-2.5 pb-10 pt-3 outline-none lg:px-3 lg:pb-8 lg:pt-4">
            {shown.length || her ? (
              <div className="flex items-start gap-2.5 lg:gap-4">{range(cols).map((k) => (
                <ul key={k} className="flex min-w-0 flex-1 flex-col gap-3.5 lg:gap-5" style={{ marginTop: `${[0, 0.9, 0.3][k]}rem` }}>
                  {her && k === 0 ? <Her key={her.id} face={faceOf(her.look)} name={givenName(her)} text={c.favourite(num(fansOf(game, her.id)))} concept={concept} /> : null}
                  {shown.map((p, i) => ({ p, i: her ? i + 1 : i })).filter(({ i }) => i % cols === k).map(({ p, i }) => <Note key={p.n} post={p} said={said.get(p.n)!} at={i} isNew={p.n > seen} concept={concept} locale={locale} tones={tones} faces={seven.map((t) => faceOf(t.look))} />)}
                  {her && !shown.length && k === 1 ? <li className="-rotate-1 bg-[#fff3a8] px-3 py-3 text-sm font-bold leading-snug text-[#3a2400] shadow-[0_0.5rem_0.9rem_rgba(50,18,10,0.45)] lg:text-lg">{c.none(givenName(her))}</li> : null}
                  {k === cols - 1 && shown.length < 9 ? <Sticker tones={tones} /> : null}
                </ul>
              ))}</div>
            ) : <p className="mx-auto mt-6 max-w-sm -rotate-1 rounded-md bg-[#fff3a8] px-4 py-4 text-center text-base font-bold leading-snug text-[#3a2400] shadow-[0_0.5rem_1rem_rgba(40,14,10,0.4)] lg:text-xl">{c.empty}</p>}
          </div>
        </div>
      </div>

      {wide ? (
        <aside className="absolute bottom-[2.5%] right-[1.5%] top-[13%] z-10 flex w-[34.500%] flex-col justify-center gap-3">
          {everybody}{detail}{doors}
        </aside>
      ) : doors ? <div className="relative z-10 shrink-0 bg-[linear-gradient(transparent,rgba(34,10,30,0.9)_30%)] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">{doors}</div> : null}
    </SheetFrame>
  );
}

/** One post. The paper comes from what it talks about: a photo when it is about one of them or a place, a letter when it is long, a note otherwise. */
function Note({ post, said: { text, by }, at, isNew, concept, locale, tones, faces }: { post: WallPost; said: { text: string; by: string }; at: number; isNew: boolean; concept: Concept; locale: Locale; tones?: ReturnType<typeof fanTones>; faces: number[] }) {
  const c = getWallCopy(locale), ask = post.tone === "note", set = (SETS as readonly string[]).includes(String(post.vars?.set ?? "")) ? (post.vars!.set as MvSet) : null, look = FILM_LOOK[concept];
  // The weeks of the promotion: every one of these notes has its picture.
  const show = (SHOWS as readonly string[]).includes(String(post.vars?.show ?? "")) ? (post.vars!.show as ShowId) : null, stage = show && ["show", "trophy", "pose"].includes(post.topic) ? show : null, table = post.topic === "signing" ? String(post.vars?.card ?? "first") : null, home = post.topic === "echo" ? echoText(locale, String(post.vars?.echo ?? ""))?.shots.at(-1)?.pic : undefined;
  const photo = !ask && (Boolean(home) || Boolean(set) || Boolean(stage) || Boolean(table) || (Boolean(post.who) && post.n % 2 === 0)), letter = !ask && !photo && text.length > 74, turn = [-2.2, 1.6, -0.9, 2.4, -1.5][post.n % 5], paper = ask ? "#cfe6ff" : photo ? "#fffdf8" : letter ? "#fff8e6" : PAPERS[post.n % PAPERS.length];
  return (
    <li data-testid="fans-post" data-topic={post.topic} data-tone={post.tone} data-new={isNew ? 1 : 0} style={{ rotate: `${turn}deg`, animationDelay: `${Math.min(at, 8) * 0.14}s` }} className={`relative text-[#2a1636] ${isNew ? "ms-pindrop" : ""}`}>
      <div className={`relative px-2.5 pb-1.5 shadow-[0_0.5rem_0.9rem_rgba(50,18,10,0.45)] lg:px-3 lg:pb-2 ${photo ? "rounded-[3px] pt-2" : letter ? "rounded-[3px] border-l-[5px] border-[#ff9fc4] pt-3.5" : "pt-3.5 [clip-path:polygon(0_0,100%_0,100%_calc(100%-0.9rem),calc(100%-0.9rem)_100%,0_100%)]"}`} style={{ background: letter ? `repeating-linear-gradient(transparent 0 1.32rem, rgba(110,120,200,0.22) 1.32rem 1.4rem), ${paper}` : paper }}>
        {photo ? (
          <span aria-hidden="true" className="relative mb-1.5 block aspect-[4/3] overflow-hidden border-2 border-[#160c28]/80 [container-type:size]" style={{ background: `linear-gradient(160deg, ${look.leaks[0]}, ${look.shade})` }}>
            {home
              // eslint-disable-next-line @next/next/no-img-element -- a small picture of the game
              ? <img src={`/games/monster-stage/fans/s/${home}.webp`} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover object-[66%_50%]" /> : stage || table ? <Moment show={stage} topic={post.topic} card={table} who={post.who} expression={post.vars?.expression as Expression} concept={concept} tones={tones} three={range(3).map((i) => faces[(post.n * 3 + i) % Math.max(1, faces.length)] ?? 0)} /> : set
              // eslint-disable-next-line @next/next/no-img-element -- a small picture of the game
              ? <img src={smallSet(set)} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" /> : <><i className="ms-softlight absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,#fff9,transparent_70%)]" />{range(6).map((i) => <i key={i} className="absolute block aspect-square w-[9%] rounded-full" style={{ left: `${(i * 37 + 6) % 92}%`, top: `${(i * 23 + 8) % 70}%`, background: `${tones?.[i % 3] ?? look.pop[i % look.pop.length]}99` }} />)}</>}
            {post.who && !stage && !table && !home ? <Person face={post.who.face} outfit={concept} expression={post.n % 3 ? "happy" : "excited"} x={50} y={46} half="30cqh" /> : null}
          </span>
        ) : null}
        {ask ? <b className="mb-0.5 flex items-center gap-1 text-xs font-extrabold text-[#1c4f8f] lg:text-sm"><svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4"><path d="M4 20l1-5L16 4l4 4L9 19Z" fill="#ffcf4a" stroke="#160c28" strokeWidth="2" strokeLinejoin="round" /></svg>{c.note}</b> : null}
        <p className="text-[0.82rem] font-semibold leading-snug [overflow-wrap:anywhere] lg:text-base lg:leading-snug">{text}</p>
        <span className="mt-1 flex items-end justify-between gap-1.5 text-xs font-bold leading-tight text-[#6b4a63] lg:text-sm"><span className="min-w-0 truncate">{by}</span><span aria-label={c.likes(post.likes.toLocaleString(locale))} className={`flex shrink-0 items-center gap-0.5 tabular-nums text-[#b3145f] ${photo || letter ? "" : "mr-2.5"}`}><IconHeart size={13} duo={false} />{post.likes.toLocaleString(locale)}</span></span>
      </div>
      {/* A pin, or a piece of tape. */}
      {post.n % 3 === 0 ? <i aria-hidden="true" className="absolute -top-1.5 left-1/2 block h-3.5 w-14 -translate-x-1/2 -rotate-3 bg-[#fff6c8]/80 shadow-sm" /> : <i aria-hidden="true" className="absolute -top-1.5 left-1/2 block h-4 w-4 -translate-x-1/2 rounded-full border-2 border-[#160c28] shadow-[0_0.2rem_0.25rem_rgba(40,14,10,0.5)] lg:h-5 lg:w-5" style={{ background: `radial-gradient(circle at 35% 30%, #fff 0 14%, ${PINS[post.n % PINS.length]} 34%)` }} />}
      {isNew ? <b className="absolute -right-1.5 -top-2 rotate-6 rounded-full border-2 border-[#160c28] bg-[#e01b74] px-1.5 text-xs font-extrabold leading-[1.35] text-white">{c.isNew}</b> : null}
    </li>
  );
}
/** A picture that somebody took: the stage of a show, the trophy, the final pose or the table of the bookstore. */
function Moment({ show, topic, card, who, expression, concept, tones, three }: { /** Who is in front in a picture of the whole stage. */ three: number[]; show: ShowId | null; topic: string; card: string | null; who?: { id: string; face: number }; expression?: Expression; concept: Concept; tones?: ReturnType<typeof fanTones> }) {
  if (!show) return (
    <span className="absolute inset-0 bg-cover bg-[20%_50%]" style={{ backgroundImage: `url(${smallBg("signing")})` }}>
      {who ? <PosePerson face={who.face} outfit={concept} pose="heart" hands={false} x={35} y={44} half="24cqh" loose /> : null}
      <span className="absolute bottom-[5%] right-[4%] block w-[46%] rotate-3 rounded-sm border-2 border-[#160c28]/80 bg-white"><Autograph who={who?.id ?? "seven"} still className="w-full" /></span>
      {card ? <Thing card={card} className="absolute right-[6%] top-[8%] w-[28%] -rotate-6" /> : null}
    </span>
  );
  return (
    <span className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${smallBg(setOf(show))})` }}>
      <CeilingBeams colors={["#ffffff", SLOT_LOOK[show].c]} n={4} className="opacity-70" />
      {topic === "pose" && who ? <PosePerson face={who.face} outfit={concept} pose={expression && EXPRESSIONS.includes(expression) ? expression : "smile"} y={40} half="22cqh" loose /> : null}
      {topic === "show" ? three.map((face, i) => <Person key={i} face={face} outfit={concept} expression={i === 1 ? "excited" : "happy"} x={[26, 50, 74][i]} y={i === 1 ? 45 : 40} half={i === 1 ? "14cqh" : "12.5cqh"} loose />) : null}
      {topic === "trophy" ? <><i className="ms-softlight absolute inset-x-[10%] inset-y-0 bg-[radial-gradient(closest-side,rgba(255,240,170,0.9),transparent)]" /><Trophy show={show} className="absolute left-1/2 top-[8%] h-[74%] -translate-x-1/2" /></> : null}
      {topic === "pose" ? null : <Fans step={4} tones={tones} size="1.7rem" dark="#120722" calm className="!bottom-[-0.7rem]" />}
    </span>
  );
}
/** The big photo that opens the notes about one of them. */
const Her = ({ face, name, text, concept }: { face: number; name: string; text: string; concept: Concept }) => (
  <li className="relative -rotate-2 bg-[#fffdf8] px-2.5 pb-2 pt-2.5 text-center text-[#2a1636] shadow-[0_0.6rem_1.1rem_rgba(50,18,10,0.5)] lg:px-3 lg:pt-3">
    <span aria-hidden="true" className="relative block aspect-[4/5] overflow-hidden border-2 border-[#160c28]/80 [container-type:size]" style={{ background: `linear-gradient(160deg, ${FILM_LOOK[concept].leaks[1]}, ${FILM_LOOK[concept].shade})` }}><i className="ms-softlight absolute inset-0 bg-[radial-gradient(circle_at_50%_36%,#fffb,transparent_68%)]" /><Person face={face} outfit={concept} expression="excited" x={50} y={43} half="24cqh" /></span>
    <b className="mt-1.5 block font-display text-xl font-normal leading-tight lg:text-3xl">{name}</b><span className="block text-xs font-bold leading-tight text-[#a3145c] lg:text-base">{text}</span>
    <i aria-hidden="true" className="absolute -top-2 left-1/2 block h-4 w-16 -translate-x-1/2 rotate-2 bg-[#ffb3d4]/85 shadow-sm lg:h-5 lg:w-24" />
  </li>
);
/** Stickers of the fan club in the empty corner of the cork. */
const Sticker = ({ tones }: { tones?: readonly string[] }) => (
  <li aria-hidden="true" className="flex justify-center gap-2 pt-1">{[0, 1].map((i) => <svg key={i} viewBox="-14 -14 28 28" className={`w-12 lg:w-20 ${i ? "rotate-12" : "-rotate-6"}`}><path d={HORN_STAR} fill="#fff" stroke="#fff" strokeWidth="6" strokeLinejoin="round" /><path d={HORN_STAR} fill={tones?.[i] ?? ["#ff8fc0", "#c9b6ff"][i]} stroke="#160c28" strokeWidth="1.400" strokeLinejoin="round" /></svg>)}</li>
);
