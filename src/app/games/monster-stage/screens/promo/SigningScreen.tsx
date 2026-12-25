import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import type { Locale } from "@/lib/i18n/config";

import { getPromoCopy, herWords, signingText } from "../../content/promo-copy";
import { getCopy } from "../../copy";
import { debutWork, theSeven, type Concept } from "../../debut";
import { traitsOf, type GameState, type Trainee } from "../../engine";
import { faceOf } from "../../face";
import { prefersReducedMotion } from "../../fx/reduced";
import { IconFans, IconFlame, IconHeart, IconSparkle } from "../../icons";
import { closePromo } from "../../launch";
import { SPRING } from "../../motion-tokens";
import { finishSigning, lastSigning, SIGNING, signingLine, skipToday, toneFits, TONE_TRAITS, type SigningRecord, type Tone } from "../../promo";
import { useSfx } from "../../sfx/useSfx";
import { Seven, useWide, type Rows } from "../../sheets/debut/place";
import { Arrow } from "../../sheets/debut/ui";
import Person from "../../sheets/road/person";
import { givenName } from "../../stage/cast";
import { Glow, GO, Mentor, NightFrame, Painting, PaperRain, range, SKIP } from "../debut/night-parts";
import { getPromoExtra } from "./extra-copy";
import { HeartsUp } from "./promo-parts";
import { Autograph, castLine, Crates, FanArt, FanFace, Polaroid, Thing, ToneIcon, TONE_LOOK } from "./signing-parts";

type Props = { game: GameState; setGame: (g: GameState) => void; locale: Locale };
type Line = ReturnType<typeof signingLine>[number];

/** Saturday at the bookstore: five fans, five of the seven, five answers. On the step "signing-result", the album of the afternoon. */
export default function SigningScreen(props: Props) {
  const last = lastSigning(props.game);
  if (props.game.step === "signing") return <Table key={props.game.day} {...props} />;
  return last ? <Album key={last.day} {...props} last={last} /> : null;
}

/** Where the light comes in and what glows, in the pixels of the painting. */
const Light = ({ dusk = false }: { dusk?: boolean }) => (<>
  <Glow x={215} y={400} r={250} c="#fff2c4" a={0.55} /><Glow x={655} y={360} r={170} c="#fff2c4" a={0.45} d={1.6} />
  {[[985, 126], [905, 210], [1010, 200]].map(([x, y], i) => <Glow key={x} x={x} y={y} r={70} c="#ffffff" a={0.35} d={i * 1.1} />)}
  {range(16).map((i) => <i key={i} className="ms-mote absolute block rounded-full bg-[#fff3c9]" style={{ left: `${6 + ((i * 61.8) % 50)}%`, top: `${28 + ((i * 37.7) % 46)}%`, width: `${2 + (i % 3)}px`, height: `${2 + (i % 3)}px`, animationDelay: `${-i * 1.1}s` }} />)}
  {dusk ? <i className="absolute inset-0 bg-[linear-gradient(200deg,rgba(74,28,120,0.5),rgba(255,120,70,0.28))]" /> : null}
</>);

