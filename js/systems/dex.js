// The Flipdex: which items the player has brought home, and how they did with them.
import { CATEGORIES, ITEMS, LISTABLE } from '../data/items.js';

// Records an item coming home. Returns true the first time.
export function discover(dex, itemId, today) {
  if (dex[itemId]) return false;
  dex[itemId] = { found: today, best: null, sold: 0 };
  return true;
}

export function recordSale(dex, itemId, profit, today) {
  discover(dex, itemId, today);
  const e = dex[itemId];
  e.sold += 1;
  e.best = e.best === null ? profit : Math.max(e.best, profit);
}

const count = (dex, items) => ({ found: items.filter((i) => dex[i.id]).length, total: items.length });

// Specials are a bonus, so they never hold back completion.
export function progress(dex) {
  return {
    overall: count(dex, LISTABLE),
    special: count(dex, ITEMS.filter((i) => i.tier === 'special')),
    byCategory: Object.fromEntries(Object.keys(CATEGORIES).map((c) => [c, count(dex, LISTABLE.filter((i) => i.cat === c))])),
  };
}

export const filterItems = ({ cat = 'all', tier = 'all' } = {}) =>
  ITEMS.filter((i) => (cat === 'all' || i.cat === cat) && (tier === 'all' || i.tier === tier));
