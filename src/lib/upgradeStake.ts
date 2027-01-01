/**
 * «В апгрейдер» after a win: the won brainrots wait here while the page changes, the upgrader takes them as its stake.
 * In memory only — a reload forgets them.
 */
let waiting: number[] = [];

export function stakeForUpgrader(itemIds: number[]) {
  waiting = itemIds.slice(0, 5);
}

/** What the player brought along. Read it once when the page mounts (safe to read twice in one go: StrictMode does). */
export function takeUpgraderStake(): number[] {
  const ids = waiting;
  if (ids.length) setTimeout(() => (waiting = waiting === ids ? [] : waiting), 0);
  return ids;
}
