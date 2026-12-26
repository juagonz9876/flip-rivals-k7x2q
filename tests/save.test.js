import test from 'node:test';
import assert from 'node:assert/strict';
import * as V from '../js/save.js';
import * as S from '../js/state.js';

const box = (start = {}) => { const m = new Map(Object.entries(start)); return { m, getItem: (k) => m.get(k) ?? null, setItem: (k, v) => { m.set(k, String(v)); } }; };
const plain = (x) => JSON.parse(JSON.stringify(x));

// A busy game: a sale with offers, a shelf item, a half-finished deal and a Special.
function busy() {
  const g = S.newGame('busy'); g.cash = 5000;
  const take = () => { const l = g.feed.find((s) => s.listing && s.listing.ask <= g.cash).listing; S.acceptAsk(g, l.id); return S.buy(g, l.id, '2026-01-05'); };
  const a = take(); const b = take(); take();
  S.openWorkbench(g, a.id); for (const f of a.faults) S.repair(g, a.id, f.spot, 'diy');
  S.listForSale(g, a.id, S.recommended(a)); S.tick(g, 90); S.toShelf(g, b.id);
  S.awardSpecial(g, 'special-first', 'event', '2026-01-06');
  const l = g.feed.findLast((s) => s.listing).listing; S.reveal(g, l.id); S.inspect(g, l.id, l.faults[0]?.spot ?? 'x'); S.haggleMove(g, l.id, { type: 'offer', amount: l.floor });
  l.meet.checked = l.meet.checked.filter((s) => s !== 'x');
  return g;
}

test('a busy game survives saving and loading, and plays on the same way', () => {
  const g = busy(); const s = box(); assert.ok(V.saveGame(s, g));
  const r = V.loadGame(s); assert.equal(r.status, 'loaded');
  const strip = (x) => { const y = plain(x); for (const i of [...y.garage, ...y.shelf]) { delete i.isNew; delete i.fresh; delete i.seller; delete i.who; delete i.hello; delete i.description; delete i.floor; delete i.clues; } for (const f of y.feed) if (f.listing) f.listing.clues = []; return y; };
  assert.deepEqual(strip(r.state), strip(g));
  S.tick(g, 200); S.tick(r.state, 200);
  assert.deepEqual(strip(r.state), strip(g));
});

test('nothing saved means a new game, and blocked storage never throws', () => {
  assert.deepEqual(V.loadGame(box()), { status: 'new', state: null, problem: null });
  const blocked = { getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); } };
  assert.equal(V.saveGame(blocked, S.newGame('x')), false);
  assert.equal(V.loadGame(blocked).status, 'new');
});

test('a version 1 save is updated: money and records stay, old items are refunded', () => {
  const v1 = { app: 'flip-rivals', version: 1, savedAt: 1, state: { seed: 'old', cash: 320, rank: 1, slots: 4, made: 14, purchases: 5, playSeconds: 600, xp: 90, profit: 140, flips: 4, curbFinds: 0,
    feed: [], garage: [{ itemId: 'headphones', paid: 135, repairs: 20 }, { itemId: 'turbo', paid: 25, repairs: 0 }] } };
  const { state, from } = V.decode(JSON.stringify(v1));
  assert.equal(from, 1);
  assert.deepEqual([state.cash, state.profit, state.flips, state.xp, state.garage.length, state.feed.length, state.tutorial], [500, 140, 4, 90, 0, 12, 'done']);
  assert.equal(JSON.parse(V.encode(state)).version, V.SAVE_VERSION);
  for (let v = 1; v < V.SAVE_VERSION; v++) assert.equal(typeof V.MIGRATIONS[v], 'function');
});

test('corrupt saves are refused with a reason', () => {
  const good = JSON.parse(V.encode(busy()));
  const broken = (change) => { const x = plain(good); change(x); return JSON.stringify(x); };
  const bad = ['', '{', 'null', '[]', '42', '{"app":"other","version":2,"state":{}}', V.encode(busy()).slice(0, 900),
    broken((x) => { x.version = 99; }), broken((x) => { delete x.version; }), broken((x) => { x.state.cash = null; }), broken((x) => { x.state.cash = -5; }),
    broken((x) => { x.state.cash = 1.5; }), broken((x) => { x.state.cash = '500'; }), broken((x) => { x.state.feed = []; }), broken((x) => { x.state.garage[0].itemId = 'nope'; }),
    broken((x) => { x.state.garage[0].faults = [{ spot: '"><img>', severity: 'minor', loss: 0.1, quote: 1 }]; }), broken((x) => { x.state.dex['<b>'] = {}; }),
    broken((x) => { x.state.shelf.push(x.state.shelf[0]); }), broken((x) => { x.state.garage[0].era = '__proto__'; }), broken((x) => { x.state.garage[0].sale.slots[0] = { type: 'fair' }; }),
    broken((x) => { delete x.state.dex; }), broken((x) => { x.state.feed[3].listing.who = 'constructor'; }), JSON.stringify({ app: 'flip-rivals', version: 1, state: { cash: 'lots' } })];
  for (const b of bad) assert.throws(() => V.decode(b), V.SaveError, b.slice(0, 80));
});

test('names and tiers come from the catalog, not from the save', () => {
  const x = JSON.parse(V.encode(busy())); x.state.garage[0].title = '<img src=x>'; x.state.garage[0].tier = 'exotic'; x.state.extra = 'junk';
  const { state } = V.decode(JSON.stringify(x)); const it = state.garage[0];
  assert.ok(!it.title.includes('<') && it.tier !== 'exotic' && !('extra' in state));
});

test('a corrupt save falls back to the backup and keeps the damaged text', () => {
  const s = box(); const g = busy(); V.saveGame(s, g); V.loadGame(s);
  s.setItem(V.KEYS.main, '{"app":"flip-ri');
  const r = V.loadGame(s);
  assert.equal(r.status, 'restored'); assert.equal(r.state.cash, g.cash); assert.ok(r.problem);
  assert.equal(s.getItem(V.KEYS.broken), '{"app":"flip-ri');
  assert.equal(V.loadGame(box({ [V.KEYS.main]: 'junk' })).status, 'broken');
  assert.equal(V.loadGame(box({ [V.KEYS.main]: 'junk', [V.KEYS.backup]: 'junk' })).status, 'broken');
});

test('importing keeps the replaced game as a backup', () => {
  const s = box(); const g = busy(); V.saveGame(s, g); assert.ok(V.keepBackup(s));
  V.saveGame(s, S.newGame('other'));
  assert.equal(V.decode(s.getItem(V.KEYS.backup)).state.cash, g.cash);
});
