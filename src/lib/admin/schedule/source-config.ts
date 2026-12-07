export const SBS_HOMEPAGE = "https://news.sbs.co.kr/";
export const SBS_SOURCE = { name: "SBS", homepage_url: SBS_HOMEPAGE, source_kind: "official_broadcaster" } as const;

export const YG_JAPAN_HOMEPAGE = "https://yg-babymonster-official.jp/";
export const YG_JAPAN_SOURCE = {
  name: "YG Entertainment Japan", homepage_url: YG_JAPAN_HOMEPAGE, source_kind: "official_group",
} as const;

export const FUJI_HOMEPAGE = "https://www.fujitv.co.jp/";
export const FUJI_SOURCE = {
  name: "Fuji TV", homepage_url: FUJI_HOMEPAGE, source_kind: "official_broadcaster",
} as const;
