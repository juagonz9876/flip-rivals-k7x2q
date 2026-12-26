import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../js/config.js';
import { ITEMS } from '../js/data/items.js';
import { SPOTS } from '../js/data/text.js';
import { makeRng } from '../js/rng.js';
import { generateListing, roundPrice } from '../js/systems/listings.js';
import { checkSpot, currentValue, damageChance } from '../js/systems/damage.js';

const many = (n, ctx) => Array.from({ length: n }, (_, i) => generateListing(`t${i}`, ctx));
const near = (got, want, by, what) => assert.ok(Math.abs(got - want) <= by, `${what}: got ${got}, want ${want}`);
const all = many(8000);

test('the same seed gives the same listing, another seed does not', () => {
  assert.deepEqual(generateListing('abc'), generateListing('abc'));
  assert.notDeepEqual(generateListing('abc'), generateListing('abd'));
});

test('estimate, asking price and lowest price stay inside their ranges', () => {
  for (const l of all) {
    const s = CONFIG.sellers[l.seller];
    const step = l.ask < 100 ? 1 : l.ask < 1000 ? 5 : 10;
    assert.ok(l.estimate >= l.fullValue * 0.94 - 0.5 && l.estimate <= l.fullValue * 1.06 + 0.5);
    assert.ok(l.ask >= l.estimate * s.askLow - step && l.ask <= l.estimate * s.askHigh + step);
    assert.ok(l.floor >= l.ask * (1 - s.dropHigh) - 1 && l.floor <= l.ask * (1 - s.dropLow) + 1);
    assert.ok(Number.isInteger(l.ask) && Number.isInteger(l.floor) && l.floor >= 1);
  }
});

test('full value is base x variant x condition', () => {
  for (const l of all.slice(0, 500)) {
    const base = ITEMS.find((i) => i.id === l.itemId).base;
    near(l.fullValue, base * CONFIG.variants[l.variant].mult * CONFIG.conditions[l.tag].value, 1e-9, l.itemId);
  }
});

test('condition and seller shares match the config', () => {
  for (const [tag, c] of Object.entries(CONFIG.conditions)) near(all.filter((l) => l.tag === tag).length / all.length, c.share / 100, 0.02, tag);
  for (const [id, s] of Object.entries(CONFIG.sellers)) near(all.filter((l) => l.seller === id).length / all.length, s.share / 100, 0.02, id);
});

test('damage odds follow the formula sheet', () => {
  near(damageChance('Good', 'casual', 0.9), 0.25, 1e-9, 'no bargain bonus');
  near(damageChance('Fair', 'casual', 0.65), 0.40 * 1.2, 1e-9, 'bargain bonus');
  near(damageChance('For Parts', 'sketchy', 0.55), 0.92, 1e-9, 'cap');
  const share = (seller) => { const x = all.filter((l) => l.seller === seller); return x.filter((l) => l.faults.length).length / x.length; };
  assert.ok(share('sketchy') > share('casual') && share('casual') > share('collector'));
});

test('faults sit on different real spots and protection removes critical ones', () => {
  for (const l of all) {
    const spots = ITEMS.find((i) => i.id === l.itemId).spots.map((s) => s[0]);
    assert.ok(l.faults.length <= 3);
    assert.equal(new Set(l.faults.map((f) => f.spot)).size, l.faults.length);
    for (const f of l.faults) assert.ok(spots.includes(f.spot) && f.name);
  }
  assert.ok(all.some((l) => l.faults.some((f) => f.severity === 'critical')));
  assert.ok(many(3000, { isProtected: true }).every((l) => l.faults.every((f) => f.severity !== 'critical')));
});

test('current value counts only unrepaired faults and has a minimum', () => {
  assert.equal(currentValue(1000, []), 1000);
  near(currentValue(1000, [{ loss: 0.2 }, { loss: 0.1, repaired: true }]), 800, 1e-9, 'one repaired');
  near(currentValue(1000, [{ loss: 0.45 }, { loss: 0.45 }, { loss: 0.45 }]), 150, 1e-9, 'minimum');
});

test('checks find about 70% of faults, never invent one, and never change on a retry', () => {
  let faults = 0; let found = 0;
  for (const l of all) for (const [spot] of ITEMS.find((i) => i.id === l.itemId).spots) {
    const hit = checkSpot(l, spot);
    assert.equal(hit, checkSpot(l, spot));
    if (l.faults.some((f) => f.spot === spot)) { faults++; if (hit) found++; } else assert.equal(hit, null);
  }
  near(found / faults, 0.70, 0.03, 'find rate');
});

test('clue lines appear in the description', () => {
  for (const l of all.slice(0, 1000)) for (const c of l.clues) assert.ok(l.description.includes(c.text));
});

test('catalog: 8 items per category, 5 known spots each, base prices in range', () => {
  for (const [cat, c] of Object.entries(CONFIG.categories)) {
    const items = ITEMS.filter((i) => i.cat === cat);
    assert.equal(items.length, 8);
    for (const i of items) {
      assert.ok(i.base >= c.low && i.base <= c.high, i.id);
      assert.equal(new Set(i.spots.map((s) => s[0])).size, 5, i.id);
      for (const [spot] of i.spots) assert.ok(SPOTS[spot], `${i.id} ${spot}`);
    }
  }
});

test('prices round to tidy steps and the random generator is even', () => {
  assert.deepEqual([0.2, 47.4, 243, 1234].map(roundPrice), [1, 47, 245, 1230]);
  const r = makeRng('even'); let sum = 0;
  for (let i = 0; i < 20000; i++) sum += r.next();
  near(sum / 20000, 0.5, 0.01, 'mean');
});
