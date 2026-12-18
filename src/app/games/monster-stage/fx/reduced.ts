import { REDUCED_MOTION_QUERY } from "../motion-tokens";

/** True when the device asks for less motion: scenes then show the final result directly. */
export const prefersReducedMotion = () => typeof window !== "undefined" && window.matchMedia(REDUCED_MOTION_QUERY).matches;

/** Phone-sized screen (particle limits and some layouts). */
export const isPhone = () => typeof window !== "undefined" && window.matchMedia("(max-width: 639px)").matches;
