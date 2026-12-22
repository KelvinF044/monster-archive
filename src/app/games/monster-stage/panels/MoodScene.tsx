import { useLanguage } from "@/components/LanguageProvider";

import { placeOf } from "../agency/place-of";
import type { GameState, Trainee } from "../engine";
import { expressionOf } from "../expressions";
import { FACE_BOX } from "../face-box";
import MoodMarks from "../mood-marks";
import Portrait, { faceOf } from "../portrait";
import { roomUrl } from "../sheets/look";
import { getP3ExtraCopy } from "../sheets/p3-extra-copy";

/** Her day in one look: the place, her face and one word about it. */
export default function MoodScene({ trainee: t, building }: { trainee: Trainee; building?: GameState["building"] }) {
  const { locale } = useLanguage();
  const x = getP3ExtraCopy(locale), face = expressionOf(t);
  // Every face at about the same height in the strip, whatever the framing of the illustration.
  const [fx, fy, chin] = FACE_BOX[faceOf(t.look)], tall = Math.min(300, (0.3 / ((chin - fy) / 608)) * 100);
  return (
    <div data-testid="trainee-mood" data-mood={face} className="relative mb-2.5 h-[6.5rem] overflow-hidden rounded-xl bg-[#1a1230] bg-cover" style={{ backgroundImage: roomUrl(placeOf(t, building)), backgroundPosition: "50% 70%" }}>
      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[#120c1f]/10 via-[#120c1f]/55 to-[#120c1f]/85" />
      <span className="absolute aspect-[448/608] -translate-x-1/2" style={{ height: `${tall}%`, left: `calc(4.6rem + ${(0.5 - fx / 448) * 100}% * 0.3)`, top: `${54 - (fy / 608) * tall}%` }}>
        <Portrait look={t.look} title={t.name} crop="full" cutout expression={face} className="ms-live-idle h-full w-full drop-shadow-[0_0_0.6rem_rgba(10,4,24,0.7)]" />
        <MoodMarks look={t.look} expression={face} />
      </span>
      <span className="absolute inset-y-0 left-[9.4rem] right-3 flex flex-col justify-center">
        <b className="font-display text-xl font-normal leading-tight text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]">{x.mood[face]}</b>
        <span className="text-xs leading-snug text-zinc-100 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">{x.moodLine[face]}</span>
      </span>
    </div>
  );
}
