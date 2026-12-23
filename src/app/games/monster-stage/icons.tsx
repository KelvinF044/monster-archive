import type { ReactNode, SVGProps } from "react";

import type { Attr } from "./engine";

/**
 * Monster Stage icon set: original line icons drawn for this game, used instead of emojis.
 *
 * - 24×24 grid, rounded caps and joins, 1.75 stroke (matches the clean line art of the portraits).
 * - Colour comes from `currentColor`, so `text-*` classes work; `color` overrides it.
 * - `duo` (on by default) adds a soft fill at 20% for a "game UI" look; turn it off for very small sizes.
 * - Decorative by default (aria-hidden). Pass `title` when the icon is the only label of a control.
 * - No text inside the drawings, so they work in Portuguese and English.
 */

export type IconProps = Omit<SVGProps<SVGSVGElement>, "color" | "children"> & {
  /** Width and height in px (number) or any CSS length. Default 24. */
  size?: number | string;
  /** Any CSS colour. Default `currentColor`. */
  color?: string;
  /** Stroke width in grid units. Default 1.75. */
  strokeWidth?: number;
  /** Accessible name. Without it the icon is hidden from screen readers. */
  title?: string;
  /** Soft secondary fill. Default true. */
  duo?: boolean;
};

export type IconComponent = ((props: IconProps) => ReactNode) & { displayName?: string };

/** Four-point sparkle (the game's recurring "star quality" motif), as a path. */
export function sparklePath(cx: number, cy: number, s: number, k = 0.2) {
  const tips: [number, number][] = [[cx, cy - s], [cx + s, cy], [cx, cy + s], [cx - s, cy]];
  const n = (v: number) => Number(v.toFixed(2));
  let d = `M${n(tips[0][0])} ${n(tips[0][1])}`;
  tips.forEach((a, i) => {
    const b = tips[(i + 1) % 4];
    const qx = cx + k * (a[0] - cx + (b[0] - cx));
    const qy = cy + k * (a[1] - cy + (b[1] - cy));
    d += `Q${n(qx)} ${n(qy)} ${n(b[0])} ${n(b[1])}`;
  });
  return `${d}Z`;
}

const SOLID = { fill: "currentColor", stroke: "none" } as const;
const TONE = { fill: "currentColor", fillOpacity: 0.2, stroke: "none" } as const;

function makeIcon(displayName: string, draw: (duo: boolean) => ReactNode): IconComponent {
  function Icon({ size = 24, color = "currentColor", strokeWidth = 1.75, title, duo = true, ...rest }: IconProps) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        color={color}
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        role={title ? "img" : undefined}
        aria-hidden={title ? undefined : true}
        focusable="false"
        {...rest}
      >
        {title ? <title>{title}</title> : null}
        {draw(duo)}
      </svg>
    );
  }
  Icon.displayName = displayName;
  return Icon;
}

/* ------------------------------------------------------------------ */
/* Tabs                                                                */
/* ------------------------------------------------------------------ */

/** Trainees: two girls side by side, with a small sparkle. */
export const IconTrainees = makeIcon("IconTrainees", (duo) => (
  <>
    {duo ? <circle cx="9" cy="8.4" r="3.3" {...TONE} /> : null}
    <circle cx="9" cy="8.4" r="3.3" />
    <path d="M2.75 20v-.75a6.25 6.25 0 0 1 12.5 0V20" />
    <circle cx="16.4" cy="8.9" r="2.6" />
    <path d="M15 13.95a4.7 4.7 0 0 1 6.25 4.45V20" />
    <path d={sparklePath(20.3, 3.6, 1.7)} {...SOLID} />
  </>
));

/** Jobs: briefcase. */
export const IconJobs = makeIcon("IconJobs", (duo) => (
  <>
    {duo ? <path d="M3 12.5h18v5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5Z" {...TONE} /> : null}
    <rect x="3" y="7.5" width="18" height="12.5" rx="2.5" />
    <path d="M9 7.5V5.8A1.8 1.8 0 0 1 10.8 4h2.4A1.8 1.8 0 0 1 15 5.8v1.7" />
    <path d="M3 12.5h7.2M13.8 12.5H21" />
    <rect x="10.2" y="11" width="3.6" height="3" rx="0.9" />
  </>
));

