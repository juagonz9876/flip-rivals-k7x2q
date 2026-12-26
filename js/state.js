// The game state, and the only functions that change it. No page access here.
import { CONFIG } from './config.js';
import { makeRng } from './rng.js';
import { REPLIES } from './data/text.js';
import { checkSpot, currentValue } from './systems/damage.js';
import { SELLERS } from './data/characters.js';
import { itemById } from './data/items.js';
import { dailyDeals, daysBetween, nextStreak, streakGift } from './systems/daily.js';
import { discover, recordSale } from './systems/dex.js';
import { bonuses, nextCost, rankOf } from './systems/growth.js';
import { generateAffordable, generateListing, generateTutorial } from './systems/listings.js';
import * as haggling from './systems/haggle.js';
import { makeReceipt, recommended, startSale, tickSale } from './systems/offers.js';
import { makeProfile } from './systems/profile.js';
import { diyCost, isOpen, shopCost, tryRepair } from './systems/repair.js';
import { RANKS } from './data/ranks.js';

export const money = (n) => (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');

const freshMeet = (state) => ({ checksLeft: CONFIG.inspection.checks + bonuses(state).checks, checked: [], found: [], haggle: null, log: [], revealed: false });

export function newGame(seed) {
  const state = {
    seed, cash: CONFIG.start.cash, slots: CONFIG.start.tableSpaces,
    made: 0, purchases: 0, playSeconds: 0, feed: [], garage: [], shelf: [],
    xp: 0, profit: 0, flips: 0, curbFinds: 0, awards: 0,
    dex: {},                 // item id -> { found, best, sold }
    met: {},                 // seller id -> finished meetings
    tutorial: 'on',
    upgrades: {},            // track id -> level
    rankSeen: 1,             // the last rank whose gift was handed over
    daily: { day: '', streak: 0, best: 0 },
    profile: makeProfile(null, 0),
    tips: [],                // the tips from Julz that were already read
  };
  for (let i = 0; i < CONFIG.feed.size; i++) state.feed.push({ listing: null, refillAt: 0 });
  state.feed[0].listing = { ...generateTutorial(`${seed}-${state.made++}`), meet: freshMeet(state) };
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
  listing.meet = freshMeet(state);
  state.feed[i] = { listing, refillAt: 0 };
}

// Adds whole seconds of play time. Returns true when a listing or an offer changed.
export function tick(state, seconds) {
  let changed = false;
  const bonus = bonuses(state);
  for (let n = 0; n < seconds; n++) {
    for (const item of state.garage) if (item.sale && tickSale(item, bonus)) changed = true;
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
  const fault = checkSpot(listing, spot, bonuses(state).find);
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
    listing.meet.haggle = haggling.startHaggle(listing, bonuses(state).patience);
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
    result = haggling.pointOut(listing, meet.haggle, found, bonuses(state).pointOut);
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
export function projectedProfit(listing, price, bonus) {
  const repairs = foundFaults(listing).reduce((sum, f) => sum + shopCost(f, bonus), 0);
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
  const bonus = bonuses(state);
  if ((how === 'diy' ? diyCost(fault, bonus) : shopCost(fault, bonus)) > state.cash) return null;
  const result = tryRepair(item, fault, how, bonus);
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
  const receipt = makeReceipt({ paid: item.paid, repairs: item.repairs, price: item.sale.slots[i].amount, xpBonus: bonuses(state).xp });
  state.garage = state.garage.filter((x) => x !== item);
  state.cash += receipt.price - receipt.fee;
  state.profit += receipt.profit;
  state.xp += receipt.xp;
  fitSpaces(state);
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
export const shelfSpaces = (state) => CONFIG.shelf.spaces + bonuses(state).shelf;
export const shelfFull = (state) => state.shelf.filter(canSell).length >= shelfSpaces(state);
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

// ---- Growth ----
// Table spaces come from the start number plus every bonus.
export function fitSpaces(state) { state.slots = CONFIG.start.tableSpaces + bonuses(state).spaces; }

export function buyUpgrade(state, id) {
  const cost = nextCost(state, id);
  if (cost === null || cost > state.cash) return false;
  state.cash -= cost;
  state.upgrades[id] = (state.upgrades[id] ?? 0) + 1;
  fitSpaces(state);
  return true;
}

// Hands over what new ranks bring. Returns { rank, rows, gift }, or null when there is nothing new.
export function claimRanks(state) {
  const rank = rankOf(state.xp);
  if (rank <= state.rankSeen) return null;
  const rows = RANKS.slice(state.rankSeen, rank);
  const gift = rows.reduce((sum, r) => sum + (r.gift ?? 0), 0);
  state.cash += gift;
  state.rankSeen = rank;
  fitSpaces(state);
  return { rank, rows, gift };
}

export function setProfile(state, changes) {
  state.profile = makeProfile({ ...state.profile, ...changes }, state.xp);
}

// ---- A new day ----
// Swaps in fresh listings and the Daily Deals. Deals you are talking about stay, and so does the tutorial.
// Returns { first, gap, streak, gift }, or null when it is still the same day.
export function startDay(state, day) {
  const { daily } = state;
  const first = !daily.day;
  const gap = first ? 0 : daysBetween(daily.day, day);
  if (!first && (gap === 0 || gap === -1)) return null;      // one day back is only a time zone
  const keep = (slot, i) => slot.listing?.meet.haggle || (state.tutorial === 'on' && i === 0);
  const free = state.feed.map((slot, i) => (keep(slot, i) ? -1 : i)).filter((i) => i >= 0);
  for (const i of free) state.feed[i] = { listing: null, refillAt: 0 };
  daily.day = day;
  const deals = dailyDeals(day, state.seed).filter((d) => !state.feed.some((s) => s.listing?.id === d.id) && !findOwned(state, d.id) && !state.shelf.some((x) => x.id === d.id));
  for (const deal of deals) {
    if (free.length) state.feed[free.shift()].listing = { ...deal, meet: freshMeet(state) };
  }
  for (const i of free) fillSlot(state, i);
  if (gap < 0) return null;                                  // the clock was wrong before, so just carry on from today
  daily.streak = first ? 1 : nextStreak(daily.streak, gap);
  daily.best = Math.max(daily.best, daily.streak);
  const gift = first ? 0 : streakGift(daily.streak);
  state.cash += gift;
  return { first, gap, streak: daily.streak, gift };
}

export { recommended };
