import type { ReactNode } from "react";

import { STAFF_CANDIDATES, type StaffId } from "../content/facilities-copy";
import { ROLE_LOOK } from "./look";

/** People whose painted portrait is in public/games/monster-stage/staff/<id>.webp. The others keep the drawing below. */
export const STAFF_ART: StaffId[] = [
  "tak-eunbyul", "kwak-junseong", "noh-haejin", "gil-dongpil", "heo-miran", "ham-jiwook", "do-yeram", "wi-danbi",
];
/** The same people without a background (staff/<id>-cut.webp), to stand inside the building. */
export const STAFF_CUTOUTS: StaffId[] = STAFF_ART;
const artOf = (id: StaffId, bare: boolean) => (bare ? (STAFF_CUTOUTS.includes(id) ? `/games/monster-stage/staff/${id}-cut.webp` : null) : STAFF_ART.includes(id) ? `/games/monster-stage/staff/${id}.webp` : null);

const INK = "#1d1030", LIGHT = "#fff6e6";

/**
 * Someone of the staff. Without a painting: a two-colour poster in the light of the job, with the one thing that says
 * who it is (a whistle, old headphones, a measuring tape for a tie). `bare` leaves out the background, for the building.
 */
export default function StaffPortrait({ id, className = "", bare = false }: { id: StaffId; className?: string; bare?: boolean }) {
  const { role, name } = STAFF_CANDIDATES[id];
  const { colour, deep, Icon } = ROLE_LOOK[role];
  const src = artOf(id, bare);
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element -- small local illustration
    return <img src={src} alt={name} title={name} draggable={false} decoding="async" className={`${bare ? "object-contain object-bottom" : "object-cover object-top"} ${className}`} />;
  }
  const { back, front, face, cloth, things } = DRAWING[id];
  const skin = `color-mix(in srgb, ${colour} 9%, #ffdcc2)`, shade = `color-mix(in srgb, ${colour} 20%, #e8ae8c)`;
  return (
    <span role="img" aria-label={name} title={name} className={`relative block overflow-hidden ${className}`} style={bare ? undefined : { background: `radial-gradient(70% 62% at 50% 40%, #fff 0%, color-mix(in srgb, ${colour} 55%, #fff) 30%, ${colour} 62%, ${deep} 100%)` }}>
      {bare ? null : <Icon aria-hidden="true" className="absolute -right-[10%] -top-[12%] h-[70%] w-auto text-white/40" strokeWidth={1.1} />}
      <svg viewBox="0 0 200 240" preserveAspectRatio="xMidYMax meet" aria-hidden="true" className="absolute inset-0 h-full w-full" strokeLinecap="round" strokeLinejoin="round">
        <g stroke="#fff" strokeWidth="7" fill={INK}>{back}{front}<path d={BODY} /></g>
        <g fill={INK}>{back}</g>
        <path d="M84 132H116V170Q100 184 84 170Z" fill={shade} />
        <path d={BODY} fill={deep} />
        <g fill={`color-mix(in srgb, ${deep} 62%, ${INK})`}>{cloth}</g>
        <ellipse cx="100" cy="102" rx="34" ry="41" fill={skin} />
        <g fill="none" stroke={INK} strokeWidth="3.4">{face}</g>
        <path d="M72 117h7M121 117h7" stroke="#ff7a8a" strokeWidth="6" strokeOpacity="0.5" />
        <g fill={INK}>{front}</g>
        <g fill={colour}>{things}</g>
      </svg>
    </span>
  );
}

const BODY = "M10 242C12 190 48 176 84 164Q100 180 116 164C152 176 188 190 190 242Z";
/** Bent eyes of a smile, and calm open eyes. */
const SMILING = <path d="M78 104Q85 95 92 104M108 104Q115 95 122 104" />;
const OPEN = <path d="M85 100v5M115 100v5" strokeWidth="6" />;

