import * as m from "motion/react-m";
import { useMemo, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { fillText, LAUNCH_COMMENTS, getLaunchCopy, launchComments, type LaunchComment } from "../../content/launch-copy";
import { debutWork, theSeven } from "../../debut";
import type { GameState } from "../../engine";
import { prefersReducedMotion } from "../../fx/reduced";
import { IconFans } from "../../icons";
import { REPLIES, replyEffects, type Reply } from "../../launch";
import { SPRING } from "../../motion-tokens";
import { FILM_LOOK } from "../../mv/scene/look";
import { shortName } from "../../phone";
import Portrait from "../../portrait";
import { useSfx } from "../../sfx/useSfx";
import { coverFaces, groupOf, single } from "../../sheets/debut/data";
import { Arrow, Disc } from "../../sheets/debut/ui";
import { givenName } from "../../stage/cast";
import { DebutCover } from "../../stage/SingleCover";
import { getDebutExtra } from "./extra-copy";
import { Glow, GO, Head, Heart, Mentor, NightFrame, Painting, PaperRain, range, SKIP, Snow, useTurn } from "./night-parts";

const TINT: Record<Reply, [string, string]> = { song: ["#ffd76a", "#ff9f5a"], member: ["#ff9fd0", "#e0559a"], group: ["#a9d4ff", "#8f7bff"] };

/**
 * One comment to answer: three subjects, each with what it gives and what it costs. `sent`: the answer is in the save and
 * the fans are already reading it.
 */
export default function ReplyDesk({ game, locale, sent, onSend, onNext }: { game: GameState; locale: Locale; sent: { topic: Reply; who?: string } | null; onSend: (topic: Reply, who?: string) => void; onNext: () => void }) {
  const copy = getLaunchCopy(locale), c = copy.reply, x = getDebutExtra(locale), { play } = useSfx(), [calm] = useState(prefersReducedMotion);
  const [topic, setTopic] = useState<Reply | null>(sent?.topic ?? null), [who, setWho] = useState<string | undefined>(sent?.who), line = useTurn(c.mentor.length, 6000);
  const seven = theSeven(game), her = seven.find((t) => t.id === who), concept = debutWork(game).concept ?? "elegant", look = FILM_LOOK[concept], made = single(game, locale);
  const comments = useMemo(() => launchComments(locale, game), [locale, game]);
  /** The comment that asks for this answer: about the song, about her, about all of them. */
  const asked = (r: Reply, id?: string): LaunchComment => {
    // Nobody wrote about her yet: the comment is about the part that she sings, so the answer never talks about somebody else.
    if (r === "member" && her && id === her.id && !comments.some((k) => k.who === id)) {
      const part = Object.entries(debutWork(game).single?.voices.parts ?? {}).find(([, v]) => v === id)?.[0], text = LAUNCH_COMMENTS[locale].part[part as keyof (typeof LAUNCH_COMMENTS)[Locale]["part"]];
      if (text) return { by: (comments.find((k) => k.who) ?? comments[0]).by, text: fillText(text, { n: shortName(her.name) }), who: id };
    }
    const plain = comments.filter((k) => !k.who);
    return (r === "member" ? comments.find((k) => k.who && k.who === id) ?? comments.find((k) => k.who) : r === "song" ? plain.find((k) => made && k.text.includes(made.sheet.title)) ?? plain[2] : plain[1]) ?? comments[0];
  };
  const cover = made ? <DebutCover concept={concept} title={made.sheet.title} group={groupOf(game)} faces={coverFaces(game)} className="w-full rounded-md border-2 border-[#160c28]" /> : null;
  const face = (id: string, cls: string) => { const t = seven.find((k) => k.id === id)!; return <Portrait key={id} look={t.look} expression="happy" className={`rounded-full border-2 border-[#160c28] bg-[#ffe3f1] ${cls}`} />; };
  const badge = (r: Reply) => (
    <span aria-hidden="true" className="relative flex h-[4.6rem] w-[4.6rem] shrink-0 items-center justify-center lg:h-[min(20vh,9rem)] lg:w-full">
      {r === "song" ? <span className="relative block w-14 lg:w-[min(16vh,7.200rem)]"><Disc color={look.hot} on={!calm} className="left-[38%] top-[4%] w-[92%]" /><span className="relative block -rotate-3">{cover}</span></span>
        : r === "member" ? <><span className="relative block">{face(coverId, "h-16 w-16 lg:h-[min(16vh,7.200rem)] lg:w-[min(16vh,7.200rem)]")}</span>{range(3).map((i) => <i key={i} className="ms-floatup absolute block text-[#e01b74] motion-reduce:hidden" style={{ left: `${[8, 72, 50][i]}%`, bottom: "8%", animationDelay: `${-i * 1.1}s` }}><Heart size={20} /></i>)}</>
          : <span className="grid grid-cols-3 lg:flex">{seven.map((t, i) => <span key={t.id} className={`${i === 6 ? "col-start-2" : ""} -m-0.5 block lg:-mx-1.5`} style={{ translate: `0 ${i % 2 ? 0.35 : -0.1}rem` }}>{face(t.id, "h-7 w-7 lg:h-[min(9vh,3.400rem)] lg:w-[min(9vh,3.400rem)]")}</span>)}</span>}
    </span>
  );
  const coverId = comments.find((k) => k.who)?.who ?? seven[0].id;
  const pick = (r: Reply) => { play("click"); setTopic(r); setWho(undefined); };

  const now = topic ? replyEffects(game, topic, who) : null, text = topic ? fillText(c.list[topic].text, { n: her ? givenName(her) : topic === "member" ? "…" : undefined }) : "", from = topic ? asked(topic, who) : null, ready = topic !== null && (topic !== "member" || Boolean(her));
  return (
    <NightFrame part="reply" label={c.title} data-sent={sent ? 1 : 0} className="flex flex-col">
      <div className="absolute inset-0 [container-type:size]"><Painting name="phone" x={0.5} y={0.42}>
        <Glow x={857} y={668} r={260} c="rgba(190,220,255,0.75)" />{range(9).map((i) => <i key={i} className="ms-winlight absolute block h-[0.9%] w-[0.5%] bg-[#ffe9a0]" style={{ left: `${[25.6, 27, 25.9, 34.500, 36, 44.500, 63.500, 65, 71][i]}%`, top: `${[28, 36, 47, 40, 46, 50, 38, 44, 37][i]}%`, animationDelay: `${-i * 2.3}s` }} />)}
      </Painting></div>
      <i aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgba(14,7,40,0.8),rgba(14,7,40,0.28)_34%,rgba(14,7,40,0.72))]" />
      <Snow n={18} />
      <Head title={sent ? c.sent : c.title} hint={sent ? undefined : topic ? c.list[topic].name : c.hint} />

      {!topic ? (<>
        <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-[86rem] flex-1 flex-col gap-2.5 max-lg:before:mt-auto max-lg:after:mb-auto overflow-y-auto overflow-x-hidden px-3 py-2 lg:flex-row lg:items-stretch lg:justify-center lg:gap-5 lg:overflow-visible lg:px-8 lg:py-4">
          {REPLIES.map((r, i) => { const o = c.list[r], e = replyEffects(game, r); return (
            <m.button key={r} type="button" data-testid={`launch-reply-${r}`} onClick={() => pick(r)} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0, transition: { ...SPRING.modal, delay: i * 0.1 } }} whileHover={{ y: -4 }} className="group flex shrink-0 items-center gap-2.5 overflow-hidden rounded-2xl border-[3px] border-[#160c28] bg-[#fffaf0] pr-3 text-left text-[#2a1636] shadow-[0_0.6rem_1.4rem_rgba(4,0,16,0.6)] lg:min-w-0 lg:flex-1 lg:shrink lg:flex-col lg:items-stretch lg:gap-0 lg:rounded-3xl lg:border-4 lg:pr-0">
              <span className="flex items-center self-stretch border-r-[3px] border-[#160c28] px-1.5 lg:justify-center lg:border-b-4 lg:border-r-0 lg:px-4 lg:py-2" style={{ background: `linear-gradient(130deg, ${TINT[r][0]}, ${TINT[r][1]})` }}>{badge(r)}</span>
              <span className="block min-w-0 flex-1 py-1.5 lg:flex lg:flex-col lg:px-5 lg:py-3">
                <b className="block font-display text-lg font-normal leading-tight lg:text-3xl short:text-2xl">{o.name}</b>
                <span className="mt-0.5 block text-sm font-semibold leading-snug text-[#5a3f63] max-lg:[@media(max-height:46rem)]:hidden lg:text-lg lg:leading-snug short:text-base">{o.hint}</span>
                <span aria-hidden="true" className="hidden min-h-0 flex-1 items-center py-2 lg:flex"><span className="flex w-full items-center gap-2.5"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-[#160c28]" style={{ background: TINT[r][0] }}><IconFans size={22} duo={false} /></span><span className="min-w-0 rounded-2xl rounded-tl-sm border-2 border-[#160c28] bg-white px-3 py-1.5 text-base font-semibold leading-snug short:line-clamp-2 short:text-sm">{asked(r).text}</span></span></span>
                <Sides gives={o.gives(e)} costs={o.costs(e)} words={[c.gives, c.costs]} className="mt-1 lg:mt-auto lg:pt-2.5" />
              </span>
            </m.button>
          ); })}
        </div>
        <div className="relative z-10 shrink-0 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:px-8 lg:pb-5"><Mentor key={line} className="mx-auto max-w-3xl">{c.mentor[line]}</Mentor></div>
      </>) : (
        <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-[64rem] flex-1 flex-col justify-center gap-2.5 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-1.5 lg:gap-4 lg:pb-5">
          {/* The answer, written under the comment that it answers. */}
          <div className="relative flex min-h-0 flex-col overflow-y-auto overflow-x-hidden rounded-3xl border-[3px] border-[#160c28] bg-[#f6efff] p-3 text-[#2a1636] shadow-[0_1rem_2.4rem_rgba(4,0,16,0.65)] lg:border-4 lg:p-5">
            {from ? <div className={`flex items-start gap-2.5 lg:gap-3.5 ${topic === "member" && !sent ? "max-lg:[@media(max-height:46rem)]:hidden" : ""}`}><span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-[#160c28] bg-[#ffe27a] lg:h-14 lg:w-14"><IconFans size={24} duo={false} /></span><p className="min-w-0 rounded-2xl rounded-tl-sm border-2 border-[#160c28] bg-white px-3 py-1.5 text-sm font-semibold leading-snug lg:px-4 lg:py-2 lg:text-lg"><b className="block text-xs font-extrabold text-[#8a2560] lg:text-sm">{from.by}</b>{from.text}</p></div> : null}
            <m.div key={text} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0, transition: SPRING.pop }} className="mt-2 flex items-start justify-end gap-2.5 pl-10 lg:mt-3 lg:gap-3.5 lg:pl-20">
              <p data-testid="launch-reply-text" className={`relative min-w-0 rounded-2xl rounded-tr-sm border-2 border-[#160c28] bg-[#e01b74] px-3 pt-1.5 text-sm font-bold leading-snug text-white lg:px-4 lg:pt-2 lg:text-xl ${sent ? "pb-4" : "pb-1.5 lg:pb-2"}`}><b className="block text-xs font-extrabold text-[#ffe27a] lg:text-sm">{groupOf(game)}</b>{text}
                {sent ? <span aria-hidden="true" className="absolute -bottom-3 left-2 flex items-center gap-1 rounded-full border-2 border-[#160c28] bg-white px-2 py-0.5 text-[#e01b74]">{range(3).map((i) => <m.i key={i} initial={calm ? false : { scale: 0 }} animate={{ scale: 1, transition: { ...SPRING.pop, delay: 0.5 + i * 0.25 } }} className="block"><Heart size={18} /></m.i>)}</span> : null}</p>
              <span aria-hidden="true" className="block w-11 shrink-0 lg:w-16">{her ? face(her.id, "h-11 w-11 lg:h-16 lg:w-16") : cover}</span>
            </m.div>
            {topic === "member" && !sent ? (
              <fieldset className="mt-2.5 border-t-2 border-dashed border-[#bfa6d6] pt-2 lg:mt-4 lg:pt-3"><legend className="float-left mb-1.5 w-full text-sm font-extrabold lg:text-lg">{c.who}</legend>
                <div className="clear-both grid grid-cols-4 gap-1.5 sm:grid-cols-7 lg:gap-3">{seven.map((t) => { const on = t.id === who; return (
                  <button key={t.id} type="button" data-testid={`launch-reply-who-${t.id}`} aria-pressed={on} aria-label={x.of(givenName(t))} onClick={() => { play("click"); setWho(t.id); }} className={`relative flex min-w-0 flex-col items-center rounded-2xl border-[3px] px-0.5 pb-1 pt-1 text-center lg:pt-2 ${on ? "border-[#160c28] bg-[#ffd0e6] shadow-[0_0.2rem_0_#160c28]" : "border-transparent hover:bg-white"}`}>
                    <Portrait look={t.look} expression={on ? "excited" : "happy"} className="h-12 w-12 rounded-full border-2 border-[#160c28] bg-[#e6dcff] lg:h-20 lg:w-20" /><span className="mt-0.5 block w-full truncate text-xs font-extrabold leading-tight lg:text-base">{givenName(t)}</span>
                    {on ? <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 grid h-6 w-6 place-items-center rounded-full border-2 border-[#160c28] bg-[#e01b74] text-white lg:h-8 lg:w-8"><Heart size={14} /></span> : null}
                  </button>
                ); })}</div>
              </fieldset>
            ) : null}
            {now && !sent ? <Sides gives={c.list[topic].gives(now)} costs={c.list[topic].costs(now)} words={[c.gives, c.costs]} wide className="mt-3 lg:mt-4" /> : null}
            {sent ? <span className="mt-5 block"><Mentor>{c.mentor[2]}</Mentor></span> : null}
          </div>
          {sent
            ? <button type="button" data-testid="launch-next" onClick={() => { play("click"); onNext(); }} className={`${GO} w-full shrink-0 lg:mx-auto lg:w-auto`}>{copy.out.next}<Arrow /></button>
            : <div className="flex shrink-0 gap-2.5 lg:justify-center lg:gap-4"><button type="button" data-testid="launch-reply-back" aria-label={c.back} onClick={() => { play("click"); setTopic(null); setWho(undefined); }} className={`${SKIP} min-h-14 max-w-[42%] text-center leading-tight lg:max-w-none lg:text-lg`}><Arrow back /><span className="max-[379px]:hidden">{c.back}</span></button><button type="button" data-testid="launch-reply-send" disabled={!ready} onClick={() => { if (topic && ready) onSend(topic, who); }} className={`${GO} min-w-0 flex-1 px-4 lg:flex-none lg:px-10`}>{ready ? c.send : c.who}</button></div>}
        </div>
      )}
      {sent ? <><PaperRain key="rain" colors={look.pop} n={70} rain={4} className="z-20" />{calm ? null : range(10).map((i) => <i key={i} aria-hidden="true" className="ms-floatup pointer-events-none absolute z-[5] block" style={{ left: `${6 + i * 9.500}%`, bottom: `${8 + ((i * 7) % 5) * 5}%`, animationDelay: `${(i * 0.37) % 3}s`, animationFillMode: "backwards" }}><Heart size={26 + (i % 3) * 8} /></i>)}</> : null}
    </NightFrame>
  );
}

