import { MEMBER_ACCENTS } from "./colors";

// Same keys as season-prefs.ts (that file is client-only).
const SNOW_KEY = "ma-snow";
const XMAS_CARD_KEY = "ma-xmas-card-2026";

/** Inline script that runs before the page paints, so a returning fan never sees the default colors flash. */
export function biasBootScript() {
  const colors = JSON.stringify(MEMBER_ACCENTS);
  return `try{var b=localStorage.getItem("ma-bias"),c=${colors}[b];if(c){document.documentElement.dataset.bias=b;document.documentElement.style.setProperty("--bias",c)}if(localStorage.getItem("${SNOW_KEY}")==="off")document.documentElement.dataset.snow="off";if(localStorage.getItem("${XMAS_CARD_KEY}")==="hidden")document.documentElement.dataset.xmasCard="hidden"}catch(e){}`;
}