/** Agency: the building with a lit sign (star) on the roof. */
export const IconAgency = makeIcon("IconAgency", (duo) => (
  <>
    {duo ? <rect x="5" y="9" width="14" height="11.5" {...TONE} /> : null}
    <rect x="6.5" y="2.75" width="11" height="4.5" rx="1.2" />
    <path d={sparklePath(12, 5, 1.3)} {...SOLID} />
    <path d="M12 7.25V9" />
    <path d="M5 20.5V9h14v11.5" />
    <path d="M3 20.5h18" />
    <path d="M10.3 20.5v-4.3h3.4v4.3" />
    <path d="M7.6 12.2h1.6M11.2 12.2h1.6M14.8 12.2h1.6" />
  </>
));

/** Auditions: a stage light finding a star on the floor. */
export const IconAuditions = makeIcon("IconAuditions", (duo) => (
  <>
    {duo ? <path d="M10.2 6.7 21 13.4c-.9 3.8-3.9 6.9-7.6 7.6L6.7 10.2Z" {...TONE} /> : null}
    <path d="M3 3 4.6 4.6" />
    <path d="M4.1 7.6 7.6 4.1l2.6 2.6-3.5 3.5Z" />
    <path d="M10.2 6.7 21 13.4M6.7 10.2l6.7 10.8" />
    <path d="M13.4 21c3.7-.7 6.7-3.8 7.6-7.6" />
    <path d={sparklePath(15.6, 15.4, 2.6)} {...SOLID} />
  </>
));

/** Goals: target with an arrow in the centre. */
export const IconGoals = makeIcon("IconGoals", (duo) => (
  <>
    {duo ? <circle cx="11" cy="13" r="4.4" {...TONE} /> : null}
    <circle cx="11" cy="13" r="8" />
    <circle cx="11" cy="13" r="4.4" />
    <circle cx="11" cy="13" r="1.3" {...SOLID} />
    <path d="M11 13 19 5" />
    <path d="M17 3.5V7h3.5" />
  </>
));

/* ------------------------------------------------------------------ */
/* Skills (training activities)                                        */
/* ------------------------------------------------------------------ */

/** Vocal: stage microphone. */
export const IconVocal = makeIcon("IconVocal", (duo) => (
  <>
    {duo ? <path d="M9 8.2V5.75a3 3 0 0 1 6 0V8.2Z" {...TONE} /> : null}
    <rect x="9" y="2.75" width="6" height="10.5" rx="3" />
    <path d="M9 8.2h6" />
    <path d="M5.75 10.75a6.25 6.25 0 0 0 12.5 0" />
    <path d="M12 17v4M8.75 21h6.5" />
  </>
));

/** Dance: a dancer mid-move, with motion marks. */
export const IconDance = makeIcon("IconDance", (duo) => (
  <>
    {duo ? <circle cx="14.6" cy="4.4" r="2.1" {...TONE} /> : null}
    <circle cx="14.6" cy="4.4" r="2.1" />
    <path d="M13.6 8 11.8 13.2" />
    <path d="M7.6 4.6 9.8 7.6l3.8.6 3.4 2 2.8-1.2" />
    <path d="m11.8 13.2 3.6 2.6-.9 4.9" />
    <path d="m11.8 13.2-2.5 3.6-3.6 1.4" />
    <path d="M4 10.4c-.8.9-.8 2.2 0 3.1" />
  </>
));

/** Rap: studio headphones. */
export const IconRap = makeIcon("IconRap", (duo) => (
  <>
    {duo ? (
      <>
        <rect x="3" y="13.5" width="4.5" height="7" rx="2" {...TONE} />
        <rect x="16.5" y="13.5" width="4.5" height="7" rx="2" {...TONE} />
      </>
    ) : null}
    <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
    <rect x="3" y="13.5" width="4.5" height="7" rx="2" />
    <rect x="16.5" y="13.5" width="4.5" height="7" rx="2" />
  </>
));

/** Visual: photo camera. */
export const IconVisual = makeIcon("IconVisual", (duo) => (
  <>
    {duo ? <circle cx="12" cy="13.4" r="3.6" {...TONE} /> : null}
    <path d="M3 9.5A2.5 2.5 0 0 1 5.5 7h2l1.4-2.1a1 1 0 0 1 .83-.45h4.54a1 1 0 0 1 .83.45L16.5 7h2A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5Z" />
    <circle cx="12" cy="13.4" r="3.6" />
    <circle cx="17.7" cy="10" r="0.95" {...SOLID} />
  </>
));

