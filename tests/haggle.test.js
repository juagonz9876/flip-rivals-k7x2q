import test from 'node:test';
import assert from 'node:assert/strict';
import * as H from '../js/systems/haggle.js';
import { generateListing } from '../js/systems/listings.js';

const listing = (seed = 'x', more = {}) => ({ seed, seller: 'casual', ask: 1000, floor: 850, ...more });
const share = (n, f) => Array.from({ length: n }, (_, i) => f(`s${i}`)).filter(Boolean).length / n;
const near = (got, want, by) => assert.ok(Math.abs(got - want) <= by, `got ${got}, want ${want}`);

test('accept chance: 0 below the hidden price, 35% at it, 100% at the asking price', () => {
  assert.equal(H.acceptChance(849, 850, 1000), 0);
  near(H.acceptChance(850, 850, 1000), 0.35, 1e-9);
  near(H.acceptChance(925, 850, 1000), 0.675, 1e-9);
  assert.equal(H.acceptChance(1000, 850, 1000), 1);
  assert.equal(H.acceptChance(990, 850, 1000, 0.2), 1);
});

test('real acceptance matches the stated chance', () => {
  near(share(4000, (s) => { const l = listing(s); return H.makeOffer(l, H.startHaggle(l), 850).reply === 'accepted'; }), 0.35, 0.03);
});

test('offering the asking price always works and never costs more than it', () => {
  const l = listing();
  const r = H.makeOffer(l, H.startHaggle(l), 1200);
  assert.equal(r.haggle.status, 'agreed');
  assert.equal(r.haggle.price, 1000);
});

test('a refused fair offer costs 1 patience and drops the ask by 40% of the gap', () => {
  let seen = 0;
  for (let i = 0; i < 50; i++) {
    const l = listing(`r${i}`); const r = H.makeOffer(l, H.startHaggle(l), 900);
    if (r.reply !== 'refused') continue;
    seen++; assert.equal(r.haggle.patience, 3); assert.equal(r.haggle.ask, 960);
  }
  assert.ok(seen > 5);
});

test('a low offer costs 1 patience, an insult costs 2', () => {
  const l = listing();
  const low = H.makeOffer(l, H.startHaggle(l), 800);
  assert.deepEqual([low.reply, low.haggle.patience, low.haggle.ask], ['low', 3, 963]);
  const rude = H.makeOffer(l, H.startHaggle(l), 600);
  assert.deepEqual([rude.reply, rude.haggle.patience], ['insult', 2]);
});

test('the seller leaves at zero patience and then ignores every move', () => {
  const l = listing(); let h = H.startHaggle(l);
  h = H.makeOffer(l, h, 100).haggle; const last = H.makeOffer(l, h, 100);
  assert.deepEqual([last.reply, last.haggle.status, last.haggle.patience], ['left', 'gone', 0]);
  assert.equal(H.makeOffer(l, last.haggle, 1000).haggle.status, 'gone');
  assert.equal(H.payAsk(last.haggle).status, 'gone');
});

const withAwareness = (aware, more) => { for (let i = 0; ; i++) { const l = listing(`k${i}`, more); if (H.knowsDamage(l) === aware) return l; } };

test('pointing out found damage lowers both prices once; nothing found gives nothing', () => {
  const l = withAwareness(true); const h = H.startHaggle(l);
  assert.equal(H.pointOut(l, h, []).reply, null);
  const r = H.pointOut(l, h, [{ quote: 200 }]);
  assert.equal(r.haggle.ask, 928);
  assert.equal(r.haggle.floor, 730);
  assert.equal(H.hiddenFloor(l, 120), 730);
  assert.equal(H.pointOut(l, r.haggle, [{ quote: 200 }]).reply, null);
});

test('a seller who did not know drops less than one who did, but never by zero', () => {
  for (const [ask, quote] of [[1000, 200], [1000, 5], [100, 20], [12, 1], [4, 1], [2, 1]]) {
    const drop = (aware) => {
      const l = withAwareness(aware, { ask, floor: Math.max(1, Math.round(ask * 0.85)) }); const h = H.startHaggle(l);
      return ask - H.pointOut(l, h, [{ quote }]).haggle.ask;
    };
    assert.ok(drop(false) >= 1, `unaware at $${ask}`);
    assert.ok(drop(true) >= drop(false), `aware at $${ask}`);
    if (ask >= 100) assert.ok(drop(true) > drop(false), `aware drops more at $${ask}`);
  }
});

test('found damage lowers the price on every real listing, even late in a haggle', () => {
  let checked = 0;
  for (let i = 0; i < 20000; i++) {
    const l = generateListing(`dmg${i}`); if (!l.faults.length) continue;
    let h = H.startHaggle(l);
    if (i % 2) h = H.makeOffer(l, h, Math.max(1, l.floor - 1)).haggle;
    // The hardest case: the asking price already sits on the hidden price.
    if (i % 3 === 0) h = { ...h, ask: h.floor };
    if (h.status !== 'open' || h.ask < 2) continue;
    const r = H.pointOut(l, h, [l.faults[0]]).haggle; checked++;
    assert.ok(r.ask < h.ask, `${l.title} stayed at $${h.ask}`);
    assert.ok(r.floor <= r.ask && r.ask >= 1);
  }
  assert.ok(checked > 5000);
});

test('the hidden price never falls below half the first asking price', () => {
  assert.equal(H.hiddenFloor(listing(), 99999), 500);
});

test('cash right now adds 20 points to one offer only', () => {
  const rate = share(4000, (s) => {
    const l = listing(s); const { haggle } = H.offerCashNow(H.startHaggle(l));
    const r = H.makeOffer(l, haggle, 850); assert.equal(r.haggle.cashNow, false);
    return r.reply === 'accepted';
  });
  near(rate, 0.55, 0.03);
});

test('walking away gives a lower final price about 45% of the time, otherwise ends the deal', () => {
  near(share(4000, (s) => {
    const l = listing(s); const r = H.walkAway(l, H.startHaggle(l));
    if (r.reply === 'letGo') { assert.equal(r.haggle.status, 'gone'); return false; }
    assert.equal(r.haggle.status, 'final'); assert.equal(r.haggle.ask, 903);
    assert.equal(H.payAsk(r.haggle).price, 903);
    return true;
  }), 0.45, 0.03);
});

test('replaying the same moves gives the same result', () => {
  const play = () => { const l = listing('same'); let h = H.startHaggle(l); for (const o of [800, 860, 900]) h = H.makeOffer(l, h, o).haggle; return h; };
  assert.deepEqual(play(), play());
});

test('the ask never rises and never drops below the hidden price, even for tiny prices', () => {
  for (let i = 0; i < 2000; i++) {
    const ask = 1 + (i % 40); const l = listing(`c${i}`, { ask, floor: Math.max(1, Math.round(ask * 0.85)) });
    let h = H.startHaggle(l);
    for (let o = Math.max(1, Math.ceil(ask * 0.7)); h.status === 'open'; o++) {
      const r = H.makeOffer(l, h, o).haggle;
      assert.ok(r.ask <= h.ask && r.ask >= H.hiddenFloor(l)); h = r;
    }
  }
});