function Table({ game, setGame, locale }: Props) {
  const copy = getPromoCopy(locale), c = copy.signing, x = getPromoExtra(locale), { play } = useSfx(), wide = useWide(), [calm] = useState(prefersReducedMotion);
  const [line] = useState(() => signingLine(game)), [cast] = useState(() => castLine(line.map((l) => l.card))), concept = debutWork(game).concept ?? "elegant";
  const [said, setSaid] = useState<Tone[]>([]), [at, setAt] = useState(0), [asking, setAsking] = useState(false);
  // A new half of the talk starts from the top of the list.
  const talk = useRef<HTMLDivElement>(null), half = `${at}-${said.length}`;
  useEffect(() => { talk.current?.scrollTo(0, 0); }, [half]);
  if (!line.length) return null;
  const now = line[at], her = game.trainees.find((t) => t.id === now.who) ?? theSeven(game)[0], text = signingText(locale, game, now.card, now.who), tone = said[at], fit = tone ? toneFits(her, tone) : false, end = at === line.length - 1, traits = getCopy(locale).traitNames;
  const answer = (t: Tone) => { if (tone) return; play(toneFits(her, t) ? "evalGood" : "click"); setSaid([...said, t]); };
  // Whoever was already answered keeps that answer: only the fans that are still in the line are left to them.
  const leave = () => {
    play("click");
    if (!said.length) { setGame(finishSigning(game)); return; }
    setGame(finishSigning(game, line.map((l, i) => { const t = game.trainees.find((x) => x.id === l.who), fits = (k: Tone) => Boolean(t && toneFits(t, k)); return said[i] ?? (i < SIGNING.auto ? l.tones.find(fits) : l.tones.find((k) => !fits(k))) ?? l.tones[0]; })));
  };
  const next = () => { play("click"); if (end) setGame(finishSigning(game, said)); else setAt(at + 1); };
  const quit = asking ? (
    <div role="alertdialog" aria-label={copy.show.skip.ask} className="space-y-2">
      <p className="text-center text-sm font-bold leading-snug lg:text-lg">{copy.show.skip.ask}</p>
      <div className="grid grid-cols-2 gap-2"><button type="button" autoFocus data-testid="signing-skip-no" onClick={() => { play("click"); setAsking(false); }} className={`${GO} !min-h-12 !px-3 !text-base`}>{copy.show.skip.no}</button><button type="button" data-testid="signing-skip-yes" onClick={() => { play("click"); setGame(skipToday(game)); }} className={`${SKIP} !px-3`}>{copy.show.skip.yes}</button></div>
    </div>
  ) : (
    <div className="grid grid-cols-[1fr_auto] gap-2">
      <button type="button" data-testid="signing-auto" title={c.autoHint} onClick={leave} className={SKIP}>{c.auto}</button>
      <button type="button" data-testid="signing-skip" onClick={() => { play("click"); setAsking(true); }} className={SKIP}>{c.skip}</button>
    </div>
  );

  return (
    <NightFrame testId="signing" part={`${at}-${tone ? "after" : "ask"}`} data-turn={at + 1} data-card={now.card} data-who={now.who} data-fit={tone ? String(fit) : undefined} label={c.title} className="flex flex-col bg-[#24123f] lg:block">
      <div className="relative h-[43dvh] shrink-0 overflow-hidden border-b-[3px] border-[#160c28] [container-type:size] lg:absolute lg:inset-y-0 lg:left-0 lg:h-auto lg:w-full lg:border-0">
        <Painting name="signing" x={wide ? 0.5 : 0.345} y={wide ? 0.5 : 0.6} zoom={wide ? 1 : 1.06}>
          <Light />
          <span className="absolute inset-0 block [container-type:size]">
            {/* Whoever waits, near the rope. */}
            {cast.slice(at + 1).map((who, i) => <Waiting key={at + 1 + i} who={who} i={i} calm={calm} />).reverse()}
            {/* She sits behind the table: the cloth hides the rest. */}
            <span className="absolute inset-x-0 top-0 block h-[60.9%] overflow-hidden">
              <span className="absolute left-0 top-0 block h-[164.2%] w-full [container-type:size]">
                <AnimatePresence mode="popLayout" initial={false}><m.span key={now.who} initial={calm ? false : { opacity: 0, y: "12%" }} animate={{ opacity: 1, y: 0, transition: SPRING.modal }} exit={{ opacity: 0, transition: { duration: 0.2 } }} className="absolute inset-0 block">
                  <span key={tone ?? "wait"} className={`absolute inset-0 block ${tone ? "ms-hop" : ""}`}><Person face={faceOf(her.look)} outfit={concept} expression={tone ? (fit ? "excited" : "happy") : at % 2 ? "happy" : "normal"} x={wide ? 45.5 : 48.5} y={39} half="5.1cqw" loose move="ms-breathe" /></span>
                </m.span></AnimatePresence>
              </span>
            </span>
            {/* The things on the cloth: the album she signs, pens, and what the fan brought. */}
            <Desk who={now.who} card={now.card} signed={Boolean(tone)} turn={at} />
            {tone ? <HeartsUp n={fit ? 9 : 4} tones={["#ff5fa2", "#ff9fc8", "#ffe27a"]} className="bottom-[46%] left-[36%] h-1 w-[26%]" /> : null}
            <AnimatePresence initial={!calm}><m.span key={at} initial={{ x: "-26%", opacity: 0 }} animate={{ x: 0, opacity: 1, transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] } }} exit={{ x: "-34%", opacity: 0, transition: { duration: calm ? 0 : 0.45, ease: "easeIn" } }} className="absolute inset-0 block">
              <span className={`absolute inset-0 block ${tone ? "" : "ms-breathe"}`}><Front who={cast[at]} glad={Boolean(tone)} /></span>
            </m.span></AnimatePresence>
            <Crates />
          </span>
          <i className="absolute inset-0 bg-[linear-gradient(transparent_70%,rgba(26,8,52,0.55))]" />
        </Painting>
        <i aria-hidden="true" className="absolute inset-0 hidden bg-[linear-gradient(90deg,transparent_50%,rgba(26,8,52,0.78)_60%)] lg:block" />
        <Sign her={her} traits={traitsOf(her).map((t) => traits[t])} />
        <div className="absolute inset-x-3 top-2.5 z-10 flex items-start justify-between gap-2 lg:left-6 lg:right-auto lg:top-4 lg:block">
          <h1 className="font-display text-xl font-normal leading-tight [text-shadow:0_2px_0_#160c28,0_3px_10px_rgba(0,0,0,0.75)] lg:text-3xl">{c.title}</h1>
          <p className="shrink-0 rounded-full border-2 border-[#160c28] bg-[#ffe27a] px-2.5 py-0.5 text-xs font-extrabold text-[#2a1636] lg:mt-1 lg:w-fit lg:text-base">{c.turn(at + 1, line.length)}</p>
        </div>
      </div>

      <div className="relative z-10 flex min-h-0 flex-1 flex-col lg:absolute lg:inset-y-0 lg:right-0 lg:w-[45%] lg:justify-center lg:gap-3 lg:py-4 lg:pr-6">
        <div ref={talk} className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto overflow-x-hidden px-3 pb-3 pt-2.5 lg:flex-none lg:gap-3 lg:overflow-visible lg:p-0">
          <Say key={`ask-${at}`} from="them" name={text.fan} pic={<FanFace who={cast[at]} className="h-14 w-14 lg:h-[4.6rem] lg:w-[4.6rem]" />} small={Boolean(tone)}>{text.asks}</Say>
          {tone ? (<>
            <Say from="me" delay={0.15} name={givenName(her)} tint={TONE_LOOK[tone].b} pic={<HerFace t={her} concept={concept} mood={fit ? "excited" : "happy"} />}>{text.replies[tone]}</Say>
            <Say from="them" delay={0.75} name={text.fan} pic={<FanFace who={cast[at]} className="h-14 w-14 lg:h-[4.6rem] lg:w-[4.6rem]" />}>{text.thanks[fit ? "fit" : "other"]}</Say>
            <m.div role="status" initial={calm ? false : { opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1, transition: { ...SPRING.pop, delay: 1.2 } }} className="flex items-center gap-3 rounded-2xl border-[3px] border-[#160c28] bg-[#fffaf0] px-3 py-1.5 text-[#2a1636] lg:py-2">
              <span className="flex shrink-0 items-center gap-1.5 rounded-full border-2 border-[#160c28] px-2.5 py-1 text-xs font-extrabold leading-tight max-sm:max-w-[7.5rem] lg:text-base" style={{ background: fit ? "#ff9fc8" : "#ffe9a0" }}>{fit ? <IconHeart size={18} duo={false} /> : <IconSparkle size={18} />}{fit ? c.fit : c.other}</span>
              <p className="min-w-0 text-[0.82rem] font-semibold italic leading-snug lg:text-[1.02rem]">“{herWords(locale, game, at, fit)}”</p>
            </m.div>
          </>) : (
            <div className="space-y-2 lg:space-y-2.5">
              <h2 className="text-sm font-extrabold leading-tight [text-shadow:0_1px_4px_#000] lg:text-xl">{c.pick(givenName(her))}</h2>
              {now.tones.map((t, i) => (
                <m.button key={`${at}-${t}`} type="button" data-testid={`signing-reply-${t}`} data-fit={String(toneFits(her, t))} onClick={() => answer(t)} initial={calm ? false : { opacity: 0, x: 26 }} animate={{ opacity: 1, x: 0, transition: { ...SPRING.modal, delay: 0.25 + i * 0.08 } }}
                  className="group flex w-full items-center gap-2.5 rounded-2xl border-[3px] border-[#160c28] bg-[#fffaf0] p-1.5 pr-3 text-left text-[#2a1636] shadow-[0_0.25rem_0_#160c28] transition-transform hover:-translate-y-0.5 hover:bg-white active:translate-y-0.5 lg:gap-3.5">
                  <span className="grid min-h-12 w-12 shrink-0 self-stretch rounded-xl border-2 border-[#160c28] place-items-center lg:w-16" style={{ background: `linear-gradient(${TONE_LOOK[t].b}, ${TONE_LOOK[t].a})` }}><ToneIcon tone={t} className="h-8 w-8 transition-transform group-hover:scale-110 lg:h-10 lg:w-10" /></span>
                  <span className="min-w-0 flex-1"><b className="block text-[0.95rem] font-bold leading-snug lg:text-[1.15rem]">{text.replies[t]}</b><span className="mt-0.5 block text-xs font-semibold leading-tight text-[#6d5178] lg:text-[0.95rem]"><b className="font-extrabold text-[#8a2560]">{c.tones[t].name}</b> · {c.suits(TONE_TRAITS[t].map((k) => traits[k].toLowerCase()).join(", "))}</span></span>
                </m.button>
              ))}
            </div>
          )}
          {at === 0 && !tone ? <Mentor className="shrink-0 lg:hidden">{c.mentor[game.day % c.mentor.length]}</Mentor> : null}
          <Shelf line={line} said={said} game={game} concept={concept} label={x.album} />
          {at === 0 && !tone && wide ? <Mentor className="shrink-0">{c.mentor[game.day % c.mentor.length]}</Mentor> : null}
        </div>
        <div className="shrink-0 border-t-[3px] border-[#160c28] bg-[#2a1450] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 lg:border-0 lg:bg-transparent lg:p-0">
          {tone ? <button type="button" data-testid="signing-next" onClick={next} className={`${GO} w-full`}>{end ? c.last : c.next}<Arrow /></button> : quit}
        </div>
      </div>
    </NightFrame>
  );
}

