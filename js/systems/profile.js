// The shop card: names, title and ribbon. It stays in the save on this device. No page access.
import { FIRST_RIBBON } from '../data/ranks.js';
import { ribbonsFor, titlesFor } from './growth.js';

export const NAME_MAX = { player: 20, shop: 26 };
const DEFAULTS = { player: 'Dealer', shop: 'The Folding Table' };

// Drops invisible characters and extra spaces. An empty name becomes the usual one.
export function cleanName(value, kind) {
  const plain = String(value ?? '').replace(/\s+/g, ' ').replace(/\p{C}/gu, '').trim();
  return [...plain].slice(0, NAME_MAX[kind]).join('').trim() || DEFAULTS[kind];
}

// Turns anything into a valid profile. Titles and ribbons must have been earned.
export function makeProfile(raw, xp) {
  const titles = titlesFor(xp);
  return {
    player: cleanName(raw?.player, 'player'), shop: cleanName(raw?.shop, 'shop'),
    title: titles.includes(raw?.title) ? raw.title : titles[0],
    ribbon: ribbonsFor(xp).some((r) => r.ribbon === raw?.ribbon) ? raw.ribbon : FIRST_RIBBON.ribbon,
  };
}
