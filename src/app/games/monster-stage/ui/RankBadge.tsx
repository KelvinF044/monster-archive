import type { Rank } from "../engine";
import { RANK_STYLE } from "./shared";

export default function RankBadge({ rank }: { rank: Rank }) {
  return <span className={`inline-flex min-w-7 justify-center rounded-md px-1.5 py-0.5 text-xs font-black ${RANK_STYLE[rank]}`}>{rank}</span>;
}
