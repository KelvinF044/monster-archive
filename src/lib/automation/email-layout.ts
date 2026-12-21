/**
 * Look shared by the e-mails to the admin. Kept apart from the content so
 * every message handles the Gmail app dark mode in the same way.
 */
export const SITE = "https://www.themonsterarchive.com";

export function escape(value: string) {
  return value.replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char] as string);
}

/* ------------------------------------------------------------------ HTML */

// Gmail's app in dark mode inverts every colour (a dark e-mail turns white).
// The page background is also given as a background image, which Gmail leaves
// alone, and everything with text sits inside the two "blend" layers, which
// invert Gmail's inversion back. Inside those layers use plain colours only:
// images there would be inverted by the blend.
export const BG = "#07060B";
export const CARD = "#141022";
export const CARD_2 = "#1C1630";
export const LINE = "#2A2340";
export const MUTED = "#A1A1AA";
export const FAINT = "#71717A";
export const VIOLET = "#8B5CF6";
export const PINK = "#FF2E88";

export const fill = (color: string) => `background-color:${color};background-image:linear-gradient(${color},${color});`;
export const solid = (color: string) => `background-color:${color};`;
export const FONT = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;";

export type EmailPage = {
  /** Hidden text shown next to the subject in the inbox. */
  preheader: string;
  label: string;
  heading: string;
  intro: string;
  /** Table rows (<tr>). */
  body: string;
  footer: string;
};

export function emailPage(page: EmailPage) {
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark">
<style>
  :root { color-scheme: dark; supported-color-schemes: dark; }
  /* Gmail app dark mode inverts colours; these two layers invert them back. */
  u + .body .gmail-screen { background:#000; mix-blend-mode:screen; }
  u + .body .gmail-difference { background:#000; mix-blend-mode:difference; }
</style></head>
<body class="body" style="margin:0;padding:0;${fill(BG)}" bgcolor="${BG}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${page.preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${BG}" style="${fill(BG)}${FONT}">
<tr><td align="center" style="padding:0">
<table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" style="margin:0 auto;max-width:560px">
  <tr><td style="padding:0;height:4px;background-color:${VIOLET};background-image:linear-gradient(90deg,${VIOLET},${PINK});font-size:0;line-height:0">&nbsp;</td></tr>
  <tr><td style="padding:24px 20px 10px"><img src="${SITE}/icons/icon-192.png" width="44" height="44" alt="Monster Archive" style="display:block;border-radius:12px;border:0"></td></tr>
</table>
<div class="gmail-screen"><div class="gmail-difference">
<table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" style="margin:0 auto;max-width:560px;${FONT}">
  <tr><td style="padding:0 20px;font-size:16px;font-weight:900;letter-spacing:1.5px;color:#FFFFFF">MONSTER ARCHIVE<div style="font-size:11px;font-weight:700;letter-spacing:2px;color:#A78BFA">${page.label}</div></td></tr>
  <tr><td style="padding:14px 20px 4px;font-size:24px;line-height:1.25;font-weight:800;color:#FFFFFF">${page.heading}</td></tr>
  <tr><td style="padding:0 20px 18px;font-size:14px;line-height:1.5;color:${MUTED}">${page.intro}</td></tr>
  <tr><td style="padding:0 20px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${page.body}      <tr><td style="padding:16px 0 28px;border-top:1px solid ${LINE};font-size:11px;line-height:1.5;color:${FAINT}">${page.footer}<br><a href="${SITE}" style="color:${FAINT}">themonsterarchive.com</a></td></tr>
    </table>
  </td></tr>
</table>
</div></div>
</td></tr></table>
</body></html>`;
}
