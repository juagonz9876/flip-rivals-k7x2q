import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../js/config.js';
import * as S from '../js/state.js';
import * as O from '../js/systems/offers.js';
import { diyCost, tryRepair } from '../js/systems/repair.js';

const near = (got, want, by, what = '') => assert.ok(Math.abs(got - want) <= by, `${what} got ${got}, want ${want}`);
const item = (more = {}) => ({ id: 'i', seed: 'i', fullValue: 4400, estimate: 4400, faults: [], found: [], paid: 3520, repairs: 0, benched: true, sale: null, salesStarted: 0, ...more });
const fault = (more = {}) => ({ spot: 'screen', severity: 'minor', loss: 0.1, quote: 100, name: 'x', ...more });
const game = (...items) => { const g = S.newGame('sell'); g.cash = 1000; g.garage = items; return g; };

test('reference flip: paid $3,520, sold $4,400, fee $220, profit +$660', () => {
  const g = game(item());
  assert.ok(S.listForSale(g, 'i', 4400));
  g.garage[0].sale.slots[2] = { n: 'x', amount: 4400, until: 99 };
  const r = S.acceptOffer(g, 'i', 'x');
  assert.deepEqual([r.paid, r.repairs, r.price, r.fee, r.profit, r.xp], [3520, 0, 4400, 220, 660, 63]);
  assert.equal(g.cash, 1000 + 4400 - 220);
  assert.equal(g.garage.length, 0, 'the garage space is free again');
  assert.deepEqual([g.profit, g.xp, g.flips], [660, 63, 1]);
  assert.equal(S.acceptOffer(g, 'i', 'x'), null, 'cannot sell twice');
});

test('repairs count against profit, a loss still gives 5 XP, and players pay no fee', () => {
  assert.equal(O.makeReceipt({ paid: 3520, repairs: 700, price: 4400 }).profit, -40);
  assert.equal(O.makeReceipt({ paid: 3520, repairs: 700, price: 4400 }).xp, 5);
  assert.equal(O.makeReceipt({ paid: 3520, price: 4400, buyer: 'otherPlayer' }).fee, 0);
});

test('the workbench reveals every fault once', () => {
  const g = game(item({ benched: false, faults: [fault(), fault({ spot: 'port' })], found: ['port'] }));
  assert.equal(S.repair(g, 'i', 'screen', 'shop'), null, 'not before the workbench');
  assert.deepEqual(S.openWorkbench(g, 'i').map((f) => f.spot), ['screen']);
  assert.deepEqual(g.garage[0].found, ['screen', 'port']);
  assert.deepEqual(S.openWorkbench(g, 'i'), []);
});

test('shop repair costs the full quote, always works and restores the value', () => {
  const g = game(item({ faults: [fault()] }));
  assert.equal(O.recommended(g.garage[0]), 3960);
  assert.deepEqual(S.repair(g, 'i', 'screen', 'shop'), { cost: 100, success: true });
  assert.deepEqual([g.cash, g.garage[0].repairs, O.recommended(g.garage[0])], [900, 100, 4400]);
  assert.equal(S.repair(g, 'i', 'screen', 'shop'), null);
});

test('home repair costs 55%, works 80% on minor and 60% on major, never on critical', () => {
  const rate = (severity) => { let n = 0; for (let i = 0; i < 4000; i++) if (tryRepair({ seed: `d${i}` }, fault({ severity }), 'diy').success) n++; return n / 4000; };
  assert.equal(diyCost(fault()), 55);
  near(rate('minor'), 0.8, 0.03); near(rate('major'), 0.6, 0.03);
  assert.equal(tryRepair({ seed: 'd' }, fault({ severity: 'critical' }), 'diy'), null);
});

test('a failed home repair takes the money, keeps the fault, and can be tried again', () => {
  for (let i = 0; ; i++) {
    const g = game(item({ seed: `f${i}`, faults: [fault({ severity: 'major' })] }));
    if (S.repair(g, 'i', 'screen', 'diy').success) continue;
    assert.deepEqual([g.cash, g.garage[0].repairs, g.garage[0].faults[0].failed], [945, 55, 1]);
    assert.ok(!g.garage[0].faults[0].repaired);
    assert.ok(S.repair(g, 'i', 'screen', 'shop').success);
    break;
  }
});

test('repairs need enough cash and an item that is not on sale', () => {
  const g = game(item({ faults: [fault()] })); g.cash = 99;
  assert.equal(S.repair(g, 'i', 'screen', 'shop'), null);
  g.cash = 500; S.listForSale(g, 'i', 100);
  assert.equal(S.repair(g, 'i', 'screen', 'shop'), null);
  S.takeDown(g, 'i'); assert.ok(S.repair(g, 'i', 'screen', 'shop'));
});

test('interest follows the formula sheet', () => {
  for (const [r, want] of [[0.95, 1], [1, 1], [1.05, 1], [1.1, 0.76], [1.2, 0.35], [1.3, 0.07], [1.35, 0], [2, 0], [0.8, 0.775], [0.5, 0.6]]) near(O.demand(r * 1000, 1000), want, 0.006, `at ${r}`);
});

