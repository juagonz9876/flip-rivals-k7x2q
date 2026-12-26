import { CONFIG } from '../config.js';
import { makeRng } from '../rng.js';
import { closeGap } from './growth.js';

// status: open, final (take it or leave it), agreed, gone
export function startHaggle(listing, extraPatience = 0) {
  return {
    status: 'open', ask: listing.ask, patience: CONFIG.sellers[listing.seller].patience + extraPatience,
    floor: listing.floor, turn: 0, cashNow: false, used: {}, price: null,
  };
}

export function hiddenFloor(listing, leverage = 0) {
  return Math.max(1, Math.round(Math.max(listing.ask * CONFIG.haggle.floorMin, listing.floor - leverage)));
}

export function leverageFrom(foundFaults) {
  return CONFIG.haggle.leverageShare * foundFaults.reduce((sum, f) => sum + f.quote, 0);
}

export const knowsDamage = (listing) =>
  makeRng(`${listing.seed}/knows`).next() < CONFIG.sellers[listing.seller].knows;

// Every seller shows one of two gestures. "room" means they would drop more than usual for their kind.
export function tellOf(listing) {
  const s = CONFIG.sellers[listing.seller];
  return 1 - listing.floor / listing.ask >= (s.dropLow + s.dropHigh) / 2 ? 'room' : 'firm';
}

export function acceptChance(offer, floor, ask, bonus = 0) {
  if (offer >= ask) return 1;
  if (offer < floor) return 0;
  const h = CONFIG.haggle;
  return Math.min(1, h.acceptBase + h.acceptRange * ((offer - floor) / (ask - floor)) + bonus);
}

const dice = (listing, h) => makeRng(`${listing.seed}/haggle/${h.turn}`).next();

// Every move returns { haggle, reply } and leaves the old state untouched.
export function makeOffer(listing, h, offer) {
  if (h.status !== 'open') return { haggle: h, reply: null };
  const c = CONFIG.haggle;
  const { floor } = h;
  const next = { ...h, turn: h.turn + 1, cashNow: false };
  const chance = acceptChance(offer, floor, h.ask, h.cashNow ? c.cashNowBonus : 0);
  if (chance > 0 && dice(listing, h) < chance) {
    return { haggle: { ...next, status: 'agreed', price: Math.min(offer, h.ask) }, reply: 'accepted' };
  }
  let reply;
  if (offer >= floor) {
    next.patience -= 1;
    next.ask = Math.max(offer + 1, Math.round(h.ask - (h.ask - offer) * c.refusedDrop));
    next.ask = Math.min(h.ask, next.ask);
    reply = 'refused';
  } else {
    const insult = offer < floor * c.insultLine;
    next.patience -= insult ? 2 : 1;
    next.ask = Math.max(floor, Math.round(h.ask - (h.ask - floor) * c.lowDrop));
    reply = insult ? 'insult' : 'low';
  }
  if (next.patience <= 0) return { haggle: { ...next, patience: 0, status: 'gone' }, reply: 'left' };
  return { haggle: next, reply };
}

export function payAsk(h) {
  if (h.status !== 'open' && h.status !== 'final') return h;
  return { ...h, status: 'agreed', price: h.ask };
}

export function pointOut(listing, h, foundFaults, bonus = 0) {
  if (h.status !== 'open' || h.used.pointOut || !foundFaults.length) return { haggle: h, reply: null };
  const aware = knowsDamage(listing);
  const rule = CONFIG.haggle.pointOut[aware ? 'aware' : 'unaware'];
  const leverage = leverageFrom(foundFaults);
  const drop = Math.max(1, Math.round(Math.max(leverage * closeGap(rule.share, bonus), h.ask * rule.min)));
  const ask = Math.max(1, h.ask - drop);
  // The hidden price moves too, so it can never hold the asking price up.
  const floor = Math.min(ask, h.floor, hiddenFloor(listing, leverage));
  return { haggle: { ...h, floor, ask, used: { ...h.used, pointOut: true } }, reply: aware ? 'pointOutAware' : 'pointOut' };
}

export function offerCashNow(h) {
  if (h.status !== 'open' || h.used.cashNow) return { haggle: h, reply: null };
  return { haggle: { ...h, cashNow: true, used: { ...h.used, cashNow: true } }, reply: 'cashNow' };
}

export function walkAway(listing, h) {
  if (h.status !== 'open' || h.used.walk) return { haggle: h, reply: null };
  const c = CONFIG.haggle;
  const next = { ...h, turn: h.turn + 1, used: { ...h.used, walk: true } };
  if (makeRng(`${listing.seed}/walk`).next() >= c.walkCallback) return { haggle: { ...next, status: 'gone' }, reply: 'letGo' };
  const { floor } = h;
  return { haggle: { ...next, status: 'final', ask: Math.round(floor + (h.ask - floor) * c.walkFinal) }, reply: 'callback' };
}
