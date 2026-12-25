import type { Locale } from "@/lib/i18n/config";

import type { BackdropId } from "../backdrops";
import { BM0_SCENES, BM0_TEXTS, type Bm0Id } from "./bm-scenes.ts";
import { PHASE1_SCENES, getPhase1Scenes, sceneBackdrop as phase1Backdrop, type NoctyraCase, type Phase1SceneId, type SceneMeta, type SceneText } from "./phase1-scenes.ts";
import { PHASE2_SCENES, getPhase2Scenes, type Phase2SceneId } from "./phase2-scenes.ts";

/** Every dated scene of the story, of the three Fases, for the rules, the player, the diary and the save. */
export type SceneId = Bm0Id | Phase1SceneId | Phase2SceneId;
export const SCENES: Record<SceneId, SceneMeta> = { ...BM0_SCENES, ...PHASE1_SCENES, ...PHASE2_SCENES };
export const isPhase0Scene = (id: string): id is Bm0Id => Object.hasOwn(BM0_SCENES, id);
export const isPhase2Scene = (id: string): id is Phase2SceneId => Object.hasOwn(PHASE2_SCENES, id);
export const getSceneText = (locale: Locale, id: SceneId): SceneText => (isPhase0Scene(id) ? BM0_TEXTS[locale === "pt-BR" ? locale : "en"][id] : isPhase2Scene(id) ? getPhase2Scenes(locale)[id] : getPhase1Scenes(locale)[id]);
export function sceneBackdrop(id: SceneId, line: number, choice?: 0 | 1, song?: NoctyraCase): BackdropId {
  if (!isPhase2Scene(id) && !isPhase0Scene(id)) return phase1Backdrop(id, line, choice, song);
  const { bg, bgAfter } = SCENES[id];
  return choice !== undefined ? bgAfter?.[choice] ?? bg[bg.length - 1] : bg[Math.min(line, bg.length - 1)];
}
