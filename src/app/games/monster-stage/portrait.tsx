import type { Look } from "./engine";

/**
 * Original 2D portrait drawn from combinable parts (skin, hair colour and style, bangs, eyes,
 * outfit, accessory). Every trainee gets her own mix, so no two audition rounds look alike.
 */

export const SKIN = ["#fde3d0", "#f6d1b5", "#eebf9c", "#d9a27c", "#b97c58"];
export const SKIN_SHADE = ["#f2c7ad", "#e8b493", "#dba37f", "#c3865f", "#9e6544"];
export const HAIR = ["#1c1820", "#3a2a24", "#6b4630", "#a8714a", "#e7c27d", "#f1e3c8", "#7d4ca8", "#d75a8e", "#3f6fb5", "#c2343c"];
export const HAIR_LIGHT = ["#3b3442", "#5b4339", "#8c6346", "#c99167", "#f6dca1", "#fffaf0", "#a678cc", "#f08ab3", "#6c97d6", "#e2616a"];
const EYES = ["#3a2618", "#5b3a1f", "#2f4f7a", "#3e6b45", "#7a3a66", "#8a5a2a"];
export const OUTFIT = ["#8b5cf6", "#ff2e88", "#111827", "#f4f4f5", "#22c55e", "#0ea5e9", "#f59e0b", "#ef4444"];
export const OUTFIT_TRIM = ["#c4b5fd", "#ff9cc8", "#4b5563", "#a1a1aa", "#86efac", "#7dd3fc", "#fcd34d", "#fca5a5"];

type Props = { look: Look; size?: number; className?: string; title?: string };

export default function Portrait({ look, size = 96, className, title }: Props) {
  const skin = SKIN[look.skin % SKIN.length];
  const shade = SKIN_SHADE[look.skin % SKIN_SHADE.length];
  const hair = HAIR[look.hair % HAIR.length];
  const hairLight = HAIR_LIGHT[look.hair % HAIR_LIGHT.length];
  const eye = EYES[look.eyes % EYES.length];
  const outfit = OUTFIT[look.outfit % OUTFIT.length];
  const trim = OUTFIT_TRIM[look.outfit % OUTFIT_TRIM.length];

  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={className} role="img" aria-label={title}>
      {title ? <title>{title}</title> : null}
      <HairBack style={look.hairStyle} color={hair} />
      {/* Neck and shoulders */}
      <path d="M52 78 L52 92 Q60 97 68 92 L68 78 Z" fill={shade} />
      <path d="M20 120 Q22 98 44 92 L60 100 L76 92 Q98 98 100 120 Z" fill={outfit} />
      <path d="M44 92 L60 104 L76 92" fill="none" stroke={trim} strokeWidth="3" strokeLinejoin="round" />
      {/* Face */}
      <path d="M36 50 Q36 84 60 88 Q84 84 84 50 Q84 28 60 28 Q36 28 36 50 Z" fill={skin} />
      <ellipse cx="35.5" cy="58" rx="3.5" ry="6" fill={skin} />
      <ellipse cx="84.5" cy="58" rx="3.5" ry="6" fill={skin} />
      {/* Eyes */}
      <Eye cx={49} color={eye} />
      <Eye cx={71} color={eye} mirror />
      {/* Brows */}
      <path d="M43 49 Q49 46 55 48.5" stroke={hair} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M65 48.5 Q71 46 77 49" stroke={hair} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      {/* Blush, nose, mouth */}
      <ellipse cx="45" cy="70" rx="5" ry="2.4" fill="#ff8fab" opacity="0.35" />
      <ellipse cx="75" cy="70" rx="5" ry="2.4" fill="#ff8fab" opacity="0.35" />
      <path d="M60 66 L59 69" stroke={shade} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M55 75 Q60 79 65 75" stroke="#c4566e" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <HairFront bangs={look.bangs} style={look.hairStyle} color={hair} light={hairLight} />
      <Accessory kind={look.accessory} />
    </svg>
  );
}

