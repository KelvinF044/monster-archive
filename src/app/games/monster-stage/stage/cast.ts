/** Who stands where: from the chosen trainees to the performers and lanes of the stage. Pure. */

import type { Trainee } from "../engine.ts";
import { TRAINEE_NAMES } from "../names.ts";
import { songStrength } from "../phase0.ts";
import type { Lane, Performer, SongStyle } from "./contract.ts";

/** `strength` = her level in the song's two attributes (0..100): it sets the size of her hit window. `given` = name under her ring. */
export type StagePerformer = Performer & { strength: number; given: string };

/**
 * One to three performers with the owner of the killing part in the center, where the audience looks
 * (and where both thumbs reach). With two there is no center: she keeps her side and also gets the middle lane.
 */
export function castStage(trainees: Trainee[], killingId: string | null, style: SongStyle): { performers: StagePerformer[]; killing: number } {
  const order = trainees.slice(0, 3);
  const owner = Math.max(0, order.findIndex((t) => t.id === killingId));
  if (order.length === 3) [order[1], order[owner]] = [order[owner], order[1]];
  const performers = order.map((t) => ({
    id: t.id, name: t.name, given: givenName(t), look: t.look, energy: t.energy, mood: t.mood, strength: songStrength(t, style),
  }));
  return { performers, killing: order.length === 3 ? 1 : owner };
}

/** Which performer answers for each lane. */
export function lanesFor(count: number, killing: number): [number, number, number] {
  if (count >= 3) return [0, 1, 2];
  return count === 2 ? [0, killing, 1] : [0, 0, 0];
}

/** The lane of the star notes. */
export const starLaneOf = (laneOf: [number, number, number], killing: number): Lane => (laneOf[1] === killing ? 1 : (Math.max(0, laneOf.indexOf(killing)) as Lane));

/** The name that fits under a ring: her given name (Korean and Chinese names come family first). */
export function givenName(t: Pick<Trainee, "name" | "origin">) {
  const [first, ...rest] = t.name.split(" ");
  return rest.length && TRAINEE_NAMES[t.origin]?.familyFirst ? rest.join(" ") : first;
}
