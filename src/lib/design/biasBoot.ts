import { MEMBER_ACCENTS } from "./colors";

/** Inline script that runs before the page paints, so a returning fan never sees the default colors flash. */
export function biasBootScript() {
  const colors = JSON.stringify(MEMBER_ACCENTS);
  return `try{var b=localStorage.getItem("ma-bias"),c=${colors}[b];if(c){document.documentElement.dataset.bias=b;document.documentElement.style.setProperty("--bias",c)}}catch(e){}`;
}
