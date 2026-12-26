import { SELLERS } from '../data/characters.js';
import { CATEGORIES } from '../data/items.js';
import { garageFull, money } from '../state.js';
import { itemArt, tierIcon } from './art.js';
import { badge, esc, icon, tierBadge } from './dom.js';
import { curbBanner } from './garage.js';

export const timeLeft = (state, slot) => {
  const s = Math.max(0, Math.ceil(slot.refillAt - state.playSeconds));
  return `0:${String(s).padStart(2, '0')}`;
};

function row(listing, state) {
  const { meet } = listing;
  const tooMuch = listing.ask > state.cash;
  const seller = SELLERS[listing.who];
  return `<li class="listing">
    <button class="open" data-act="open" data-id="${esc(listing.id)}">
      <span class="photo ${listing.cat}">${itemArt(listing.itemId, listing.tag)}${badge(listing.tag)}</span>
      <span class="info">
        ${listing.daily ? '<span class="deal">Daily Deal</span>' : ''}
        <b class="price">${money(meet.haggle?.ask ?? listing.ask)}</b>
        <span class="name">${esc(listing.title)}</span>
        <span class="est">Est. value ${money(listing.estimate)}</span>
        <span class="meta">${tooMuch ? 'More than your cash' : `${esc(seller.name)}`}</span>
        ${meet.revealed ? tierBadge(listing.tier) : `<span class="tier hidden">${tierIcon('hidden')}Not inspected</span>`}
      </span>
    </button>
    <button class="dismiss" data-act="dismiss" data-id="${esc(listing.id)}" aria-label="Dismiss ${esc(listing.title)}">${icon('M6 6l12 12M18 6L6 18')}</button>
  </li>`;
}

export function feedView(state, view) {
  const slots = state.feed.map((slot, i) => ({ slot, i }))
    .filter(({ slot }) => view.cat === 'all' || slot.listing?.cat === view.cat);
  const items = slots.map(({ slot, i }) => (slot.listing ? row(slot.listing, state)
    : `<li class="listing waiting"><span>New listing in <b data-slot="${i}">${timeLeft(state, slot)}</b></span></li>`)).join('');
  return `<h1>Listings</h1>
    <div class="chips" role="group" aria-label="Category">${[['all', 'All'], ...Object.entries(CATEGORIES)].map(([id, label]) =>
      `<button data-act="filter" data-id="${id}" aria-pressed="${view.cat === id}">${label}</button>`).join('')}</div>
    ${garageFull(state) ? '<p class="note">Your table is full. Sell something, or move an item to the shelf.</p>' : ''}
    ${curbBanner(state)}
    ${items ? `<ul class="feed">${items}</ul>` : '<p class="empty">Nothing in this category right now. Try another one.</p>'}`;
}
