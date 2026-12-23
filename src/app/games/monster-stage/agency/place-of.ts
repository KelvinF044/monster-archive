import { trainedAttr, type GameState, type Trainee } from "../engine";
import { ROOM_OF } from "../routine";
import { ROOM_PICTURE } from "../sheets/look";
import type { RoomKey } from "./room-life";

/** Where she is right now: the room of her practice, where she sleeps on a day off, or the street on a job. */
export function placeOf(t: Trainee, building?: GameState["building"]): RoomKey | "street" {
  const attr = trainedAttr(t.activity);
  if (attr) return ROOM_PICTURE[ROOM_OF[attr]];
  return t.activity.kind === "job" ? "street" : building?.done.includes("dorm") ? "dorm" : "rest";
}
