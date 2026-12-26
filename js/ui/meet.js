import { CONFIG } from '../config.js';
import { JULZ } from '../data/julz.js';
import { SELLERS } from '../data/characters.js';
import { SPOTS } from '../data/text.js';
import { itemById } from '../data/items.js';
import { makeRng } from '../rng.js';
import { foundFaults, garageFull, knowsTell, money, projectedProfit } from '../state.js';
import { bonuses } from '../systems/growth.js';
import { shopCost } from '../systems/repair.js';
import { itemArt, sellerFace } from './art.js';
import { BACK, badge, esc, plural, says, tierBadge, traits } from './dom.js';

const spotState = (l, spot) => (l.meet.found.includes(spot) ? 'bad' : l.meet.checked.includes(spot) ? 'ok' : 'new');

// An appraisal tip that stays the same for this listing. Aurelia's things make her forget the tip.
function julzTip(l) {
  const about = itemById(l.itemId).fan === 'aurelia' ? 'aurelia' : 'appraisal';
  const lines = about === 'aurelia' ? JULZ.aurelia : JULZ.appraisal[l.cat];
  return says({ text: makeRng(`${l.seed}/julz`).pick(lines), mood: JULZ.moods[about] }, 'tip');
}

function inspection(l, state) {
  const { meet } = l;
  const bonus = bonuses(state);
  const rows = itemById(l.itemId).spots.map(([spot], i) => {
    const st = spotState(l, spot);
    const fault = l.faults.find((f) => f.spot === spot);
    const text = st === 'bad' ? `${esc(fault.name)}<small>Repair about ${money(shopCost(fault, bonus))}</small>`
      : st === 'ok' ? 'Nothing found' : meet.checksLeft ? 'Tap to check' : 'Not checked';
    return `<li><button class="spot ${st}" data-act="check" data-id="${spot}" ${st === 'new' && meet.checksLeft ? '' : 'disabled'}>
      <i>${i + 1}</i><b>${SPOTS[spot].label}</b><span>${text}</span></button></li>`;
  }).join('');
  return `<section class="inspect"><h2>Inspect <span>${plural(meet.checksLeft, 'check')} left</span></h2>
    <ul>${rows}</ul><p class="hint">A check can miss a problem. The description may point you to the right spot.</p>
    ${state.tutorial === 'on' ? '' : julzTip(l)}</section>`;
}

function photo(l, view) {
  const pins = itemById(l.itemId).spots.map(([spot, x, y], i) =>
    `<span class="pin ${spotState(l, spot)}" style="left:${x / 1.2}%;top:${y / 0.9}%">${i + 1}</span>`).join('');
  return `<div class="stage ${l.cat}${view.reveal ? ` lit ${l.tier}` : ''}"><div class="frame">${itemArt(l.itemId, l.tag)}${pins}</div></div>`;
}

function sums(l, price, state) {
  const s = projectedProfit(l, price, bonuses(state));
  return `<dl class="sums"><div><dt>Est. value</dt><dd>${money(l.estimate)}</dd></div>
    <div><dt>5% selling fee</dt><dd>-${money(s.fee)}</dd></div>
    <div><dt>Known repairs</dt><dd>${s.repairs ? '-' : ''}${money(s.repairs)}</dd></div>
    <div><dt>Your price</dt><dd id="sum-price">-${money(price)}</dd></div>
    <div class="total"><dt>Left for you, if nothing else is wrong</dt><dd id="sum-profit" class="${s.profit < 0 ? 'minus' : 'plus'}">${s.profit > 0 ? '+' : ''}${money(s.profit)}</dd></div></dl>`;
}

export function offerRange(l, state) {
  const { ask } = l.meet.haggle;
  const max = Math.min(ask, state.cash);
  const min = Math.min(max, Math.max(1, Math.round(ask * CONFIG.haggle.sliderMin)));
  const step = ask < 100 ? 1 : ask < 400 ? 5 : 10;
  return { min, max, step };
}