/** Whoever is in front of the table. A child stands before the grown-up; two friends, side by side. */
function Front({ who, glad }: { who: ReturnType<typeof castLine>[number]; glad: boolean }) {
  const move = glad ? "ms-hop" : "", child = who.at(-1) === "child";
  if (who.length === 1) return <FanArt id={who[0]} x={17.5} y={36} half="5.7cqw" foot={79} move={move} />;
  return (<><FanArt id={who[0]} x={child ? 13.5 : 10.5} y={child ? 31 : 35} half={child ? "5.3cqw" : "5.1cqw"} foot={79} /><FanArt id={who[1]} x={child ? 22.5 : 23.5} y={child ? 52 : 37} half="5cqw" foot={79} move={move} /></>);
}
/** The next ones of the line, farther and farther, in the light of the window. */
function Waiting({ who, i, calm }: { who: ReturnType<typeof castLine>[number]; i: number; calm: boolean }) {
  const half = 3.1 - i * 0.32, x = 30.5 - i * 6.6, y = 41 + i * 0.6;
  return (
    <m.span initial={false} animate={{ x: `${x}%`, transition: calm ? { duration: 0 } : { duration: 0.7 } }} className="absolute inset-0 block" style={{ filter: `brightness(${0.82 - i * 0.08}) saturate(0.85)` }}>
      <span className="ms-breathe absolute inset-0 block" style={{ animationDelay: `${-i * 0.8}s` }}>{who.map((f, k) => <FanArt key={f} id={f} x={who.length > 1 ? (k ? 2.2 : -1.6) : 0} y={f === "child" ? y + 9 : y} half={`${(half * (f === "child" ? 0.9 : 1)).toFixed(2)}cqw`} foot={f === "child" ? 72 : 68} />)}</span>
    </m.span>
  );
}

