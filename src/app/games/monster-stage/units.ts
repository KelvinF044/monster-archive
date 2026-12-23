/**
 * One million won. It has a file of its own because engine.ts (day loop) and facilities.ts (prices)
 * import each other: a price table is built while the files load, so it can't wait for engine.ts.
 */
export const M = 1_000_000;
