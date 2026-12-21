/**
 * Newsrooms accepted from the language searches (Bing News). A search finds
 * articles from any website, so only outlets on this list become candidates,
 * each credited to the newsroom that wrote it (never to the search engine).
 * The Korea Herald, The Korea Times and Billboard Brasil are read directly.
 */
export type Outlet = { name: string; homepage: string };

const OUTLETS: { name: string; hosts: string[]; labels?: string[] }[] = [
  // Several languages
  { name: "Yonhap News", hosts: ["yna.co.kr"] },
  { name: "News1", hosts: ["news1.kr"] },
  { name: "Sportal Korea", hosts: ["sportalkorea.com"] },
  // Korean
  { name: "Newsis", hosts: ["newsis.com"] },
  { name: "OSEN", hosts: ["osen.co.kr"], labels: ["OSEN"] },
  { name: "Newsen", hosts: ["newsen.com"] },
  { name: "Xports News", hosts: ["xportsnews.com"], labels: ["엑스포츠뉴스"] },
  { name: "Star News", hosts: ["starnewskorea.com"] },
  { name: "Sports Donga", hosts: ["sports.donga.com"] },
  { name: "Sports Kyunghyang", hosts: ["sports.khan.co.kr"] },
  { name: "Maeil Business Newspaper", hosts: ["mk.co.kr"] },
  { name: "iMBC", hosts: ["enews.imbc.com"], labels: ["iMBC 연예"] },
  // Japanese
  { name: "Kstyle", hosts: ["kstyle.com"], labels: ["Kstyle"] },
  { name: "Natalie", hosts: ["natalie.mu"] },
  { name: "Oricon News", hosts: ["oricon.co.jp"] },
  { name: "Modelpress", hosts: ["mdpr.jp"] },
  { name: "Billboard Japan", hosts: ["billboard-japan.com"] },
  { name: "Real Sound", hosts: ["realsound.jp"] },
  { name: "BARKS", hosts: ["barks.jp"] },
  { name: "WoW! Korea", hosts: ["wowkorea.jp"] },
  { name: "Jiji Press", hosts: ["jiji.com"] },
  // English
  { name: "Soompi", hosts: ["soompi.com"] },
  { name: "Billboard", hosts: ["billboard.com"] },
  { name: "NME", hosts: ["nme.com"] },
  { name: "Rolling Stone", hosts: ["rollingstone.com"] },
  { name: "Variety", hosts: ["variety.com"] },
  { name: "Forbes", hosts: ["forbes.com"] },
  { name: "Korea JoongAng Daily", hosts: ["koreajoongangdaily.com", "koreajoongangdaily.joins.com"] },
  { name: "Chosun Biz", hosts: ["biz.chosun.com"] },
  { name: "Korea Daily", hosts: ["koreadaily.com"] },
];

const within = (host: string, domain: string) => host === domain || host.endsWith("." + domain);

/** The newsroom behind an article link, or null when it is not on the list. `label` is the name the search shows. */
export function outletFor(link: string, label = ""): Outlet | null {
  let host: string;
  try {
    const url = new URL(link);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    host = url.hostname.toLowerCase();
  } catch {
    return null;
  }
  // MSN republishes full articles under licence and names the newsroom ("Kstyle on MSN").
  const msn = within(host, "msn.com") ? /^(.+?) on MSN$/i.exec(label.trim())?.[1] : undefined;
  const outlet = OUTLETS.find((item) => msn ? item.labels?.includes(msn) : item.hosts.some((domain) => within(host, domain)));
  if (!outlet) return null;
  const [domain] = outlet.hosts;
  return { name: outlet.name, homepage: `https://${/^(sports|enews|biz)\./.test(domain) ? "" : "www."}${domain}/` };
}

export const isOutletHomepage = (outlet: Outlet, homepage: string) => {
  try {
    return new URL(homepage).hostname.replace(/^www\./, "") === new URL(outlet.homepage).hostname.replace(/^www\./, "");
  } catch {
    return false;
  }
};
