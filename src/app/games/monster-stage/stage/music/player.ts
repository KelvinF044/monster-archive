import type { SongData, StagePlayer } from "../contract.ts";

export const COUNT_IN_BEATS = 4;

/** STUB (being written): a silent clock with the final interface. */
export function createStagePlayer(song: SongData, options: { muted: boolean; volume: number }): StagePlayer {
  void options;
  let base = 0, at = -COUNT_IN_BEATS * song.beat, running = false;
  const now = () => performance.now() / 1000;
  const time = () => (running ? at + now() - base : at);
  return {
    start: async () => { base = now(); running = true; },
    time,
    pause: () => { at = time(); running = false; },
    resume: async () => { base = now(); running = true; },
    stop: () => { at = time(); running = false; },
    setMuted: () => {}, setVolume: () => {}, hit: () => {}, setCrowd: () => {},
  };
}