/** On the cloth, in the pixels of the painting: the open album, two pens, water, and the present. */
const Desk = ({ who, card, signed, turn }: { who: string; card: Line["card"]; signed: boolean; turn: number }) => (
  <span className="absolute left-[31.500%] top-[54.500%] block w-[25%] max-lg:left-[34%]" style={{ aspectRatio: "336 / 92" }}>
    <svg viewBox="0 0 336 92" className="absolute inset-0 h-full w-full overflow-visible" stroke="#160c28" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx="190" cy="78" rx="130" ry="13" fill="#5c3a86" opacity="0.3" stroke="none" />
      <path d="M112 34Q152 22 190 34 228 22 268 34L288 78Q238 68 190 80 142 68 92 78Z" fill="#fffaf0" /><path d="M190 34V80" /><path d="M126 42Q152 35 178 42L176 66Q146 58 114 66Z" fill="#ffd6ea" strokeWidth="2" />
      <path d="M296 70L326 40" stroke="#160c28" strokeWidth="11" /><path d="M296 70L326 40" stroke="#ff3f8e" strokeWidth="6" /><path d="M306 82L336 66" stroke="#160c28" strokeWidth="10" /><path d="M306 82L336 66" stroke="#58c4ff" strokeWidth="5" />
    </svg>
    {signed ? <Autograph key={turn} who={who} className="absolute left-[57%] top-[33%] w-[24%] -rotate-3" /> : null}
    <m.span key={`thing-${turn}`} initial={{ y: "-60%", opacity: 0 }} animate={{ y: 0, opacity: 1, transition: { ...SPRING.pop, delay: 0.6 } }} className="absolute bottom-[8%] left-[2%] block w-[24%]"><Thing card={card} className="w-full drop-shadow-[0_0.3rem_0.3rem_rgba(40,10,60,0.4)]" /></m.span>
  </span>
);

