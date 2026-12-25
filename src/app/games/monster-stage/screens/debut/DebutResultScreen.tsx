import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";

import type { Locale } from "@/lib/i18n/config";

import { Fans } from "../../agency/fans";
import { debutBand, getLaunchCopy } from "../../content/launch-copy";
import { formatWon } from "../../copy";
import { debutWork } from "../../debut";
import type { GameState } from "../../engine";
import { prefersReducedMotion } from "../../fx/reduced";
import { IconDownload, IconFame, IconFans, IconHeart, IconMoney, IconTrophy } from "../../icons";
import { RELEASE_MAX, RELEASE_PIECES, STAGE_PIECES, closeDebut, launchOf } from "../../launch";
import { SPRING } from "../../motion-tokens";
import { SITE } from "../../mv/film";
import { FILM_LOOK } from "../../mv/scene/look";
import { shareFile } from "../../mv/share";
import { fanTones } from "../../road";
import { useSfx } from "../../sfx/useSfx";
import { groupOf, single } from "../../sheets/debut/data";
import { ROWS, Seven, useWide } from "../../sheets/debut/place";
import { Arrow, PlayIcon } from "../../sheets/debut/ui";
import FanWall from "../../sheets/fans/FanWall";
import { getSevenCopy } from "../../stage/seven-copy";
import { debutCard } from "./debut-card";
import { getDebutExtra } from "./extra-copy";
import { Glow, GO, GradeCard, Mentor, NightFrame, Painting, PaperRain } from "./night-parts";

const TOOL = "flex min-h-12 min-w-0 items-center justify-center gap-1.5 rounded-full border-2 border-white/70 bg-black/65 px-2 text-sm max-[359px]:text-[0.8rem] font-extrabold leading-tight text-white hover:bg-black/90 disabled:opacity-70 lg:min-h-14 lg:px-5 lg:text-lg short:text-base";

