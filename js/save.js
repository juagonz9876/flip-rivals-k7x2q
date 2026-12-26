// Saving and loading. Storage is passed in, so tests can use a fake one.
import { CONFIG } from './config.js';
import { BUYERS, SELLERS } from './data/characters.js';
import { itemById } from './data/items.js';
import { SPOTS } from './data/text.js';
import { ERAS, quirksFor } from './data/traits.js';
import { UPGRADES } from './data/upgrades.js';
import { fitSpaces, newGame } from './state.js';
import { rankOf } from './systems/growth.js';
import { makeProfile } from './systems/profile.js';
import { MILESTONES } from './systems/tips.js';

export const SAVE_VERSION = 4;
export const KEYS = { main: 'fliprivals.save', backup: 'fliprivals.save.backup', broken: 'fliprivals.save.broken' };
const APP = 'flip-rivals';

// Each step turns a state of version n into version n + 1. Never edit an old step, add a new one.
export const MIGRATIONS = {
  // 1: the first prototype, with electronics and car parts. Those items no longer exist,
  // so the player gets back what they paid for them and keeps cash, profit, XP and flips.
  1: (old) => {
    const fresh = newGame(String(old.seed));
    const refund = (old.garage ?? []).reduce((sum, i) => sum + (Number(i.paid) || 0) + (Number(i.repairs) || 0), 0);
    return {
      ...fresh, cash: old.cash + refund, purchases: old.purchases ?? 0, playSeconds: old.playSeconds ?? 0,
      xp: old.xp ?? 0, profit: old.profit ?? 0, flips: old.flips ?? 0, curbFinds: old.curbFinds ?? 0,
      tutorial: old.flips ? 'done' : 'on',
    };
  },
  // 2: before Julz gave tips. Milestones that were already passed count as read, so they do not all pop up at once.
  2: (old) => ({ ...old, tips: Object.keys(MILESTONES).filter((id) => MILESTONES[id](old)) }),
  // 3: before ranks, upgrades, days and the shop card. XP was already counted, so the ranks it is worth arrive
  // together on the next visit, with their gifts. The upgrade tip is new, so everybody still gets it.
  3: (old) => ({
    ...old, upgrades: {}, rankSeen: 1, daily: { day: '', streak: 0, best: 0 }, profile: {},
    tips: old.tips.filter((id) => id !== 'canUpgrade'),
  }),
};

export class SaveError extends Error {}
const fail = (why) => { throw new SaveError(why); };

// ---- Checking. A save can be damaged or edited, so nothing from it is trusted. ----
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const has = (table, key) => typeof key === 'string' && Object.hasOwn(table, key);
const need = (ok, why) => { if (!ok) fail(why); };
const int = (v, why, min = 0) => { need(Number.isSafeInteger(v) && v >= min, why); return v; };
const num = (v, why, min = 0) => { need(Number.isFinite(v) && v >= min, why); return v; };
const text = (v, why, max = 600) => { need(typeof v === 'string' && v.length <= max, why); return v; };
const list = (v, why, max) => { need(Array.isArray(v) && v.length <= max, why); return v; };

function checkCopy(raw, where) {
  need(isObject(raw), `${where} is not an item`);
  const item = itemById(raw.itemId);
  need(item, `${where} is an unknown item`);
  const spots = item.spots.map((s) => s[0]);
  need(has(ERAS, raw.era) && has(quirksFor(item.cat), raw.quirk) && has(CONFIG.conditions, raw.tag), `${where} has unknown details`);
  const faults = list(raw.faults, `${where} damage`, 5).map((f) => {
    need(isObject(f) && spots.includes(f.spot) && has(CONFIG.damage.severities, f.severity), `${where} damage`);
    return {
      spot: f.spot, severity: f.severity, loss: num(f.loss, `${where} damage`), quote: int(f.quote, `${where} damage`),
      name: SPOTS[f.spot].faults[f.severity],
      ...(f.repaired ? { repaired: true } : {}), ...(f.failed ? { failed: int(f.failed, `${where} damage`) } : {}),
    };
  });
  const known = (v) => list(v, `${where} checks`, 5).map((x) => { need(spots.includes(x), `${where} checks`); return x; });
  return {
    base: {
      id: text(raw.id, `${where} id`, 120), seed: text(raw.seed, `${where} id`, 120),
      itemId: item.id, cat: item.cat, tier: item.tier, title: item.name, era: raw.era, quirk: raw.quirk, tag: raw.tag,
      fullValue: num(raw.fullValue, `${where} value`), estimate: int(raw.estimate, `${where} value`), ask: int(raw.ask, `${where} price`), faults,
    },
    known,
  };
}

