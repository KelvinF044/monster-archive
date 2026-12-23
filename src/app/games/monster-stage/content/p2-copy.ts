import type { Locale } from "@/lib/i18n/config";

import { getCopy } from "../copy.ts";
import type { Attr, TeacherRole } from "../engine";
import { ROOM_SEATS, WORK, practiceRoom, type WorkId } from "../facilities.ts";
import { STAFF_CANDIDATES, getFacilitiesCopy, type HarmonyLevel, type StaffId } from "./facilities-copy.ts";

/**
 * Day notices (DayEvent, a toast for a few seconds) and agency log lines (LogEntry) of package P2.
 * One call for both, like financeText:
 *   p2Text(locale, e, money) ?? financeText(locale, e, money) ?? copy.events[e.key](...)
 *
 * The rules send ids and this file turns them into names: work = WorkId, level = HarmonyLevel (or a
 * rank for staff), room = vocal | dance | rap, attr = Attr. `name` of a staff member may be the name
 * or the StaffId.
 *
 * Lines that repeat have versions. The version comes from the key, the day of the log entry (when
 * there is one) and all the vars, never from Math.random, so the same line always reads the same.
 * A notice about the same people every week can carry `day` in its vars to change version.
 * Limits: notices up to 120 characters, log lines up to 140 (names count as 10 letters).
 */

type Vars = Record<string, string | number>;
/** `day` is optional: a LogEntry has it, a DayEvent doesn't. */
export type P2Line = { key: string; day?: number; vars?: Vars };

type P2Copy = {
  workDone: Record<WorkId, string>;
  staffUp: string[];
  /** The room was full, being renovated, or nobody else came: the text has to be true for all three. */
  noSeat: string[];
  socialNight: string[];
  logWorkStart: string;
  logWorkDone: string;
  logStaffHired: string;
  logStaffLeft: string[];
  logSession: string;
};

const pt: P2Copy = {
  workDone: {
    cafe: "O café abriu! O prédio inteiro cheira a pão.",
    "practice-dance": "A nova sala de dança abriu! Agora cabem {seats} no mesmo passo.",
    "practice-vocal": "A nova sala de canto abriu! Agora cabem {seats} no mesmo refrão.",
    "practice-rap": "A nova sala de rap abriu! Agora cabem {seats}, cada uma com sua rima.",
    dorm: "O dormitório novo abriu! Água quente na primeira tentativa.",
    studio: "O estúdio abriu! Já dá para gritar sem acordar o bairro.",
  },
  staffUp: [
    "Tempo de casa conta: {name} subiu para o nível {level}, pelo mesmo salário.",
    "{name} chegou ao nível {level}. Teve bolo, e sobrou pouco.",
    "Nível {level} para {name}! O salário é o mesmo. O orgulho, não.",
  ],
  noSeat: [
    "Faltou lugar ou companhia na {room}: {name} treinou sozinha.",
    "Não deu para juntar todo mundo na {room}. {name} treinou sozinha.",
    "{name} ficou sem dupla na {room} e treinou por conta própria.",
  ],
  socialNight: [
    "Noite no café: {n} e {o} dividiram a última panqueca com régua.",
    "Encontro no café: {n} contou uma história e {o} riu antes do final.",
    "O café virou karaokê. {n} e {o} cantaram a mesma parte, cada uma num tom.",
    "Noite de jogos no café: {n} e {o} perderam juntas e saíram comemorando.",
    "No café, {o} desenhou na espuma da bebida de {n}. Era um gato. Ou uma nuvem.",
    "Noite no café: {n} e {o} planejaram um show inteiro nos guardanapos.",
  ],
  logWorkStart: "Começou a obra: {work} (−{cost}).",
  logWorkDone: "Obra pronta: {work}.",
  logStaffHired: "{name} entrou na equipe ({area}).",
  logStaffLeft: [
    "{name} saiu da equipe. A caneca ficou de lembrança.",
    "{name} saiu da equipe, com caixa na mão e abraço de todo mundo.",
  ],
  logSession: "Treino em grupo ({attr}): {line}",
};

