import { CONFIG } from '../config.js';
import { makeRng } from '../rng.js';
import { NO_BONUS, cheaper, closeGap } from './growth.js';

export const isOpen = (fault) => !fault.repaired;
export const valueLost = (item, fault) => Math.round(item.fullValue * fault.loss);
// bonus: what ranks and upgrades add up to, see growth.js.
export const shopCost = (fault, bonus = NO_BONUS) => cheaper(fault.quote, bonus.repairs);
export const diyCost = (fault, bonus = NO_BONUS) => cheaper(fault.quote * CONFIG.repair.diyCost, bonus.repairs);
export function diyChance(fault, bonus = NO_BONUS) {
  const base = CONFIG.repair.diySuccess[fault.severity];
  return base ? closeGap(base, bonus.diy) : 0;
}

// how: 'shop' always works. 'diy' is cheaper and can fail. Returns { cost, success } or null.
// Each attempt has its own fixed roll, so reloading cannot change it.
export function tryRepair(item, fault, how, bonus = NO_BONUS) {
  if (!isOpen(fault)) return null;
  if (how === 'shop') return { cost: shopCost(fault, bonus), success: true };
  const chance = diyChance(fault, bonus);
  if (how !== 'diy' || !chance) return null;
  const roll = makeRng(`${item.seed}/diy/${fault.spot}/${fault.failed ?? 0}`).next();
  return { cost: diyCost(fault, bonus), success: roll < chance };
}
