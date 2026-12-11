// Land mask for the dotted world map: 56 rows (82.5°N to 55°S, every 2.5°) x 144 columns (every 2.5° from 180°W).
// Generated from Natural Earth 1:110m countries (public domain), Antarctica left out.
export const LAND_ROWS = [
  "0000000001fe07fe00000000000000000000",
  "000000007ff7ffff8003e000000700000000",
  "000000c0078fffff00020000000040000000",
  "00000018ff007fff00000003001ff801d000",
  "00000375af003ffe0000000408fffff0c000",
  "01fe007f23783ffe0000f0001bffffffff08",
  "c3fffff7fe5c1fe00003ff1ffbffffffffff",
  "27fffffffa781f01c00f3cffffffffffffff",
  "03ffffffe2080e00003effffffffffffffbf",
  "07f9ffffc0700000003e4ffffffffffffc60",
  "00601fffe07e000002063fffffffffff0180",
  "02000ffffe7f80000210fffffffffffc0380",
  "000007fffe7fc0000bbfffffffffffff8200",
  "000007fffff8400000ffffffffffffff4000",
  "000003fffffc200001ffffffffffffff0000",
  "000003fffffa000001fbf5e7fffffffe0000",
  "000003fffff000000f9de067fffffff08000",
  "000003ffffc000000f12dff7ffffff608000",
  "000001ffff8000000f041ff3ffffff910000",
  "000000ffffc0000007f007ffffffff070000",
  "0000007fff0000000ffc83ffffffff080000",
  "0000001ff20000000fffffefffffff800000",
  "0000002f810000001ffffbf7ffffff000000",
  "00000017800000003ffffdfa1fffff800000",
  "00000003830000007ffffeff0ff7fc000000",
  "00000003884000007ffffefe07c7c0000000",
  "00000001f80000003ffffe7c0783e0800000",
  "000000001e0000007fffff700301f0800000",
  "00000000060000007fffff80030170800000",
  "00000000022e00003ffffff0030121000000",
  "00000000007f80001ffffff0008000200000",
  "00000000007fe0000d3fffe0000283000000",
  "00000000007ff000000fffc0000146000000",
  "0000000000fff000000fff800000ce000000",
  "0000000000fffe00000fff000000ce870000",
  "0000000001ffff800007ff0000000001c000",
  "0000000000ffffc00007ff0000001801e000",
  "00000000007fffc00007ff00000000401000",
  "00000000007fff800007ff000000000e0000",
  "00000000003fff000007ff100000003c4000",
  "00000000001fff000007fe300000007fc000",
  "00000000000fff000007fc20000000ffe000",
  "00000000000ffe000003fc60000007fff000",
  "00000000000ff8000003fc20000007fff800",
  "00000000000ff8000003f800000003fff800",
  "00000000001ff0000001f000000003fff800",
  "00000000001fe0000001e000000003c3f800",
  "00000000001f80000000000000000001f000",
  "00000000001f80000000000000000000f000",
  "00000000001e000000000000000000000002",
  "00000000003e000000000000000000002008",
  "00000000003c000000000000000000000010",
  "00000000003c000000000000000000000000",
  "000000000038000000000000000000000000",
  "000000000030000000000000000000000000",
  "00000000000c000000000000000000000000",
];
export const LAND_STEP = 2.5;
export const LAND_TOP = 82.5;
export const LAND_COLS = 144;

/** [latitude, longitude] of cities BABYMONSTER tours or plays often; matched against an event's place text. */
export const CITY_COORDS: Record<string, [number, number]> = {
  seoul: [37.57, 126.98], incheon: [37.46, 126.71], busan: [35.18, 129.08],
  tokyo: [35.68, 139.69], saitama: [35.86, 139.65], chiba: [35.61, 140.12], yokohama: [35.44, 139.64],
  osaka: [34.69, 135.5], kobe: [34.69, 135.2], nagoya: [35.18, 136.91], fukuoka: [33.59, 130.4], sapporo: [43.06, 141.35],
  taipei: [25.03, 121.57], kaohsiung: [22.63, 120.3], "hong kong": [22.32, 114.17], macao: [22.2, 113.55], macau: [22.2, 113.55],
  bangkok: [13.76, 100.5], jakarta: [-6.2, 106.85], "kuala lumpur": [3.14, 101.69], singapore: [1.35, 103.82],
  manila: [14.6, 120.98], bulacan: [14.79, 120.88], "ho chi minh": [10.82, 106.63], hanoi: [21.03, 105.85],
  melbourne: [-37.81, 144.96], sydney: [-33.87, 151.21], auckland: [-36.85, 174.76], brisbane: [-27.47, 153.03],
  "los angeles": [34.05, -118.24], inglewood: [33.96, -118.35], oakland: [37.8, -122.27], "san francisco": [37.77, -122.42],
  "las vegas": [36.17, -115.14], indio: [33.72, -116.22], seattle: [47.61, -122.33], newark: [40.74, -74.17],
  "new york": [40.71, -74.01], chicago: [41.88, -87.63], dallas: [32.78, -96.8], "fort worth": [32.75, -97.33],
  houston: [29.76, -95.37], atlanta: [33.75, -84.39], toronto: [43.65, -79.38], "mexico city": [19.43, -99.13],
  "cidade do méxico": [19.43, -99.13], bogot: [4.71, -74.07], santiago: [-33.45, -70.67], "são paulo": [-23.55, -46.63],
  "sao paulo": [-23.55, -46.63], "rio de janeiro": [-22.91, -43.17], "buenos aires": [-34.6, -58.38], lima: [-12.05, -77.04],
  london: [51.51, -0.13], londres: [51.51, -0.13], paris: [48.86, 2.35], amsterdam: [52.37, 4.9], brussels: [50.85, 4.35],
  bruxelas: [50.85, 4.35], berlin: [52.52, 13.4], frankfurt: [50.11, 8.68], madrid: [40.42, -3.7], barcelona: [41.39, 2.17],
  milan: [45.46, 9.19], dubai: [25.2, 55.27], "abu dhabi": [24.45, 54.38],
};

/** Finds the city of an event from its place and title; null when it is not in the table. */
export function findCity(...texts: (string | null | undefined)[]) {
  const haystack = texts.filter(Boolean).join(" ").toLowerCase();
  let best: { key: string; coords: [number, number] } | null = null;
  for (const [key, coords] of Object.entries(CITY_COORDS)) {
    if (haystack.includes(key) && (!best || key.length > best.key.length)) best = { key, coords };
  }
  return best?.coords ?? null;
}
