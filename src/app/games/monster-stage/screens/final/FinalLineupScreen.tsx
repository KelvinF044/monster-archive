import * as m from "motion/react-m";
import { useRef, useState, type CSSProperties, type DragEvent } from "react";

import type { Locale } from "@/lib/i18n/config";

import { ANY_LIGHT } from "../../agency/fans";
import { getP5Copy, lineupLine, type LineupKind } from "../../content/p5-copy";
import type { GameState, Trainee } from "../../engine";
import type { Expression } from "../../expressions";
import { faceOf } from "../../face";
import { POSITIONS, confirmDebut, formation, lastFinal, panelSeven, positionScore, suggestPositions, type Position, type Positions } from "../../final";
import Confetti from "../../fx/Confetti";
import { IconCheck, IconSparkle } from "../../icons";
import { SPRING } from "../../motion-tokens";
import { shortName } from "../../phone";
import { fanTones } from "../../road";
import { useSfx } from "../../sfx/useSfx";
import { getP5ExtraCopy } from "../../sheets/p5-extra-copy";
import ModalFrame from "../../ui/ModalFrame";
import { BodyArt, Bust, reachOf, type Body } from "../scene/body";
import Place from "../scene/Place";
import { TONE } from "./night";
import { FORMATION, POSITION_LOOK } from "./seven";

type Held = { trainee: string } | { spot: Position } | null;
const bodyOf = (t: Trainee): Body => ({ key: t.id, name: t.name, face: faceOf(t.look), tag: "" });
/** How Han Seol takes it: her own list, close to it, or something nobody expected. */
const kindOf = (f: { fit: number; against: Position[] }): LineupKind => (!f.against.length ? "same" : f.against.length <= 3 && f.fit >= 88 ? "close" : "bold");

/**
 * Seven names, seven positions (package P5): the stage of the debut with a light for each position. Tap a trainee and
 * then a spot, or a spot and then a trainee (with a mouse she can also be dragged). While one side is chosen, the
 * other shows how well it fits. An incomplete group can never be confirmed, and the confirmation asks once more.
 */