function deal(l, state, view) {
  const h = l.meet.haggle;
  const who = SELLERS[l.who];
  const total = Math.max(h.patience, CONFIG.sellers[l.seller].patience + bonuses(state).patience);
  const log = l.meet.log.map((m) => `<li class="${m.who}">${esc(m.text)}</li>`).join('');
  const tell = knowsTell(state, l.who)
    ? `<p class="tellnote"><b>You know this tell.</b> ${esc(who.tell.room)} That means there is room. ${esc(who.tell.firm)} That means the price is firm.</p>`
    : `<p class="tellnote">Everyone has a tell. Finish one deal with ${esc(who.name)} to learn what this one means.</p>`;
  const head = `<section class="chat"><h2><span class="who">${sellerFace(l.who)}${esc(who.name)}</span><span class="patience" role="img" aria-label="Patience ${h.patience} of ${total}">${
    Array.from({ length: total }, (_, i) => `<i class="${i < h.patience ? 'on' : ''}"></i>`).join('')}</span></h2><ol id="log" tabindex="0" aria-label="Conversation">${log}</ol></section>`;

  if (h.status === 'gone') {
    return `${head}<section class="act"><p class="verdict">The seller left. This listing is gone.</p>${tell}<button class="main" data-act="leave-gone">Back to listings</button></section>`;
  }
  const full = garageFull(state);
  if (h.status === 'agreed') {
    return `${head}<section class="act">${sums(l, h.price, state)}<p class="verdict">Agreed at ${money(h.price)}</p>
      ${full ? '<p class="note">Your table is full, so you cannot take this home yet. The deal stays open while you make space.</p>' : ''}
      <button class="main" data-act="buy" ${full || h.price > state.cash ? 'disabled' : ''}>Pay ${money(h.price)} and take it</button></section>`;
  }
  const broke = h.ask > state.cash;
  if (h.status === 'final') {
    return `${head}<section class="act">${sums(l, h.ask, state)}
      <button class="main" data-act="accept" ${broke ? 'disabled' : ''}>${broke ? `${money(h.ask)} is more than your cash` : `Take the final price, ${money(h.ask)}`}</button>
      <button data-act="decline">Leave it</button></section>`;
  }
  if (state.cash < 1) return `${head}<section class="act"><p class="note">You have no cash for an offer. Sell something first.</p></section>`;
  const { min, max, step } = offerRange(l, state);
  const { offer } = view;
  const found = foundFaults(l).length;
  return `${head}<section class="act">
    <div class="offer"><button data-act="less" aria-label="Offer ${money(step)} less">-</button>
      <label for="offer">Your offer<output id="offer-out">${money(offer)}</output></label>
      <button data-act="more" aria-label="Offer ${money(step)} more">+</button></div>
    <input type="range" id="offer" min="${min}" max="${max}" step="1" value="${offer}">
    ${sums(l, offer, state)}
    <button class="main" data-act="offer">Offer <span id="offer-btn">${money(offer)}</span></button>
    <button data-act="accept" ${broke ? 'disabled' : ''}>${broke ? `Asking ${money(h.ask)}, more than your cash` : `Pay the asking price, ${money(h.ask)}`}</button>
    <div class="tactics" role="group" aria-label="Tactics, one use each">
      <button data-act="pointOut" ${found && !h.used.pointOut ? '' : 'disabled'}><b>Point out damage</b><small>${h.used.pointOut ? 'Used' : found ? `${plural(found, 'fault')} found` : 'Find a fault first'}</small></button>
      <button data-act="cashNow" ${h.used.cashNow ? 'disabled' : ''}><b>Cash right now</b><small>${h.cashNow ? 'Helps your next offer' : h.used.cashNow ? 'Used' : 'Helps one offer'}</small></button>
      <button data-act="walk"><b>Bluff a walk-away</b><small>May lose the item</small></button>
    </div>${tell}</section>`;
}

export function meetView(l, state, view) {
  const dealing = view.stage === 'deal';
  const over = l.meet.haggle && l.meet.haggle.status !== 'open';
  const ask = l.meet.haggle?.ask ?? l.ask;
  const who = SELLERS[l.who];
  const item = itemById(l.itemId);
  return `<div class="meet ${dealing ? 'dealing' : 'looking'}">
    <div class="left">
      <button class="back" data-act="back">${BACK}Listings</button>
      ${photo(l, view)}
      <header><h1>${esc(l.title)}</h1>
        <p class="labels">${tierBadge(l.tier)}${badge(l.tag)}</p>
        <p class="prices"><b>${money(ask)}</b> asking <span>Est. value ${money(l.estimate)}</span></p>
        ${dealing ? '' : `<p class="hint">${esc(item.makerName)}. ${traits(l)}.</p>`}</header>
      ${dealing ? '' : `<blockquote>${sellerFace(l.who)}<p><b>${esc(who.name)}</b> <small>${esc(who.role)}</small><br>${esc(l.description)}</p></blockquote>`}
    </div>
    <div class="right">
      ${dealing ? deal(l, state, view) : inspection(l, state)}
      ${dealing && !over ? `<button class="link" data-act="look">Inspect again, ${plural(l.meet.checksLeft, 'check')} left</button>` : ''}
      ${dealing ? '' : `<div class="bar"><button class="main" data-act="deal">${l.meet.haggle ? 'Back to the deal' : 'Talk price'}</button></div>`}
    </div></div>`;
}
