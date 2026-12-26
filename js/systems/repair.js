import { CONFIG } from '../config.js';
import { makeRng } from '../rng.js';

export const isOpen = (fault) => !fault.repaired;
export const valueLost = (item, fault) => Math.round(item.fullValue * fault.loss);
export const diyCost = (fault) => Math.max(1, Math.round(fault.quote * CONFIG.repair.diyCost));
export const diyChance = (fault) => CONFIG.repair.diySuccess[fault.severity];

// how: 'shop' always works. 'diy' is cheaper and can fail. Returns { cost, success } or null.
// Each attempt has its own fixed roll, so reloading cannot change it.
export function tryRepair(item, fault, how) {
  if (!isOpen(fault)) return null;
  if (how === 'shop') return { cost: fault.quote, success: true };
  const chance = diyChance(fault);
  if (how !== 'diy' || !chance) return null;
  const roll = makeRng(`${item.seed}/diy/${fault.spot}/${fault.failed ?? 0}`).next();
  return { cost: diyCost(fault), success: roll < chance };
}