const en: P2Copy = {
  workDone: {
    cafe: "The café is open! The whole building smells like bread.",
    "practice-dance": "The new dance room is open! Now {seats} can move in step.",
    "practice-vocal": "The new vocal room is open! Now {seats} can share a chorus.",
    "practice-rap": "The new rap room is open! Now it fits {seats}, each with her own rhyme.",
    dorm: "The new dorm is open! Hot water on the first try.",
    studio: "The studio is open! You can scream now without waking the neighborhood.",
  },
  staffUp: [
    "Staying pays off: {name} is now level {level}, for the same salary.",
    "{name} reached level {level}. There was cake, and not much is left.",
    "Level {level} for {name}! Same salary. Not the same pride.",
  ],
  noSeat: [
    "No spot or no company in the {room}: {name} practiced alone.",
    "Not everyone could get together in the {room}. {name} practiced alone.",
    "{name} had no partner in the {room} and practiced on her own.",
  ],
  socialNight: [
    "Café night: {n} and {o} split the last pancake with a ruler.",
    "Get-together at the café: {n} told a story and {o} laughed before the ending.",
    "The café turned into karaoke. {n} and {o} sang the same part in two different keys.",
    "Game night at the café: {n} and {o} lost together and left celebrating.",
    "At the café, {o} drew on the foam of {n}'s drink. It was a cat. Or a cloud.",
    "Café night: {n} and {o} planned a whole concert on napkins.",
  ],
  logWorkStart: "Work started: {work} (−{cost}).",
  logWorkDone: "Work finished: {work}.",
  logStaffHired: "{name} joined the team ({area}).",
  logStaffLeft: [
    "{name} left the team. The mug stayed behind as a keepsake.",
    "{name} left the team with a box in hand and a hug from everyone.",
  ],
  logSession: "Group practice ({attr}): {line}",
};

const fill = (text: string, vars: Vars) => text.replace(/\{(\w+)\}/g, (all, key: string) => String(vars[key] ?? all));
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** Always the same version for the same line. */
export function pick(list: readonly string[], line: P2Line): string {
  const seed = [line.key, line.day ?? "", ...Object.entries(line.vars ?? {}).sort(([a], [b]) => (a < b ? -1 : 1)).flat()].join("|");
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  // Mixes the bits before the remainder: names that look alike must not all get the same version.
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return list[((h ^ (h >>> 16)) >>> 0) % list.length];
}

const roomName = (locale: Locale, room: TeacherRole) => {
  const { rooms } = getCopy(locale);
  return { dance: rooms.practice, vocal: rooms.vocalRoom, rap: rooms.rapRoom }[room];
};

/** Name of a renovation on screen: each practice room has its own ("Sala de dança"), the rest is in facilities-copy. */
export function workName(locale: Locale, id: WorkId): string {
  const room = practiceRoom(id);
  return room ? roomName(locale, room) : getFacilitiesCopy(locale).renovations.rooms[id as "studio" | "dorm" | "cafe"].name;
}

const staffIdOf = (v: string) => (Object.keys(STAFF_CANDIDATES) as StaffId[]).find((id) => id === v || STAFF_CANDIDATES[id].name === v) ?? null;

/** The text of a P2 notice or log line, or null when the key (or an id inside it) is not known here. */
export function p2Text(locale: Locale, e: P2Line, money: (n: number) => string): string | null {
  const t = locale === "pt-BR" ? pt : en;
  const f = getFacilitiesCopy(locale);
  const v = e.vars ?? {};
  switch (e.key) {
    case "eventWorkDone":
    case "logWorkStart":
    case "logWorkDone": {
      const id = String(v.work) as WorkId;
      if (!Object.hasOwn(WORK, id)) return null;
      if (e.key === "eventWorkDone") return fill(t.workDone[id], { seats: ROOM_SEATS.after });
      return fill(t[e.key], { work: lowerFirst(workName(locale, id)), cost: money(Number(v.cost ?? WORK[id].cost)) });
    }
    case "eventHarmonyUp":
    case "eventHarmonyDown": {
      const level = f.harmony.levels[String(v.level) as HarmonyLevel];
      if (!level) return null;
      if (e.key === "eventHarmonyUp") return `${fill(f.harmony.levelUp, { level: level.name })} ${level.line}`;
      return fill(f.harmony.levelDown, { level: level.name });
    }
    case "eventStaffUp":
    case "logStaffHired":
    case "logStaffLeft": {
      const id = staffIdOf(String(v.name ?? ""));
      const name = id ? STAFF_CANDIDATES[id].name : String(v.name ?? "");
      if (e.key === "eventStaffUp") return fill(pick(t.staffUp, e), { name, level: v.level ?? "" });
      if (e.key === "logStaffLeft") return fill(pick(t.logStaffLeft, e), { name });
      return id ? fill(t.logStaffHired, { name, area: f.staff.roles[STAFF_CANDIDATES[id].role].area }) : null;
    }
    case "eventNoSeat": {
      const room = roomName(locale, String(v.room) as TeacherRole);
      return room ? fill(pick(t.noSeat, e), { name: v.name ?? "", room: lowerFirst(room) }) : null;
    }
    case "eventSocialNight":
      return fill(pick(t.socialNight, e), v);
    case "logSession": {
      const attr = String(v.attr) as Attr;
      const lines = f.group.lines[attr];
      return lines ? fill(t.logSession, { attr: getCopy(locale).attrs[attr], line: fill(pick(lines, e), v) }) : null;
    }
    default:
      return null;
  }
}