/** The paper on the front of the table: who is sitting here, and what she is like. */
const Sign = ({ her, traits }: { her: Trainee; traits: string[] }) => (
  <div className="absolute bottom-2 right-2 z-10 max-w-[68%] -rotate-1 rounded-lg border-[3px] border-[#160c28] bg-[#fffaf0] px-2 py-1 text-center text-[#2a1636] shadow-[0_0.35rem_0.8rem_rgba(40,10,60,0.45)] lg:bottom-[13%] lg:left-[36%] lg:right-auto lg:max-w-[17rem] lg:px-4 lg:py-1.5">
    <i aria-hidden="true" className="absolute -top-2.5 left-1/2 block h-4 w-12 -translate-x-1/2 rotate-2 bg-[#ffe27a]/90" />
    <b className="block truncate font-display text-xl font-normal leading-tight max-[359px]:text-lg max-[359px]:leading-none lg:text-3xl">{givenName(her)}</b>
    <ul className="flex flex-wrap justify-center gap-1">{traits.map((t) => <li key={t} className="rounded-full bg-[#e9dcff] px-1.5 text-xs lg:px-2 font-extrabold leading-5 text-[#4a2a86] lg:text-[0.95rem] lg:leading-6">{t}</li>)}</ul>
  </div>
);

const HerFace = ({ t, concept, mood }: { t: Trainee; concept: Concept; mood: "excited" | "happy" }) => <span aria-hidden="true" className="relative block h-14 w-14 shrink-0 overflow-hidden rounded-full border-[3px] border-[#160c28] bg-[linear-gradient(#ffc6e2,#b79bff)] [container-type:size] lg:h-[4.6rem] lg:w-[4.6rem]"><Person face={faceOf(t.look)} outfit={concept} expression={mood} x={50} y={50} half="29cqh" loose /></span>;

/** One line of the talk. `small`: it was already answered. */
const Say = ({ from, name, pic, tint = "#ffffff", delay = 0, small = false, children }: { from: "them" | "me"; name: string; pic: ReactNode; tint?: string; delay?: number; small?: boolean; children: ReactNode }) => (
  <div className={`flex shrink-0 items-end gap-2 lg:gap-3 ${from === "me" ? "flex-row-reverse" : ""} ${small ? "max-lg:hidden lg:opacity-80" : ""}`}>
    {pic}
    <p data-from={from} className={`ms-bubble min-w-0 flex-1 rounded-2xl border-[3px] border-[#160c28] px-3 py-2 font-semibold leading-snug text-[#2a1636] shadow-[0_0.5rem_1.2rem_rgba(6,0,20,0.4)] lg:px-4 ${from === "me" ? "rounded-br-sm" : "rounded-bl-sm"} ${small ? "text-sm lg:text-base lg:leading-snug" : "text-base lg:text-xl lg:leading-snug short:text-lg"}`} style={{ background: tint, animationDelay: `${delay}s` } as CSSProperties}>
      <b className="block text-xs font-extrabold text-[#8a2560] lg:text-sm">{name}</b>{children}
    </p>
  </div>
);