/** Charisma: sparkles. */
export const IconCharisma = makeIcon("IconCharisma", (duo) => (
  <>
    {duo ? <path d={sparklePath(10, 13.5, 7.2)} {...TONE} /> : null}
    <path d={sparklePath(10, 13.5, 7.2)} />
    <path d={sparklePath(18, 5.2, 2.9)} {...SOLID} />
    <circle cx="19.2" cy="14.6" r="1" {...SOLID} />
  </>
));

/** Variety: laughing face. */
export const IconVariety = makeIcon("IconVariety", (duo) => (
  <>
    {duo ? <path d="M7.8 13.3h8.4a4.2 4.2 0 0 1-8.4 0Z" {...TONE} /> : null}
    <circle cx="12" cy="12" r="9" />
    <path d="m7.6 10.2 1.5-1.5 1.5 1.5M13.4 10.2l1.5-1.5 1.5 1.5" />
    <path d="M7.8 13.3h8.4a4.2 4.2 0 0 1-8.4 0Z" />
  </>
));

/** Rest: crescent moon and a small "z". */
export const IconRest = makeIcon("IconRest", (duo) => (
  <>
    {duo ? <path d="M19.5 14.6A8.2 8.2 0 1 1 9.4 4.5a6.4 6.4 0 0 0 10.1 10.1Z" {...TONE} /> : null}
    <path d="M19.5 14.6A8.2 8.2 0 1 1 9.4 4.5a6.4 6.4 0 0 0 10.1 10.1Z" />
    <path d="M15 3h3.6L15 7.4h3.6" />
  </>
));

/* ------------------------------------------------------------------ */
/* Resources                                                           */
/* ------------------------------------------------------------------ */

/** Money: a coin with the won sign drawn in strokes (not a font character). */
export const IconMoney = makeIcon("IconMoney", (duo) => (
  <>
    {duo ? <circle cx="12" cy="12" r="9" {...TONE} /> : null}
    <circle cx="12" cy="12" r="9" />
    <path d="m7.6 8.3 1.7 7.4 2.7-5.6 2.7 5.6 1.7-7.4" />
    <path d="M6.6 12h10.8" />
  </>
));

/** Fame: five-point star. */
export const IconFame = makeIcon("IconFame", (duo) => (
  <>
    {duo ? <path d="M12 3.5 14.53 9.32 20.84 9.93 16.09 14.13 17.47 20.32 12 17.1 6.53 20.32 7.91 14.13 3.16 9.93 9.47 9.32Z" {...TONE} /> : null}
    <path d="M12 3.5 14.53 9.32 20.84 9.93 16.09 14.13 17.47 20.32 12 17.1 6.53 20.32 7.91 14.13 3.16 9.93 9.47 9.32Z" />
  </>
));

/** Fans: a big heart and a small one. */
export const IconFans = makeIcon("IconFans", (duo) => (
  <>
    {duo ? <path d="M10.5 20.5S3 16.2 3 11.2a3.9 3.9 0 0 1 7.5-1.9 3.9 3.9 0 0 1 7.5 1.9c0 5-7.5 9.3-7.5 9.3Z" {...TONE} /> : null}
    <path d="M10.5 20.5S3 16.2 3 11.2a3.9 3.9 0 0 1 7.5-1.9 3.9 3.9 0 0 1 7.5 1.9c0 5-7.5 9.3-7.5 9.3Z" />
    <path d="M18.6 8.2s-3-1.6-3-3.6a1.55 1.55 0 0 1 3-.75 1.55 1.55 0 0 1 3 .75c0 2-3 3.6-3 3.6Z" {...SOLID} />
  </>
));

/** Energy: lightning bolt (trainee energy meter). */
export const IconEnergy = makeIcon("IconEnergy", (duo) => (
  <>
    {duo ? <path d="M13.2 2.8 5.6 13.4h5.6l-1 7.8 7.6-10.6h-5.6Z" {...TONE} /> : null}
    <path d="M13.2 2.8 5.6 13.4h5.6l-1 7.8 7.6-10.6h-5.6Z" />
  </>
));

