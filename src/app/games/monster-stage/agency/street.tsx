import type { GameState } from "../engine";
import { isDebuted } from "../launch";
import { fanTones, hypeStep, roadOf, roadOpen } from "../road";
import { ANY_LIGHT, Fans } from "./fans";

/**
 * The sidewalk in front of the building once the road to the debut is open: at first somebody just walks by; with each
 * step of the hype more people wait, with signs and lights in the colour of the fan club. By night the lights shine on the ground.
 */
export default function Street({ game }: { game: GameState }) {
  if (!roadOpen(game)) return null;
  const out = isDebuted(game), step = out ? Math.max(3, hypeStep(game)) : hypeStep(game), tones = fanTones(game) ?? ANY_LIGHT;
  return (
    <div data-testid="agency-street" data-step={step} aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-[13] h-[8.4%]">
      <i className="absolute inset-0 border-t-[0.35cqw] border-[#2a1636] bg-[linear-gradient(#c9b6cf_0_34%,#8d7a9c_34%_42%,#5b4a76_42%)]" />
      <i className="absolute inset-x-0 top-0 h-[34%] bg-[repeating-linear-gradient(100deg,transparent_0_5.6cqw,rgba(42,22,54,0.35)_5.6cqw_5.900cqw)]" />
      <i data-sky="night" className="absolute inset-0 bg-[#150b30]/70 opacity-0" />
      {step > 1 ? <i data-sky="night" className="absolute inset-x-0 bottom-0 h-[230%] opacity-0" style={{ background: `radial-gradient(60% 90% at ${step === 2 ? 20 : 50}% 100%, ${tones[0]}66, transparent)` }} /> : null}
      {/* After the debut there is a second line of people, farther from us. */}
      {out ? <Fans step={4} tones={[tones[1], tones[2], tones[0]]} size="2.7cqw" dark="#2a1c48" className="!bottom-[46%]" /> : null}
      <Fans step={step} tones={tones} name={roadOf(game).groupName} size="3.7cqw" />
    </div>
  );
}
