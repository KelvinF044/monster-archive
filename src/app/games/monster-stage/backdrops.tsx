/**
 * Illustrated backgrounds for the story scenes (original SVG art). Each story line names the
 * place it happens, so the picture changes as the story moves on.
 */

export type BackdropId = "city" | "office" | "studio" | "bank" | "hall" | "agency" | "phone";

export default function Backdrop({ id }: { id: BackdropId }) {
  return (
    <svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
      {id === "city" ? <City /> : null}
      {id === "office" ? <BigOffice /> : null}
      {id === "studio" ? <OldStudio /> : null}
      {id === "bank" ? <Bank /> : null}
      {id === "hall" ? <Hall /> : null}
      {id === "agency" ? <AgencyRoom /> : null}
      {id === "phone" ? <Phone /> : null}
      <rect width="160" height="90" fill="url(#ms-vignette)" />
      <defs>
        <radialGradient id="ms-vignette" cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.65" />
        </radialGradient>
      </defs>
    </svg>
  );
}

function Windows({ x, y, cols, rows, w = 3, h = 4, gap = 2, lit = "#fde68a" }: { x: number; y: number; cols: number; rows: number; w?: number; h?: number; gap?: number; lit?: string }) {
  const cells = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const on = (r * 7 + c * 3 + x) % 5 !== 0;
      cells.push(<rect key={`${r}-${c}`} x={x + c * (w + gap)} y={y + r * (h + gap)} width={w} height={h} fill={on ? lit : "#1e1b2e"} opacity={on ? 0.85 : 1} />);
    }
  }
  return <g>{cells}</g>;
}

function City() {
  return (
    <g>
      <defs>
        <linearGradient id="ms-city-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d0a24" /><stop offset="0.7" stopColor="#3b1d5e" /><stop offset="1" stopColor="#c2417a" />
        </linearGradient>
      </defs>
      <rect width="160" height="90" fill="url(#ms-city-sky)" />
      <circle cx="128" cy="18" r="7" fill="#fff4d6" opacity="0.9" />
      {/* tower on a hill */}
      <path d="M0 70 Q40 52 80 66 Q120 56 160 68 L160 90 L0 90 Z" fill="#1a1033" />
      <rect x="96" y="30" width="2.4" height="30" fill="#2c1f4d" /><rect x="93.5" y="38" width="7.4" height="4" rx="1" fill="#2c1f4d" /><circle cx="97.2" cy="29" r="1" fill="#ff2e88" />
      <g fill="#140d29">
        <rect x="4" y="50" width="16" height="40" /><rect x="22" y="40" width="12" height="50" /><rect x="36" y="56" width="18" height="34" />
        <rect x="58" y="46" width="14" height="44" /><rect x="110" y="48" width="16" height="42" /><rect x="128" y="38" width="14" height="52" /><rect x="144" y="54" width="16" height="36" />
      </g>
      <Windows x={6} y={54} cols={3} rows={5} /><Windows x={24} y={44} cols={2} rows={7} /><Windows x={60} y={50} cols={2} rows={6} />
      <Windows x={112} y={52} cols={3} rows={5} /><Windows x={130} y={42} cols={2} rows={7} lit="#f9a8d4" />
      <path d="M0 82 L160 80 L160 90 L0 90 Z" fill="#0a0716" />
      <g fill="#ff2e88" opacity="0.8"><circle cx="20" cy="84" r="0.6" /><circle cx="60" cy="83" r="0.6" /><circle cx="100" cy="82" r="0.6" /><circle cx="140" cy="81" r="0.6" /></g>
    </g>
  );
}

function BigOffice() {
  return (
    <g>
      <rect width="160" height="90" fill="#1c2233" />
      <rect x="0" y="0" width="160" height="60" fill="#232a3f" />
      <rect x="10" y="8" width="140" height="38" fill="#3d4a6b" />
      <Windows x={14} y={12} cols={14} rows={3} w={7} h={8} gap={2.6} lit="#9fb7e0" />
      <rect x="0" y="60" width="160" height="30" fill="#141824" />
      <text x="80" y="54" textAnchor="middle" fontSize="6" fontWeight="700" fill="#c7d2fe" opacity="0.8" letterSpacing="2">HALCYON ENTERTAINMENT</text>
      <rect x="20" y="66" width="40" height="3" fill="#2f3650" /><rect x="100" y="66" width="40" height="3" fill="#2f3650" />
      <rect x="66" y="64" width="28" height="20" fill="#e5e7eb" opacity="0.08" />
    </g>
  );
}

function OldStudio() {
  return (
    <g>
      <rect width="160" height="90" fill="#3b2a4d" />
      <rect x="0" y="0" width="160" height="62" fill="#4a3561" />
      {/* mirror wall */}
      <rect x="14" y="12" width="100" height="40" fill="#a5b4fc" opacity="0.16" />
      <g stroke="#e0e7ff" strokeWidth="0.4" opacity="0.35"><line x1="39" y1="12" x2="39" y2="52" /><line x1="64" y1="12" x2="64" y2="52" /><line x1="89" y1="12" x2="89" y2="52" /></g>
      {/* crack + tape */}
      <path d="M70 14 L74 24 L71 30 L76 40" stroke="#1f1530" strokeWidth="0.6" fill="none" />
      <rect x="84" y="20" width="12" height="2" fill="#fbbf24" transform="rotate(25 90 21)" opacity="0.8" />
      <rect x="14" y="42" width="100" height="1.2" fill="#c9a67a" />
      <rect x="124" y="16" width="24" height="30" fill="#1f1530" /><rect x="126" y="18" width="20" height="26" fill="#2b1f40" />
      {/* old poster */}
      <rect x="128" y="20" width="16" height="20" fill="#f4e3c1" opacity="0.8" /><text x="136" y="31" textAnchor="middle" fontSize="2.6" fill="#6b21a8" fontWeight="700">MOONVEIL</text>
      <rect x="0" y="62" width="160" height="28" fill="#8a6446" />
      <g stroke="#6f4f36" strokeWidth="0.4">{Array.from({ length: 9 }, (_, i) => <line key={i} x1={i * 20} y1="62" x2={i * 20 - 10} y2="90" />)}</g>
      <circle cx="40" cy="4" r="2" fill="#fde68a" /><path d="M40 0 L40 2" stroke="#666" strokeWidth="0.5" />
    </g>
  );
}

