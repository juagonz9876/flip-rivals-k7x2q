import { CONFIG } from '../config.js';
import { garageFull, money } from '../state.js';
import { art } from './art.js';
import { badge, esc } from './dom.js';
import { curbBanner } from './garage.js';

export const timeLeft = (state, slot) => {
  const s = Math.max(0, Math.ceil(slot.refillAt - state.playSeconds));
  return `0:${String(s).padStart(2, '0')}`;
};

function row(listing, state) {
  const meet = listing.meet;
  const started = meet.checked.length || meet.haggle;
  const tooMuch = listing.ask > state.cash;
  const ask = meet.haggle?.ask ?? listing.ask;
  return `<li class="listing">
    <button class="open" data-act="open" data-id="${esc(listing.id)}">
      <span class="photo ${listing.cat}">${art(listing)}${badge(listing.tag)}</span>
      <span class="info">
        <b class="price">${money(ask)}</b>
        <span class="name">${esc(listing.title)}</span>
        <span class="est">Est. value ${money(listing.estimate)}</span>
        <span class="meta">${tooMuch ? 'More than your cash' : started ? 'You met this seller' : `${esc(listing.sellerName)}, ${listing.distance} mi`}</span>
      </span>
    </button>
    <button class="dismiss" data-act="dismiss" data-id="${esc(listing.id)}" aria-label="Dismiss ${esc(listing.title)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  </li>`;
}

export function feedView(state, view) {
  const cats = Object.entries(CONFIG.categories);
  const slots = state.feed.map((slot, i) => ({ slot, i }))
    .filter(({ slot }) => view.cat === 'all' || slot.listing?.cat === view.cat);
  const items = slots.map(({ slot, i }) => (slot.listing ? row(slot.listing, state)
    : `<li class="listing waiting"><span>New listing in <b data-slot="${i}">${timeLeft(state, slot)}</b></span></li>`)).join('');
  return `<h1>Market</h1>
    <div class="filters" role="group" aria-label="Category">${[['all', { label: 'All' }], ...cats].map(([id, c]) =>
      `<button data-act="filter" data-id="${id}" aria-pressed="${view.cat === id}">${c.label}</button>`).join('')}</div>
    ${garageFull(state) ? '<p class="note">Your garage is full. Sell something to make space.</p>' : ''}
    ${curbBanner(state)}
    ${items ? `<ul class="feed">${items}</ul>` : '<p class="empty">Nothing here right now. Try another category.</p>'}`;
}