function Eye({ cx, color, mirror }: { cx: number; color: string; mirror?: boolean }) {
  const flip = mirror ? `translate(${cx * 2} 0) scale(-1 1)` : undefined;
  return (
    <g transform={flip}>
      <path d={`M${cx - 7} 58 Q${cx} 50 ${cx + 7} 57`} stroke="#1f1a24" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <ellipse cx={cx} cy="60" rx="5.2" ry="6.2" fill="#fff" />
      <ellipse cx={cx} cy="60.6" rx="4.4" ry="5.6" fill={color} />
      <ellipse cx={cx} cy="61.5" rx="2.2" ry="3" fill="#120e16" />
      <circle cx={cx - 1.8} cy="58" r="1.6" fill="#fff" />
      <circle cx={cx + 1.6} cy="63.4" r="0.8" fill="#fff" opacity="0.8" />
    </g>
  );
}

function HairBack({ style, color }: { style: number; color: string }) {
  switch (style % 5) {
    case 0: // long straight
      return <path d="M30 50 Q28 22 60 20 Q92 22 90 50 L94 112 Q60 118 26 112 Z" fill={color} />;
    case 1: // bob
      return <path d="M30 52 Q28 22 60 20 Q92 22 90 52 L90 80 Q60 86 30 80 Z" fill={color} />;
    case 2: // high ponytail
      return (
        <g fill={color}>
          <path d="M32 52 Q30 22 60 20 Q90 22 88 52 L86 66 L34 66 Z" />
          <path d="M80 26 Q104 24 102 60 Q100 84 92 96 Q96 70 86 44 Z" />
        </g>
      );
    case 3: // twin tails
      return (
        <g fill={color}>
          <path d="M32 52 Q30 22 60 20 Q90 22 88 52 L86 66 L34 66 Z" />
          <path d="M34 40 Q12 46 14 78 Q16 98 24 106 Q22 80 34 58 Z" />
          <path d="M86 40 Q108 46 106 78 Q104 98 96 106 Q98 80 86 58 Z" />
        </g>
      );
    default: // wavy medium
      return <path d="M30 50 Q28 22 60 20 Q92 22 90 50 Q96 70 90 92 Q60 100 30 92 Q24 70 30 50 Z" fill={color} />;
  }
}

function HairFront({ bangs, style, color, light }: { bangs: number; style: number; color: string; light: string }) {
  const fringe = [
    // straight full bangs
    "M34 50 Q34 24 60 24 Q86 24 86 50 L80 46 L74 51 L68 45 L60 51 L52 45 L46 51 L40 46 Z",
    // side swept
    "M34 54 Q32 24 60 24 Q88 24 86 52 Q76 38 58 42 Q46 44 34 54 Z",
    // curtain bangs
    "M34 56 Q32 24 60 24 Q88 24 86 56 Q82 40 62 36 L60 44 L58 36 Q38 40 34 56 Z",
    // wispy
    "M34 52 Q34 24 60 24 Q86 24 86 52 L82 44 L77 52 L71 42 L65 50 L60 41 L55 50 L49 42 L43 52 L38 44 Z",
  ][bangs % 4];
  return (
    <g>
      <path d={fringe} fill={color} />
      <path d="M44 30 Q56 25 70 29" stroke={light} strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.8" />
      {style % 5 === 0 || style % 5 === 4 ? (
        <g fill={color}>
          <path d="M34 50 Q30 70 34 92 L40 90 Q36 70 38 52 Z" />
          <path d="M86 50 Q90 70 86 92 L80 90 Q84 70 82 52 Z" />
        </g>
      ) : null}
    </g>
  );
}

function Accessory({ kind }: { kind: number }) {
  switch (kind % 6) {
    case 1:
      return <path d="M74 30 l6 -4 l2 7 l-6 3 Z M80 26 l6 4 l-5 5 Z" fill="#ff2e88" />;
    case 2:
      return (
        <g fill="#fcd34d">
          <circle cx="35" cy="66" r="1.8" />
          <circle cx="85" cy="66" r="1.8" />
        </g>
      );
    case 3:
      return <rect x="70" y="32" width="12" height="3" rx="1.5" fill="#c4b5fd" transform="rotate(-20 76 33)" />;
    case 4:
      return <path d="M42 26 Q60 16 78 26" stroke="#8b5cf6" strokeWidth="3.4" fill="none" strokeLinecap="round" />;
    default:
      return null;
  }
}

/** Fixed look for the mentor character (former singer, now the agency's adviser). */
export const MENTOR_LOOK: Look = { skin: 1, hair: 0, hairStyle: 4, bangs: 1, eyes: 1, outfit: 2, accessory: 2 };
