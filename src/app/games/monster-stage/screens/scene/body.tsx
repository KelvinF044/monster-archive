import type { CSSProperties } from "react";

import type { SceneLine, SceneSpeaker } from "../../content/phase1-scenes";
import { isPhase2Scene } from "../../content/scenes";
import type { GameState, TeacherRole } from "../../engine";
import type { Expression } from "../../expressions";
import { faceOf } from "../../face";
import { FACE_BOX } from "../../face-box";
import { debutOf } from "../../final";
import MoodMarks from "../../mood-marks";
import { shortName } from "../../phone";
import type { SceneNow } from "../../plot";
import Portrait from "../../portrait";
import { Director } from "../../sheets/debut/mv-parts";
import { lookOf } from "../../sheets/phone/data";

/**
 * Everybody who can stand in a scene of the story, measured by the head: middle x, middle y and chin in
 * the 448x608 picture. So a trainee, a teacher and a guest side by side have the same size, whatever the framing.
 */
export type ArtId = "mentor" | "rival" | TeacherRole | "pyo" | "ryu"
  /** Fase 2, package 5: the representative of the distributor, the first fan the leader of NOCTYRA and the director of the MV (drawn, without a picture). */
  | "rep" | "first" | "noctyra" | "nari";
export type Body = { key: string; name: string; /** Colour of the name tag. */ tag: string } & ({ face: number; art?: undefined } | { art: ArtId; face?: undefined });

const ART_BOX: Record<ArtId, readonly [number, number, number]> = {
  mentor: [226, 185, 278], rival: [220, 212, 342], vocal: [224, 190, 280], dance: [214, 345, 450], rap: [224, 128, 212], pyo: [228, 190, 300], ryu: [212, 168, 256],
  rep: [225, 177, 262], first: [226, 204, 300], noctyra: [168, 158, 238], nari: [226, 342, 447],
};
const ART_SRC: Record<Exclude<ArtId, "nari">, string> = {
  mentor: "cutouts/mentor", rival: "cutouts/rival", vocal: "cutouts/t-vocal", dance: "cutouts/t-dance", rap: "cutouts/t-rap", pyo: "guests/pyo-cut", ryu: "guests/ryu-cut",
  rep: "guests/story-rep", first: "guests/story-first", noctyra: "guests/noctyra-lead",
};
/** Who the guest of each scene of Fase 2 is. In Fase 1 the name says it. */
const GUEST: Partial<Record<SceneNow["id"], ArtId>> = { contract: "rep", firstFan: "first", corridor: "noctyra", snowShoot: "nari" };
export const artUrl = (id: Exclude<ArtId, "nari">) => `/games/monster-stage/${ART_SRC[id]}.webp`;
export const boxOf = (b: Body) => (b.art ? ART_BOX[b.art] : FACE_BOX[b.face] ?? FACE_BOX[0]);

export const TEACHER_NAME: Record<TeacherRole, string> = { vocal: "Choi Hana", dance: "Lee Dongmin", rap: "Oh Taeyang" };
const TAG = { t: "#d81b78", o: "#7c3aed", mentor: "#8a4b00", rival: "#1f5fd6", vocal: "#0f766e", dance: "#b4361e", rap: "#15803d", guest: "#8a3ffc" };
const teacherOf = (game: GameState, name?: string): TeacherRole => game.teachers.find((t) => t.name === name)?.role ?? (Object.keys(TEACHER_NAME) as TeacherRole[]).find((r) => TEACHER_NAME[r] === name) ?? "vocal";

export type Roll = { of: (who: SceneSpeaker) => Body | null; crew: Body[]; trainee: (id: string) => Body | null };

