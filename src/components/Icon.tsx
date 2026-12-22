import type { ReactNode } from "react";

/**
 * The site's own icons: rounded lines with one soft filled shape, drawn on a 24x24 grid.
 * They take the text color and the text size, so they can sit inside any sentence or button.
 * Emoji stay only where they are part of what someone says (reactions, notifications, shared results).
 */
const soft = { fill: "currentColor", fillOpacity: 0.22 };
const solid = { fill: "currentColor", stroke: "none" };

const shapes = {
  award: <><circle cx="12" cy="15" r="5.5" {...soft} /><path d="M8.5 10.7 5.5 3h4l2.5 5.5M15.5 10.7 18.5 3h-4L12 8.5" /><path d="m12 12.6.8 1.6 1.7.2-1.2 1.2.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.2 1.7-.2Z" {...solid} /></>,
  backpack: <><path d="M5 11a7 7 0 0 1 14 0v7.5a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 18.5Z" {...soft} /><path d="M9 4.7V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v.7M8.5 21v-5a1.5 1.5 0 0 1 1.5-1.5h4a1.5 1.5 0 0 1 1.5 1.5v5M9.5 10h5" /></>,
  bag: <><path d="M5 8h14l-1 11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Z" {...soft} /><path d="M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5" /></>,
  bell: <><path d="M6 10a6 6 0 0 1 12 0c0 5 2 6.5 2 6.5H4S6 15 6 10Z" {...soft} /><path d="M10 20a2.3 2.3 0 0 0 4 0" /></>,
  bubble: <><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5Z" {...soft} /><path d="M8.5 8.8h7M8.5 11.8h4" /></>,
  cake: <><path d="M4 21v-6.5A2.5 2.5 0 0 1 6.5 12h11a2.5 2.5 0 0 1 2.5 2.5V21Z" {...soft} /><path d="M3 21h18M4 16.5c1.3 1.2 2.7 1.2 4 0s2.7-1.2 4 0 2.7 1.2 4 0 2.7-1.2 4 0M12 12V8.5" /><path d="M12 2.5c1.4 1.5 1.7 2.3 1.7 3a1.7 1.7 0 0 1-3.4 0c0-.7.3-1.5 1.7-3Z" {...solid} /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="3" {...soft} /><path d="M3 10h18M8 3v4M16 3v4" /><circle cx="12" cy="15" r="1.5" {...solid} /></>,
  car: <><path d="M3 13.5 4.8 12l1.6-4.4A2.5 2.5 0 0 1 8.7 6h6.6a2.5 2.5 0 0 1 2.3 1.6L19.2 12l1.8 1.5V17a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z" {...soft} /><path d="M4.8 12h14.4M6 18v1.5M18 18v1.5" /><circle cx="7.3" cy="15" r="1.1" {...solid} /><circle cx="16.7" cy="15" r="1.1" {...solid} /></>,
  chart: <><path d="M4 20h16" /><rect x="5.5" y="12" width="3.5" height="8" rx="1" {...soft} /><rect x="10.3" y="7" width="3.5" height="13" rx="1" {...soft} /><rect x="15" y="4" width="3.5" height="16" rx="1" {...soft} /></>,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  clapper: <><path d="M3 10h18v8.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5Z" {...soft} /><path d="m3 10-.6-2.9a2 2 0 0 1 1.5-2.4l13.3-2.8a1.5 1.5 0 0 1 1.8 1.2l.5 2.3L3 10ZM8 4l2.5 4.3M13.3 2.9l2.5 4.3" /><path d="m10.5 13 4 2.5-4 2.5Z" {...solid} /></>,
  clock: <><circle cx="12" cy="12" r="9" {...soft} /><path d="M12 7v5l3.3 2" /></>,
  close: <path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5" />,
  compass: <><circle cx="12" cy="12" r="9" {...soft} /><path d="m15.8 8.2-2.1 5.5-5.5 2.1 2.1-5.5Z" /></>,
  copy: <><rect x="8.5" y="8.5" width="12" height="12" rx="2.5" {...soft} /><path d="M15.5 5.5A2.5 2.5 0 0 0 13 3.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 5.5 15.5" /></>,
  disc: <><circle cx="12" cy="12" r="9" {...soft} /><circle cx="12" cy="12" r="2.5" /><path d="M12 6a6 6 0 0 1 6 6" /></>,
  flame: <path d="M12 2.5c.6 3.4 5.8 5.7 5.8 11.2a5.8 5.8 0 0 1-11.6 0c0-2.2 1-3.8 2.3-5 .2 1.6.9 2.5 1.8 2.9-.3-3.6.3-6.8 1.7-9.1Z" {...soft} />,
  gift: <><path d="M4.5 12h15v6.5A2.5 2.5 0 0 1 17 21H7a2.5 2.5 0 0 1-2.5-2.5Z" {...soft} /><path d="M3 8h18v4H3ZM12 8v13M12 8S10.5 3 8 3a2.3 2.3 0 0 0-.5 4.5C8.5 8 12 8 12 8ZM12 8s1.5-5 4-5a2.3 2.3 0 0 1 .5 4.5C15.5 8 12 8 12 8Z" /></>,
  headphones: <><path d="M4 14.5V12a8 8 0 0 1 16 0v2.5" /><rect x="3" y="13.5" width="5" height="7" rx="2.2" {...soft} /><rect x="16" y="13.5" width="5" height="7" rx="2.2" {...soft} /></>,
  heart: <path d="M12 20.5S3.5 15.7 3.5 9.5A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.5 2.5C20.5 15.7 12 20.5 12 20.5Z" {...soft} />,
  heartFull: <path d="M12 20.5S3.5 15.7 3.5 9.5A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.5 2.5C20.5 15.7 12 20.5 12 20.5Z" fill="currentColor" />,
  history: <><path d="M3.5 12a8.5 8.5 0 1 0 2.7-6.2L3.5 8.3" /><path d="M3.5 3.8v4.5H8M12 7.5V12l3 2" /><circle cx="12" cy="12" r="6" fill="currentColor" fillOpacity="0.22" stroke="none" /></>,
  key: <><circle cx="8" cy="15.5" r="4.5" {...soft} /><path d="m11.3 12.2 8.2-8.2M16 7.5l2.5 2.5M13.5 10l1.5 1.5" /></>,
  lock: <><rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5" {...soft} /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2.5" /></>,
  map: <><path d="m3 6 6-2.5 6 2.5 6-2.5V18l-6 2.5L9 18l-6 2.5Z" {...soft} /><path d="M9 3.5V18M15 6v14.5" /></>,
  marathon: <><path d="m3.5 6 7.5 6-7.5 6Z" {...soft} /><path d="m12 6 7.5 6L12 18Z" {...soft} /><path d="M21 6v12" /></>,
  megaphone: <><path d="M4 9.5h4L18 4.5v14l-10-5H4a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1Z" {...soft} /><path d="M8 13.5 9.5 20h3L11 15M21 9.5v4" /></>,
  mic: <><rect x="8.5" y="2.5" width="7" height="12" rx="3.5" {...soft} /><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V22M8.5 22h7" /></>,
  news: <><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h10A1.5 1.5 0 0 1 17 5.5V20H6.5A2.5 2.5 0 0 1 4 17.5Z" {...soft} /><path d="M17 9h3v8.5A2.5 2.5 0 0 1 17.5 20H17M7.5 8h6M7.5 12h6M7.5 16h3.5" /></>,
  play: <><circle cx="12" cy="12" r="9" {...soft} /><path d="m10.2 8.7 5.3 3.3-5.3 3.3Z" {...solid} /></>,
  note: <><path d="M9 17.5V5.5l11-2.5v12" /><circle cx="6.3" cy="17.8" r="2.7" {...soft} /><circle cx="17.3" cy="15.3" r="2.7" {...soft} /></>,
  offline: <><path d="M2.5 9a14 14 0 0 1 19 0M6 12.7a9 9 0 0 1 8-2.3" /><path d="M9.2 16.2a4.3 4.3 0 0 1 2.3-1.1" /><path d="m14 17.5 2.5 2.5 5-5.5" /><circle cx="10.5" cy="19.5" r="1.2" {...solid} /></>,
  party: <><path d="M8.3 8.5 3 21l12.5-5.3Z" {...soft} /><path d="M13 9.5c-.5-2 .5-3.5 2-4.5M15 12c2-.8 4-.3 5 1" /><path d="M10 3v.01M20.5 4.5v.01M19 9v.01M14.5 2v.01" strokeWidth="2.8" /></>,
  pencil: <><path d="M4 20v-4L15.5 4.5a2.1 2.1 0 0 1 3 0l1 1a2.1 2.1 0 0 1 0 3L8 20Z" {...soft} /><path d="m13.5 6.5 4 4" /></>,
  phone: <><rect x="6" y="2.5" width="12" height="19" rx="3" {...soft} /><path d="M10.5 18.5h3" /></>,
  pin: <><path d="M12 21.5s-7-6-7-11.5a7 7 0 0 1 14 0c0 5.5-7 11.5-7 11.5Z" {...soft} /><circle cx="12" cy="10" r="2.5" /></>,
  pushpin: <><path d="M8 3h8l-1 6.5 3 3.5H6l3-3.5Z" {...soft} /><path d="M12 13v8" /></>,
  radio: <><rect x="3" y="8.5" width="18" height="12" rx="2.5" {...soft} /><path d="M6 8.5 17 3.5M14 12.5h4M14 16h4" /><circle cx="8.5" cy="14.5" r="2.5" /></>,
  reel: <><rect x="3" y="4" width="18" height="16" rx="2.5" {...soft} /><path d="M7.5 4v16M16.5 4v16M3 9.3h4.5M3 14.7h4.5M16.5 9.3H21M16.5 14.7H21M7.5 12h9" /></>,
  share: <><path d="M12 15V3.5M8 7l4-4 4 4" /><path d="M7.5 11H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1.5" /></>,
  sparkles: <><path d="M10.5 4.5 12.3 10l5.7 1.8-5.7 1.9-1.8 5.8-1.9-5.8L3 11.8 8.6 10Z" {...soft} /><path d="M18.5 3v4M16.5 5h4M19 17v3M17.5 18.5h3" /></>,
  sprout: <><path d="M12 21v-9" /><path d="M12 12.5C12 8.5 9 6 4 6c0 4.5 3 6.5 8 6.5Z" {...soft} /><path d="M12 10.5C12 6 15 3.5 20 3.5c0 5-3 7-8 7Z" {...soft} /><path d="M7 21h10" /></>,
  star: <path d="m12 3 2.7 5.7 6.3.9-4.5 4.4 1 6.2L12 17.3l-5.5 2.9 1-6.2L3 9.6l6.3-.9Z" {...soft} />,
  story: <><rect x="6" y="2.5" width="12" height="19" rx="3" {...soft} /><path d="M12 15.5v-7M9 11.3l3-3 3 3" /></>,
  ticket: <><path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h15A1.5 1.5 0 0 1 21 8.5V10a2 2 0 0 0 0 4v1.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 15.5V14a2 2 0 0 0 0-4Z" {...soft} /><path d="M14.5 7v1.5M14.5 11.2v1.6M14.5 15.5V17" /></>,
  tent: <><path d="M12 5.5c-1.5 4-5 5.5-9 6.5l1.8 9h14.4L21 12c-4-1-7.5-2.5-9-6.5Z" {...soft} /><path d="M12 5.5V2l3.5 1.3L12 4.5M12 13.5 9 21M12 13.5 15 21M3 12h18" /></>,
  trophy: <><path d="M7 4h10v6a5 5 0 0 1-10 0Z" {...soft} /><path d="M7 5.5H3.5V7A3.5 3.5 0 0 0 7 10.5M17 5.5h3.5V7a3.5 3.5 0 0 1-3.5 3.5M12 15v3M8 21h8M9.5 21c0-2 1-3 2.5-3s2.5 1 2.5 3" /></>,
  tv: <><rect x="3" y="7" width="18" height="12.5" rx="2.5" {...soft} /><path d="m8 2.5 4 4.5 4-4.5M8 22h8" /><path d="m10.3 10.8 4 2.5-4 2.5Z" {...solid} /></>,
  vote: <><path d="M4 13h16v5.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 18.5Z" {...soft} /><path d="M7 13V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v8M2.5 13h19M9.5 7.8l1.8 1.8 3.2-3.6" /></>,
  waveHand: <><path d="M7.5 12.5 6 9a1.5 1.5 0 0 1 2.7-1.2L11 12 8.7 6.5a1.5 1.5 0 0 1 2.7-1.2l2.3 5.4L12.5 6a1.5 1.5 0 0 1 2.8-1l2.2 6.5.2-2.4a1.5 1.5 0 0 1 3 0c.2 6.5-1.7 10.4-5.2 11.7-3.6 1.3-6.1-.6-8-3.8Z" {...soft} /><path d="M2.5 9.5C2.7 7.5 3.5 6 5 5M4 20c1 1 2 1.5 3.5 1.7" /></>,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof shapes;

export default function Icon({ name, className = "" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      className={`inline-block shrink-0 align-[-0.18em] ${/(^|\s)(size|h|w)-/.test(className) ? "" : "size-[1.15em]"} ${className}`}>
      {shapes[name]}
    </svg>
  );
}

/** Icons written as emoji in the database (show guides) or in shared content, drawn in the site's style. */
const byEmoji: Record<string, IconName> = {
  "🎤": "mic", "🎙": "bubble", "🎪": "tent", "🎫": "ticket", "🎟": "ticket", "🎵": "note", "🎶": "note", "📻": "radio", "💿": "disc", "🏆": "trophy", "🏅": "award", "✨": "sparkles",
  "📅": "calendar", "🗓": "calendar", "🎂": "cake", "🎉": "party", "🎬": "clapper", "🎞": "reel", "📺": "tv", "🌱": "sprout", "📰": "news", "📌": "pushpin", "📍": "pin", "🗺": "map",
  "🚗": "car", "🚕": "car", "🎒": "backpack", "🎧": "headphones", "💜": "heartFull", "🗳": "vote", "🛍": "bag", "🎁": "gift", "📱": "phone", "🔔": "bell", "🔥": "flame", "🔒": "lock", "🔑": "key",
  "🕒": "clock", "⏰": "clock", "⏳": "history", "▶": "play", "⭐": "star", "📣": "megaphone", "✅": "check", "✓": "check", "✕": "close", "❌": "close", "🚫": "close",
};

export function EmojiIcon({ emoji, className }: { emoji: string; className?: string }) {
  const name = byEmoji[emoji.replace(/\uFE0F/g, "").trim()];
  return name ? <Icon name={name} className={className} /> : <span aria-hidden="true">{emoji}</span>;
}
