"use client";

import { haptic } from "@/lib/app/native";
import { useBias } from "@/lib/design/bias";
import { saveAccountPref } from "@/lib/design/accountPrefs";
import { useLanguage } from "@/components/LanguageProvider";

/** "My favorite" toggle on a member profile: the whole site then takes her color. Same value as the account profile's "Bias". */
export default function BiasButton({ slug, name }: { slug: string; name: string }) {
  const [bias, setBias] = useBias();
  const { locale } = useLanguage();
  const pt = locale === "pt-BR";
  const chosen = bias === slug;
  return (
    <button
      type="button"
      aria-pressed={chosen}
      onClick={() => {
        haptic();
        const next = chosen ? "" : slug;
        setBias(next);
        void saveAccountPref({ bias: next });
      }}
      className={`group inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-bold transition ${
        chosen
          ? "border-(--accent) bg-(--accent)/20 text-white shadow-[0_0_24px_-6px_var(--accent)]"
          : "border-white/20 text-white hover:border-(--accent)/70 hover:bg-white/5"
      }`}
    >
      <span aria-hidden="true" className={`transition ${chosen ? "scale-110" : "group-hover:scale-110"}`}>{chosen ? "💜" : "🤍"}</span>
      {chosen
        ? (pt ? "Sua favorita" : "Your favorite")
        : (pt ? `Escolher ${name} como favorita` : `Pick ${name} as favorite`)}
    </button>
  );
}