/** Mood: smiling face (trainee mood meter). */
export const IconMood = makeIcon("IconMood", (duo) => (
  <>
    {duo ? <circle cx="12" cy="12" r="9" {...TONE} /> : null}
    <circle cx="12" cy="12" r="9" />
    <circle cx="9" cy="10" r="1.1" {...SOLID} />
    <circle cx="15" cy="10" r="1.1" {...SOLID} />
    <path d="M8.3 14.2a4.3 4.3 0 0 0 7.4 0" />
  </>
));

/* ------------------------------------------------------------------ */
/* Sound                                                               */
/* ------------------------------------------------------------------ */

const SPEAKER = "M3.5 9.6a1 1 0 0 1 1-1h2.9l4.1-3.6a.6.6 0 0 1 1 .45v13.1a.6.6 0 0 1-1 .45l-4.1-3.6H4.5a1 1 0 0 1-1-1Z";

/** Sound on: speaker with waves. */
export const IconSoundOn = makeIcon("IconSoundOn", (duo) => (
  <>
    {duo ? <path d={SPEAKER} {...TONE} /> : null}
    <path d={SPEAKER} />
    <path d="M15.8 9a4.2 4.2 0 0 1 0 6M18.4 6.4a8 8 0 0 1 0 11.2" />
  </>
));

/** Sound off: speaker with a cross. */
export const IconSoundOff = makeIcon("IconSoundOff", (duo) => (
  <>
    {duo ? <path d={SPEAKER} {...TONE} /> : null}
    <path d={SPEAKER} />
    <path d="m16 9.5 5 5M21 9.5l-5 5" />
  </>
));

/* ------------------------------------------------------------------ */
/* Interface (Etapa R2)                                                */
/* ------------------------------------------------------------------ */

/** Settings: gear. */
export const IconSettings = makeIcon("IconSettings", (duo) => (
  <>
    {duo ? <circle cx="12" cy="12" r="3" {...TONE} /> : null}
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8" />
    <circle cx="12" cy="12" r="6.6" />
  </>
));

/** Help: question mark in a circle. */
export const IconHelp = makeIcon("IconHelp", (duo) => (
  <>
    {duo ? <circle cx="12" cy="12" r="9" {...TONE} /> : null}
    <circle cx="12" cy="12" r="9" />
    <path d="M9.4 9.4a2.7 2.7 0 1 1 3.9 2.4c-.9.5-1.3 1-1.3 2" />
    <circle cx="12" cy="16.9" r="0.9" {...SOLID} />
  </>
));

/** Lock (locked rooms). */
export const IconLock = makeIcon("IconLock", (duo) => (
  <>
    {duo ? <rect x="5" y="10.5" width="14" height="10" rx="2.5" {...TONE} /> : null}
    <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
    <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    <circle cx="12" cy="15.5" r="1.2" {...SOLID} />
  </>
));

/** Bell (popups on) and bell with a slash (popups off). */
const BELL = "M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15ZM10 20.5a2 2 0 0 0 4 0";
export const IconBell = makeIcon("IconBell", (duo) => (
  <>
    {duo ? <path d={BELL} {...TONE} /> : null}
    <path d={BELL} />
  </>
));
export const IconBellOff = makeIcon("IconBellOff", (duo) => (
  <>
    {duo ? <path d={BELL} {...TONE} /> : null}
    <path d={BELL} />
    <path d="m4 4 16 16" />
  </>
));

/** Save: floppy-like card with a tab. */
export const IconSave = makeIcon("IconSave", (duo) => (
  <>
    {duo ? <path d="M5 4h11l3 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" {...TONE} /> : null}
    <path d="M5 4h11l3 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
    <path d="M7.5 4v5h7V4M7.5 20v-6h9v6" />
  </>
));

/** Van (away on a job). */
export const IconVan = makeIcon("IconVan", (duo) => (
  <>
    {duo ? <path d="M2.5 16V8.5a1.5 1.5 0 0 1 1.5-1.5h9v9Z" {...TONE} /> : null}
    <path d="M2.5 16V8.5A1.5 1.5 0 0 1 4 7h9v9M13 10h4.2l3.3 3.4V16H13" />
    <circle cx="7" cy="17" r="1.8" />
    <circle cx="17" cy="17" r="1.8" />
  </>
));

