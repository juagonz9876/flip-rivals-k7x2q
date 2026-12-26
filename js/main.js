import { randomSeed } from './rng.js';
import * as S from './state.js';
import { esc } from './ui/dom.js';
import { feedView, timeLeft } from './ui/feed.js';
import { garageView } from './ui/garage.js';
import { meetView, offerRange } from './ui/meet.js';
import { receiptView } from './ui/receipt.js';
import { interest, offerTime, priceRange } from './ui/selling.js';
import { workbenchView } from './ui/workbench.js';
import { CONFIG } from './config.js';

const $ = (sel) => document.querySelector(sel);
let state = S.newGame(randomSeed());
const view = { screen: 'market', id: null, stage: 'look', cat: 'all', offer: 0, feedScroll: 0, ask: 0, benchNote: '' };

const current = () => S.findListing(state, view.id);

function setOffer(value) {
  const { min, max } = offerRange(current(), state);
  view.offer = Math.min(max, Math.max(min, Math.round(value)));
}

const ownedItem = () => S.findOwned(state, view.id);

function setAsk(value) {
  const { min, max } = priceRange(ownedItem());
  view.ask = Math.min(max, Math.max(min, Math.round(value)));
}

function startOffer() {
  const h = current().meet.haggle;
  setOffer(h.ask * CONFIG.haggle.sliderStart);
}