type Drawing = { back?: ReactNode; front: ReactNode; face: ReactNode; cloth?: ReactNode; things: ReactNode };
const DRAWING: Record<StaffId, Drawing> = {
  "tak-eunbyul": {
    back: <path d="M100 40C122 34 142 44 146 62 160 70 160 92 150 104 154 122 142 132 130 130H70C58 132 46 122 50 104 40 92 40 70 54 62 58 44 78 34 100 40Z" />,
    front: <path d="M62 98C56 68 78 52 100 54S144 68 138 98C134 84 124 78 116 84 110 72 94 74 90 84 82 76 68 82 62 98Z" />,
    face: <>{SMILING}<path d="M84 118Q100 142 116 118Z" fill={INK} /><path d="M91 129Q100 134 109 129" stroke="#ff8fa8" strokeWidth="4" /></>,
    cloth: <path d="M84 164 62 176 78 208 100 186 122 208 138 176 116 164Q100 180 84 164Z" />,
    things: <><path d="M80 172C84 200 96 210 104 212M120 172C118 194 112 206 106 210" fill="none" stroke={LIGHT} strokeWidth="3" /><path d="M94 208h26v11l-13 3a10 10 0 1 1-13-14Z" stroke={INK} strokeWidth="2" /><circle cx="100" cy="216" r="3.4" fill={INK} /></>,
  },
  "kwak-junseong": {
    front: <><path d="M64 98C54 62 78 48 104 48 134 48 146 66 136 98L130 80C110 74 88 76 72 80Z" /><path d="M66 96 69 83M134 96 131 83" stroke="#d9d3e6" strokeWidth="6" /></>,
    face: <>{OPEN}<path d="M77 93H92M107 86Q115 80 124 87" /><path d="M90 125H110" /></>,
    cloth: <><path d="M26 228C58 198 100 212 150 198L166 216C120 238 80 224 40 244Z" /><path d="M174 228C142 198 100 216 52 206L40 222C84 238 120 228 160 244Z" stroke={LIGHT} strokeOpacity="0.4" strokeWidth="2" /></>,
    things: <path d="M62 176 40 242M138 176 160 242" stroke={LIGHT} strokeWidth="4" fill="none" strokeOpacity="0.85" />,
  },
  "noh-haejin": {
    back: <path d="M100 44C134 42 150 66 148 98L152 146C142 160 128 156 124 144H76C72 156 58 160 48 146L52 98C50 66 66 42 100 44Z" />,
    front: <path d="M62 102C56 66 78 50 100 50S144 66 138 102C132 88 118 86 100 89 82 86 68 88 62 102Z" />,
    face: <>{OPEN}<circle cx="100" cy="126" r="4.6" fill={INK} /></>,
    cloth: <path d="M66 170C80 190 120 190 134 170L118 160Q100 180 82 160Z" />,
    things: <><g fill="none" stroke={INK} strokeWidth="3.4"><circle cx="85" cy="102" r="13" fill={LIGHT} fillOpacity="0.35" /><circle cx="115" cy="102" r="13" fill={LIGHT} fillOpacity="0.35" /><path d="M98 100h4" /></g><g transform="rotate(8 166 180)"><rect x="154" y="156" width="24" height="46" rx="6" stroke={LIGHT} strokeWidth="3" /><path d="M160 168h12M160 176h12" stroke={INK} strokeWidth="3" /></g><path d="M186 150c6 6 6 14 2 20M193 142c10 10 10 24 4 34" fill="none" stroke={LIGHT} strokeWidth="3.4" /></>,
  },
  "gil-dongpil": {
    front: <><path d="M62 100C52 58 78 46 100 46S148 58 138 100C136 84 126 76 112 78 96 68 78 72 62 100Z" /><path d="M66 106C64 146 84 158 100 158S136 146 134 106C126 124 114 118 100 118S74 124 66 106Z" /></>,
    face: <path d="M78 101H92M108 101H122M76 91Q84 86 92 90M108 90Q116 86 124 91" />,
    cloth: <path d="M84 164 72 180 100 222 128 180 116 164Q100 180 84 164Z" />,
    things: <><path d="M89 132Q100 140 111 132" stroke={LIGHT} strokeWidth="3.4" fill="none" /><path d="M66 188C56 160 76 158 100 162S144 160 134 188" fill="none" stroke={LIGHT} strokeWidth="7" /><rect x="52" y="178" width="24" height="34" rx="10" stroke={INK} strokeWidth="2" /><rect x="124" y="178" width="24" height="34" rx="10" stroke={INK} strokeWidth="2" /><path d="M142 212C154 222 138 230 150 242" fill="none" stroke={LIGHT} strokeWidth="3" /></>,
  },
  "heo-miran": {
    back: <><circle cx="100" cy="38" r="21" /><path d="M58 112C46 66 74 50 100 50S154 66 142 112Z" /></>,
    front: <path d="M62 104C54 66 78 52 100 52S146 66 138 104C136 88 124 80 104 74 88 84 72 88 62 104Z" />,
    face: <>{SMILING}<path d="M86 122Q102 134 114 119" /></>,
    cloth: <path d="M84 164 62 180 88 242H112L138 180 116 164Q100 180 84 164Z" />,
    things: <><path d="M26 208h26v24H26ZM148 196h24v24h-24Z" /><path d="M52 188h20v20H52ZM134 222h26v18h-26Z" fill={LIGHT} /><path d="M26 208h26v24H26ZM148 196h24v24h-24ZM52 188h20v20H52ZM134 222h26v18h-26Z" fill="none" stroke={INK} strokeWidth="2" strokeDasharray="4 4" /><circle cx="128" cy="190" r="4.4" /><circle cx="124" cy="203" r="4.4" fill={LIGHT} /></>,
  },
  "ham-jiwook": {
    front: <path d="M64 100C50 58 80 40 112 44 144 48 148 74 137 102L129 80C110 84 92 78 84 68 80 82 72 88 64 100Z" />,
    face: <><path d="M78 103Q85 107 92 103M108 103Q115 107 122 103M77 92H91M109 92H123" /><path d="M93 125Q102 129 110 123" /></>,
    cloth: <path d="M84 164 68 180 100 226 132 180 116 164Q100 180 84 164Z" />,
    things: <><path d="M91 178H109L113 242H87Z" stroke={INK} strokeWidth="2" /><path d="M91 190h9M90 200h6M90 210h10M89 220h6M89 230h10" stroke={INK} strokeWidth="2.6" /><g transform="rotate(-14 40 214)" stroke={LIGHT} strokeWidth="2"><rect x="22" y="196" width="14" height="38" rx="2" fill="#ff6fae" /><rect x="38" y="196" width="14" height="38" rx="2" fill="#ffd9a0" /><rect x="54" y="196" width="14" height="38" rx="2" fill="#a68bff" /></g></>,
  },
  "do-yeram": {
    back: <path d="M100 46C138 44 152 70 148 104 154 124 164 130 158 144 144 150 130 142 126 130H74C70 142 56 150 42 144 36 130 46 124 52 104 48 70 62 44 100 46Z" />,
    front: <path d="M63 102C54 66 78 50 100 50S146 66 137 102C130 86 116 82 106 86 98 78 74 84 63 102Z" />,
    face: <><path d="M85 100v5" strokeWidth="6" /><path d="M108 104Q115 96 122 104" /><path d="M86 120Q100 134 114 120Z" fill={INK} /></>,
    things: <><path d="M56 66 54 40 78 54ZM144 66 146 40 122 54Z" stroke={INK} strokeWidth="2.4" /><path d="M48 204Q100 216 152 204M42 222Q100 234 158 222" fill="none" stroke={LIGHT} strokeWidth="7" /><rect x="16" y="180" width="28" height="48" rx="6" transform="rotate(-12 30 204)" stroke={LIGHT} strokeWidth="3" /><rect x="156" y="180" width="28" height="48" rx="6" transform="rotate(12 170 204)" stroke={LIGHT} strokeWidth="3" /><path d="M170 211s-7-4-7-8.6a3.6 3.6 0 0 1 7-1.6 3.6 3.6 0 0 1 7 1.6c0 4.6-7 8.6-7 8.6Z" fill={LIGHT} /></>,
  },
  "wi-danbi": {
    back: <path d="M100 44C138 44 150 72 148 100L146 134C138 144 126 140 124 128H76C74 140 62 144 54 134L52 100C50 72 62 44 100 44Z" />,
    front: <path d="M62 104C54 66 78 50 100 50S146 66 138 104C134 86 122 78 92 74 86 86 70 90 62 104Z" />,
    face: <>{OPEN}<path d="M78 92Q85 88 92 91M108 91Q115 88 122 92M90 123Q100 130 110 123" /></>,
    cloth: <path d="M84 164 60 178 84 242H116L140 178 116 164Q100 180 84 164Z" />,
    things: <><rect x="110" y="182" width="66" height="52" rx="7" transform="rotate(-8 143 208)" stroke={LIGHT} strokeWidth="3" /><g transform="rotate(-8 143 208)">{[0, 1, 2].flatMap((r) => [0, 1, 2, 3].map((k) => <rect key={`${r}-${k}`} x={118 + k * 13.5} y={190 + r * 13} width="10.5" height="10" rx="2" fill={[LIGHT, "#ff6fae", "#ffd21f", INK][(r * 3 + k * 2) % 4]} />))}</g><path d="M24 216h20M28 227h20" stroke={LIGHT} strokeWidth="5" /></>,
  },
};
