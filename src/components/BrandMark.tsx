/**
 * Site wordmark: "MONSTER" in the display face, closed by a small horned dot.
 * The horned dot is our own drawing (a playful nod to the group's "little monster" theme),
 * not an official logo or asset.
 */
export function HornDot({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" overflow="visible" className={`horn-dot ${className}`}>
      <defs>
        <linearGradient id="horn-dot-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "var(--bias, #c4b5fd)" }} />
          <stop offset="1" stopColor="#ff2e88" />
        </linearGradient>
      </defs>
      <path d="M4.2 9.2C3.4 6.4 3.6 3.6 5 1.6c.4 2 1.6 3.6 3.3 4.6Z" fill="url(#horn-dot-fill)" />
      <path d="M15.8 9.2c.8-2.8.6-5.6-.8-7.6-.4 2-1.6 3.6-3.3 4.6Z" fill="url(#horn-dot-fill)" />
      <circle cx="10" cy="12.5" r="6" fill="url(#horn-dot-fill)" />
      {/* Seasonal hats: hidden by default, shown on the header mark during their theme (globals.css). */}
      <g className="santa-hat">
        <path d="M5.2 8.3C5.4 4.9 8.3 3.1 11.6 3.4c3 .3 5 2.2 5.8 5l-2 .2v-.3Z" fill="#f43f5e" />
        <rect x="4.9" y="7.3" width="10.6" height="2.4" rx="1.2" fill="#fff" />
        <circle cx="17.4" cy="8.6" r="1.5" fill="#fff" />
      </g>
      <g className="party-hat" transform="rotate(-6 10 7)">
        <path d="M10-3.4 6.4 7.2c2.2 1 5 1 7.2 0Z" fill="#fbbf24" />
        <path d="m8.6.7 3.2 1.2.7 1.9-4.7-1ZM7.4 4.3l5.6 2 .5 1.1c-.6.2-1.2.4-1.8.5L6.9 5.8Z" fill="#ff2e88" />
        <circle cx="10" cy="-3.6" r="1.5" fill="#fff" />
      </g>
    </svg>
  );
}

export default function BrandMark({ className = "" }: { className?: string }) {
  return (
    <span className={`brand-mark inline-flex items-end gap-[0.12em] font-display uppercase leading-none tracking-[0.08em] ${className}`}>
      MONSTER
      <HornDot className="mb-[0.06em] h-[0.62em] w-[0.62em] shrink-0" />
    </span>
  );
}