/** What it gives and what it costs, each with its own sign, so the colour is never alone. */
function Sides({ gives, costs, words, wide = false, className = "" }: { gives: string; costs: string; words: [string, string]; wide?: boolean; className?: string }) {
  return (
    <span className={`grid gap-1 ${wide ? "lg:grid-cols-2 lg:gap-3" : "lg:gap-2"} ${className}`}>
      {([[words[0], gives, "#d3f5df", "#0d6b3c", "M12 5v14M5 12h14"], [words[1], costs, "#e9e0ff", "#573aa8", "M5 12h14"]] as const).map(([word, text, back, ink, sign]) => (
        <span key={word} className={`flex items-center gap-1.5 rounded-lg px-1.5 py-0.5 text-xs font-bold leading-tight lg:gap-2.5 lg:rounded-xl lg:px-2.5 lg:py-1.5 lg:text-base ${wide ? "text-sm lg:text-lg" : ""}`} style={{ background: back, color: ink }}><svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 shrink-0 lg:h-6 lg:w-6"><circle cx="12" cy="12" r="11" fill={ink} /><path d={sign} stroke="#fff" strokeWidth="3" strokeLinecap="round" transform="translate(12 12) scale(0.72) translate(-12 -12)" /></svg><span className="min-w-0"><b className="font-extrabold">{word}:</b> {text.replace(/\+₩/g, "+\u2060₩")}</span></span>
      ))}
    </span>
  );
}
