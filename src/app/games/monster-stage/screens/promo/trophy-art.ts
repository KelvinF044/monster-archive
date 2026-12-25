import { HORN_STAR } from "../../agency/fans";
import type { ShowId } from "../../promo";

/** The trophy of each show as SVG text, 120 x 170: the same drawing on the screens, on the shelf of the reception and in the photos of the album. */
const INK = "#160c28", GOLD = "#ffd45c", DEEP = "#e09a1c";
const BASE: Record<ShowId, [dark: string, light: string]> = { votes: ["#6a0f48", "#e0357a"], plays: ["#211a80", "#5a48e8"], live: ["#12323a", "#cf5b30"], grand: ["#33206a", "#9a63cc"] };
const CUP: Record<ShowId, string> = {
  votes: "M60 96C8 60 14 12 40 14 53 15 59 25 60 31 61 25 67 15 80 14 106 12 112 60 60 96Z", plays: "M22 14H98V90H22Z", live: "M38 12H82V58A22 22 0 0 1 38 58Z", grand: "M60 4L75 38 112 42 84 66 92 102 60 83 28 102 36 66 8 42 45 38Z",
};
/** `id` has to be different for each one on the page. `shine`: a light crosses it from time to time. */
export function trophyArt(show: ShowId, id: string, shine = false): string {
  const [a, b] = BASE[show], cup = CUP[show];
  const mark = show === "votes" ? `<path d="M42 48L55 61 80 36" fill="none" stroke="#fff" stroke-width="9"/>`
    : show === "plays" ? `<path d="M32 24H88V80H32Z" fill="#46d4ff" stroke-width="4"/><path d="M50 36L76 52 50 68Z" fill="#fff" stroke-width="5"/>`
      : show === "live" ? `<path d="M38 28H82M38 42H82M52 12V44M68 12V44" stroke-width="3.500"/>` : `<path d="${HORN_STAR}" transform="translate(60 58) scale(2.300)" fill="#fff" stroke-width="1.600"/>`;
  return `<g stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><path d="M50 84H70V126H50Z" fill="${DEEP}"/><path d="M30 124H90L98 146H22Z" fill="${b}"/><path d="M16 146H104V164H16Z" fill="${a}"/><path d="M40 134H80" stroke="${GOLD}" stroke-width="5"/>${show === "live" ? `<path d="M24 50C24 100 96 100 96 50" fill="none" stroke-width="16"/><path d="M24 50C24 100 96 100 96 50" fill="none" stroke="${GOLD}" stroke-width="6"/>` : ""}<path d="${cup}" fill="${GOLD}"/><clipPath id="${id}"><path d="${cup}"/></clipPath><g clip-path="url(#${id})" stroke="none"><path d="M62 0H130V120H48C84 90 86 40 62 0Z" fill="${DEEP}" opacity="0.55"/><path d="M20 0H40L22 110H0Z" fill="#fff7d0" opacity="0.75"/>${shine ? `<rect y="-10" width="34" height="140" fill="#fff" opacity="0.8" class="ms-shine" style="transform-box:fill-box"/>` : ""}</g>${mark}<path d="${cup}" fill="none"/></g>`;
}
