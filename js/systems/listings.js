import { CONFIG } from '../config.js';
import { makeRng } from '../rng.js';
import { ITEMS } from '../data/items.js';
import { NAMES, SELLERS, VARIANTS } from '../data/text.js';
import { rollClues, rollFaults } from './damage.js';

export const roundPrice = (n) => {
  const step = n < 100 ? 1 : n < 1000 ? 5 : 10;
  return Math.max(1, Math.round(n / step) * step);
};

export function pickCategory(rng, { rank, cash }) {
  const open = Object.entries(CONFIG.categories).filter(([, c]) => c.rank <= rank);
  let pool = open;
  if (rng.next() < CONFIG.feed.cashFitShare) {
    const fits = open.filter(([, c]) => c.low < cash && c.high > cash * 0.15);
    if (fits.length) pool = fits;
  }
  return rng.pick(pool)[0];
}

export function generateListing(seed, { rank = 1, cash = CONFIG.start.cash, isProtected = false } = {}) {
  const rng = makeRng(seed);
  const cat = pickCategory(rng, { rank, cash });
  const item = rng.pick(ITEMS.filter((i) => i.cat === cat));
  const variant = rng.weighted(CONFIG.variants);
  const tag = rng.weighted(CONFIG.conditions);
  const seller = rng.weighted(CONFIG.sellers);
  const s = CONFIG.sellers[seller];

  const fullValue = item.base * CONFIG.variants[variant].mult * CONFIG.conditions[tag].value * CONFIG.pricing.trend;
  const estimate = Math.max(1, Math.round(fullValue * rng.between(CONFIG.pricing.estimateLow, CONFIG.pricing.estimateHigh)));
  const ask = roundPrice(estimate * rng.between(s.askLow, s.askHigh));
  const floor = Math.max(1, Math.round(ask * (1 - rng.between(s.dropLow, s.dropHigh))));

  const spots = item.spots.map(([id]) => id);
  const faults = rollFaults(rng, { tag, seller, askRatio: ask / estimate, fullValue, spots, isProtected });
  const clues = rollClues(rng, faults, spots);
  const words = SELLERS[seller];
  const prefix = VARIANTS[cat][variant];

  return {
    id: seed, seed, cat, itemId: item.id, variant, tag, seller,
    title: prefix ? `${item.name}, ${prefix}` : item.name,
    sellerName: rng.pick(NAMES),
    hello: rng.pick(words.hello),
    description: [rng.pick(words.intro), ...clues.map((c) => c.text), rng.pick(words.outro)].join(' '),
    distance: Math.round(rng.between(2, 95)) / 10,
    fullValue, estimate, ask, floor, faults, clues,
  };
}

// Tries follow-up seeds until the asking price is within maxAsk. The result is still deterministic.
export function generateAffordable(seed, ctx, maxAsk) {
  let best = null;
  for (let n = 0; n < CONFIG.feed.affordableTries; n++) {
    const listing = generateListing(`${seed}~${n}`, ctx);
    if (listing.ask <= maxAsk) return listing;
    if (!best || listing.ask < best.ask) best = listing;
  }
  return best;
}
