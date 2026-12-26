// Ranks, upgrades and the bonuses they give. No page access.
// The lists are in js/data/ranks.js and js/data/upgrades.js, the formula numbers in js/config.js.
import { CONFIG } from '../config.js';
import { FIRST_RIBBON, RANKS, STAGES } from '../data/ranks.js';
import { UPGRADES } from '../data/upgrades.js';

// ---- Ranks ----
export const xpToNext = (rank) => Math.round(CONFIG.ranks.base * rank ** CONFIG.ranks.power);

// Total XP needed to reach a rank.
export function xpForRank(rank) {
  let sum = 0;
  for (let r = 1; r < rank; r++) sum += xpToNext(r);
  return sum;
}

export function rankOf(xp, ranks = RANKS) {
  let rank = 1;
  for (let left = xp - xpToNext(1); left >= 0 && rank < ranks.length; left -= xpToNext(rank)) rank += 1;
  return rank;
}

// Where the player stands. need is null at the top rank.
export function rankProgress(xp, ranks = RANKS) {
  const rank = rankOf(xp, ranks);
  const into = xp - xpForRank(rank);
  return { rank, into, need: rank < ranks.length ? xpToNext(rank) : null };
}

export const stageOf = (rank) => STAGES.findLast((s) => rank >= s.from);
const reached = (xp) => RANKS.slice(0, rankOf(xp));
export const titlesFor = (xp) => reached(xp).filter((r) => r.title).map((r) => r.title);
export const ribbonsFor = (xp) => [FIRST_RIBBON, ...reached(xp).filter((r) => r.ribbon)];

// ---- Upgrades ----
export const levelOf = (state, id) => state.upgrades?.[id] ?? 0;

// Rounded to a tidy number, but always more than the level before.
export function levelCost(track, level) {
  const exact = track.cost.base * track.cost.growth ** level;
  const step = exact < 1000 ? 5 : exact < 10000 ? 50 : 500;
  return Math.round(exact / step) * step;
}
// The price of the next level, or null when the track is finished.
export const nextCost = (state, id, tracks = UPGRADES) =>
  (levelOf(state, id) < tracks[id].levels ? levelCost(tracks[id], levelOf(state, id)) : null);

// ---- Bonuses: everything the ranks and upgrades add up to ----
export const NO_BONUS = Object.freeze({
  spaces: 0, shelf: 0, checks: 0, patience: 0, stay: 0, find: 0, repairs: 0, diy: 0, pointOut: 0, buyers: 0, xp: 0,
});

export function bonuses(state, ranks = RANKS, tracks = UPGRADES) {
  const sum = { ...NO_BONUS };
  const add = (key, value) => { sum[key] += value; };
  for (const r of ranks.slice(0, rankOf(state.xp ?? 0, ranks))) if (r.bonus) add(...r.bonus);
  for (const [id, track] of Object.entries(tracks)) {
    for (const [key, step] of Object.entries(track.bonus)) add(key, step * levelOf(state, id));
  }
  return sum;
}

// Moves a chance part of the way to 100%. It never gets there, so every extra level still helps.
export const closeGap = (chance, bonus) => 1 - (1 - chance) / (1 + bonus);
// Lowers a price in the same way: it never reaches zero.
export const cheaper = (price, bonus) => Math.max(1, Math.round(price / (1 + bonus)));

const percent = (n) => `${Math.round(n * 1000) / 10}%`;
const about = (n) => `${Math.round(n * 100)}%`;

// How each bonus is explained. now(total) is the value the player has, gain(step) is what one rank adds.
export const EFFECTS = {
  spaces: { label: 'Table spaces', now: (b) => String(CONFIG.start.tableSpaces + b), gain: (n) => `${n} more table space` },
  shelf: { label: 'Shelf spaces', now: (b) => String(CONFIG.shelf.spaces + b), gain: (n) => `${n} more shelf spaces` },
  checks: { label: 'Checks for each item', now: (b) => String(CONFIG.inspection.checks + b), gain: (n) => `${n} more check on every item` },
  patience: { label: 'Extra patience', now: (b) => String(b), gain: () => 'Sellers have a little more patience' },
  stay: { label: 'Offers stay', now: (b) => `${CONFIG.offers.lastSeconds + b}s`, gain: (n) => `Offers stay ${n} seconds longer` },
  find: { label: 'Checks find damage', now: (b) => percent(closeGap(CONFIG.inspection.findChance, b)), gain: (n) => `Your checks miss about ${about(n)} less` },
  repairs: { label: 'Repair shop price', now: (b) => percent(1 / (1 + b)), gain: (n) => `The repair shop is about ${about(n)} cheaper` },
  diy: { label: 'Small home repairs work', now: (b) => percent(closeGap(CONFIG.repair.diySuccess.minor, b)), gain: (n) => `Home repairs fail about ${about(n)} less` },
  pointOut: { label: 'Repairs taken off the price', now: (b) => `${percent(closeGap(CONFIG.haggle.pointOut.aware.share, b) * CONFIG.haggle.leverageShare)}`, gain: () => 'Pointing out damage lowers the price a little more' },
  buyers: { label: 'Offers a minute, at most', now: (b) => (CONFIG.offers.perMinute * (1 + b)).toFixed(2), gain: (n) => `Offers come about ${about(n)} faster` },
  xp: { label: 'XP', now: (b) => percent(1 + b), gain: (n) => `${about(n)} more XP from every flip` },
};

// One line about what a rank gives.
export function unlockText(row) {
  if (row.title) return `The title "${row.title}"`;
  if (row.ribbon) return `A ${row.ribbon} ribbon for your shop card`;
  if (row.gift) return `A gift of $${row.gift.toLocaleString('en-US')}`;
  return EFFECTS[row.bonus[0]].gain(row.bonus[1]);
}