function checkSale(raw, where) {
  if (raw === null) return null;
  need(isObject(raw), `${where} sale`);
  const slots = list(raw.slots, `${where} offers`, CONFIG.offers.held).map((o) => {
    if (o === null) return null;
    need(isObject(o) && has(CONFIG.offers.buyers, o.type) && has(BUYERS, o.who), `${where} offers`);
    return { n: text(o.n, `${where} offers`, 40), type: o.type, who: o.who, amount: int(o.amount, `${where} offers`, 1), until: int(o.until, `${where} offers`) };
  });
  while (slots.length < CONFIG.offers.held) slots.push(null);
  return { price: int(raw.price, `${where} sale`, 1), clock: int(raw.clock, `${where} sale`), made: int(raw.made, `${where} sale`), slots };
}

function checkOwned(raw, where) {
  const { base, known } = checkCopy(raw, where);
  return {
    ...base, paid: int(raw.paid, `${where} price`), repairs: int(raw.repairs, `${where} repairs`), found: known(raw.found),
    fresh: raw.fresh ? known(raw.fresh) : [], benched: Boolean(raw.benched), salesStarted: int(raw.salesStarted, `${where} sale`),
    sale: checkSale(raw.sale ?? null, where), ...(raw.reason ? { reason: text(raw.reason, `${where} reason`, 20) } : {}),
  };
}

function checkHaggle(h) {
  if (h === null) return null;
  need(isObject(h) && ['open', 'final', 'agreed', 'gone'].includes(h.status) && isObject(h.used), 'a deal is damaged');
  return {
    status: h.status, ask: int(h.ask, 'deal price', 1), patience: int(h.patience, 'deal patience'), floor: int(h.floor, 'deal price', 1),
    turn: int(h.turn, 'deal turn'), cashNow: Boolean(h.cashNow), price: h.price === null ? null : int(h.price, 'deal price', 1),
    used: { ...(h.used.pointOut && { pointOut: true }), ...(h.used.cashNow && { cashNow: true }), ...(h.used.walk && { walk: true }) },
  };
}

function checkListing(raw, where) {
  const { base, known } = checkCopy(raw, where);
  need(has(SELLERS, raw.who) && SELLERS[raw.who].type === raw.seller && isObject(raw.meet), `${where} seller`);
  const m = raw.meet;
  return {
    ...base, ...(raw.daily === true ? { daily: true } : {}), seller: raw.seller, who: raw.who, floor: int(raw.floor, `${where} price`, 1), clues: [],
    hello: text(raw.hello, `${where} text`), description: text(raw.description, `${where} text`, 2000),
    meet: {
      checksLeft: int(m.checksLeft, `${where} checks`), checked: known(m.checked), found: known(m.found), haggle: checkHaggle(m.haggle), revealed: Boolean(m.revealed),
      log: list(m.log, `${where} chat`, 200).map((x) => { need(isObject(x) && ['you', 'seller', 'tell'].includes(x.who), `${where} chat`); return { who: x.who, text: text(x.text, `${where} chat`) }; }),
    },
  };
}

function checkDaily(raw) {
  need(isObject(raw) && typeof raw.day === 'string' && /^(\d{4}-\d\d-\d\d)?$/.test(raw.day), 'the day');
  return { day: raw.day, streak: int(raw.streak, 'the day'), best: int(raw.best, 'the day') };
}