/* ------------------------------------------------------------------ */
/* Moments of impact (R3): dialogs, results, buttons                   */
/* ------------------------------------------------------------------ */

/** Close: a cross. */
export const IconClose = makeIcon("IconClose", () => <path d="m6 6 12 12M18 6 6 18" />);

/** Check mark. */
export const IconCheck = makeIcon("IconCheck", () => <path d="m5 12.5 4.5 4.5L19 7.5" />);

/** Trophy (best of the month). */
export const IconTrophy = makeIcon("IconTrophy", (duo) => (
  <>
    {duo ? <path d="M7 4h10v5a5 5 0 0 1-10 0Z" {...TONE} /> : null}
    <path d="M7 4h10v5a5 5 0 0 1-10 0ZM7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5M12 14v3.5M8.5 20.5h7M9.5 17.5h5" />
  </>
));

/** Flame (drive after a hard result). */
export const IconFlame = makeIcon("IconFlame", (duo) => (
  <>
    {duo ? <path d="M12 3c.5 3.2 5.5 5.6 5.5 10.4a5.5 5.5 0 0 1-11 0c0-2 1-3.4 2-4.4.2 1.3.8 2 1.6 2.2C10 8.4 10.6 5.4 12 3Z" {...TONE} /> : null}
    <path d="M12 3c.5 3.2 5.5 5.6 5.5 10.4a5.5 5.5 0 0 1-11 0c0-2 1-3.4 2-4.4.2 1.3.8 2 1.6 2.2C10 8.4 10.6 5.4 12 3Z" />
  </>
));

/** Clipboard (teacher tip). */
export const IconClipboard = makeIcon("IconClipboard", (duo) => (
  <>
    {duo ? <rect x="5" y="4.5" width="14" height="16" rx="2.2" {...TONE} /> : null}
    <rect x="5" y="4.5" width="14" height="16" rx="2.2" />
    <path d="M9 4.5V3.8a.8.8 0 0 1 .8-.8h4.4a.8.8 0 0 1 .8.8v.7M8.5 10h7M8.5 13.5h7M8.5 17h4" />
  </>
));

/** Copy: two sheets. */
export const IconCopy = makeIcon("IconCopy", (duo) => (
  <>
    {duo ? <rect x="8.5" y="8.5" width="11" height="11" rx="2" {...TONE} /> : null}
    <rect x="8.5" y="8.5" width="11" height="11" rx="2" />
    <path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" />
  </>
));

