import { LANGUAGES, LOCALE_COOKIE } from "../i18n/config";
import { MEMBER_ACCENTS } from "./colors";

// Same keys as season-prefs.ts (that file is client-only).
const SNOW_KEY = "ma-snow";
const XMAS_CARD_KEY = "ma-xmas-card-2026";

/** Inline script that runs before the page paints, so a returning fan never sees the default colors flash
    and Korean and Japanese start with their own fonts. */
export function biasBootScript() {
  const colors = JSON.stringify(MEMBER_ACCENTS);
  const langs = JSON.stringify(LANGUAGES.map((language) => language.code));
  const addresses = JSON.stringify(Object.fromEntries(LANGUAGES.filter((language) => language.code !== "en").map((language) => [language.query, language.code])));
  return `try{var l=/(?:^|; )${LOCALE_COOKIE}=([\\w-]+)/.exec(document.cookie),a=${addresses}[location.pathname.split("/")[1]]||(l&&l[1]);if(a&&${langs}.includes(a))document.documentElement.lang=a}catch(e){}try{var b=localStorage.getItem("ma-bias"),c=${colors}[b];if(c){document.documentElement.dataset.bias=b;document.documentElement.style.setProperty("--bias",c)}if(localStorage.getItem("${SNOW_KEY}")==="off")document.documentElement.dataset.snow="off";if(localStorage.getItem("${XMAS_CARD_KEY}")==="hidden")document.documentElement.dataset.xmasCard="hidden"}catch(e){}`;
}
