/**
 * iPhone screens that get an opening image (public/splash), in portrait: CSS width x height and pixel ratio.
 * Keep in sync with SPLASH_SCREENS in scripts/app-assets.mjs, which draws the images.
 */
export const SPLASH_SCREENS = [
  { w: 440, h: 956, r: 3 },
  { w: 402, h: 874, r: 3 },
  { w: 430, h: 932, r: 3 },
  { w: 393, h: 852, r: 3 },
  { w: 428, h: 926, r: 3 },
  { w: 390, h: 844, r: 3 },
  { w: 375, h: 812, r: 3 },
  { w: 414, h: 896, r: 3 },
  { w: 414, h: 896, r: 2 },
  { w: 414, h: 736, r: 3 },
  { w: 375, h: 667, r: 2 },
] as const;
