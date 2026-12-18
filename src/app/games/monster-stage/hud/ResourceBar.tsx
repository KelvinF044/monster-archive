import type { Locale } from "@/lib/i18n/config";

import { formatWon } from "../copy";
import type { GameState } from "../engine";
import type { Copy } from "../ui/shared";

/** Money, fame, fans and team size in the top bar (only inside the agency). */
export default function ResourceBar({ game, copy, locale }: { game: GameState; copy: Copy; locale: Locale }) {
  return (
    <div data-tut="resources" className="flex min-w-0 flex-1 items-center justify-center gap-1.5 sm:gap-3">
      <Resource icon="₩" label={copy.money} value={formatWon(game.money, locale)} warn={game.money < 0} />
      <Resource icon="★" label={copy.fame} value={String(game.fame)} />
      <Resource icon="♥" label={copy.fans} value={game.fans.toLocaleString(locale)} />
      <Resource icon="👥" label="Trainees" value={`${game.trainees.length}/7`} />
    </div>
  );
}

export function Resource({ icon, label, value, warn }: { icon: string; label: string; value: string; warn?: boolean }) {
  return (
    <span title={label} className="flex min-w-0 items-center gap-1 rounded-full bg-white/5 px-2 py-0.5 sm:px-3">
      <span className="text-[#ff7ab8]" aria-hidden="true">{icon}</span>
      <span className="sr-only">{label}</span>
      <span key={value} className={`ms-pop truncate font-semibold tabular-nums ${warn ? "text-red-300" : "text-zinc-100"}`}>{value}</span>
    </span>
  );
}
