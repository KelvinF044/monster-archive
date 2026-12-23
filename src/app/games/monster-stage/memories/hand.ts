import { Caveat } from "next/font/google";

/** The manager's handwriting: captions of the album and of the saved photo. Loaded only when a photo is on screen. */
const hand = Caveat({ weight: "700", subsets: ["latin"], preload: false, display: "swap" });

export const HAND = hand.className;
export const HAND_FAMILY = hand.style.fontFamily;