// Rebuilds the state from known fields only. Throws SaveError when something is wrong.
export function checkState(raw) {
  need(isObject(raw), 'the save is empty');
  const state = {
    seed: text(raw.seed, 'seed', 60), cash: int(raw.cash, 'cash'), slots: int(raw.slots, 'table spaces', 1),
    made: int(raw.made, 'counter'), purchases: int(raw.purchases, 'counter'), playSeconds: num(raw.playSeconds, 'play time'),
    feed: list(raw.feed, 'listings', 60).map((s, i) => {
      need(isObject(s), 'listings');
      return { listing: s.listing === null ? null : checkListing(s.listing, `listing ${i + 1}`), refillAt: num(s.refillAt, 'listings') };
    }),
    garage: list(raw.garage, 'table', 500).map((x, i) => checkOwned(x, `table item ${i + 1}`)),
    shelf: list(raw.shelf, 'shelf', 500).map((x, i) => checkOwned(x, `shelf item ${i + 1}`)),
    xp: int(raw.xp, 'XP'), profit: int(raw.profit, 'profit', -Infinity), flips: int(raw.flips, 'flips'),
    curbFinds: int(raw.curbFinds, 'counter'), awards: int(raw.awards, 'counter'),
    dex: {}, met: {}, tutorial: raw.tutorial === 'on' ? 'on' : 'done',
    upgrades: {}, rankSeen: int(raw.rankSeen, 'rank', 1), daily: checkDaily(raw.daily), profile: makeProfile(raw.profile, raw.xp),
    tips: [...new Set(list(raw.tips, 'tips', 200))].filter((id) => has(MILESTONES, id)),
  };
  need(isObject(raw.upgrades) && isObject(raw.profile), 'the shop');
  for (const [id, n] of Object.entries(raw.upgrades)) if (has(UPGRADES, id)) state.upgrades[id] = Math.min(UPGRADES[id].levels, int(n, 'upgrades'));
  state.rankSeen = Math.min(state.rankSeen, rankOf(state.xp));
  fitSpaces(state);
  need(state.feed.length === CONFIG.feed.size, 'listings');
  need(isObject(raw.dex) && isObject(raw.met), 'Flipdex');
  for (const [id, e] of Object.entries(raw.dex)) {
    need(itemById(id) && isObject(e), 'Flipdex');
    state.dex[id] = { found: text(e.found, 'Flipdex', 20), best: e.best === null ? null : int(e.best, 'Flipdex', -Infinity), sold: int(e.sold, 'Flipdex') };
  }
  for (const [who, n] of Object.entries(raw.met)) if (has(SELLERS, who)) state.met[who] = int(n, 'sellers');
  const ids = [...state.garage, ...state.shelf, ...state.feed.map((s) => s.listing).filter(Boolean)].map((x) => x.id);
  need(new Set(ids).size === ids.length, 'two items share an id');
  return state;
}

// ---- Text in and out ----
export const encode = (state, now = Date.now()) => JSON.stringify({ app: APP, version: SAVE_VERSION, savedAt: now, state });

export function decode(raw) {
  let data;
  try { data = JSON.parse(raw); } catch { fail('this is not a Flip Rivals save'); }
  need(isObject(data) && data.app === APP && isObject(data.state), 'this is not a Flip Rivals save');
  need(Number.isSafeInteger(data.version) && data.version >= 1, 'the save has no version');
  need(data.version <= SAVE_VERSION, 'this save is from a newer version of the game');
  let { state } = data;
  try {
    for (let v = data.version; v < SAVE_VERSION; v++) state = MIGRATIONS[v](state);
  } catch { fail('the old save could not be updated'); }
  return { state: checkState(state), savedAt: Number.isFinite(data.savedAt) ? data.savedAt : 0, from: data.version };
}

// ---- Browser storage ----
const read = (storage, key) => { try { return storage.getItem(key); } catch { return null; } };
const write = (storage, key, value) => { try { storage.setItem(key, value); return true; } catch { return false; } };

export const saveGame = (storage, state, now) => write(storage, KEYS.main, encode(state, now));

// status: loaded, restored (from the backup), new (nothing saved), broken (nothing usable)
export function loadGame(storage) {
  const main = read(storage, KEYS.main);
  let problem = null;
  if (main !== null) {
    try {
      const { state, from } = decode(main);
      write(storage, KEYS.backup, main);
      return { status: 'loaded', state, from };
    } catch (e) {
      if (!(e instanceof SaveError)) throw e;
      problem = e.message;
      write(storage, KEYS.broken, main);   // kept, so nothing is lost for good
    }
  }
  const backup = read(storage, KEYS.backup);
  if (backup !== null) {
    try { return { status: main === null ? 'loaded' : 'restored', state: decode(backup).state, problem }; } catch (e) { if (!(e instanceof SaveError)) throw e; }
  }
  return { status: main === null ? 'new' : 'broken', state: null, problem };
}

// Puts the current save aside before something replaces it.
export function keepBackup(storage) {
  const main = read(storage, KEYS.main);
  return main === null ? true : write(storage, KEYS.backup, main);
}
