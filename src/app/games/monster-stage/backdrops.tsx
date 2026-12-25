import Image from "next/image";

/**
 * Story backgrounds: original anime-style illustrations generated for this game (no people,
 * logos or real places' branding). Files live in /public/games/monster-stage/bg.
 */
export type BackdropId = "city" | "office" | "studio" | "bank" | "hall" | "agency" | "phone" | "street" | "showcase"
  /** P5: places of the Fase 1 scenes. */
  | "sunrise" | "river" | "fair" | "radio" | "stairs" | "garage"
  /** Fase 2, package 5: places of its scenes. */
  | "christmas" | "snowset" | "sewing" | "seollal" | "corridor" | "offstage" | "meeting";

export const BACKDROP_IDS: BackdropId[] = ["city", "office", "studio", "bank", "hall", "agency", "phone", "street", "showcase", "sunrise", "river", "fair", "radio", "stairs", "garage", "christmas", "snowset", "sewing", "seollal", "corridor", "offstage", "meeting"];

export default function Backdrop({ id }: { id: BackdropId }) {
  return (
    <div className="absolute inset-0 bg-[#120c24]" aria-hidden="true">
      <Image src={`/games/monster-stage/bg/${id}.webp`} alt="" fill sizes="100vw" className="object-cover" priority={id === "city"} />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,transparent_45%,rgba(8,5,16,0.55)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/70 to-transparent" />
    </div>
  );
}