/** The album of the afternoon, one place for each fan. */
function Shelf({ line, said, game, concept, label }: { line: Line[]; said: Tone[]; game: GameState; concept: Concept; label: string }) {
  return (
    <section aria-label={`${label}: ${said.length}/${line.length}`} className="flex shrink-0 items-center gap-3 rounded-2xl border-[3px] border-[#160c28] bg-[linear-gradient(90deg,#f3e4d0_0_49.600%,#d9c0a4_49.700%_50.300%,#f3e4d0_50.400%)] px-3 py-2 shadow-[0_0.5rem_1.2rem_rgba(6,0,20,0.4)] lg:px-4">
      <ul className="grid flex-1 grid-cols-5 gap-2.5 lg:gap-4">{line.map((l, i) => { const t = game.trainees.find((k) => k.id === l.who), tone = said[i]; return <li key={i} className="mx-auto w-full max-w-[4.4rem] lg:max-w-[5.2rem] short:max-w-[4.6rem]"><Polaroid i={i} turn={tone && t ? { card: l.card, who: l.who, fit: toneFits(t, tone) } : undefined} face={t ? faceOf(t.look) : undefined} name={t ? givenName(t) : undefined} outfit={concept} still={false} /></li>; })}</ul>
    </section>
  );
}

const WIDE: Rows = [[24, 45, 1], [37, 24, 0.86], [91, 27, 0.86], [9, 27, 0.86], [76, 45, 1], [50, 48, 1.06], [63, 24, 0.86]];
const PHONE: Rows = [[20, 50, 1], [36, 25, 0.9], [88, 29, 0.9], [12, 29, 0.9], [80, 50, 1], [50, 54, 1.06], [64, 25, 0.9]];

