// Decides when Julz gives a tip. Her words are in js/data/julz.js. No page access.
import { CONFIG } from '../config.js';
import { itemById } from '../data/items.js';
import { progress } from './dex.js';
import { levelOf, nextCost } from './growth.js';
import { UPGRADES } from '../data/upgrades.js';

const T = CONFIG.tips;
const values = (state) => Object.values(state.dex);
const copies = (state) => [...state.garage, ...state.shelf].map((i) => i.itemId);

// In order of importance: when several fit, the first one is shown.
export const MILESTONES = {
  loss: (s) => values(s).some((e) => e.best !== null && e.best < 0),
  tableFull: (s) => s.garage.length >= s.slots,
  double: (s) => new Set(copies(s)).size < copies(s).length,
  bigFind: (s) => s.garage.some((i) => T.bigTiers.includes(itemById(i.itemId).tier)),
  dexCategory: (s) => Object.values(progress(s.dex).byCategory).some((c) => c.found === c.total),
  dexMany: (s) => progress(s.dex).overall.found >= progress(s.dex).overall.total * T.dexMany,
  dexSome: (s) => progress(s.dex).overall.found >= T.dexSome,
  flipsMany: (s) => s.flips >= T.flipsMany,
  flipsSome: (s) => s.flips >= T.flipsSome,
  flipsFew: (s) => s.flips >= T.flipsFew,
  cashMany: (s) => s.cash >= T.cashMany,
  cashSome: (s) => s.cash >= T.cashSome,
  canUpgrade: (s) => s.flips > 0 && s.cash >= T.cashUpgrade
    && Object.keys(UPGRADES).every((id) => !levelOf(s, id)) && Object.keys(UPGRADES).some((id) => nextCost(s, id) <= s.cash),
};

const fits = (state) => Object.keys(MILESTONES).filter((id) => !state.tips.includes(id) && MILESTONES[id](state));

// The tip to show now, or null. The tutorial always goes first.
export const dueTip = (state) => (state.tutorial === 'on' ? null : fits(state)[0] ?? null);

// Marks a tip as read. A bigger milestone also covers the smaller ones of its kind.
const COVERS = { dexMany: ['dexSome'], flipsMany: ['flipsSome', 'flipsFew'], flipsSome: ['flipsFew'], cashMany: ['cashSome'] };
export function readTip(state, id) {
  for (const x of [id, ...(COVERS[id] ?? [])]) if (MILESTONES[x] && !state.tips.includes(x)) state.tips.push(x);
}
