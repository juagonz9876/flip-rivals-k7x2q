import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../js/config.js';
import * as S from '../js/state.js';

test('a new feed has 12 listings, at least 4 affordable, and repeats for the same seed', () => {
  for (let i = 0; i < 200; i++) {
    const g = S.newGame(`g${i}`);
    assert.equal(g.feed.length, 12);
    assert.ok(g.feed.filter((s) => s.listing.ask <= g.cash).length >= 4);
  }
  assert.deepEqual(S.newGame('a'), S.newGame('a'));
});

test('buying takes the agreed price, fills the garage and empties the slot for 45 seconds', () => {
  const g = S.newGame('buy');
  const l = g.feed.map((s) => s.listing).find((x) => x.ask <= g.cash);
  assert.equal(S.buy(g, l.id), null, 'no deal agreed yet');
  assert.ok(S.acceptAsk(g, l.id));
  const owned = S.buy(g, l.id);
  assert.equal(g.cash, 500 - l.ask);
  assert.equal(owned.paid, l.ask);
  assert.equal(g.garage.length, 1);
  assert.equal(S.buy(g, l.id), null, 'cannot buy twice');
  S.tick(g, 44); assert.equal(g.feed.filter((s) => !s.listing).length, 1);
  S.tick(g, 1); assert.equal(g.feed.filter((s) => !s.listing).length, 0);
});

test('cannot offer more than your cash or buy with a full garage', () => {
  const g = S.newGame('limits');
  const l = g.feed.map((s) => s.listing).find((x) => x.ask <= g.cash);
  assert.equal(S.haggleMove(g, l.id, { type: 'offer', amount: g.cash + 1 }), null);
  assert.equal(S.haggleMove(g, l.id, { type: 'offer', amount: NaN }), null);
  S.acceptAsk(g, l.id);
  g.garage = Array(g.slots).fill({});
  assert.equal(S.buy(g, l.id), null);
  assert.equal(g.cash, 500);
});

test('three checks per meeting, one per spot', () => {
  const g = S.newGame('checks'); const l = g.feed[0].listing;
  assert.ok(S.inspect(g, l.id, 'a')); assert.equal(S.inspect(g, l.id, 'a'), null);
  S.inspect(g, l.id, 'b'); S.inspect(g, l.id, 'c');
  assert.equal(S.inspect(g, l.id, 'd'), null);
  assert.equal(l.meet.checksLeft, 0);
});

test('the first 3 purchases never hide a critical fault', () => {
  for (let i = 0; i < 100; i++) {
    const g = S.newGame(`p${i}`); g.cash = 1e6; g.slots = 99;
    for (let n = 0; n < CONFIG.damage.protectedPurchases; n++) {
      const l = g.feed.find((s) => s.listing).listing; S.acceptAsk(g, l.id);
      assert.ok(S.buy(g, l.id).faults.every((f) => f.severity !== 'critical')); S.tick(g, 60);
    }
  }
});

test('projected profit matches the $660 example', () => {
  const l = { estimate: 4400, faults: [], meet: { found: [] } };
  assert.deepEqual(S.projectedProfit(l, 3520), { repairs: 0, fee: 220, profit: 660 });
});
