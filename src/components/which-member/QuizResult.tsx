"use client";

import FanImage, { quietButton } from "@/components/fan-image/FanImage";
import ItemPicture, { pictureOf, type Photos } from "@/components/fan-image/ItemPicture";
import { useLanguage } from "@/components/LanguageProvider";
import Link from "@/components/SiteLink";
import { drawResult } from "@/components/which-member/result-image";
import { pageUrl } from "@/lib/i18n/paths";
import type { RankingItem } from "@/lib/ranking/items";
import { MEMBER_MBTI, PORTRAITS, type MemberSlug, type QuizResult as Result } from "@/lib/which-member/quiz";

/** Who the visitor is most like, who comes close and the opposite. Never a list of the seven in order. */
export default function QuizResult({ result, members, photos, onRestart }: { result: Result; members: RankingItem[]; photos: Photos; onRestart: () => void }) {
  const { t, lang } = useLanguage();
  const { order, type } = result;
  const [first, second, last] = [order[0], order[1], order[order.length - 1]]
    .map(({ member, match }) => ({ slug: member, match, item: members.find((item) => item.slug === member)! }));
  const mbti = (slug: MemberSlug) => MEMBER_MBTI[slug].join(" / ");
  const title = t("Eu seria a…", "I would be…");

  return (
    <FanImage
      draw={(format) => drawResult({
        format, title, madeByFan: t("Feito por fã", "Made by a fan"), match: `${first.match}%`, labels: [t("Chega perto", "Comes close"), t("Meu oposto", "My opposite")],
        items: [{ ...first.item, picture: pictureOf(first.item, photos, 640) }, { ...second.item, picture: pictureOf(second.item, photos, 384) }, { ...last.item, picture: pictureOf(last.item, photos, 384) }],
      })}
      drawKey={[lang, Object.keys(photos).length, first.slug, first.match, second.slug, last.slug].join()}
      alt={`${title} ${first.item.name}, ${first.match}%`}
      fallback={<p className="grid h-full place-items-center p-8 text-center font-display text-5xl">{first.item.name}<br />{first.match}%</p>}
      fileName={`babymonster-${first.slug}.png`}
      text={`${t("No BABYMONSTER eu seria a {name} ({match}%) e chego perto da {second}.", "In BABYMONSTER I would be {name} ({match}%), and {second} comes close.", { name: first.item.name, match: first.match, second: second.item.name })}\n\n${t("E você?", "What about you?")}`}
      link={pageUrl("/which-member", lang)}
      intro={<div data-testid="quiz-result">
        <h2 className="text-3xl leading-tight md:text-5xl">{t("Você seria a {name}!", "You would be {name}!", { name: first.item.name })}</h2>
        <p className="mt-3 text-[15px] leading-6 text-zinc-200">{t.pick(PORTRAITS[first.slug])}</p>
        <p className="mt-3 text-sm leading-6 text-zinc-300">{t("Seu tipo neste teste:", "Your type in this quiz:")} <strong className="text-white">{type}</strong> · {t("MBTI da {name}:", "MBTI of {name}:", { name: first.item.name })} <strong className="text-white">{mbti(first.slug)}</strong></p>
      </div>}
    >
      <div className="mt-8 grid gap-3">
        {[
          { ...second, label: t("Chega perto", "Comes close"), note: t("Vocês têm {match}% em comum.", "You have {match}% in common.", { match: second.match }) },
          { ...last, label: t("Seu oposto", "Your opposite"), note: t("É com quem você menos se parece. Os opostos se completam.", "The one you are least like. Opposites complete each other.") },
        ].map(({ slug, item, label, note }) => (
          <Link key={slug} href={`/members/${slug}`} className="flex items-stretch overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05] transition hover:border-fuchsia-300/50 focus-visible:outline-2 focus-visible:outline-purple-400">
            <span className="relative min-h-28 w-24 shrink-0 overflow-hidden"><ItemPicture item={item} photos={photos} width={256} lettering={false} /></span>
            <span className="block p-4">
              <span className="block text-xs font-bold text-zinc-300">{label}</span>
              <span className="mt-1 block font-display text-2xl leading-none" style={{ color: item.accent }}>{item.name}</span>
              <span className="mt-2 block text-sm leading-5 text-zinc-300">{note} MBTI: {mbti(slug)}.</span>
            </span>
          </Link>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={`/members/${first.slug}`} className={quietButton}>{t("Conhecer melhor a {name}", "Get to know {name}", { name: first.item.name })}</Link>
        <button type="button" className={quietButton} onClick={onRestart}>{t("Fazer de novo", "Do it again")}</button>
      </div>
      <p className="mt-6 text-xs leading-5 text-zinc-400">{t("Teste de fã, só por diversão: não é um teste de personalidade de verdade. Os hábitos vêm de entrevistas e perfis. O MBTI é o que cada uma contou por último, visto em dezembro de 2026.", "A fan quiz, just for fun: it is not a real personality test. The habits come from interviews and profiles. The MBTI is the latest each member shared, as of December 2026.")}</p>
    </FanImage>
  );
}