/** The line is over: the seven behind the table at the end of the day, and the album with the five signatures. */
function Album({ game, setGame, locale, last }: Props & { last: SigningRecord }) {
  const copy = getPromoCopy(locale), c = copy.signing.result, x = getPromoExtra(locale), { play } = useSfx(), wide = useWide(), [calm] = useState(prefersReducedMotion), concept = debutWork(game).concept ?? "elegant", num = (n: number) => n.toLocaleString(locale);
  const fits = last.turns.filter((t) => t.fit).length, says = c.mentor[fits >= 3 ? "many" : "some"], cast = castLine(last.turns.map((t) => t.card));
  return (
    <NightFrame testId="signing-result" data-fits={fits} data-fans={last.fans} label={c.title} className="flex flex-col bg-[#24123f] lg:block">
      <div className="absolute inset-x-0 top-0 h-[44%] overflow-hidden [container-type:size] lg:inset-0 lg:h-auto">
        <Painting name="signing" x={wide ? 0.72 : 0.7} y={0.5} zoom={wide ? 1.12 : 1.1}><Light dusk /></Painting>
        <i aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgba(36,14,66,0.6),transparent_30%,transparent_60%,#24123f)] lg:bg-[linear-gradient(90deg,transparent_35%,rgba(30,10,58,0.82)_60%)]" />
      </div>
      <div className="relative z-10 h-[35dvh] shrink-0 lg:absolute lg:inset-y-0 lg:left-0 lg:h-auto lg:w-[50%]">
        <Seven game={game} concept={concept} expression="happy" rows={wide ? WIDE : PHONE} half={wide ? "min(12.4cqh, 7.3cqw)" : "min(16cqh, 9cqw)"} loose="all" className="inset-x-0 bottom-0 top-[24%] lg:bottom-[14%] lg:top-[9%]" />
        <HeartsUp n={8} className="inset-x-[8%] bottom-[26%] h-1" />
        {/* The cloth of the table comes to the front. */}
        <div aria-hidden="true" className="absolute -left-[2%] bottom-0 h-[24%] w-[104%] border-t-[3px] border-[#160c28] bg-[linear-gradient(#fffaff_0_9%,#d9c8f2_9.500%,#b9a2df)] lg:h-[31%]">
          <svg viewBox="0 0 700 150" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" fill="none"><path d="M90 24L64 150M190 24L200 150M330 24L312 150M452 24L470 150M600 24L622 150" stroke="#9c84c8" strokeWidth="3" vectorEffect="non-scaling-stroke" opacity="0.7" /></svg>
          {range(48).map((i) => { const at = (i % 12) / 12; return <i key={i} className="absolute block w-[1.9%] border-[1.500px] border-[#160c28]" style={{ aspectRatio: "1", left: `${(i / 48) * 100}%`, top: `${8 + Math.sin(at * Math.PI) * 44}%`, rotate: `${45 + (0.5 - at) * 50}deg`, background: ["#fffaf0", "#8fd6ff", "#ff9fc8", "#ffe27a"][i % 4] }} />; })}
        </div>
        {wide ? <ul aria-hidden="true" className="absolute inset-x-[5%] bottom-[6%] flex justify-between">{cast.map((who, i) => <li key={i} className="relative"><FanFace who={who} className="h-[5.4rem] w-[5.4rem] shadow-[0_0.3rem_0.8rem_rgba(40,10,60,0.4)]" /><Thing card={last.turns[i].card} className="absolute -bottom-1 -right-4 w-11 rotate-6" /></li>)}</ul> : null}
        <header className="absolute inset-x-0 top-0 px-3 pt-3 lg:hidden"><h1 className="font-display text-[1.9rem] font-normal leading-none [-webkit-text-stroke:0.34rem_#160c28] [paint-order:stroke_fill]">{c.title}</h1><p className="mt-1 text-sm font-semibold leading-snug [text-shadow:0_1px_4px_#000]">{c.hint}</p></header>
      </div>
      <PaperRain colors={["#ffd45c", "#ff9fc8", "#b79bff", "#ffffff"]} rain={5} n={70} className="z-20" />
      <div className="relative z-10 flex min-h-0 flex-1 flex-col lg:absolute lg:inset-y-0 lg:right-0 lg:w-[50%] lg:justify-center lg:gap-4 lg:px-6 lg:py-4 short:gap-3">
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overflow-x-hidden px-3 pb-3 pt-1 lg:flex-none lg:gap-4 lg:overflow-visible lg:p-0 short:gap-3">
          <header className="hidden lg:block"><h1 className="font-display text-[3.6rem] font-normal leading-none [-webkit-text-stroke:0.4rem_#160c28] [paint-order:stroke_fill]">{c.title}</h1><p className="mt-1 text-xl font-semibold leading-snug [text-shadow:0_1px_4px_#000]">{c.hint}</p></header>
          <section aria-label={x.album} className="relative shrink-0 rounded-2xl border-[3px] border-[#160c28] bg-[linear-gradient(90deg,#f7ead8_0_48%,#d4b896_49.800%,#f7ead8_52%)] px-3 pb-3 pt-2 shadow-[0_0.35rem_0_#8a4a2c,0_0.5rem_0_#160c28,0_1.2rem_2rem_rgba(6,0,20,0.5)] lg:px-5 lg:pb-4">
            <h2 className="mb-2 text-center text-xs font-extrabold text-[#7a4a2a] lg:text-base">{x.album}</h2>
            <ul className="flex flex-wrap justify-center gap-3 lg:grid lg:grid-cols-5 lg:gap-4">{last.turns.map((t, i) => { const her = game.trainees.find((k) => k.id === t.who); return (
              <m.li key={i} initial={calm ? false : { opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0, transition: { ...SPRING.modal, delay: 0.3 + i * 0.22 } }} data-testid="signing-page" data-card={t.card} className="w-[28%] text-center text-[#2a1636] lg:w-auto"><Polaroid turn={t} i={i} face={her ? faceOf(her.look) : 0} outfit={concept} still={calm} className="w-full" /><b className="mt-1.5 block truncate text-xs font-extrabold lg:text-[0.95rem]">{her ? givenName(her) : ""}</b></m.li>
            ); })}</ul>
          </section>
          <ul className="flex shrink-0 flex-wrap gap-2">
            {[{ id: "fans", icon: <IconFans size={22} />, text: c.fans(num(last.fans)), n: last.fans }, { id: "hype", icon: <IconFlame size={22} />, text: c.hype(num(Math.round(last.hype))), n: Math.round(last.hype) }, { id: "fits", icon: <IconHeart size={22} />, text: c.fits(fits, last.turns.length), n: 1 }].filter((s) => s.n > 0).map((s) => <li key={s.id} data-testid={`signing-${s.id}`} className="flex items-center gap-1.5 rounded-full border-2 border-[#160c28] bg-white px-3 py-1 text-sm font-extrabold leading-tight text-[#2a1636] lg:text-lg"><span className="shrink-0 text-[#c2126a]">{s.icon}</span>{s.text}</li>)}
          </ul>
          <Mentor className="shrink-0">{says[last.day % says.length]}</Mentor>
        </div>
        <div className="shrink-0 border-t-[3px] border-[#160c28] bg-[#2a1450] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 lg:border-0 lg:bg-transparent lg:p-0"><button type="button" data-testid="signing-done" onClick={() => { play("click"); setGame(closePromo(game)); }} className={`${GO} w-full`}>{copy.signing.done}<Arrow /></button></div>
      </div>
    </NightFrame>
  );
}