function render({ top = false } = {}) {
  const active = document.activeElement?.closest?.('[data-act]');
  const key = active && [active.dataset.act, active.dataset.id];
  const listing = view.screen === 'meet' ? current() : null;
  if (view.screen === 'meet' && !listing) view.screen = 'market';
  const item = view.screen === 'item' ? ownedItem() : null;
  if (view.screen === 'item' && !item) view.screen = 'garage';
  document.body.dataset.screen = view.screen;
  $('#cash').textContent = S.money(state.cash);
  $('#garage-count').textContent = `${state.garage.length}/${state.slots}`;
  $('#screen').innerHTML = view.screen === 'meet' ? meetView(listing, state, view)
    : view.screen === 'item' ? workbenchView(item, state, view)
    : view.screen === 'garage' ? garageView(state) : feedView(state, view);
  showOfferCount();
  document.querySelectorAll('nav [data-act]').forEach((b) => {
    if (b.dataset.id === (view.screen === 'garage' ? 'garage' : 'market')) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  const log = $('#log');
  if (log) log.scrollTop = log.scrollHeight;
  if (top) { scrollTo(0, 0); $('#screen').focus({ preventScroll: true }); return; }
  if (key) {
    [...document.querySelectorAll(`[data-act="${key[0]}"]`)].find((b) => b.dataset.id === key[1])?.focus({ preventScroll: true });
  }
}

function showOfferCount() {
  const n = state.garage.reduce((sum, i) => sum + S.liveOffers(i).length, 0);
  $('#offer-count').textContent = n || '';
  $('#offer-count').hidden = !n;
  $('#offer-count-text').textContent = n ? `, ${n} offers waiting` : '';
}

function announce(text) { $('#live').textContent = text; }

function goMarket() {
  Object.assign(view, { screen: 'market', id: null });
  render();
  scrollTo(0, view.feedScroll);
}

function showBought(item) {
  const box = $('#sheet');
  box.innerHTML = `<form method="dialog"><h2>It is yours</h2><p>${esc(item.title)} is in your garage. Take it to the workbench to see its real condition.</p>
    <dl class="sums"><div><dt>You paid</dt><dd>${S.money(item.paid)}</dd></div><div><dt>First asking price</dt><dd>${S.money(item.ask)}</dd></div>
    <div><dt>You saved</dt><dd>${S.money(item.ask - item.paid)}</dd></div><div class="total"><dt>Cash left</dt><dd>${S.money(state.cash)}</dd></div></dl>
    <button class="main" type="button" data-act="bench" data-id="${esc(item.id)}">Go to the workbench</button><button>Keep browsing</button></form>`;
  box.showModal();
}

function openBench(id) {
  if ($('#sheet').open) $('#sheet').close();
  const fresh = S.openWorkbench(state, id);
  Object.assign(view, { screen: 'item', id, benchNote: '' });
  if (!ownedItem().sale) setAsk(S.recommended(ownedItem()));
  render({ top: true });
  if (fresh.length) announce(`New damage: ${fresh.map((f) => f.name).join(', ')}`);
}

function fix(spot, how) {
  const item = ownedItem();
  const fault = item.faults.find((f) => f.spot === spot);
  const res = S.repair(state, item.id, spot, how);
  if (!res) return;
  view.benchNote = res.success ? `${fault.name}: fixed for ${S.money(res.cost)}.` : `The repair failed and cost ${S.money(res.cost)}. You can try again or use the shop.`;
  setAsk(S.recommended(item));
  render();
  announce(view.benchNote);
}

// Same idea as showOffer: only the numbers change while the slider moves.
function showAsk() {
  const item = ownedItem();
  const r = S.profitAt(item, view.ask);
  $('#ask').value = view.ask;
  $('#ask-out').textContent = $('#list-btn').textContent = S.money(view.ask);
  $('#ask-fee').textContent = `-${S.money(r.fee)}`;
  $('#interest').textContent = interest(item, view.ask);
  const total = $('#ask-profit');
  total.textContent = (r.profit > 0 ? '+' : '') + S.money(r.profit);
  total.className = r.profit < 0 ? 'minus' : 'plus';
}

function showMenu() {
  const box = $('#sheet');
  const mode = document.documentElement.dataset.theme || 'auto';
  box.innerHTML = `<form method="dialog"><h2>Menu</h2>
    <div class="modes" role="group" aria-label="Appearance">${['auto', 'light', 'dark'].map((m) =>
      `<button type="button" data-act="theme" data-id="${m}" aria-pressed="${m === mode}">${m[0].toUpperCase() + m.slice(1)}</button>`).join('')}</div>
    <p class="hint">This version does not save yet. Reloading the page starts over.</p>
    <button type="button" data-act="new">Start a new game</button><button class="main">Close</button></form>`;
  box.showModal();
}

function setTheme(mode) {
  if (mode === 'auto') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = mode;
}

function move(m) {
  const reply = S.haggleMove(state, view.id, m);
  if (!reply) return;
  const h = current().meet.haggle;
  if (h.status === 'open') setOffer(view.offer);
  render();
  announce(current().meet.log.at(-1).text);
}

const actions = {
  nav: (id) => { if (id === 'market') { view.feedScroll = 0; goMarket(); } else { view.screen = id; render({ top: true }); } },
  menu: showMenu,
  filter: (id) => { view.cat = id; render(); },
  open: (id) => {
    view.feedScroll = scrollY;
    const h = S.findListing(state, id).meet.haggle;
    Object.assign(view, { screen: 'meet', id, stage: h ? 'deal' : 'look' });
    if (h?.status === 'open') startOffer();
    render({ top: true });
  },
  dismiss: (id) => { S.removeListing(state, id); render(); },
  back: goMarket,
  check: (spot) => {
    const res = S.inspect(state, view.id, spot);
    if (!res) return;
    render();
    announce(res.fault ? `Found: ${res.fault.name}` : 'Nothing found');
  },
  deal: () => { S.openHaggle(state, view.id); view.stage = 'deal'; if (current().meet.haggle.status === 'open') startOffer(); render({ top: true }); },
  look: () => { view.stage = 'look'; render({ top: true }); },
  less: () => { const { step } = offerRange(current(), state); setOffer(view.offer - step); showOffer(); },
  more: () => { const { step } = offerRange(current(), state); setOffer(view.offer + step); showOffer(); },
  offer: () => move({ type: 'offer', amount: view.offer }),
  pointOut: () => move({ type: 'pointOut' }),
  cashNow: () => move({ type: 'cashNow' }),
  walk: () => move({ type: 'walk' }),
  accept: () => { if (S.acceptAsk(state, view.id)) render(); },
  decline: () => { S.removeListing(state, view.id); goMarket(); },
  'leave-gone': () => { S.removeListing(state, view.id); goMarket(); },
  buy: () => { const item = S.buy(state, view.id); if (item) { goMarket(); showBought(item); } },
  bench: openBench,
  'to-garage': () => { view.screen = 'garage'; render({ top: true }); },
  shop: (spot) => fix(spot, 'shop'),
  diy: (spot) => fix(spot, 'diy'),
  'ask-less': () => { setAsk(view.ask - priceRange(ownedItem()).step); showAsk(); },
  'ask-more': () => { setAsk(view.ask + priceRange(ownedItem()).step); showAsk(); },
  list: () => { if (S.listForSale(state, view.id, view.ask)) { view.benchNote = ''; render(); announce('Listed. Waiting for offers.'); } },
  'take-down': () => { const { price } = ownedItem().sale; S.takeDown(state, view.id); setAsk(price); render(); },
  refuse: (n) => { if (S.declineOffer(state, view.id, n)) render(); },
  sell: (n) => {
    const r = S.acceptOffer(state, view.id, n);
    if (!r) return;
    view.screen = 'garage';
    render({ top: true });
    $('#sheet').innerHTML = receiptView(r, state.cash);
    $('#sheet').showModal();
  },
  curb: () => { const item = S.takeCurbFind(state); if (item) openBench(item.id); },
  theme: (id) => { setTheme(id); $('#sheet').close(); },
  new: () => { $('#sheet').close(); state = S.newGame(randomSeed()); view.cat = 'all'; view.feedScroll = 0; goMarket(); },
};

// Updates the numbers without rebuilding the page, so dragging stays smooth.
function showOffer() {
  const p = S.projectedProfit(current(), view.offer);
  $('#offer').value = view.offer;
  $('#offer-out').textContent = $('#offer-btn').textContent = S.money(view.offer);
  $('#sum-price').textContent = `-${S.money(view.offer)}`;
  const total = $('#sum-profit');
  total.textContent = (p.profit > 0 ? '+' : '') + S.money(p.profit);
  total.className = p.profit < 0 ? 'minus' : 'plus';
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (b && !b.disabled) actions[b.dataset.act](b.dataset.id);
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'offer') { setOffer(Number(e.target.value)); showOffer(); }
  if (e.target.id === 'ask') { setAsk(Number(e.target.value)); showAsk(); }
});

setInterval(() => {
  if (document.hidden) return;
  const changed = S.tick(state, 1);
  showOfferCount();
  const item = view.screen === 'item' ? ownedItem() : null;
  if (item && !item.sale) return;      // do not disturb the price slider
  if (view.screen === 'meet') return;
  if (changed) { render(); return; }
  if (item) document.querySelectorAll('[data-bid]').forEach((el) => { el.textContent = offerTime(item, item.sale.slots[el.dataset.bid]); });
  document.querySelectorAll('[data-slot]').forEach((el) => { el.textContent = timeLeft(state, state.feed[el.dataset.slot]); });
}, 1000);

render();
