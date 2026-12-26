// Decides when a milestone earns a Special item. No page access.
import { CONFIG } from '../config.js';
import { progress } from './dex.js';

// The id of the next Special the player has earned and does not have yet, or null.
export function dueAward(state) {
  const { overall, byCategory } = progress(state.dex);
  const done = Object.values(byCategory).filter((c) => c.found === c.total).length;
  const earned = ({ categories = 0, dexShare = 0 }) => done >= categories && overall.found >= overall.total * dexShare;
  return Object.keys(CONFIG.awards).find((id) => !state.dex[id] && earned(CONFIG.awards[id])) ?? null;
}