/** The applause: what the night was worth, where each point came from, and the picture to show around. */
export default function DebutResultScreen({ game, setGame, locale }: { game: GameState; setGame: (g: GameState) => void; locale: Locale }) {
  const copy = getLaunchCopy(locale), c = copy.result, x = getDebutExtra(locale), { play } = useSfx(), wide = useWide(), [calm] = useState(prefersReducedMotion);
  const launch = launchOf(game), concept = debutWork(game).concept ?? "elegant", look = FILM_LOOK[concept], made = single(game, locale), grade = launch?.grade ?? "D", band = debutBand(grade);
  const [wall, setWall] = useState(false), [card, setCard] = useState<{ file: File; url: string } | null>(null), [note, setNote] = useState<"" | "shared" | "failed">(""), sound = useRef(play);
  useEffect(() => { sound.current = play; });
  useEffect(() => { const id = window.setTimeout(() => sound.current(band === "low" ? "evalGood" : "fanfare"), 500); return () => window.clearTimeout(id); }, [band]);
  // The picture is ready before anybody asks for it, so the tap that shares it finds a file.
  useEffect(() => {
    let gone = false, url = "";
    const id = window.setTimeout(() => { debutCard(game, locale).then((file) => { if (!file || gone) return; url = URL.createObjectURL(file); setCard({ file, url }); }).catch(() => { if (!gone) setNote("failed"); }); }, 1200);
    return () => { gone = true; window.clearTimeout(id); if (url) { URL.revokeObjectURL(url); setCard(null); } };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the night doesn't change while this screen is open
  }, [locale]);
  if (!launch?.stage) return null;

  const { release, stage } = launch, names = getSevenCopy(locale).pieces, line = c.lines[band], said = line[launch.day % line.length], title = made?.sheet.title ?? "", group = groupOf(game);
  const share = async () => {
    play("click");
    if (!card) return;
    try { if ((await shareFile(card.file, `${c.shareText(title, group === game.agencyName ? title : group, grade)} ${SITE}`)) !== "cancelled") setNote("shared"); } catch { setNote("failed"); }
  };
  const stats = [
    { id: "views", icon: <PlayIcon on={false} className="h-6 w-6" />, name: c.views, value: release.views.toLocaleString(locale) },
    { id: "chart", icon: <IconTrophy size={24} />, name: c.chart, value: locale === "en" ? `No. ${release.chart}` : `${release.chart}º` },
    { id: "fans", icon: <IconFans size={24} />, name: c.fans, value: `+${(release.fans + stage.fans).toLocaleString(locale)}` },
    { id: "fame", icon: <IconFame size={24} />, name: c.fame, value: `+${stage.fame}` },
  ];
  return (
    <NightFrame testId="debut-result" label={c.title} data-grade={grade} className="flex flex-col lg:block">
      <div className="absolute inset-x-0 top-0 h-[58%] [container-type:size] lg:h-full"><Painting flip name="offstage" x={0.17} y={wide ? 0.44 : 0.34} zoom={wide ? 1.42 : 1.08}><Glow x={1090} y={420} r={330} c={`color-mix(in srgb, ${look.leaks[0]} 80%, transparent)`} /><Glow x={180} y={690} r={300} c="rgba(255,200,110,0.5)" d={1.4} /></Painting></div>
      <i aria-hidden="true" className="absolute inset-0 mix-blend-soft-light" style={{ background: `linear-gradient(120deg, ${look.shade}, ${look.leaks[0]}88)` }} />
      <i aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgba(14,6,36,0.35),transparent_30%,rgba(14,6,36,0.9)_62%)] lg:bg-[linear-gradient(90deg,rgba(14,6,36,0.12),transparent_34%,rgba(14,6,36,0.86)_56%)]" />

      {/* The seven, still on the stage, and the people who don't want to go home. */}
      <div className="relative h-[35%] shrink-0 max-lg:[@media(max-height:45rem)]:h-[29%] lg:absolute lg:inset-y-0 lg:left-0 lg:h-auto lg:w-[52%]">
        <Seven game={game} concept={concept} expression="excited" rows={wide ? ROWS.wide : ROWS.phone} half={wide ? "min(13cqh, 8.4cqw)" : "min(15cqh, 8.6cqw)"} loose="all" className="inset-x-0 bottom-0 top-[26%] lg:bottom-[min(15%,6.9vw)] lg:top-auto lg:h-[min(66%,34vw)]" />
        <i aria-hidden="true" className="absolute inset-x-0 bottom-0 block h-[38%] bg-[linear-gradient(transparent,rgba(18,7,42,0.92))] lg:-right-[24%] lg:h-[min(38%,17vw)] lg:[mask-image:linear-gradient(90deg,#000_70%,transparent)]" />
        <Fans step={4} tones={fanTones(game)} size={wide ? "4.4rem" : "2rem"} dark="#120722" className="!bottom-[-1.2rem] lg:!bottom-[-2.2rem]" />
        <div className="absolute inset-x-0 top-0 flex items-start gap-3 px-3 pt-3 lg:px-6 lg:pt-4">
          <div className="min-w-0 flex-1"><h1 className="font-display text-2xl font-normal leading-tight [text-shadow:0_2px_0_#160c28,0_3px_10px_rgba(0,0,0,0.75)] lg:text-5xl">{c.title}</h1><p className="text-sm font-bold leading-snug text-[#ffe9ff] [text-shadow:0_1px_4px_#000,0_0_8px_#000] lg:text-xl">{title} · {group}</p></div>
          <m.span data-testid="debut-total" aria-label={`${c.total}: ${grade}, ${launch.score}`} initial={calm ? false : { scale: 2.6, opacity: 0, rotate: -24 }} animate={{ scale: 1, opacity: 1, rotate: -7, transition: { ...SPRING.pop, delay: 0.5 } }} className="grid h-24 w-24 shrink-0 content-center justify-items-center rounded-full border-4 border-[#160c28] bg-[#e01b74] text-center shadow-[inset_0_0_0_0.2rem_#ffd3e6,0_0.6rem_1.6rem_rgba(6,0,20,0.6)] lg:h-44 lg:w-44"><b className="font-display text-5xl font-normal leading-none text-[#ffe27a] [-webkit-text-stroke:0.4rem_#160c28] [paint-order:stroke_fill] lg:text-[5.500rem]">{grade}</b><span className="max-w-[4.4rem] text-balance text-[0.75rem] font-extrabold leading-none text-white lg:max-w-[9rem] lg:text-lg lg:leading-tight">{c.total}</span></m.span>
        </div>
        <Mentor className="absolute bottom-4 left-4 z-10 hidden w-[72%] max-w-[36rem] lg:flex">{said}</Mentor>
      </div>
      <PaperRain colors={look.pop} rain={12} n={130} className="z-10" />

      <div className="relative z-20 flex min-h-0 flex-1 flex-col lg:absolute lg:inset-y-0 lg:right-[1.5%] lg:w-[47%] lg:justify-center lg:gap-3 lg:py-3">
        <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto overflow-x-hidden px-3 pb-3 pt-1 lg:flex-none lg:gap-3 lg:overflow-visible lg:p-0">
          <Mentor className="shrink-0 lg:hidden">{said}</Mentor>
          <ul className="grid shrink-0 grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-2.5">
            {stats.map((s, i) => (
              <m.li key={s.id} data-testid={`debut-${s.id}`} initial={calm ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0, transition: { ...SPRING.modal, delay: 0.7 + i * 0.12 } }} className="flex min-w-0 items-center gap-2 rounded-2xl border-[3px] border-[#160c28] bg-[#fffaf0] px-2.5 py-1.5 text-[#2a1636] shadow-[0_0.4rem_1rem_rgba(6,0,20,0.5)] lg:flex-col lg:items-start lg:gap-0.5 lg:px-3.5 lg:py-2">
                <span className="flex min-w-0 items-center gap-1.5 text-[#c2126a]">{s.icon}<span className="hidden min-w-0 text-sm font-bold leading-tight text-[#5a3f63] lg:block lg:text-base">{s.name}</span></span>
                <span className="min-w-0"><span className="block text-xs font-bold leading-tight text-[#5a3f63] lg:hidden">{s.name}</span><b className="block font-display text-lg font-normal leading-tight tabular-nums lg:text-2xl">{s.value}</b></span>
              </m.li>
            ))}
          </ul>
          <div className="grid shrink-0 gap-2.5 lg:grid-cols-[1fr_1.55fr] lg:gap-3">
            <GradeCard testId="debut-release-grade" title={c.release} grade={release.grade} score={release.score} calm={calm} delay={1} columns={wide ? 1 : 2} tint={[look.ink, look.leaks[0]]} locale={locale} pieces={RELEASE_PIECES.map((id) => ({ id, name: c.pieces[id], n: release.pieces[id], of: RELEASE_MAX[id] }))} />
            <GradeCard testId="debut-stage-grade" title={c.stage} grade={stage.grade} score={stage.score} calm={calm} delay={1.4} columns={2} tint={[look.shade, look.leaks[1]]} locale={locale} pieces={STAGE_PIECES.filter((id) => stage.pieces[id]).map((id) => ({ id, name: id === "audience" ? c.audience : names[id], n: stage.pieces[id]! }))} />
          </div>
          {launch.sale ? <p data-testid="debut-sale" data-sale={launch.sale} className="flex shrink-0 items-center gap-2.5 rounded-2xl border-[3px] border-[#160c28] bg-[#d3f5df] px-3 py-1.5 text-[#0d4a2c] shadow-[0_0.4rem_1rem_rgba(6,0,20,0.5)] lg:px-4"><IconMoney size={30} className="shrink-0" /><span className="min-w-0 text-sm font-semibold leading-tight lg:text-base"><b className="block font-display text-lg font-normal leading-tight lg:text-2xl">{c.sale(formatWon(launch.sale, locale))}</b>{c.saleHint}</span></p> : null}
        </div>
        <div className="grid shrink-0 grid-cols-2 gap-2 border-t-[3px] border-[#160c28] bg-[#1d0f3c] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 lg:grid-cols-[1fr_1fr_1.3fr] lg:items-stretch lg:gap-3 lg:border-0 lg:bg-transparent lg:p-0">
          <button type="button" data-testid="debut-result-share" data-ready={card ? 1 : 0} aria-disabled={!card} onClick={() => void share()} className={TOOL}>
            {/* eslint-disable-next-line @next/next/no-img-element -- the picture that was just drawn in the browser */}
            {card ? <img src={card.url} alt="" className="-my-1 h-11 w-auto -rotate-3 max-[359px]:h-9 rounded-sm border-2 border-white lg:h-14" /> : <IconDownload size={20} />}<span aria-live="polite" className="min-w-0">{note === "failed" ? c.failed : !card ? c.sharing : note === "shared" ? c.shared : c.share}</span></button>
          <button type="button" data-testid="debut-result-wall" onClick={() => { play("click"); setWall(true); }} className={TOOL}><IconHeart size={22} />{c.wall}</button>
          <button type="button" data-testid="debut-result-done" onClick={() => { play("click"); setGame(closeDebut(game)); }} className={`${GO} col-span-2 px-4 lg:col-span-1`}>{c.done}<Arrow /></button>
        </div>
        <p className="shrink-0 bg-[#1d0f3c] px-3 pb-2 text-center text-xs font-semibold leading-snug text-[#dccdf4] lg:bg-transparent lg:p-0 lg:text-sm">{c.next} <span className="opacity-80">{x.footer}</span></p>
      </div>
      {wall ? <FanWall game={game} setGame={setGame} locale={locale} onClose={() => setWall(false)} /> : null}
    </NightFrame>
  );
}
