import { CONFIG } from '../config.js';
import { makeRng } from '../rng.js';
import { BUYERS } from '../data/characters.js';
import { currentValue } from './damage.js';
import { NO_BONUS } from './growth.js';

const O = CONFIG.offers;

export const recommended = (item) => Math.max(1, Math.round(currentValue(item.fullValue, item.faults)));

export function fairRange(item) {
  const rec = recommended(item);
  return { rec, low: Math.min(rec, Math.ceil(rec * O.fairLow)), high: Math.max(rec, Math.floor(rec * O.fairHigh)) };
}

// Share of buyers still interested at this price, from 0 to 1.
export function demand(price, rec) {
  const r = price / rec;
  if (r > O.fairHigh) return Math.max(0, 1 - (r - O.fairHigh) / O.fadeWidth) ** O.fadePower;
  if (r < O.fairLow) return Math.max(O.lowMin, 1 - (O.fairLow - r) * O.lowSlope);
  return 1;
}

export function startSale(price) {
  return { price, clock: 0, made: 0, slots: Array(O.held).fill(null) };
}

export function makeBuyerOffer(item, price, rec, n) {
  const rng = makeRng(`${item.seed}/buyer/${n}`);
  const type = rng.weighted(O.buyers);
  const b = O.buyers[type];
  const amount = Math.max(1, Math.round(Math.min(price * rng.between(b.low, b.high), rec * O.maxOverRecommended)));
  const who = rng.pick(Object.keys(BUYERS).filter((id) => BUYERS[id].type === type));
  return { n, type, amount, who };
}

// Moves a sale forward by one second of play. Returns true when an offer came or went.
// Offers keep their slot until they leave, so buttons never move under a finger.
export function tickSale(item, bonus = NO_BONUS) {
  const { sale } = item;
  sale.clock += 1;
  let changed = false;
  sale.slots.forEach((o, i) => {
    if (o && sale.clock >= o.until) { sale.slots[i] = null; changed = true; }
  });
  const rec = recommended(item);
  const chance = (O.perMinute * (1 + bonus.buyers) * demand(sale.price, rec)) / 60;
  const arrives = makeRng(`${item.seed}/arrive/${item.salesStarted}/${sale.clock}`).next() < chance;
  const free = sale.slots.indexOf(null);
  if (arrives && free >= 0) {
    const offer = makeBuyerOffer(item, sale.price, rec, `${item.salesStarted}-${sale.made++}`);
    sale.slots[free] = { ...offer, until: sale.clock + O.lastSeconds + bonus.stay };
    changed = true;
  }
  return changed;
}

export const saleFee = (price, buyer = 'localBuyer') => Math.round(price * CONFIG.fees[buyer]);

export function flipXp(profit, bonus = 0) {
  const x = CONFIG.xp;
  return Math.round((profit > 0 ? x.base + x.perRootDollar * Math.sqrt(profit) : x.loss) * (1 + bonus));
}

export function makeReceipt({ paid, repairs = 0, price, buyer = 'localBuyer', xpBonus = 0 }) {
  const fee = saleFee(price, buyer);
  const profit = price - fee - paid - repairs;
  return { paid, repairs, price, fee, profit, xp: flipXp(profit, xpBonus) };
}
