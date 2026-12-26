import { isBroke, liveOffers, money } from '../state.js';
import { art } from './art.js';
import { badge, esc, plural } from './dom.js';

function status(item) {
  if (item.sale) {
    const n = liveOffers(item).length;
    return n ? `<b class="hot">${plural(n, 'offer')} waiting</b>` : `Listed at ${money(item.sale.price)}`;
  }
  if (!item.benched) return 'Take it to the workbench';
  const open = item.faults.filter((f) => !f.repaired).length;
  return open ? `${plural(open, 'fault')} to fix, or sell as is` : 'Ready to sell';
}

export const curbBanner = (state) => (isBroke(state)
  ? '<div class="curb"><p><b>Out of money?</b> Someone left a damaged item on the curb. It is free.</p><button class="main" data-act="curb">Take it home</button></div>' : '');

export function garageView(state) {
  const empty = Math.max(0, state.slots - state.garage.length);
  return `<h1>Garage</h1>
    <dl class="stats"><div><dt>Total profit</dt><dd class="${state.profit < 0 ? 'minus' : ''}">${money(state.profit)}</dd></div>
      <div><dt>Flips</dt><dd>${state.flips}</dd></div><div><dt>XP</dt><dd>${state.xp}</dd></div></dl>
    ${curbBanner(state)}
    <ul class="garage">${state.garage.map((item) => `<li><button class="owned" data-act="bench" data-id="${esc(item.id)}"><span class="photo ${item.cat}">${art(item)}${badge(item.tag)}</span>
      <span class="info"><b class="name">${esc(item.title)}</b><span>Paid <b>${money(item.paid + item.repairs)}</b>${item.repairs ? ' with repairs' : ''}</span>
      <span class="meta">${status(item)}</span></span></button></li>`).join('')}
      ${'<li class="space">Empty space</li>'.repeat(empty)}</ul>`;
}
