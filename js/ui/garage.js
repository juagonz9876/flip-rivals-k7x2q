import { canSell, garageFull, isBroke, liveOffers, money, shelfSpaces } from '../state.js';
import { JULZ } from '../data/julz.js';
import { rankOf } from '../systems/growth.js';
import { itemArt } from './art.js';
import { badge, esc, plural, says, tierBadge } from './dom.js';

function status(item) {
  if (item.sale) {
    const n = liveOffers(item).length;
    return n ? `<b class="hot">${plural(n, 'offer')} waiting</b>` : `Listed at ${money(item.sale.price)}`;
  }
  if (!item.benched) return 'Tap to look it over';
  const open = item.faults.filter((f) => !f.repaired).length;
  return open ? `${plural(open, 'fault')} to fix, or sell as is` : 'Ready to sell';
}

export const curbBanner = (state) => (isBroke(state)
  ? `<div class="curb">${says({ text: JULZ.broke, mood: JULZ.moods.broke })}<button class="main" data-act="curb">Take it home</button></div>` : '');

export function garageView(state) {
  const empty = Math.max(0, state.slots - state.garage.length);
  return `<h1>Your table</h1>
    <dl class="stats"><div><dt>Total profit</dt><dd id="total-profit" class="${state.profit < 0 ? 'minus' : ''}">${money(state.profit)}</dd></div>
      <div><dt>Flips</dt><dd>${state.flips}</dd></div><div><dt>Rank</dt><dd>${rankOf(state.xp)}</dd></div></dl>
    ${curbBanner(state)}
    <ul class="garage">${state.garage.map((item) => `<li><button class="owned" data-act="bench" data-id="${esc(item.id)}"><span class="photo ${item.cat}">${itemArt(item.itemId, item.tag)}${badge(item.tag)}</span>
      <span class="info"><b class="name">${esc(item.title)}</b><span>Paid <b>${money(item.paid + item.repairs)}</b>${item.repairs ? ' with repairs' : ''}</span>
      <span class="meta">${status(item)}</span>${tierBadge(item.tier)}</span></button></li>`).join('')}
      ${'<li class="space">Empty space</li>'.repeat(empty)}</ul>
    <button class="wide" data-act="nav" data-id="shelf">Open the storage shelf, ${plural(state.shelf.length, 'item')}</button>`;
}

export function shelfView(state) {
  const counts = {};
  for (const i of state.shelf) counts[i.itemId] = (counts[i.itemId] ?? 0) + 1;
  const used = state.shelf.filter(canSell).length;
  const full = garageFull(state);
  const sorted = [...state.shelf].sort((x, y) => x.title.localeCompare(y.title));
  return `<h1>Storage shelf</h1><p class="sub">${used} of ${shelfSpaces(state)} spaces used. Keep doubles and favourites here. Nothing on the shelf is ever sold for you.</p>
    ${full && used ? '<p class="note">Your table is full, so nothing can move back to it yet.</p>' : ''}
    ${sorted.length ? `<ul class="garage">${sorted.map((item) => `<li class="owned kept"><span class="photo ${item.cat}">${itemArt(item.itemId, item.tag)}${badge(item.tag)}</span>
      <span class="info"><b class="name">${esc(item.title)}</b>${counts[item.itemId] > 1 ? `<span class="double">You have ${counts[item.itemId]} on the shelf</span>` : ''}
      ${tierBadge(item.tier)}${canSell(item) ? `<button data-act="to-table" data-id="${esc(item.id)}" ${full ? 'disabled' : ''}>Move to table</button>` : '<span class="meta">A keepsake, never for sale</span>'}</span></li>`).join('')}</ul>`
    : '<p class="empty">The shelf is empty. Open an item on your table and tap "Put on the shelf".</p>'}
    <button class="wide" data-act="nav" data-id="garage">Back to your table</button>`;
}
