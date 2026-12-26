import { CONFIG } from '../config.js';
import { QUIRKS } from '../data/traits.js';
import { tierIcon } from './art.js';
import { julzFace } from './julz.js';

export const esc = (v) => String(v).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
export const badge = (tag) => `<span class="tag ${tag.toLowerCase()}">${esc(tag)}</span>`;
export const tierBadge = (tier) => `<span class="tier ${tier}">${tierIcon(tier)}${CONFIG.tiers[tier].label}</span>`;
// Julz saying something. remark: { text, mood }.
export const says = ({ text, mood }, extra = '') => `<div class="says ${extra}">${julzFace(mood)}<p>${esc(text)}</p></div>`;
export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
export const traits = (i) => `${i.era === 'Modern' ? 'Modern' : i.era}${i.quirk === 'none' ? '' : `. ${esc(QUIRKS[i.quirk].text)}`}`;
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export function niceDate(day) {
  const [y, m, d] = day.split('-').map(Number);
  return y && m && d ? new Date(y, m - 1, d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'A while ago';
}
export const icon = (d) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export const BACK = icon('M15 5l-7 7 7 7');
