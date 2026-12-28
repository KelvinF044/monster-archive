/*
 * Puts a list in order with as few duels as possible. Each new item is placed in the ranking by halves: first against
 * the one in the middle, then only against the half where it belongs. Everything is rebuilt from the answers, so
 * undoing is just dropping the last one.
 */

export type RankingState<T> = {
  /** Best first. Only the places already decided. */
  ranked: T[];
  /** Next duel, or null when the ranking is ready. */
  duel: { challenger: T; rival: T } | null;
  done: number;
  /** Duels still to come, at most. */
  left: number;
};

const duelsToPlace = (length: number) => Math.ceil(Math.log2(length + 1));

/** `answers`: true when the challenger won. `keep`: how many places the ranking has. */
export function rankingState<T>(items: readonly T[], answers: readonly boolean[], keep = items.length): RankingState<T> {
  const ranked: T[] = [];
  let used = 0;
  for (const [index, challenger] of items.entries()) {
    let low = 0, high = ranked.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (used === answers.length) {
        let left = duelsToPlace(high - low);
        for (let next = index + 1; next < items.length; next += 1) left += duelsToPlace(Math.min(next, keep));
        return { ranked, duel: { challenger, rival: ranked[middle] }, done: used, left };
      }
      if (answers[used++]) high = middle;
      else low = middle + 1;
    }
    ranked.splice(low, 0, challenger);
    if (ranked.length > keep) ranked.pop();
  }
  return { ranked, duel: null, done: used, left: 0 };
}

/** A new order, so two rankings never bring the same duels. */
export function shuffled<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const list = [...items];
  for (let index = list.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [list[index], list[other]] = [list[other], list[index]];
  }
  return list;
}
