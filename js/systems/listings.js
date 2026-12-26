import { CONFIG } from '../config.js';
import { makeRng } from '../rng.js';
import { SELLERS } from '../data/characters.js';
import { LISTABLE, itemById } from '../data/items.js';
import { ERAS, quirksFor } from '../data/traits.js';
import { checkSpot, rollClues, rollFaults } from './damage.js';

export const roundPrice = (n) => {
  const step = n < 100 ? 1 : n < 1000 ? 5 : 10;
  return Math.max(1, Math.round(n / step) * step);
};

const itemsByTier = Object.groupBy ? Object.groupBy(LISTABLE, (i) => i.tier)
  : LISTABLE.reduce((all, i) => { (all[i.tier] ??= []).push(i); return all; }, {});

export function pickTier(rng, cash) {
  const f = CONFIG.feed;
  const boosted = rng.next() < f.cashFitShare;
  const table = {};
  for (const [id, t] of Object.entries(CONFIG.tiers)) {
    if (!t.share || !itemsByTier[id]) continue;
    const suits = t.low <= cash && t.high >= cash * f.cashFitLow;
    table[id] = t.share * (boosted && suits ? f.cashFitBoost : 1);
  }
  return rng.weighted(table);
}

export const fullValueOf = ({ itemId, era, quirk, tag }) => itemById(itemId).base * ERAS[era].mult
  * quirksFor(itemById(itemId).cat)[quirk].mult * CONFIG.conditions[tag].value * CONFIG.pricing.trend;

export function generateListing(seed, { cash = CONFIG.start.cash, isProtected = false } = {}) {
  const rng = makeRng(seed);
  const item = rng.pick(itemsByTier[pickTier(rng, cash)]);
  const era = rng.weighted(ERAS);
  const quirk = rng.weighted(quirksFor(item.cat));
  const tag = rng.weighted(CONFIG.conditions);
  const seller = rng.weighted(CONFIG.sellers);
  const who = rng.pick(Object.keys(SELLERS).filter((id) => SELLERS[id].type === seller));
  const s = CONFIG.sellers[seller];

  const fullValue = fullValueOf({ itemId: item.id, era, quirk, tag });
  const estimate = Math.max(1, Math.round(fullValue * rng.between(CONFIG.pricing.estimateLow, CONFIG.pricing.estimateHigh)));
  const ask = roundPrice(estimate * rng.between(s.askLow, s.askHigh));
  const floor = Math.max(1, Math.round(ask * (1 - rng.between(s.dropLow, s.dropHigh))));

  const spots = item.spots.map(([id]) => id);
  const faults = rollFaults(rng, { tag, seller, askRatio: ask / estimate, fullValue, spots, isProtected });
  const clues = rollClues(rng, faults, spots);
  const words = SELLERS[who];

  return {
    id: seed, seed, itemId: item.id, cat: item.cat, tier: item.tier, title: item.name,
    era, quirk, tag, seller, who,
    hello: rng.pick(words.hello),
    description: [rng.pick(words.intro), ...clues.map((c) => c.text), rng.pick(words.outro)].join(' '),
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

// A first deal that always teaches the loop: one honest clue, one fault that a check will find.
export function generateTutorial(seed) {
  const t = CONFIG.tutorial;
  let last = null;
  for (let n = 0; n < t.tries; n++) {
    const l = generateListing(`${seed}~t${n}`, { isProtected: true });
    if (l.ask < t.askLow || l.ask > t.askHigh || l.faults.length !== 1 || l.clues.length !== 1) continue;
    const [fault] = l.faults;
    if (l.clues[0].spot !== fault.spot || !checkSpot(l, fault.spot) || l.seller !== 'casual') continue;
    last = l;
    const profit = l.estimate * (1 - CONFIG.fees.localBuyer) - fault.quote - l.ask * 0.9;
    if (fault.quote < l.fullValue * fault.loss * 0.8 && profit >= l.estimate * t.minProfitShare) return l;
  }
  return last ?? generateListing(seed, { isProtected: true });
}
