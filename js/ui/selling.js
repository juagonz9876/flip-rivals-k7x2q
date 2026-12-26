import { CONFIG } from '../config.js';
import { money, profitAt, recommended } from '../state.js';
import { BUYERS } from '../data/characters.js';
import { demand, fairRange } from '../systems/offers.js';

import { portrait } from './art.js';
import { esc } from './dom.js';

export function priceRange(item) {
  const rec = recommended(item);
  const step = rec < 100 ? 1 : rec < 400 ? 5 : 10;
  return { min: Math.max(1, Math.round(rec * CONFIG.offers.sliderLow)), max: Math.max(rec + 1, Math.round(rec * CONFIG.offers.sliderHigh)), step };
}

export function interest(item, price) {
  const { rec, low } = fairRange(item);
  const d = demand(price, rec);
  if (d === 0) return 'Too expensive. Nobody will reply.';
  if (price < low) return 'Below its value. This brings no extra buyers.';
  if (d >= 0.95) return 'Most buyers will be interested.';
  if (d >= 0.5) return 'Some buyers will look elsewhere.';
  return 'Very few buyers will reply.';
}

const signed = (n) => (n > 0 ? '+' : '') + money(n);

function profitRows(item, price) {
  const r = profitAt(item, price);
  return `<dl class="sums"><div><dt>Paid and repairs</dt><dd>-${money(r.paid + r.repairs)}</dd></div>
    <div><dt>5% selling fee</dt><dd id="ask-fee">-${money(r.fee)}</dd></div>
    <div class="total"><dt>Profit at this price</dt><dd id="ask-profit" class="${r.profit < 0 ? 'minus' : 'plus'}">${signed(r.profit)}</dd></div></dl>`;
}

function pricing(item, view) {
  const { rec, low, high } = fairRange(item);
  const { min, max, step } = priceRange(item);
  return `<section class="act"><h2>Sell it <span>Recommended ${low === high ? money(rec) : `${money(low)} to ${money(high)}`}</span></h2>
    <div class="offer"><button data-act="ask-less" aria-label="${money(step)} less">-</button>
      <label for="ask">Your price<output id="ask-out">${money(view.ask)}</output></label>
      <button data-act="ask-more" aria-label="${money(step)} more">+</button></div>
    <input type="range" id="ask" min="${min}" max="${max}" step="1" value="${view.ask}">
    <p class="interest" id="interest">${interest(item, view.ask)}</p>
    ${profitRows(item, view.ask)}
    <button class="main" data-act="list">List for <span id="list-btn">${money(view.ask)}</span></button></section>`;
}

export const offerTime = (item, o) => {
  const s = Math.max(0, o.until - item.sale.clock);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

function offers(item) {
  const { sale } = item;
  return `<section class="act"><h2>Offers <span>Listed at ${money(sale.price)}</span></h2>
    <ul class="offers">${sale.slots.map((o, i) => {
      if (!o) return '<li class="waiting">Waiting for a buyer</li>';
      const { profit } = profitAt(item, o.amount);
      return `<li class="bid">${portrait(BUYERS[o.who].look)}<div><b class="price">${money(o.amount)}</b><span>${esc(BUYERS[o.who].name)}, leaves in <i data-bid="${i}">${offerTime(item, o)}</i></span>
        <span class="${profit < 0 ? 'minus' : 'plus'}">${signed(profit)} after the fee</span></div><q>${esc(BUYERS[o.who].line)}</q>
        <button class="main" data-act="sell" data-id="${o.n}" aria-label="Accept ${money(o.amount)}">Accept</button>
        <button data-act="refuse" data-id="${o.n}" aria-label="Decline ${money(o.amount)}">Decline</button></li>`;
    }).join('')}</ul>
    <p class="hint">${interest(item, sale.price)}</p>
    <button data-act="take-down">Take down or change price</button>
    <p class="hint">Taking it down clears these offers.</p></section>`;
}

export const sellingView = (item, view) => (item.sale ? offers(item) : pricing(item, view));
