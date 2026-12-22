"use client";

import { useLanguage } from "@/components/LanguageProvider";
import { haptic } from "@/lib/app/native";
import type { Bilingual } from "@/lib/shows/model";
import { useChecklist } from "./useChecklist";
import Icon from "@/components/Icon";

/** "What to bring": tap to mark. Kept on this device, so it also works offline at the venue. */
export default function GuideChecklist({ slug, items }: { slug: string; items: Bilingual[] }) {
  const { t } = useLanguage();
  const { marked, toggle, clear } = useChecklist(slug);
  const done = items.filter((item) => marked.includes(item.en)).length;
  const ready = done === items.length;

  return (
    <section id="levar" aria-labelledby="guide-checklist" className="scroll-mt-24 rounded-3xl border border-fuchsia-300/25 bg-gradient-to-br from-fuchsia-950/50 via-[#140c1e] to-[#0a0810] p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="guide-checklist" className="text-3xl text-white"><Icon name="backpack" className="mr-2 text-violet-300" />{t("O que levar", "What to bring")}</h2>
        <p aria-live="polite" className="text-sm font-bold text-fuchsia-200">
          {ready ? t("Tudo pronto! 💜", "All set! 💜") : t("{done} de {count} prontos", "{done} of {count} ready", { done, count: items.length })}
        </p>
      </div>
      <div aria-hidden="true" className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-gradient-to-r from-violet-400 to-[#ff2e88] transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${items.length ? (done / items.length) * 100 : 0}%` }} />
      </div>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {items.map((item) => {
          const on = marked.includes(item.en);
          return (
            <li key={item.en}>
              <label className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-sm leading-snug transition has-focus-visible:outline-2 has-focus-visible:outline-purple-400 ${on ? "border-fuchsia-300/40 bg-fuchsia-400/10 text-zinc-400" : "border-white/10 bg-black/25 text-zinc-100 hover:border-white/25"}`}>
                <input type="checkbox" checked={on} onChange={() => { haptic(); toggle(item.en); }} className="size-5 shrink-0 accent-fuchsia-500" />
                <span className={on ? "line-through decoration-fuchsia-300/60" : ""}>{t.pick(item)}</span>
              </label>
            </li>
          );
        })}
      </ul>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-400">
        <p>{t("Suas marcações ficam só neste aparelho.", "Your marks stay on this device only.")}</p>
        {done > 0 ? <button type="button" onClick={clear} className="min-h-10 font-bold text-zinc-300 underline-offset-4 hover:underline">{t("Limpar", "Clear")}</button> : null}
      </div>
    </section>
  );
}