export default function FinalLineupScreen({ game, setGame, locale }: { game: GameState; setGame: (g: GameState) => void; locale: Locale }) {
  const c = getP5Copy(locale), l = c.lineup, x = getP5ExtraCopy(locale).lineup, { play } = useSfx();
  const [set, setSet] = useState<Partial<Positions>>({}), [held, setHeld] = useState<Held>(null), [last, setLast] = useState<Position | null>(null), [asking, setAsking] = useState(false), [said, setSaid] = useState("");
  const over = useRef(false);

  const panel = panelSeven(game), byId = (id?: string) => game.trainees.find((t) => t.id === id) ?? null;
  const idea = suggestPositions(panel.flatMap((id) => byId(id) ?? []));
  const grades = new Map((lastFinal(game)?.entries ?? []).map((e) => [e.id, e]));
  const placed = POSITIONS.flatMap((p) => byId(set[p]) ?? []), full = placed.length === POSITIONS.length, missing = POSITIONS.length - placed.length;
  const spotOf = (id: string) => POSITIONS.find((p) => set[p] === id) ?? null;
  // Who she would debut with: whoever is on stage, and the panel's names while there are empty spots (the maknae depends on it).
  const group = full ? placed : [...placed, ...panel.flatMap((id) => (placed.some((t) => t.id === id) ? [] : byId(id) ?? []))].slice(0, POSITIONS.length);
  const fitOf = (t: Trainee, p: Position) => Math.round(positionScore(t, p, group.some((g) => g.id === t.id) ? group : [...group, t]));
  const whole = full ? formation(game, set as Positions) : null, kind = whole ? kindOf(whole) : null;

  const trainee = held && "trainee" in held ? byId(held.trainee) : null, spot = held && "spot" in held ? held.spot : null;
  const bestSpot = trainee ? POSITIONS.reduce((a, b) => (fitOf(trainee, b) > fitOf(trainee, a) ? b : a)) : null;
  const bestFor = spot ? [...game.trainees].sort((a, b) => fitOf(b, spot) - fitOf(a, spot))[0]?.id : null;

  const put = (id: string, to: Position) => {
    const from = spotOf(id), there = set[to], t = byId(id);
    if (!t) return;
    const next = { ...set, [to]: id };
    if (from && from !== to) { if (there) next[from] = there; else delete next[from]; }
    setSet(next); setHeld(null); setLast(to); play("stamp"); setSaid(x.now(t.name, c.positions[to].name));
  };
  const take = (id: string) => { const p = spotOf(id); if (!p) return; const next = { ...set }; delete next[p]; setSet(next); setHeld(null); setLast(null); play("click"); };
  const tapTrainee = (id: string) => {
    if (spot) return put(id, spot);
    play("click");
    setHeld(trainee?.id === id ? null : { trainee: id });
  };
  const tapSpot = (p: Position) => {
    if (trainee && set[p] !== trainee.id) return put(trainee.id, p);
    play("click");
    if (trainee || spot === p) return setHeld(null);
    setHeld(spot && set[spot] === undefined && set[p] ? { trainee: set[p]! } : set[p] ? { trainee: set[p]! } : { spot: p });
  };
  const suggest = () => { setSet(idea); setHeld(null); setLast(null); play("reveal"); };
  const clear = () => { setSet({}); setHeld(null); setLast(null); play("click"); };
  const confirm = () => { if (!full || over.current) return; over.current = true; play("fanfare"); setGame(confirmDebut(game, set as Positions)); };
  const drag = (id: string) => ({ draggable: true, onDragStart: (e: DragEvent) => { e.dataTransfer.setData("text/plain", id); e.dataTransfer.effectAllowed = "move"; setHeld({ trainee: id }); }, onDragEnd: () => setHeld(null) });

  const bold = last && set[last] && idea[last] !== set[last] ? l.against[last].replaceAll("{n}", shortName(byId(set[last])?.name ?? "")) : null;
  const line = trainee ? x.moving(shortName(trainee.name)) : spot ? c.positions[spot].what : bold ?? (kind ? lineupLine(locale, kind, whole!.against.length + game.day) : l.hint);
  const from = trainee ? spotOf(trainee.id) : null, tones = fanTones(game) ?? ANY_LIGHT;

  return (
    <section data-testid="final-lineup" data-missing={missing} className="relative min-h-0 flex-1 overflow-hidden bg-[#120c24] text-white supports-[overflow:clip]:overflow-clip">
      <Place id="showcase" air={["night"]} />
      <i aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_36%,transparent,rgba(12,5,30,0.86))]" />
      <p className="sr-only" aria-live="polite">{said}</p>
      <div className="absolute inset-0 flex flex-col gap-1.5 p-2.5 pb-[max(0.6rem,env(safe-area-inset-bottom))] lg:grid lg:grid-cols-[minmax(0,1fr)_25rem] lg:grid-rows-[auto_minmax(0,1fr)_auto] lg:gap-x-6 lg:gap-y-3 lg:p-6">
        <header className="flex items-center justify-between gap-2 lg:col-start-1">
          <h1 className="min-w-0 rounded-xl border-[3px] border-[#160c28] bg-[#1b0f33]/92 px-3 py-1 font-display text-xl font-normal leading-tight tracking-wide shadow-[0_3px_0_#160c28] lg:px-6 lg:py-2.5 lg:text-[2.4rem]">{l.title}</h1>
          <Fit label={x.fits} long={l.fit} whole={whole} missing={l.missing(missing)} />
        </header>

        {/* The stage. */}
        <div role="group" aria-label={l.title} className="relative min-h-0 flex-1 [container-type:size] lg:col-start-1 lg:row-start-2">
          <i aria-hidden="true" className="absolute inset-x-[-3%] bottom-[-2%] top-[34%] rounded-[50%_50%_1.6rem_1.6rem/22%_22%_1.6rem_1.6rem] border-t-[3px] border-white/50 bg-[linear-gradient(rgba(120,70,220,0.55),rgba(24,10,54,0.92)_75%)] lg:inset-x-[-1%]" />
          {POSITIONS.some((p) => set[p] && idea[p] === set[p]) ? <span className="absolute left-1/2 top-0 z-[1] flex -translate-x-1/2 items-center gap-1 rounded-full bg-[#160c28]/80 py-0.5 pl-1 pr-2 text-[0.68rem] font-bold lg:bottom-1 lg:left-3 lg:top-auto lg:translate-x-0 lg:gap-2 lg:py-1.5 lg:pl-2 lg:pr-4 lg:text-base"><span className="grid h-4 w-4 place-items-center rounded-md bg-[#8ff0ae] text-[#0b3d20] lg:h-6 lg:w-6"><IconCheck size="80%" duo={false} /></span><span className="lg:hidden">{x.mark}</span><span className="max-lg:hidden">{l.panel}</span></span> : null}
          {POSITIONS.map((p, i) => {
            const t = byId(set[p]), at = FORMATION[p];
            return <Spot key={p} id={p} at={at} index={i} trainee={t} name={x.short[p]} full={c.positions[p].name} what={c.positions[p].what} empty={l.empty} open={x.open} tone={tones[i % 3]} panel={t !== null && idea[p] === t.id ? l.panel : null}
              score={trainee ? fitOf(trainee, p) : t ? fitOf(t, p) : null} best={trainee ? bestSpot === p : false} bestLabel={x.best} chosen={spot === p || Boolean(trainee && t?.id === trainee.id)} asked={Boolean(trainee)} complete={full}
              onTap={() => tapSpot(p)} onDrop={(id) => put(id, p)} drag={t ? drag(t.id) : {}} />;
          })}
        </div>

        <aside className="contents lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:flex lg:min-h-0 lg:flex-col lg:gap-4">
          {/* Han Seol, or what the chosen side asks for. */}
          <div className="relative flex shrink-0 items-end gap-2 lg:min-h-0 lg:flex-1 lg:flex-col lg:items-stretch lg:gap-0">
            <Bust body={{ key: "mentor", name: "Han Seol", art: "mentor", tag: "" }} half={22} y={38} className="h-[5.9rem] w-[4.2rem] shrink-0 rounded-2xl border-[3px] border-[#160c28] bg-[linear-gradient(#ffd9a8,#e88a6a)] lg:h-auto lg:min-h-0 lg:w-full lg:flex-1 lg:rounded-[1.8rem] lg:border-4" />
            <div className="relative h-[5.9rem] min-w-0 flex-1 rounded-2xl border-[3px] border-[#160c28] bg-[linear-gradient(#fffaf2,#ffeef4)] px-3 py-1.5 text-[#26123d] shadow-[0_3px_0_#160c28] lg:-mt-5 lg:h-auto lg:min-h-[12.5rem] lg:flex-none lg:rounded-[1.6rem] lg:border-4 lg:px-6 lg:pb-5 lg:pt-7">
              <span className={`w-fit rounded-lg px-2 font-display text-sm font-normal leading-snug tracking-wide text-white lg:absolute lg:-top-5 lg:left-5 lg:border-[3px] lg:border-[#160c28] lg:px-4 lg:py-1 lg:text-2xl ${trainee || spot ? "inline-block" : "hidden lg:block"}`} style={{ background: spot ? POSITION_LOOK[spot].tone : trainee ? "#d81b78" : "#8a4b00" }}>{spot ? c.positions[spot].name : trainee ? trainee.name : "Han Seol"}</span>
              <p key={line} className="ms-fade text-[0.86rem] font-semibold leading-snug lg:text-[1.32rem]">{line}{spot ? <span className="max-lg:sr-only"> {x.choosing}</span> : null}</p>
              {trainee && from ? <button type="button" data-testid="lineup-away" onClick={() => take(trainee.id)} className="absolute -top-5 right-1 min-h-11 rounded-full border-[3px] border-[#160c28] bg-white px-3 text-xs font-extrabold hover:bg-[#ffe3ef] lg:static lg:mt-3 lg:px-6 lg:text-lg">{x.away}</button> : null}
            </div>
          </div>
          <div className="order-last flex shrink-0 flex-wrap gap-1.5 lg:order-none lg:gap-3">
            <button type="button" data-testid="lineup-suggest" onClick={suggest} className="flex min-h-11 flex-[1.7] items-center justify-center gap-1.5 rounded-full border-[3px] border-[#160c28] bg-[#ffe27a] px-3 text-[0.82rem] font-extrabold leading-tight text-[#26123d] shadow-[0_3px_0_#160c28] hover:bg-[#fff0b0] lg:min-h-14 lg:basis-full lg:text-xl"><IconSparkle size="1.2em" duo={false} className="shrink-0" />{l.suggest}</button>
            <button type="button" data-testid="lineup-clear" onClick={clear} disabled={!placed.length} className="min-h-11 flex-1 rounded-full border-[3px] border-[#160c28] bg-[#2a1a4a] px-3 text-[0.82rem] font-extrabold leading-tight shadow-[0_3px_0_#160c28] enabled:hover:bg-[#3f2a6a] disabled:text-white/60 lg:min-h-14 lg:basis-full lg:text-xl">{l.clear}</button>
            <button type="button" data-testid={asking ? undefined : "lineup-confirm"} disabled={!full} onClick={() => { play("click"); setHeld(null); setAsking(true); }} className="min-h-12 basis-full rounded-full border-[3px] border-[#160c28] bg-[#e01b74] px-6 text-base font-extrabold shadow-[0_4px_0_#160c28] enabled:hover:bg-[#f02a86] disabled:bg-[#55406e] disabled:text-white/90 lg:min-h-[4.6rem] lg:text-[1.6rem]">{full ? l.confirm : l.missing(missing)}</button>
          </div>
        </aside>

        {/* The bench: everybody who sang. Whoever has no light is a reserve. */}
        <div className="shrink-0 rounded-2xl border-[3px] border-[#160c28] bg-[#1b0f33]/92 p-1.5 shadow-[0_3px_0_#160c28] lg:col-start-1 lg:row-start-3 lg:rounded-[1.6rem] lg:p-3">
          <ul aria-label={x.bench} className="flex flex-wrap justify-center gap-1 lg:flex-nowrap lg:gap-2">
            {game.trainees.map((t) => {
              const p = spotOf(t.id), on = trainee?.id === t.id, e = grades.get(t.id), fit = spot ? fitOf(t, spot) : null, look = p ? POSITION_LOOK[p] : null;
              return (
                <li key={t.id} className="w-[calc(20%-0.25rem)] min-w-0 lg:w-auto lg:max-w-[10rem] lg:flex-1">
                  <button type="button" data-testid="lineup-trainee" data-trainee-id={t.id} data-position={p ?? undefined} aria-pressed={on} onClick={() => tapTrainee(t.id)} {...drag(t.id)}
                    aria-label={`${t.name}${p ? `, ${x.on(c.positions[p].name)}` : full ? `, ${getP5ExtraCopy(locale).final.reserve}` : ""}${fit === null ? "" : `, ${x.fits} ${fit}`}`}
                    className={`relative flex h-full w-full cursor-grab flex-col items-center rounded-xl border-[3px] px-0.5 pb-0.5 pt-1 text-center transition-[background-color,border-color] lg:rounded-2xl lg:pb-1.5 lg:pt-2 ${on ? "border-[#ffe27a] bg-[#4a2f7d]" : p ? "border-transparent bg-white/5" : "border-transparent bg-white/15 hover:bg-white/25"}`}>
                    <Bust body={bodyOf(t)} half={34} y={50} expression={p ? "happy" : full ? "normal" : "happy"} className={`h-10 w-10 rounded-full border-[3px] bg-[linear-gradient(#ffd3e6,#cdb8ff)] lg:h-[4.6rem] lg:w-[4.6rem] ${p ? "" : full ? "saturate-50" : ""}`} />
                    {fit !== null ? <span className={`absolute right-0 top-0 rounded-full border-2 border-[#160c28] px-1.5 text-[0.75rem] font-black leading-[1.35] lg:px-2.5 lg:text-lg ${bestFor === t.id ? "bg-[#ffe27a] text-[#26123d]" : "bg-white text-[#26123d]"}`}>{fit}</span>
                      : e ? <span className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-md border-2 border-[#160c28] px-0.5 text-[0.68rem] font-black leading-none text-[#26123d] lg:h-8 lg:min-w-8 lg:text-base" style={{ background: TONE[e.grade] }}>{e.grade}</span> : null}
                    <span className="w-full truncate text-[0.72rem] font-extrabold leading-tight lg:mt-1 lg:text-base">{shortName(t.name)}</span>
                    <span className={`w-full truncate rounded-full text-[0.62rem] font-bold leading-[1.5] lg:text-sm ${look ? "text-white" : "text-[#ffd9ea]"}`} style={look ? { background: look.tone } : undefined}>{p ? x.short[p] : full ? getP5ExtraCopy(locale).final.reserve : x.age(t.age)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      {full ? <Confetti key="full" light originY={40} /> : null}

      {asking && whole ? (
        <ModalFrame label={x.sureTitle} testId="lineup-ask" z="z-50" onClose={() => setAsking(false)} onBackdrop cardClass="w-full max-w-[74rem] max-h-full flex">
          {(close) => (
            <div className="flex max-h-full w-full flex-col overflow-hidden rounded-[1.6rem] border-[4px] border-[#160c28] bg-[linear-gradient(#fffaf2,#ffe9f2)] text-[#26123d] shadow-[0_8px_0_#160c28] lg:rounded-[2.4rem]">
              <div className="relative min-h-0 flex-1 overflow-y-auto px-3 pb-3 pt-4 lg:px-10 lg:pt-9">
                <h2 className="text-center font-display text-[2rem] font-normal leading-none tracking-wide lg:text-[3.6rem]">{x.sureTitle}</h2>
                <ul className="mt-3 flex flex-wrap justify-center gap-1.5 lg:mt-7 lg:flex-nowrap lg:gap-3">
                  {POSITIONS.map((p, i) => { const t = byId(set[p])!, look = POSITION_LOOK[p]; return (
                    <m.li key={p} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0, transition: { ...SPRING.modal, delay: 0.08 + i * 0.05 } }} className="w-[calc(25%-0.3rem)] min-w-0 overflow-hidden rounded-2xl border-[3px] border-[#160c28] bg-white text-center lg:w-auto lg:flex-1">
                      <Bust body={bodyOf(t)} expression={i % 2 ? "happy" : "excited"} half={25} y={42} className="h-[5.4rem] w-full bg-[linear-gradient(#ffd3e6,#b79bff)] lg:h-[11rem]" />
                      <span className="flex items-center justify-center gap-1 px-1 py-0.5 text-[0.66rem] font-extrabold leading-tight text-white lg:py-1.5 lg:text-base" style={{ background: look.tone }}><look.Icon size="1.1em" duo={false} className="shrink-0 max-lg:hidden" /><span className="truncate">{x.short[p]}</span></span>
                      <b className="block truncate px-1 py-0.5 text-[0.76rem] leading-snug lg:py-2 lg:text-lg">{shortName(t.name)}</b>
                    </m.li>
                  ); })}
                </ul>
                <div className="mx-auto mt-3 flex max-w-[52rem] items-center gap-3 rounded-2xl border-[3px] border-[#160c28] bg-white p-2 lg:mt-7 lg:gap-5 lg:p-4">
                  <Bust body={{ key: "mentor", name: "Han Seol", art: "mentor", tag: "" }} half={28} y={44} className="h-16 w-14 shrink-0 rounded-xl bg-[linear-gradient(#ffd9a8,#e88a6a)] lg:h-28 lg:w-24" />
                  <p className="min-w-0 flex-1 text-sm font-semibold leading-snug lg:text-xl"><b className="text-[#8a4b00]">Han Seol: </b>{lineupLine(locale, kind!, whole.against.length + game.day)}</p>
                </div>
                <p className="mt-3 text-center text-sm font-extrabold text-[#a3125a] lg:mt-5 lg:text-xl">{l.fit}: {whole.fit} · {whole.grade}. {l.sure}</p>
              </div>
              <div className="flex shrink-0 gap-2 border-t-[3px] border-[#160c28]/15 p-3 lg:justify-center lg:gap-5 lg:p-6">
                <button type="button" data-testid="lineup-think" onClick={close} className="min-h-12 flex-1 rounded-full border-[3px] border-[#160c28] bg-white px-4 text-base font-extrabold hover:bg-[#f3e8ff] lg:min-h-16 lg:flex-none lg:px-12 lg:text-2xl">{x.no}</button>
                <button type="button" autoFocus data-testid="lineup-confirm-yes" onClick={confirm} className="min-h-12 flex-[1.4] rounded-full border-[3px] border-[#160c28] bg-[#e01b74] px-4 text-lg font-extrabold text-white shadow-[0_4px_0_#160c28] hover:bg-[#f02a86] lg:min-h-16 lg:flex-none lg:px-16 lg:text-2xl">{x.yes}</button>
              </div>
            </div>
          )}
        </ModalFrame>
      ) : null}
    </section>
  );
}

/** How close the seven are to the best possible set of positions, live. */
function Fit({ label, long, whole, missing }: { label: string; long: string; whole: { fit: number; grade: keyof typeof TONE } | null; missing: string }) {
  return (
    <span data-testid="lineup-fit" data-fit={whole?.fit} className="flex shrink-0 items-center gap-2 rounded-xl border-[3px] border-[#160c28] bg-[#1b0f33]/92 py-1 pl-2.5 pr-1.5 shadow-[0_3px_0_#160c28] lg:gap-4 lg:rounded-2xl lg:py-2 lg:pl-5 lg:pr-3">
      <span className="w-[6.4rem] lg:w-[15rem]">
        <span className="flex justify-between text-[0.7rem] font-extrabold leading-tight text-[#ffc6de] lg:text-lg"><span className="truncate">{whole ? <><span className="lg:hidden">{label}</span><span className="max-lg:hidden">{long}</span></> : missing}</span>{whole ? <b className="text-white tabular-nums">{whole.fit}</b> : null}</span>
        <span aria-hidden="true" className="mt-1 block h-2.5 overflow-hidden rounded-full border-2 border-[#160c28] bg-white/20 lg:h-4"><m.i className="block h-full origin-left rounded-full bg-[linear-gradient(90deg,#7c5cff,#ff5fa2_60%,#ffd23d)]" initial={false} animate={{ scaleX: whole ? whole.fit / 100 : 0 }} transition={SPRING.layout} /></span>
      </span>
      <b key={whole?.grade ?? "?"} className="ms-fade grid h-9 w-9 place-items-center rounded-lg border-[3px] border-[#160c28] font-display text-xl font-normal leading-none text-[#26123d] lg:h-14 lg:w-14 lg:rounded-xl lg:text-[2rem]" style={{ background: whole ? TONE[whole.grade] : "#6b5a86" }}>{whole?.grade ?? "?"}</b>
    </span>
  );
}

function Spot({ id, at, index, trainee: t, name, full, what, empty, open, tone, panel, score, best, bestLabel, chosen, asked, complete, onTap, onDrop, drag }: {
  id: Position; at: (typeof FORMATION)[Position]; index: number; trainee: Trainee | null; name: string; full: string; what: string; empty: string; open: string; tone: string; panel: string | null; score: number | null; best: boolean; bestLabel: string; chosen: boolean; asked: boolean; complete: boolean;
  onTap: () => void; onDrop: (id: string) => void; drag: Record<string, unknown>;
}) {
  const [over, setOver] = useState(false), look = POSITION_LOOK[id], body = t ? bodyOf(t) : null;
  const face: Expression = complete ? (index % 3 === 1 ? "happy" : "excited") : index % 2 ? "happy" : "excited";
  return (
    <button type="button" data-testid={`position-${id}`} data-trainee-id={t?.id} onClick={onTap} aria-pressed={chosen} title={what} aria-label={`${full}: ${t ? t.name : empty}${score === null ? "" : `, ${score}`}${best ? `, ${bestLabel}` : ""}. ${what}`} {...drag}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); const who = e.dataTransfer.getData("text/plain"); if (who) onDrop(who); }}
      className="ms-spot group absolute block rounded-2xl outline-offset-2 focus-visible:outline-4 focus-visible:outline-[#ffe27a]"
      style={{ "--mx": at.phone[0], "--my": at.phone[1], "--ms": at.phone[2], "--x": at.pc[0], "--y": at.pc[1], "--s": at.pc[2], zIndex: chosen || over ? 9 : at.front } as CSSProperties}>
      {/* The light of the spot: dim while it waits. */}
      <i aria-hidden="true" className={`absolute bottom-[14%] left-1/2 h-[128%] w-[118%] -translate-x-1/2 transition-opacity duration-500 [clip-path:polygon(40%_0,60%_0,100%_100%,0_100%)] ${t ? "opacity-70" : "opacity-15"}`} style={{ background: `linear-gradient(transparent, ${tone})` }} />
      <i aria-hidden="true" className={`absolute bottom-[8%] left-1/2 h-[17%] w-[112%] -translate-x-1/2 rounded-[50%] border-[3px] transition-colors ${best || over ? "border-[#ffe27a] bg-[#ffe27a]/50" : chosen ? "border-white bg-white/40" : t ? "border-white/60" : "border-dashed border-white/70 bg-white/10"}`} style={t && !best && !over ? { background: `radial-gradient(closest-side, ${tone}, transparent)` } : undefined} />
      {body ? (
        <m.span key={body.key} aria-hidden="true" initial={{ opacity: 0, y: -26, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1, transition: SPRING.pop }} className="absolute inset-x-[-14%] bottom-[14%] top-0 block overflow-hidden [container-type:size] [mask-image:linear-gradient(#000_84%,transparent)]">
          <span className="absolute block" style={{ "--h": "min(22.5cqh,30cqw)", left: "50%", top: `max(38cqh, calc(100cqh - var(--h) * ${reachOf(body).toFixed(2)}))` } as CSSProperties}><span className="ms-breathe block" style={{ animationDelay: `${-index * 0.5}s`, filter: asked && !chosen ? "brightness(0.72)" : undefined }}><BodyArt body={body} expression={face} /></span></span>
        </m.span>
      ) : (
        <span aria-hidden="true" className="absolute inset-x-[16%] bottom-[20%] top-[14%] grid place-items-center rounded-[45%_45%_18%_18%] border-[3px] border-dashed border-white/60 bg-[#1b0f33]/55 text-white transition-colors group-hover:bg-[#3a2266]/80"><look.Icon size="2.2em" duo={false} className="text-lg lg:text-[1.9rem]" /></span>
      )}
      {score !== null ? <span aria-hidden="true" className={`absolute right-[-4%] top-[2%] z-[2] rounded-full border-[3px] border-[#160c28] px-1.5 text-[0.8rem] font-black leading-[1.35] text-[#26123d] lg:px-3 lg:text-xl ${best ? "bg-[#ffe27a]" : "bg-white"}`}>{score}</span> : null}
      {panel ? <span aria-hidden="true" title={panel} className="absolute left-[-3%] top-[3%] z-[2] grid h-6 w-6 -rotate-6 place-items-center rounded-lg border-[3px] border-[#160c28] bg-[#8ff0ae] text-[#0b3d20] lg:h-10 lg:w-10 lg:rounded-xl"><IconCheck size="70%" duo={false} /></span> : null}
      <span aria-hidden="true" className="absolute bottom-0 left-1/2 z-[2] w-max max-w-[124%] -translate-x-1/2 overflow-hidden rounded-lg border-[3px] border-[#160c28] text-center shadow-[0_2px_0_#160c28] lg:rounded-xl">
        <span className="block px-2 text-[0.68rem] font-extrabold leading-[1.45] text-white lg:px-4 lg:text-lg" style={{ background: look.tone }}>{name}</span>
        <b className={`block truncate px-1.5 text-[0.74rem] leading-[1.45] lg:px-3 lg:text-lg ${t ? "bg-white text-[#26123d]" : "bg-[#2a1a4a] text-white"}`}>{t ? shortName(t.name) : <><span className="lg:hidden short:inline">{open}</span><span className="max-lg:hidden short:hidden">{empty}</span></>}</b>
      </span>
    </button>
  );
}