test('about 4 offers a minute at a fair price, none far above it', () => {
  const count = (price) => { let n = 0; for (let i = 0; i < 300; i++) { const it = item({ seed: `o${i}`, sale: O.startSale(price), salesStarted: 1 }); for (let s = 0; s < 60; s++) { O.tickSale(it); it.sale.slots.fill(null); } n += it.sale.made; } return n / 300; };
  near(count(4400), 4, 0.35, 'fair'); near(count(5280), 1.4, 0.3, '+20%'); assert.equal(count(6000), 0);
});

test('offers match buyer shares, never pass 112% of the recommended price', () => {
  const seen = {};
  for (let i = 0; i < 6000; i++) {
    const o = O.makeBuyerOffer(item(), 4840, 4400, i); const b = CONFIG.offers.buyers[o.type];
    seen[o.type] = (seen[o.type] ?? 0) + 1;
    assert.ok(o.amount <= 4928 && o.amount >= Math.floor(Math.min(4928, 4840 * b.low)) && o.amount <= Math.ceil(4840 * b.high));
  }
  for (const [t, b] of Object.entries(CONFIG.offers.buyers)) near(seen[t] / 6000, b.share / 100, 0.02, t);
});

test('at most 4 offers wait, each leaves after 2 minutes, declining frees a place', () => {
  const g = game(item()); S.listForSale(g, 'i', 4400); const it = g.garage[0];
  for (let s = 0; s < 600; s++) { S.tick(g, 1); for (const o of S.liveOffers(it)) assert.ok(o.until - it.sale.clock <= 120 && o.until > it.sale.clock); assert.equal(it.sale.slots.length, 4); }
  while (!S.liveOffers(it).length) S.tick(g, 1);
  const before = S.liveOffers(it).length; const { n } = S.liveOffers(it)[0];
  assert.ok(S.declineOffer(g, 'i', n)); assert.equal(S.liveOffers(it).length, before - 1);
  assert.equal(S.acceptOffer(g, 'i', n), null);
  S.takeDown(g, 'i'); assert.equal(S.liveOffers(it).length, 0);
});

test('the same sale replays the same way', () => {
  const run = () => { const g = game(item()); S.listForSale(g, 'i', 4500); S.tick(g, 90); return g.garage[0].sale; };
  assert.deepEqual(run(), run());
});

test('a broke player gets a free damaged item worth selling, others do not', () => {
  assert.equal(S.takeCurbFind(game()), null);
  for (let i = 0; i < 150; i++) {
    const g = S.newGame(`c${i}`); g.cash = 0;
    const found = S.takeCurbFind(g);
    assert.equal(found.paid, 0); assert.ok(found.faults.length);
    assert.ok(O.recommended(found) >= 40 && O.recommended(found) <= 120);
    assert.equal(S.takeCurbFind(g), null, 'only one at a time');
  }
});

// Plays the real game code from purchase to sale.
function play(seed, careful, flips) {
  const g = S.newGame(seed); let sales = 0;
  for (let guard = 0; sales < flips && guard < 3000; guard++) {
    if (S.isBroke(g)) S.takeCurbFind(g);
    if (!g.garage.length) {
      const l = g.feed.map((s) => s.listing).find((x) => x && x.ask <= g.cash && (!careful || x.ask <= x.estimate * 0.98));
      if (!l) { const any = g.feed.find((s) => s.listing); if (any) S.removeListing(g, any.listing.id); S.tick(g, 45); continue; }
      if (careful) {
        for (const spot of [...l.clues.map((c) => c.spot), ...l.faults.map((f) => f.spot)].slice(0, 3)) S.inspect(g, l.id, spot);
        if (l.meet.found.length) S.haggleMove(g, l.id, { type: 'pointOut' });
        for (let o = 0.88; (l.meet.haggle?.status ?? 'open') === 'open'; o += 0.04) S.haggleMove(g, l.id, { type: 'offer', amount: Math.max(1, (l.meet.haggle?.ask ?? l.ask) * o) });
        if (l.meet.haggle.status === 'agreed' && S.projectedProfit(l, l.meet.haggle.price).profit < l.estimate * 0.08) { S.removeListing(g, l.id); continue; }
      } else S.acceptAsk(g, l.id);
      if (!S.buy(g, l.id)) { S.removeListing(g, l.id); continue; }
    }
    const it = g.garage[0]; S.openWorkbench(g, it.id);
    for (const f of it.faults) if (f.quote < it.fullValue * f.loss * 0.95) S.repair(g, it.id, f.spot, 'shop');
    S.listForSale(g, it.id, O.recommended(it));
    while (S.liveOffers(it).length < (careful ? 3 : 1)) S.tick(g, 1);
    S.acceptOffer(g, it.id, (careful ? S.liveOffers(it).sort((a, b) => b.amount - a.amount) : S.liveOffers(it))[0].n); sales++;
    assert.ok(g.cash >= 0 && Number.isInteger(g.cash));
  }
  assert.equal(sales, flips, 'never stuck');
  return g;
}

test('careful players profit, careless ones do not, and nobody gets stuck', () => {
  const median = (careful) => Array.from({ length: 40 }, (_, i) => play(`p${i}`, careful, 20).cash).sort((a, b) => a - b)[20];
  const good = median(true); const bad = median(false);
  assert.ok(good > 700, `careful ended with $${good}`); assert.ok(bad < 500, `careless ended with $${bad}`);
});
