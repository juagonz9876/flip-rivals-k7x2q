import { CONFIG } from './config.js';
import { JULZ } from './data/julz.js';
import { UPGRADES } from './data/upgrades.js';
import { SPECIAL_ITEMS, LISTABLE, itemById } from './data/items.js';
import { randomSeed } from './rng.js';
import { SaveError, decode, encode, keepBackup, loadGame, saveGame, KEYS } from './save.js';
import * as S from './state.js';
import { dueAward } from './systems/awards.js';
import { dueTip, readTip } from './systems/tips.js';
import { lesson } from './systems/tutorial.js';
import { julzFace, julzFigure } from './ui/julz.js';
import { esc, icon, today } from './ui/dom.js';
import { dexEntry, dexView, secretView } from './ui/flipdex.js';
import { feedView, timeLeft } from './ui/feed.js';
import { countTo, isBig, sparkles, spotlight, spotlightOpen } from './ui/fx.js';
import { garageView, shelfView } from './ui/garage.js';
import { meetView, offerRange } from './ui/meet.js';
import * as menu from './ui/menu.js';
import { newDayView, profileView, rankUpView, shopView } from './ui/shop.js';
import { bonuses } from './systems/growth.js';
import { receiptView } from './ui/receipt.js';
import { interest, offerTime, priceRange } from './ui/selling.js';
import { isMuted, play, setMuted } from './ui/sound.js';
import { workbenchView } from './ui/workbench.js';

const $ = (sel) => document.querySelector(sel);
const sheet = $('#sheet');

// Some browsers throw when storage is blocked, even on touching the name.
let storage = { getItem: () => null, setItem() { throw new Error('blocked'); } };
try { storage = window.localStorage ?? storage; } catch { /* keep the stand-in */ }

// ---- Settings, kept apart from the game save ----
const SETTINGS = 'fliprivals.settings';
const settings = { muted: false, theme: 'auto' };
try {
  const old = JSON.parse(storage.getItem(SETTINGS)) ?? {};
  settings.muted = old.muted === true;
  if (['light', 'dark'].includes(old.theme)) settings.theme = old.theme;
} catch { /* first visit, or unreadable */ }

function applySettings() {
  setMuted(settings.muted);
  if (settings.theme !== 'auto') document.documentElement.dataset.theme = settings.theme;
  $('#sound').innerHTML = icon(settings.muted ? 'M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6' : 'M4 9v6h4l5 4V5L8 9zM17 9q2 3 0 6M20 6q4 6 0 12');
  $('#sound').setAttribute('aria-label', settings.muted ? 'Turn sound on' : 'Turn sound off');
  $('#title-sound').textContent = settings.muted ? 'Sound is off' : 'Sound is on';
}
function keepSettings() {
  applySettings();
  try { storage.setItem(SETTINGS, JSON.stringify(settings)); } catch { /* the setting still works until reload */ }
}

// ---- Loading and saving ----
const loaded = loadGame(storage);
let state = loaded.state ?? S.newGame(randomSeed());
let canSave = true;
let elsewhere = false;      // another tab took over, so this one must not save
let pending = null;         // an imported game waiting for a yes

function persist() {
  if (elsewhere) return;
  const ok = saveGame(storage, state);
  if (!ok && canSave) toast('This browser is not saving the game. Open the menu and use Export save.');
  canSave = ok;
}

const view = { screen: 'market', id: null, stage: 'look', cat: 'all', offer: 0, feedScroll: 0, ask: 0, benchNote: '', reveal: false, dexCat: 'all', dexTier: 'all' };
const isPlaying = () => document.body.dataset.title === 'closed';
const current = () => S.findListing(state, view.id);
const ownedItem = () => S.findOwned(state, view.id);

function setAsk(value) {
  const { min, max } = priceRange(ownedItem());
  view.ask = Math.min(max, Math.max(min, Math.round(value)));
}
function setOffer(value) {
  const { min, max } = offerRange(current(), state);
  view.offer = Math.min(max, Math.max(min, Math.round(value)));
}
const startOffer = () => setOffer(current().meet.haggle.ask * CONFIG.haggle.sliderStart);

