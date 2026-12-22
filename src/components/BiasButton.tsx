"use client";

import { haptic } from "@/lib/app/native";
import { useBias } from "@/lib/design/bias";
import { saveAccountPref } from "@/lib/design/accountPrefs";
import { useLanguage } from "@/components/LanguageProvider";
import Icon from "@/components/Icon";

/** "My favorite" toggle on a member profile: the whole site then takes her color. Same value as the account profile's "Bias". */
export default function BiasButton({ slug, name }: { slug: string; name: string }) {
  const [bias, setBias] = useBias();
  const { t } = useLanguage();
  const chosen = bias === slug;
  return (
    <button
      type="button"
      aria-pressed={chosen}
      title={name}
      onClick={() => {
        haptic();
        const next = chosen ? "" : slug;
        setBias(next);
        void saveAccountPref({ bias: next });
      }}
      className={`group inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full border px-4 text-sm font-bold transition sm:flex-none sm:px-5 ${
        chosen
          ? "border-(--accent) bg-(--accent)/20 text-white shadow-[0_0_24px_-6px_var(--accent)]"
          : "border-white/20 text-white hover:border-(--accent)/70 hover:bg-white/5"
      }`}
    >
      <Icon name={chosen ? "heartFull" : "heart"} className={`size-[18px] transition ${chosen ? "scale-110 text-(--accent)" : "group-hover:scale-110"}`} />
      {chosen
        ? t("Sua favorita", "Your favorite")
        : t("Escolher como favorita", "Pick as favorite")}
    </button>
  );
}