/** Who is who in this scene. `crew`: the rest of the house, copied from the game as it is now. */
export function rollOf(game: GameState, now: SceneNow, guest?: string): Roll {
  const girl = (key: string, p: { id: string; name: string; face: number }, tag: string): Body => ({ key, name: shortName(p.name), face: p.face, tag });
  const t = now.t ? girl(now.t.id, now.t, TAG.t) : null, o = now.o ? girl(now.o.id, now.o, TAG.o) : null;
  // In Fase 2 the seven are the house, and the reserves stand behind them.
  const seven = isPhase2Scene(now.id) ? debutOf(game)?.cast.map((p) => p.id) ?? [] : [], rank = (id: string) => (seven.includes(id) ? 0 : 1);
  const house = (seven.length ? [...game.trainees].sort((a, b) => rank(a.id) - rank(b.id)) : game.trainees).map((x) => girl(x.id, { id: x.id, name: x.name, face: faceOf(x.look) }, TAG.o));
  const art = (id: ArtId, name: string, tag: string): Body => ({ key: id, name, art: id, tag });
  const teacher = (now as { role?: TeacherRole }).role ?? teacherOf(game, now.teacher);
  return {
    crew: house.filter((x) => x.key !== t?.key && x.key !== o?.key),
    trainee: (id) => house.find((x) => x.key === id) ?? null,
    of: (who) => {
      switch (who) {
        case "t": return t;
        case "o": return o ?? t;
        case "mentor": return art("mentor", "Han Seol", TAG.mentor);
        case "rival": return art("rival", "Baek Jinho", TAG.rival);
        case "vocal": case "dance": case "rap": return art(who, TEACHER_NAME[who], TAG[who]);
        case "teacher": return art(teacher, now.teacher ?? TEACHER_NAME[teacher], TAG[teacher]);
        case "guest": return art(GUEST[now.id] ?? (guest?.includes("Ryu") ? "ryu" : "pyo"), guest ?? "", TAG.guest);
        default: return null;
      }
    },
  };
}

/** The picture of one person, `--h` = half of a face. The middle of the face is at the origin of the parent. */
export function BodyArt({ body, expression = "normal", marks = false, className = "", style }: { body: Body; expression?: Expression; marks?: boolean; className?: string; style?: CSSProperties }) {
  const [fx, fy, chin] = boxOf(body), k = 1 / (chin - fy);
  return (
    <span className={`absolute block ${className}`} style={{ width: `calc(var(--h) * ${(448 * k).toFixed(3)})`, aspectRatio: "448 / 608", left: `calc(var(--h) * ${(-fx * k).toFixed(3)})`, top: `calc(var(--h) * ${(-fy * k).toFixed(3)})`, ...style }}>
      {body.art === "nari" ? <Director className="absolute left-[3%] top-[25.2%] w-[93.75%]" /> : body.art ? (
        // eslint-disable-next-line @next/next/no-img-element -- small local cutouts
        <img src={artUrl(body.art)} alt="" draggable={false} className="ms-soft-sides h-full w-full" />
      ) : (
        <>
          <Portrait look={lookOf(body.face)} crop="full" cutout expression={expression} className="ms-soft-sides h-full w-full !object-contain !object-bottom" />
          {marks ? <MoodMarks key={expression} look={lookOf(body.face)} expression={expression} className="ms-fade" /> : null}
        </>
      )}
    </span>
  );
}
/** From the middle of the face to the end of the picture, in half faces. */
export const reachOf = (b: Body) => { const [, fy, chin] = boxOf(b); return (602 - fy) / (chin - fy); };

/** Head and shoulders in a frame. The parent gives the size (it becomes a size container). */
export function Bust({ body, expression, className = "", half = 27, y = 46 }: { body: Body; expression?: Expression; className?: string; half?: number; y?: number }) {
  return (
    <span className={`relative block overflow-hidden [container-type:size] ${className}`}>
      <span className="absolute block" style={{ "--h": `${half}cqh`, left: "50%", top: `max(${y}cqh, calc(100cqh - var(--h) * ${reachOf(body).toFixed(2)}))` } as CSSProperties}><BodyArt body={body} expression={expression} /></span>
    </span>
  );
}

/** Names in a line of the narrator: whoever is mentioned gets the light. */
export const mentioned = (line: SceneLine | undefined, body: Body | null) => Boolean(line && body && line[0] === "narrator" && body.name && line[1].includes(body.name));