// ---- Drawing ----
let lastScreen = '';
function render({ top = false } = {}) {
  const active = document.activeElement?.closest?.('#screen [data-act]');
  const key = active && [active.dataset.act, active.dataset.id];
  const listing = view.screen === 'meet' ? current() : null;
  if (view.screen === 'meet' && !listing) view.screen = 'market';
  const item = view.screen === 'item' ? ownedItem() : null;
  if (view.screen === 'item' && !item) view.screen = 'garage';
  document.body.dataset.screen = view.screen;
  countTo($('#cash'), state.cash, S.money);
  $('#garage-count').textContent = `${state.garage.length}/${state.slots}`;
  const screen = $('#screen');
  screen.innerHTML = { meet: () => meetView(listing, state, view), item: () => workbenchView(item, state, view), garage: () => garageView(state),
    shelf: () => shelfView(state), dex: () => dexView(state, view), shop: () => shopView(state), market: () => feedView(state, view) }[view.screen]();
  showOfferCount();
  document.querySelectorAll('nav [data-act]').forEach((b) => {
    if (b.dataset.id === (view.screen === 'shelf' ? 'garage' : view.screen)) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  const log = $('#log');
  if (log) log.scrollTop = log.scrollHeight;
  coach(listing, item);
  const now = place();
  if (now !== lastScreen) {
    lastScreen = now;
    screen.classList.remove('enter'); void screen.offsetWidth; screen.classList.add('enter');
  }
  if (top) { scrollTo(0, 0); screen.focus({ preventScroll: true }); return; }
  if (key) [...document.querySelectorAll(`#screen [data-act="${key[0]}"]`)].find((b) => b.dataset.id === key[1])?.focus({ preventScroll: true });
}

// After a tip is read, Julz waits for the next purchase or sale before giving another.
let tipsQuietAt = -1;
const deals = () => state.purchases + state.flips;

// The bubble from Julz: a lesson during the first flip, later a tip. Never a tip in the middle of a deal.
// She picks a different line each time. moment: a key in JULZ.moods.
const lastLine = {};
function remark(moment, lines = JULZ[moment]) {
  const fresh = lines.filter((x) => x !== lastLine[moment]);
  const line = fresh[Math.floor(Math.random() * fresh.length)];
  lastLine[moment] = line;
  return { text: line.replace('{name}', () => state.profile.player), mood: JULZ.moods[moment] };
}
const aboutTier = (tier) => (JULZ.reveals[tier] ? remark(tier, JULZ.reveals[tier]) : null);

// A remark in the bubble that stays until the player moves on.
const place = () => `${view.screen}/${view.id}/${view.stage}`;
let saying = null;
function sayNow(what) { if (state.tutorial !== 'on') saying = { ...what, place: place(), n: (saying?.n ?? 0) + 1 }; }

function cheerDeal() {
  const { ask, meet } = current();
  if (meet.haggle.status === 'agreed' && meet.haggle.price <= ask * CONFIG.julz.goodHaggle) sayNow(remark('goodHaggle'));
}

// Hands over any Special the player has earned, then carries on.
function giveAwards(next) {
  const id = dueAward(state);
  if (!id || !S.awardSpecial(state, id, 'milestone', today())) { next(); return; }
  persist();
  spotlight(id, () => giveAwards(next), aboutTier('special'));
}

// What happens once when the player is free: Specials, then a new day, then new ranks. next() runs at the end.
function catchUp(next = () => {}) {
  giveAwards(() => greetDay(() => cheerRank(next)));
}

function greetDay(next) {
  if (view.screen === 'meet' || view.screen === 'item') { next(); return; }   // never in the middle of something
  const before = state.daily.day;
  const news = S.startDay(state, today());
  if (state.daily.day === before) { next(); return; }
  persist();
  render();
  if (!news || news.first) { next(); return; }
  play('sale');
  openSheet(newDayView(news, remark(news.gap > CONFIG.daily.graceDays + 1 ? 'missedYou' : 'newDay')), next);
}

function cheerRank(next) {
  const news = S.claimRanks(state);
  if (!news) { next(); return; }
  persist();
  render();
  play('legendary');
  openSheet(rankUpView(news, remark('rankUp')), next);
  sparkles(sheet.clientWidth / 2 + sheet.getBoundingClientRect().left, sheet.getBoundingClientRect().top + 60, 18, sheet);
}

function coach(listing, item) {
  const box = $('#coach');
  document.querySelectorAll('nav .glow').forEach((el) => el.classList.remove('glow'));
  const now = lesson(state, view, listing, item);
  if (saying && saying.place !== place()) saying = null;
  const tip = now || saying || listing || tipsQuietAt === deals() ? null : dueTip(state);
  const id = now?.id ?? (saying ? `say-${saying.n}` : tip);
  box.hidden = !id;
  if (!id) { box.dataset.id = ''; return; }
  if (box.dataset.id !== id) {
    box.dataset.id = id;
    const { text, mood } = now ? { text: JULZ.lessons[id], mood: JULZ.moods.lessons } : saying ?? remark('milestones', JULZ.milestones[id]);
    box.innerHTML = `${julzFace(mood)}<p><b class="sr">${esc(JULZ.name)}: </b>${esc(text)}</p>
      ${now ? '<button data-act="skip-lessons">Skip</button>' : saying ? '<button data-act="hush">Got it</button>' : `<button data-act="read-tip" data-id="${id}">Got it</button>`}`;
    if (!now) announce(`${JULZ.name}: ${text}`);
  }
  const target = now?.target && document.querySelector(now.target);
  target?.classList.add('glow');
}

function showOfferCount() {
  const n = state.garage.reduce((sum, i) => sum + S.liveOffers(i).length, 0);
  $('#offer-count').textContent = n || '';
  $('#offer-count').hidden = !n;
  $('#offer-count-text').textContent = n ? `, ${n} offers waiting` : '';
}

const announce = (text) => { $('#live').textContent = text; };
let toastTimer = 0;
function toast(text) {
  clearTimeout(toastTimer);
  $('#toast').textContent = text;
  toastTimer = setTimeout(() => { $('#toast').textContent = ''; }, 5500);
}
// then runs once when the dialog is closed.
let afterSheet = null;
function openSheet(html, then = null) {
  afterSheet = then;
  sheet.innerHTML = html;
  sheet.scrollTop = 0;
  if (!sheet.open) sheet.showModal();
}
const openMenu = () => openSheet(menu.menuView({ ...settings, canSave }));

function goMarket() {
  Object.assign(view, { screen: 'market', id: null, reveal: false });
  render();
  scrollTo(0, view.feedScroll);
}

function showBought(item) {
  openSheet(`<form method="dialog"><h2>It is yours</h2><p>${esc(item.title)} is on your table.</p>
    <p class="note">${item.isNew ? '<b>New in your Flipdex!</b> You had never found one before.' : 'You have found this one before. You can keep doubles on the shelf.'}</p>
    <dl class="sums"><div><dt>You paid</dt><dd>${S.money(item.paid)}</dd></div><div><dt>First asking price</dt><dd>${S.money(item.ask)}</dd></div>
    <div><dt>You saved</dt><dd>${S.money(item.ask - item.paid)}</dd></div><div class="total"><dt>Cash left</dt><dd>${S.money(state.cash)}</dd></div></dl>
    <button class="main" type="button" data-act="bench" data-id="${esc(item.id)}">Look it over</button><button>Keep browsing</button></form>`);
}

function openBench(id) {
  if (sheet.open) sheet.close();
  const fresh = S.openWorkbench(state, id);
  Object.assign(view, { screen: 'item', id, benchNote: '' });
  if (!ownedItem().sale) setAsk(S.recommended(ownedItem()));
  play(fresh.length ? 'found' : 'glide');
  render({ top: true });
  if (fresh.length) announce(`New damage: ${fresh.map((f) => f.name).join(', ')}`);
}

function fix(spot, how) {
  const item = ownedItem();
  const fault = item.faults.find((f) => f.spot === spot);
  const res = S.repair(state, item.id, spot, how);
  if (!res) return;
  play(res.success ? 'fixed' : 'failed');
  view.benchNote = res.success ? `${fault.name}: fixed for ${S.money(res.cost)}.` : `The repair failed and cost ${S.money(res.cost)}. You can try again or use the shop.`;
  setAsk(S.recommended(item));
  render();
  announce(view.benchNote);
}

// While a slider moves, only the numbers change. Nothing is rebuilt.
function showTotal(el, profit) {
  el.textContent = (profit > 0 ? '+' : '') + S.money(profit);
  el.className = profit < 0 ? 'minus' : 'plus';
}
function showAsk() {
  const item = ownedItem();
  const r = S.profitAt(item, view.ask);
  $('#ask').value = view.ask;
  $('#ask-out').textContent = $('#list-btn').textContent = S.money(view.ask);
  $('#ask-fee').textContent = `-${S.money(r.fee)}`;
  $('#interest').textContent = interest(item, view.ask);
  showTotal($('#ask-profit'), r.profit);
}
function showOffer() {
  $('#offer').value = view.offer;
  $('#offer-out').textContent = $('#offer-btn').textContent = S.money(view.offer);
  $('#sum-price').textContent = `-${S.money(view.offer)}`;
  showTotal($('#sum-profit'), S.projectedProfit(current(), view.offer, bonuses(state)).profit);
}

const MOVE_SOUNDS = { accepted: 'agree', left: 'left', letGo: 'left', callback: 'agree', pointOut: 'agree', pointOutAware: 'agree' };
function move(m) {
  const reply = S.haggleMove(state, view.id, m);
  if (!reply) return;
  play(MOVE_SOUNDS[reply] ?? 'offer');
  if (current().meet.haggle.status === 'open' && state.cash >= 1) setOffer(view.offer);
  cheerDeal();
  render();
  announce(current().meet.log.at(-1).text);
}

function replaceGame(next) {
  state = next;
  Object.assign(view, { cat: 'all', dexCat: 'all', dexTier: 'all', feedScroll: 0 });
  if (sheet.open) sheet.close();
  tipsQuietAt = -1;
  goMarket();
  persist();
}

function checkImport(text) {
  try {
    pending = decode(text.trim()).state;
    const found = (g) => Object.keys(g.dex).length;
    openSheet(menu.confirmImportView([['Cash', S.money(state.cash), S.money(pending.cash)], ['Total profit', S.money(state.profit), S.money(pending.profit)], ['Flips', state.flips, pending.flips], ['Flipdex', found(state), found(pending)]]));
  } catch (e) {
    if (!(e instanceof SaveError)) throw e;
    pending = null;
    $('#import-note').textContent = `That did not work: ${e.message}. Your current game is untouched.`;
  }
}

const example = (tier) => (tier === 'special' ? SPECIAL_ITEMS[1] : LISTABLE.findLast((i) => i.tier === tier)).id;

const actions = {
  title: () => showTitle(),
  nav: (id) => {
    play('glide');
    if (id === 'market') { if (view.screen === 'market') view.feedScroll = 0; goMarket(); return; }
    if (view.screen === 'market') view.feedScroll = scrollY;
    Object.assign(view, { screen: id, id: null });
    render({ top: true });
  },
  menu: () => { play('tap'); openMenu(); },
  mute: () => { settings.muted = !settings.muted; keepSettings(); play('knock'); if (sheet.open) openMenu(); },
  filter: (id) => { play('tap'); view.cat = id; render(); keepChipVisible(); },
  open: (id) => {
    if (view.screen === 'market') view.feedScroll = scrollY;
    const { meet, itemId, tier } = S.findListing(state, id);
    const h = meet.haggle;
    const first = S.reveal(state, id);
    Object.assign(view, { screen: 'meet', id, stage: h ? 'deal' : 'look', reveal: first && !isBig(tier) });
    if (h?.status === 'open' && state.cash >= 1) startOffer();
    if (first && tier === 'rare') sayNow(aboutTier(tier));
    render({ top: true });
    if (first && isBig(tier)) spotlight(itemId, undefined, aboutTier(tier)); else play(first ? tier : 'glide');
    view.reveal = false;
    if (first) announce(`${CONFIG.tiers[tier].label} item`);
  },
  dismiss: (id) => { play('tap'); S.removeListing(state, id); render(); },
  back: () => { play('glide'); goMarket(); },
  check: (spot) => {
    const res = S.inspect(state, view.id, spot);
    if (!res) return;
    play(res.fault ? 'found' : 'clear');
    render();
    announce(res.fault ? `Found: ${res.fault.name}` : 'Nothing found');
  },
  deal: () => { play('glide'); S.openHaggle(state, view.id); view.stage = 'deal'; if (current().meet.haggle.status === 'open' && state.cash >= 1) startOffer(); render({ top: true }); },
  look: () => { play('glide'); view.stage = 'look'; render({ top: true }); },
  less: () => { setOffer(view.offer - offerRange(current(), state).step); showOffer(); },
  more: () => { setOffer(view.offer + offerRange(current(), state).step); showOffer(); },
  offer: () => move({ type: 'offer', amount: view.offer }),
  pointOut: () => move({ type: 'pointOut' }),
  cashNow: () => move({ type: 'cashNow' }),
  walk: () => move({ type: 'walk' }),
  accept: () => { if (S.acceptAsk(state, view.id)) { play('agree'); cheerDeal(); render(); } },
  decline: () => { play('glide'); S.removeListing(state, view.id); goMarket(); },
  'leave-gone': () => { play('glide'); S.removeListing(state, view.id); goMarket(); },
  buy: () => { const item = S.buy(state, view.id, today()); if (item) { play('sale'); goMarket(); giveAwards(() => showBought(item)); } },
  bench: openBench,
  'to-garage': () => { play('glide'); view.screen = 'garage'; render({ top: true }); },
  shop: (spot) => fix(spot, 'shop'),
  diy: (spot) => fix(spot, 'diy'),
  'ask-less': () => { setAsk(view.ask - priceRange(ownedItem()).step); showAsk(); },
  'ask-more': () => { setAsk(view.ask + priceRange(ownedItem()).step); showAsk(); },
  list: () => { if (S.listForSale(state, view.id, view.ask)) { play('knock'); view.benchNote = ''; render(); announce('Listed. Waiting for offers.'); } },
  'take-down': () => { const { price } = ownedItem().sale; S.takeDown(state, view.id); setAsk(price); render(); },
  shelve: () => { if (S.toShelf(state, view.id)) { play('knock'); view.screen = 'shelf'; render({ top: true }); } },
  'to-table': (id) => { if (S.toTable(state, id)) { play('knock'); render(); toast(`${itemById(S.findOwned(state, id).itemId).name} is on your table.`); } },
  refuse: (n) => { if (S.declineOffer(state, view.id, n)) { play('tap'); render(); } },
  sell: (n) => {
    const r = S.acceptOffer(state, view.id, n, today());
    if (!r) return;
    view.screen = 'garage';
    render({ top: true });
    openSheet(receiptView(r, state, r.taught ? remark('firstFlip') : r.profit < 0 ? remark('badDeal') : null), () => catchUp());
    countTo($('#won'), r.profit, (v) => (v > 0 ? '+' : '') + S.money(v), 0);
    play(r.profit > 0 ? 'sale' : 'loss');
    if (r.profit > 0) { const at = $('#won').getBoundingClientRect(); sparkles(at.left + at.width / 2, at.top, 18, sheet); }
  },
  curb: () => { const item = S.takeCurbFind(state, today()); if (item) giveAwards(() => openBench(item.id)); },
  'dex-cat': (id) => { play('tap'); view.dexCat = id; render(); },
  'dex-tier': (id) => { play('tap'); view.dexTier = id; render(); keepChipVisible(); },
  'dex-open': (id) => { play(state.dex[id] ? 'knock' : 'tap'); openSheet(dexEntry(state, id)); },
  'look-inside': (id) => {
    if ($('#secret').firstChild) return;
    $('#secret').innerHTML = secretView(id);
    play('special');
    const at = $('#secret').getBoundingClientRect();
    sparkles(at.left + at.width / 2, at.top, 16, sheet);
  },
  upgrade: (id) => {
    if (!S.buyUpgrade(state, id)) return;
    play('fixed');
    render();
    announce(`${UPGRADES[id].name} is now level ${state.upgrades[id]}`);
  },
  'edit-profile': () => { play('tap'); openSheet(profileView(state)); },
  hush: () => { saying = null; play('tap'); render(); },
  tiers: () => { play('tap'); openSheet(menu.tiersView()); },
  preview: (tier) => { sheet.close(); spotlight(example(tier), () => openSheet(menu.tiersView()), aboutTier(tier)); },
  theme: (id) => { settings.theme = id; if (id === 'auto') delete document.documentElement.dataset.theme; keepSettings(); openMenu(); },
  lessons: () => { state.tutorial = 'on'; $('#coach').dataset.id = ''; sheet.close(); render(); },
  'skip-lessons': () => { state.tutorial = 'done'; tipsQuietAt = deals(); render(); },
  'read-tip': (id) => { play('tap'); readTip(state, id); tipsQuietAt = deals(); render(); },
  credits: () => openSheet(menu.creditsView()),
  export: () => { persist(); openSheet(menu.exportView(encode(state))); },
  download: () => {
    const url = URL.createObjectURL(new Blob([$('#save-text').value], { type: 'application/json' }));
    Object.assign(document.createElement('a'), { href: url, download: `flip-rivals-save-${today()}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    $('#export-note').textContent = 'Check your downloads. If nothing arrived, use Copy as text.';
  },
  copy: async () => {
    const box = $('#save-text');
    try { await navigator.clipboard.writeText(box.value); $('#export-note').textContent = 'Copied. Paste it somewhere safe.'; } catch { box.focus(); box.select(); $('#export-note').textContent = 'The text is selected. Copy it now.'; }
  },
  import: () => openSheet(menu.importView()),
  'check-import': async () => {
    const file = $('#save-file').files[0];
    const pasted = $('#import-text').value;
    if (!pasted.trim() && !file) { $('#import-note').textContent = 'Choose a file or paste the text first.'; return; }
    if (file && file.size > 5e6) { $('#import-note').textContent = 'That file is too big to be a save.'; return; }
    checkImport(pasted.trim() ? pasted : await file.text());
  },
  'do-import': () => { if (!pending) return; persist(); keepBackup(storage); replaceGame(pending); pending = null; toast('Your imported game is ready.'); },
  'ask-new': () => openSheet(menu.newGameView()),
  new: () => { persist(); keepBackup(storage); replaceGame(S.newGame(randomSeed())); },
};

function keepChipVisible() {
  document.querySelector('.chips [aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
}

// Actions that only look around. Everything else is saved straight away.
const LOOKING = new Set(['title', 'menu', 'mute', 'filter', 'less', 'more', 'ask-less', 'ask-more', 'dex-cat', 'dex-tier', 'dex-open', 'edit-profile', 'tiers', 'preview', 'theme', 'credits', 'export', 'download', 'copy', 'import', 'check-import', 'ask-new', 'back', 'look', 'look-inside', 'hush', 'to-garage', 'nav']);

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled || spotlightOpen()) return;
  actions[b.dataset.act](b.dataset.id);
  if (!LOOKING.has(b.dataset.act)) persist();
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'offer') { setOffer(Number(e.target.value)); showOffer(); }
  if (e.target.id === 'ask') { setAsk(Number(e.target.value)); showAsk(); }
});

let sinceSave = 0;
setInterval(() => {
  if (document.hidden || !isPlaying() || elsewhere) return;
  const before = state.garage.reduce((sum, i) => sum + (i.sale?.made ?? 0), 0);
  const changed = S.tick(state, 1);
  if (state.garage.reduce((sum, i) => sum + (i.sale?.made ?? 0), 0) > before) play('knock');
  if (state.daily.day !== today() && !sheet.open && !spotlightOpen()) catchUp();
  sinceSave += 1;
  if (changed || sinceSave >= 10) { sinceSave = 0; persist(); }
  showOfferCount();
  if (view.screen === 'meet' || view.screen === 'dex' || view.screen === 'shelf' || view.screen === 'shop') return;
  const item = view.screen === 'item' ? ownedItem() : null;
  if (item && !item.sale) return;      // do not disturb the price slider
  if (changed) { render(); return; }
  if (item) document.querySelectorAll('[data-bid]').forEach((el) => { el.textContent = offerTime(item, item.sale.slots[el.dataset.bid]); });
  document.querySelectorAll('[data-slot]').forEach((el) => { el.textContent = timeLeft(state, state.feed[el.dataset.slot]); });
}, 1000);

const saveNow = () => { if (isPlaying()) persist(); };
addEventListener('pagehide', saveNow);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });

// Two open tabs would overwrite each other, so the older one steps aside.
addEventListener('storage', (e) => {
  if (e.key !== KEYS.main || e.newValue === null || elsewhere || !isPlaying()) return;
  elsewhere = true;
  openSheet('<form method="dialog"><h2>Playing somewhere else</h2><p>Flip Rivals is open in another tab. This tab has stopped so your progress stays safe.</p><button type="button" class="main" id="take-over">Play here instead</button></form>');
  $('#take-over').onclick = () => location.reload();
});
sheet.addEventListener('cancel', (e) => { if (elsewhere) e.preventDefault(); });
sheet.addEventListener('close', () => {
  if (elsewhere) { sheet.showModal(); return; }
  if (sheet.open) return;              // already showing the next one
  const next = afterSheet;
  afterSheet = null;
  next?.();
});
sheet.addEventListener('submit', (e) => {
  if (e.target.id !== 'profile-form' || e.submitter?.value !== 'save') return;
  S.setProfile(state, { player: $('#p-player').value, shop: $('#p-shop').value, title: $('#p-title').value, ribbon: e.target.elements.ribbon.value });
  play('agree');
  persist();
  render();
});   // some browsers let a second Escape through

// ---- Title screen ----
let started = Boolean(loaded.state);
function greet() {
  const fan = started && Math.random() < CONFIG.julz.aureliaGreeting;
  const { text, mood } = remark(fan ? 'aurelia' : started ? 'welcomeBack' : 'title');
  $('#julz-says').textContent = text;
  $('#julz').innerHTML = julzFigure({ mood, look: started ? 'skating' : 'everyday' });
}
function showTitle() {
  persist();
  document.body.dataset.title = 'open';
  $('#game').inert = true;
  $('#play').textContent = started ? 'Continue' : 'Play';
  greet();
  $('#play').focus({ preventScroll: true });
}
$('#play').addEventListener('click', () => {
  play('glide');
  started = true;
  document.body.dataset.title = 'closed';
  $('#game').inert = false;
  $('#title-note').textContent = '';
  render({ top: true });
  persist();
  catchUp(() => render());
});
$('#title-sound').addEventListener('click', () => { settings.muted = !settings.muted; keepSettings(); play('knock'); });
$('#title-credits').addEventListener('click', () => openSheet(menu.creditsView()));

applySettings();
render();
greet();
$('#play').textContent = started ? 'Continue' : 'Play';
for (const b of document.querySelectorAll('#title button')) b.disabled = false;
const NOTES = {
  restored: `Your last save was damaged (${loaded.problem}), so the backup was loaded. Anything from your last visit may be missing.`,
  broken: `Your save could not be read: ${loaded.problem}. The damaged copy is kept in this browser. If you exported a save, use Import save in the menu.`,
};
$('#title-note').textContent = NOTES[loaded.status] ?? (loaded.from && loaded.from < 2 ? 'The shop has changed! Your money and records came along, and your old stock was paid back.' : '');
window.gameStarted = true;
