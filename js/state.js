// The game state, and the only functions that change it. No page access here.
import { CONFIG } from './config.js';
import { makeRng } from './rng.js';
import { REPLIES } from './data/text.js';
import { checkSpot, currentValue } from './systems/damage.js';
import { SELLERS } from './data/characters.js';
import { itemById } from './data/items.js';
import { discover, recordSale } from './systems/dex.js';
import { generateAffordable, generateListing, generateTutorial } from './systems/listings.js';
import * as haggling from './systems/haggle.js';
import { makeReceipt, recommended, startSale, tickSale } from './systems/offers.js';
import { diyCost, isOpen, tryRepair } from './systems/repair.js';

export const money = (n) => (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');

const freshMeet = () => ({ checksLeft: CONFIG.inspection.checks, checked: [], found: [], haggle: null, log: [], revealed: false });

export function newGame(seed) {
  const state = {
    seed, cash: CONFIG.start.cash, slots: CONFIG.start.tableSpaces,
    made: 0, purchases: 0, playSeconds: 0, feed: [], garage: [], shelf: [],
    xp: 0, profit: 0, flips: 0, curbFinds: 0, awards: 0,
    dex: {},                 // item id -> { found, best, sold }
    met: {},                 // seller id -> finished meetings
    tutorial: 'on',
    tips: [],                // the tips from Julz that were already read
  };
  for (let i = 0; i < CONFIG.feed.size; i++) state.feed.push({ listing: null, refillAt: 0 });
  state.feed[0].listing = { ...generateTutorial(`${seed}-${state.made++}`), meet: freshMeet() };
  state.feed.forEach((slot, i) => { if (!slot.listing) fillSlot(state, i); });
  return state;
}

function fillSlot(state, i) {
  const seed = `${state.seed}-${state.made++}`;
  const ctx = { cash: state.cash, isProtected: state.purchases < CONFIG.damage.protectedPurchases };
  const affordable = state.feed.filter((s) => s.listing && s.listing.ask <= state.cash).length;
  const emptyAfter = state.feed.filter((s) => !s.listing).length - 1;
  const mustFit = affordable + emptyAfter < CONFIG.feed.minAffordable;
  const listing = mustFit ? generateAffordable(seed, ctx, state.cash) : generateListing(seed, ctx);
  listing.meet = freshMeet();
  state.feed[i] = { listing, refillAt: 0 };
}

// Adds whole seconds of play time. Returns true when a listing or an offer changed.
export function tick(state, seconds) {
  let changed = false;
  for (let n = 0; n < seconds; n++) {
    for (const item of state.garage) if (item.sale && tickSale(item)) changed = true;
  }
  state.playSeconds += seconds;
  state.feed.forEach((slot, i) => {
    if (!slot.listing && state.playSeconds >= slot.refillAt) { fillSlot(state, i); changed = true; }
  });
  return changed;
}

export const findListing = (state, id) => state.feed.find((s) => s.listing?.id === id)?.listing ?? null;

export function removeListing(state, id) {
  const i = state.feed.findIndex((s) => s.listing?.id === id);
  if (i >= 0) state.feed[i] = { listing: null, refillAt: state.playSeconds + CONFIG.feed.refillSeconds };
}

export const foundFaults = (listing) => listing.faults.filter((f) => listing.meet.found.includes(f.spot));

export function inspect(state, id, spot) {
  const listing = findListing(state, id);
  const meet = listing?.meet;
  const over = meet?.haggle && meet.haggle.status !== 'open';
  if (!meet || over || meet.checksLeft < 1 || meet.checked.includes(spot)) return null;
  meet.checksLeft -= 1;
  meet.checked.push(spot);
  const fault = checkSpot(listing, spot);
  if (fault) meet.found.push(spot);
  return { fault };
}

// The spotlight plays the first time a seller shows you the item.
export function reveal(state, id) {
  const meet = findListing(state, id)?.meet;
  if (!meet || meet.revealed) return false;
  meet.revealed = true;
  return true;
}

function say(listing, who, text) { listing.meet.log.push({ who, text }); }

export const knowsTell = (state, who) => (state.met[who] ?? 0) > 0;
const finishMeeting = (state, listing) => { state.met[listing.who] = (state.met[listing.who] ?? 0) + 1; };

function sellerSays(listing, reply) {
  const h = listing.meet.haggle;
  const line = makeRng(`${listing.seed}/say/${listing.meet.log.length}`).pick(REPLIES[reply]);
  say(listing, 'seller', line.replace('{ask}', money(h.ask)));
}

export function openHaggle(state, id) {
  const listing = findListing(state, id);
  if (listing && !listing.meet.haggle) {
    listing.meet.haggle = haggling.startHaggle(listing);
    say(listing, 'seller', `${listing.hello} I am asking ${money(listing.ask)}.`);
    say(listing, 'tell', SELLERS[listing.who].tell[haggling.tellOf(listing)]);
  }
  return listing;
}

// move: { type: 'offer', amount } | pointOut | cashNow | walk
export function haggleMove(state, id, move) {
  const listing = openHaggle(state, id);
  if (!listing) return null;
  const { meet } = listing;
  const found = foundFaults(listing);
  let result;
  let mine;
  if (move.type === 'offer') {
    const amount = Math.round(move.amount);
    if (!(amount >= 1) || amount > state.cash) return null;
    mine = `${money(amount)}?`;
    result = haggling.makeOffer(listing, meet.haggle, amount);
  } else if (move.type === 'pointOut') {
    mine = `I found something: ${found.map((f) => f.name.toLowerCase()).join(', ')}.`;
    result = haggling.pointOut(listing, meet.haggle, found);
  } else if (move.type === 'cashNow') {
    mine = 'I have cash with me right now.';
    result = haggling.offerCashNow(meet.haggle);
  } else if (move.type === 'walk') {
    mine = 'I think I will pass.';
    result = haggling.walkAway(listing, meet.haggle);
  }
  if (!result?.reply) return null;
  meet.haggle = result.haggle;
  say(listing, 'you', mine);
  sellerSays(listing, result.reply);
  if (result.haggle.status === 'gone') finishMeeting(state, listing);
  return result.reply;
}

export function acceptAsk(state, id) {
  const listing = openHaggle(state, id);
  if (!listing || listing.meet.haggle.ask > state.cash) return false;
  listing.meet.haggle = haggling.payAsk(listing.meet.haggle);
  return listing.meet.haggle.status === 'agreed';
}

const own = (item, paid, found) => ({
  ...item, faults: item.faults.map((f) => ({ ...f })), paid, found, repairs: 0, benched: false, sale: null, salesStarted: 0,
});

export const garageFull = (state) => state.garage.length >= state.slots;

// Pays the agreed price and moves the item to the garage.
export function buy(state, id, today = '') {
  const listing = findListing(state, id);
  const h = listing?.meet.haggle;
  if (h?.status !== 'agreed' || h.price > state.cash || garageFull(state)) return null;
  state.cash -= h.price;
  state.purchases += 1;
  const { meet, ...item } = listing;
  const owned = own(item, h.price, [...meet.found]);
  state.garage.push(owned);
  finishMeeting(state, listing);
  owned.isNew = discover(state.dex, owned.itemId, today);
  removeListing(state, id);
  return owned;
}

// What a clean sale at the estimate would leave, counting only the damage you know about.
export function projectedProfit(listing, price) {
  const repairs = foundFaults(listing).reduce((sum, f) => sum + f.quote, 0);
  const fee = Math.round(listing.estimate * CONFIG.fees.localBuyer);
  return { repairs, fee, profit: listing.estimate - fee - repairs - price };
}

export const findOwned = (state, id) => state.garage.find((i) => i.id === id) ?? null;

// First visit to the workbench shows every remaining fault. Returns the newly found ones.
export function openWorkbench(state, id) {
  const item = findOwned(state, id);
  if (!item || item.benched) return [];
  const fresh = item.faults.filter((f) => !item.found.includes(f.spot));
  item.benched = true;
  item.fresh = fresh.map((f) => f.spot);
  item.found = item.faults.map((f) => f.spot);
  return fresh;
}

export function repair(state, id, spot, how) {
  const item = findOwned(state, id);
  const fault = item?.faults.find((f) => f.spot === spot);
  if (!fault || !item.benched || item.sale || !isOpen(fault)) return null;
  if ((how === 'diy' ? diyCost(fault) : fault.quote) > state.cash) return null;
  const result = tryRepair(item, fault, how);
  if (!result) return null;
  state.cash -= result.cost;
  item.repairs += result.cost;
  if (result.success) fault.repaired = true;
  else fault.failed = (fault.failed ?? 0) + 1;
  return result;
}

export function listForSale(state, id, price) {
  const item = findOwned(state, id);
  const whole = Math.round(price);
  if (!item || !item.benched || item.sale || !(whole >= 1)) return false;
  item.salesStarted += 1;
  item.sale = startSale(whole);
  return true;
}

export function takeDown(state, id) {
  const item = findOwned(state, id);
  if (item) item.sale = null;
}

export const liveOffers = (item) => item.sale?.slots.filter(Boolean) ?? [];
const slotOf = (item, n) => item?.sale?.slots.findIndex((o) => o?.n === n) ?? -1;

export function declineOffer(state, id, n) {
  const item = findOwned(state, id);
  const i = slotOf(item, n);
  if (i >= 0) item.sale.slots[i] = null;
  return i >= 0;
}

// Sells to a local buyer, frees the garage space and returns the receipt.
export function acceptOffer(state, id, n, today = '') {
  const item = findOwned(state, id);
  const i = slotOf(item, n);
  if (i < 0) return null;
  const receipt = makeReceipt({ paid: item.paid, repairs: item.repairs, price: item.sale.slots[i].amount });
  state.garage = state.garage.filter((x) => x !== item);
  state.cash += receipt.price - receipt.fee;
  state.profit += receipt.profit;
  state.xp += receipt.xp;
  state.flips += 1;
  recordSale(state.dex, item.itemId, receipt.profit, today);
  const taught = state.tutorial === 'on';
  state.tutorial = 'done';
  return { ...receipt, item, taught };
}

export function profitAt(item, price) {
  return makeReceipt({ paid: item.paid, repairs: item.repairs, price });
}

// Shelf: storage for doubles and favourites. Items there cannot be repaired or sold.
export const shelfFull = (state) => state.shelf.filter(canSell).length >= CONFIG.shelf.spaces;
export const canSell = (item) => item.tier !== 'special';

export function toShelf(state, id) {
  const item = findOwned(state, id);
  if (!item || item.sale || shelfFull(state)) return false;
  state.garage = state.garage.filter((x) => x !== item);
  state.shelf.push(item);
  return true;
}

export function toTable(state, id) {
  const item = state.shelf.find((x) => x.id === id);
  if (!item || !canSell(item) || garageFull(state)) return false;
  state.shelf = state.shelf.filter((x) => x !== item);
  state.garage.push(item);
  return true;
}

export const AWARD_REASONS = ['event', 'milestone', 'collection', 'couple'];

// The only way a Special item enters the game. js/systems/awards.js decides when one is due.
export function awardSpecial(state, itemId, reason, today = '') {
  const item = itemById(itemId);
  if (item?.tier !== 'special' || !(item.awardedBy ?? AWARD_REASONS).includes(reason)) return null;
  const id = `${state.seed}/award/${state.awards++}`;
  const owned = {
    id, seed: id, itemId, cat: item.cat, tier: item.tier, title: item.name, era: 'Modern', quirk: 'none', tag: 'Mint',
    fullValue: 0, estimate: 0, ask: 0, faults: [], paid: 0, found: [], repairs: 0, benched: true, sale: null, salesStarted: 0, reason,
  };
  state.shelf.push(owned);
  owned.isNew = discover(state.dex, itemId, today);
  return owned;
}

export const isBroke = (state) =>
  !state.garage.length && !state.shelf.some(canSell) && state.cash < CONFIG.curbFind.cashBelow;

// A free, damaged item for a player with no money and nothing to sell.
export function takeCurbFind(state, today = '') {
  if (!isBroke(state)) return null;
  const c = CONFIG.curbFind;
  const seed = `${state.seed}/curb/${state.curbFinds++}`;
  let best = null;
  for (let n = 0; n < c.tries; n++) {
    const l = generateListing(`${seed}/${n}`, { isProtected: true });
    if (!l.faults.length || !['Worn', 'Rusty'].includes(l.tag)) continue;
    const value = currentValue(l.fullValue, l.faults);
    best = l;
    if (value >= c.valueLow && value <= c.valueHigh) break;
  }
  const item = own(best, 0, []);
  state.garage.push(item);
  item.isNew = discover(state.dex, item.itemId, today);
  return item;
}

export { recommended };