function Bank() {
  return (
    <g>
      <rect width="160" height="90" fill="#1d2a2a" />
      <rect x="0" y="0" width="160" height="58" fill="#e7e2d6" opacity="0.15" />
      <g fill="#cfc8b8" opacity="0.35"><rect x="18" y="10" width="8" height="48" /><rect x="52" y="10" width="8" height="48" /><rect x="100" y="10" width="8" height="48" /><rect x="134" y="10" width="8" height="48" /></g>
      <rect x="30" y="56" width="100" height="14" fill="#3f3328" />
      <rect x="40" y="46" width="16" height="10" rx="1" fill="#111827" /><rect x="41" y="47" width="14" height="8" fill="#34d399" opacity="0.5" />
      <text x="80" y="30" textAnchor="middle" fontSize="7" fill="#f4f4f5" opacity="0.7">₩ 200.000.000</text>
      <rect x="0" y="70" width="160" height="20" fill="#16201f" />
    </g>
  );
}

function Hall() {
  return (
    <g>
      <rect width="160" height="90" fill="#2a2540" />
      <rect x="0" y="0" width="160" height="56" fill="#383050" />
      {/* small stage + banner */}
      <rect x="30" y="40" width="100" height="10" fill="#5b3a29" />
      <rect x="40" y="8" width="80" height="12" rx="1" fill="#ff2e88" opacity="0.85" />
      <text x="80" y="16.5" textAnchor="middle" fontSize="5.5" fontWeight="800" fill="#fff" letterSpacing="1">AUDITION</text>
      <path d="M30 6 Q34 30 30 40 L22 40 L22 6 Z" fill="#7f1d1d" /><path d="M130 6 Q126 30 130 40 L138 40 L138 6 Z" fill="#7f1d1d" />
      {/* spotlight */}
      <path d="M80 0 L62 40 L98 40 Z" fill="#fff7d6" opacity="0.12" />
      {/* judges table */}
      <rect x="44" y="66" width="72" height="5" fill="#6b4f3a" /><rect x="46" y="71" width="2" height="10" fill="#4b3828" /><rect x="112" y="71" width="2" height="10" fill="#4b3828" />
      <rect x="0" y="56" width="160" height="34" fill="#1f1a30" opacity="0.6" />
      {Array.from({ length: 7 }, (_, i) => <rect key={i} x={12 + i * 22} y="80" width="12" height="2" fill="#a78bfa" opacity="0.35" />)}
    </g>
  );
}

function AgencyRoom() {
  return (
    <g>
      <rect width="160" height="90" fill="#33264d" />
      <rect x="0" y="0" width="160" height="60" fill="#3f2f5f" />
      <rect x="14" y="10" width="60" height="34" fill="#a5b4fc" opacity="0.16" />
      <rect x="14" y="36" width="60" height="1.2" fill="#c9a67a" />
      {/* whiteboard with plan */}
      <rect x="90" y="10" width="54" height="30" fill="#f4f4f5" opacity="0.9" />
      <text x="117" y="20" textAnchor="middle" fontSize="4.5" fill="#6d28d9" fontWeight="700">DEBUT = 7</text>
      <g fill="#ff2e88">{Array.from({ length: 7 }, (_, i) => <circle key={i} cx={98 + i * 6} cy="30" r="2" opacity={i < 3 ? 1 : 0.25} />)}</g>
      <rect x="0" y="60" width="160" height="30" fill="#8a6446" />
      <rect x="20" y="62" width="30" height="8" rx="2" fill="#7c3aed" />
    </g>
  );
}

function Phone() {
  return (
    <g>
      <rect width="160" height="90" fill="#140f22" />
      <path d="M80 0 L40 90 L120 90 Z" fill="#8b5cf6" opacity="0.08" />
      <rect x="58" y="10" width="44" height="76" rx="6" fill="#0b0b10" stroke="#3f3f46" strokeWidth="1" />
      <rect x="61" y="16" width="38" height="66" rx="2" fill="#f4efe4" />
      <rect x="61" y="16" width="38" height="8" fill="#18181b" />
      <text x="80" y="21.5" textAnchor="middle" fontSize="3.5" fill="#fff" fontWeight="700">K-NEWS</text>
      <rect x="64" y="28" width="32" height="18" fill="#18181b" />
      <g fill="#3f3f46">{Array.from({ length: 7 }, (_, i) => <ellipse key={i} cx={67 + i * 4.3} cy="40" rx="1.6" ry="4" />)}</g>
      <rect x="64" y="50" width="32" height="2" fill="#18181b" /><rect x="64" y="54" width="26" height="2" fill="#18181b" />
      <rect x="64" y="60" width="32" height="1.2" fill="#a1a1aa" /><rect x="64" y="63" width="30" height="1.2" fill="#a1a1aa" /><rect x="64" y="66" width="24" height="1.2" fill="#a1a1aa" />
    </g>
  );
}