/** Download: arrow into a tray. */
export const IconDownload = makeIcon("IconDownload", () => <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14" />);

/** Open file: folder. */
export const IconFolder = makeIcon("IconFolder", (duo) => (
  <>
    {duo ? <path d="M3 7.5a2 2 0 0 1 2-2h4l2 2.2h8a2 2 0 0 1 2 2V17.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" {...TONE} /> : null}
    <path d="M3 7.5a2 2 0 0 1 2-2h4l2 2.2h8a2 2 0 0 1 2 2V17.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
  </>
));

/** Sparkle (bonus, star quality). */
export const IconSparkle = makeIcon("IconSparkle", (duo) => (
  <>
    {duo ? <path d={sparklePath(12, 12, 9)} {...TONE} /> : null}
    <path d={sparklePath(12, 12, 9)} />
  </>
));

/** Microphone (showcase). */
export const IconMic = makeIcon("IconMic", (duo) => (
  <>
    {duo ? <rect x="9" y="3" width="6" height="11" rx="3" {...TONE} /> : null}
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M8.5 21h7" />
  </>
));

/** Graduation cap (tutorial replay). */
export const IconCap = makeIcon("IconCap", (duo) => (
  <>
    {duo ? <path d="M2.5 9.5 12 5l9.5 4.5L12 14Z" {...TONE} /> : null}
    <path d="M2.5 9.5 12 5l9.5 4.5L12 14ZM6.5 11.7V16c0 1.4 2.5 2.7 5.5 2.7s5.5-1.3 5.5-2.7v-4.3M21.5 9.5V15" />
  </>
));

/** Skip: fast-forward triangles. */
export const IconSkip = makeIcon("IconSkip", (duo) => (
  <>
    {duo ? <path d="M4 6v12l8-6ZM12 6v12l8-6Z" {...TONE} /> : null}
    <path d="M4 6v12l8-6ZM12 6v12l8-6Z" />
  </>
));

/** Fire-and-forget loan installment: a calendar with a coin dot. */
export const IconCalendar = makeIcon("IconCalendar", (duo) => (
  <>
    {duo ? <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" {...TONE} /> : null}
    <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
    <circle cx="12" cy="15" r="1.6" {...SOLID} />
  </>
));

/* ------------------------------------------------------------------ */
/* Routine and building (package P2)                                   */
/* ------------------------------------------------------------------ */

/** Works: a hammer. */
export const IconHammer = makeIcon("IconHammer", (duo) => (
  <>
    {duo ? <path d="M9.5 3.6h6.8l3.2 3.6v2.6h-10Z" {...TONE} /> : null}
    <path d="M9.5 9.8V3.6h6.8l3.2 3.6v2.6ZM9.5 5.2H6.2L4.5 6.7l1.7 1.5h3.3" />
    <path d="M12.7 9.8h3.4v9a1.7 1.7 0 0 1-3.4 0Z" />
  </>
));

/** A pair that clicks: one heart. */
export const IconHeart = makeIcon("IconHeart", (duo) => (
  <>
    {duo ? <path d="M12 20S4 15.4 4 9.9A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 8 1.9C20 15.4 12 20 12 20Z" {...TONE} /> : null}
    <path d="M12 20S4 15.4 4 9.9A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 8 1.9C20 15.4 12 20 12 20Z" />
  </>
));

/** A pair that clashes: a comic-book scribble, never a fight. */
export const IconScribble = makeIcon("IconScribble", () => <path d="M4 14.5c2.5-7 5.5-9.5 7-7.5s-3.5 9-1.2 9.8S15.5 7 17.8 8s-1.5 7.5.4 8.2S20.6 14 21 12.6" />);

/** Producer: three faders. */
export const IconFaders = makeIcon("IconFaders", (duo) => (
  <>
    {duo ? <rect x="3.5" y="4" width="17" height="16" rx="2.5" {...TONE} /> : null}
    <path d="M7 4.5v15M12 4.5v15M17 4.5v15" />
    <path d="M5 14.5h4M10 8.5h4M15 12.5h4" strokeWidth="3.2" />
  </>
));

/** Stylist: a hanger with a star. */
export const IconHanger = makeIcon("IconHanger", (duo) => (
  <>
    {duo ? <path d="M12 10 3.5 16.7c-.9.8-.4 2.3.9 2.3h15.2c1.3 0 1.8-1.5.9-2.3Z" {...TONE} /> : null}
    <path d="M12 10V8.7c0-1 2-1.3 2-3a2.1 2.1 0 0 0-4.2 0" />
    <path d="M12 10 3.5 16.7c-.9.8-.4 2.3.9 2.3h15.2c1.3 0 1.8-1.5.9-2.3Z" />
  </>
));

/** Social media: a phone with a heart. */
export const IconPhone = makeIcon("IconPhone", (duo) => (
  <>
    {duo ? <rect x="6" y="2.75" width="12" height="18.5" rx="2.6" {...TONE} /> : null}
    <rect x="6" y="2.75" width="12" height="18.5" rx="2.6" />
    <path d="M12 14.2s-3-1.7-3-3.7a1.55 1.55 0 0 1 3-.7 1.55 1.55 0 0 1 3 .7c0 2-3 3.7-3 3.7Z" {...SOLID} />
    <path d="M10.8 18.3h2.4" />
  </>
));

/** Choreographer: a whistle. */
export const IconWhistle = makeIcon("IconWhistle", (duo) => (
  <>
    {duo ? <circle cx="9" cy="14" r="5.5" {...TONE} /> : null}
    <path d="M9 8.5h11.5v4.2l-6.1 1.5A5.5 5.5 0 1 1 9 8.5Z" />
    <circle cx="9" cy="14" r="1.7" />
    <path d="M12.5 5.5V3.2M16 5.5l1.2-2M9 5.5 8 3.7" />
  </>
));

/** Class: a small blackboard. */
export const IconBoard = makeIcon("IconBoard", (duo) => (
  <>
    {duo ? <rect x="3.5" y="4" width="17" height="11.5" rx="1.8" {...TONE} /> : null}
    <rect x="3.5" y="4" width="17" height="11.5" rx="1.8" />
    <path d="M9 15.5 7.5 20M15 15.5l1.5 4.5M7.5 8.3h5M7.5 11.3h8.5" />
  </>
));

/** A place to stand in a room. */
export const IconSpot = makeIcon("IconSpot", (duo) => (
  <>
    {duo ? <path d="M7.5 13.5h9l1 7h-11Z" {...TONE} /> : null}
    <circle cx="12" cy="6.5" r="3" />
    <path d="M6.8 18.5v-2.3a5.2 5.2 0 0 1 10.4 0v2.3" />
    <path d="M4 21h16" />
  </>
));

/* ------------------------------------------------------------------ */
/* Lookup tables (same keys as the game's emoji maps)                  */
/* ------------------------------------------------------------------ */

export type TabIconKey = "trainees" | "jobs" | "agency" | "auditions" | "goals";

/** Replaces TAB_ICON (👥💼🏢🎤🎯). */
export const TAB_ICONS: Record<TabIconKey, IconComponent> = {
  trainees: IconTrainees, jobs: IconJobs, agency: IconAgency, auditions: IconAuditions, goals: IconGoals,
};

/** Replaces ATTR_ICON (building) and the attribute part of ACT_ICON. */
export const ATTR_ICONS: Record<Attr, IconComponent> = {
  vocal: IconVocal, dance: IconDance, rap: IconRap, visual: IconVisual, charisma: IconCharisma, variety: IconVariety,
};

/** Replaces ACT_ICON (💤🎤💃🎧📸✨😂). */
export const ACTIVITY_ICONS: Record<Attr | "rest", IconComponent> = { rest: IconRest, ...ATTR_ICONS };

/** Replaces the top bar glyphs (₩ ★ ♥ 👥). */
export const RESOURCE_ICONS = { money: IconMoney, fame: IconFame, fans: IconFans, members: IconTrainees } as const;

/** Every icon with a short id, for the lab page and docs. */
export const ALL_ICONS: { id: string; Icon: IconComponent }[] = [
  { id: "trainees", Icon: IconTrainees },
  { id: "jobs", Icon: IconJobs },
  { id: "agency", Icon: IconAgency },
  { id: "auditions", Icon: IconAuditions },
  { id: "goals", Icon: IconGoals },
  { id: "vocal", Icon: IconVocal },
  { id: "dance", Icon: IconDance },
  { id: "rap", Icon: IconRap },
  { id: "visual", Icon: IconVisual },
  { id: "charisma", Icon: IconCharisma },
  { id: "variety", Icon: IconVariety },
  { id: "rest", Icon: IconRest },
  { id: "money", Icon: IconMoney },
  { id: "fame", Icon: IconFame },
  { id: "fans", Icon: IconFans },
  { id: "energy", Icon: IconEnergy },
  { id: "mood", Icon: IconMood },
  { id: "soundOn", Icon: IconSoundOn },
  { id: "soundOff", Icon: IconSoundOff },
  { id: "settings", Icon: IconSettings },
  { id: "help", Icon: IconHelp },
  { id: "lock", Icon: IconLock },
  { id: "bell", Icon: IconBell },
  { id: "bellOff", Icon: IconBellOff },
  { id: "save", Icon: IconSave },
  { id: "van", Icon: IconVan },
  { id: "close", Icon: IconClose },
  { id: "check", Icon: IconCheck },
  { id: "trophy", Icon: IconTrophy },
  { id: "flame", Icon: IconFlame },
  { id: "clipboard", Icon: IconClipboard },
  { id: "copy", Icon: IconCopy },
  { id: "download", Icon: IconDownload },
  { id: "folder", Icon: IconFolder },
  { id: "sparkle", Icon: IconSparkle },
  { id: "mic", Icon: IconMic },
  { id: "cap", Icon: IconCap },
  { id: "skip", Icon: IconSkip },
  { id: "calendar", Icon: IconCalendar },
  { id: "hammer", Icon: IconHammer },
  { id: "heart", Icon: IconHeart },
  { id: "scribble", Icon: IconScribble },
  { id: "faders", Icon: IconFaders },
  { id: "hanger", Icon: IconHanger },
  { id: "phone", Icon: IconPhone },
  { id: "whistle", Icon: IconWhistle },
  { id: "board", Icon: IconBoard },
  { id: "spot", Icon: IconSpot },
];
