import { CONFIG } from '../config.js';
import { makeRng } from '../rng.js';
import { SPOTS } from '../data/text.js';
import { closeGap } from './growth.js';

export function damageChance(tag, seller, askRatio) {
  const d = CONFIG.damage;
  const bargain = Math.max(0, d.bargainLine - askRatio);
  return Math.min(d.maxChance, CONFIG.conditions[tag].damageOdds * CONFIG.sellers[seller].risk * (1 + bargain));
}

export function rollFaults(rng, { tag, seller, askRatio, fullValue, spots, isProtected }) {
  const d = CONFIG.damage;
  if (rng.next() >= damageChance(tag, seller, askRatio)) return [];
  const count = Number(rng.weighted(d.countShares));
  return rng.shuffle(spots).slice(0, count).map((spot) => {
    let severity = rng.weighted(d.severities);
    if (isProtected && severity === 'critical') severity = 'major';
    const loss = rng.between(d.severities[severity].low, d.severities[severity].high);
    return {
      spot, severity, loss,
      name: SPOTS[spot].faults[severity],
      quote: Math.max(1, Math.round(fullValue * loss * rng.between(d.quoteLow, d.quoteHigh))),
    };
  });
}

export function rollClues(rng, faults, spots) {
  const c = CONFIG.inspection;
  const hinted = faults.filter(() => rng.next() < c.clueChance).map((f) => f.spot);
  if (rng.next() < c.falseClueChance) {
    hinted.push(rng.pick(spots.filter((s) => !faults.some((f) => f.spot === s))));
  }
  return rng.shuffle(hinted).map((spot) => ({ spot, text: rng.pick(SPOTS[spot].clues) }));
}

export function currentValue(fullValue, faults) {
  const lost = faults.filter((f) => !f.repaired).reduce((sum, f) => sum + f.loss, 0);
  return fullValue * Math.max(CONFIG.damage.minValueShare, 1 - lost);
}

export const findChance = (bonus = 0) => closeGap(CONFIG.inspection.findChance, bonus);

// The roll depends only on the listing and the spot, so reloading cannot change it.
export function checkSpot(listing, spot, bonus = 0) {
  const fault = listing.faults.find((f) => f.spot === spot);
  if (!fault) return null;
  return makeRng(`${listing.seed}/check/${spot}`).next() < findChance(bonus) ? fault : null;
}
