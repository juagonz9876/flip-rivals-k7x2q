import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../js/config.js';
import { RANKS, STAGES } from '../js/data/ranks.js';
import { UPGRADES } from '../js/data/upgrades.js';
import { decode, encode } from '../js/save.js';
import * as S from '../js/state.js';
import * as G from '../js/systems/growth.js';
import { pointOut, startHaggle } from '../js/systems/haggle.js';
import { diyChance, shopCost } from '../js/systems/repair.js';
import { shopView } from '../js/ui/shop.js';

const rising = (list, what) => { for (let i = 1; i < list.length; i++) assert.ok(list[i] > list[i - 1], `${what}: step ${i} goes from ${list[i - 1]} to ${list[i]}`); };
const steps = (n) => Array.from({ length: n }, (_, i) => i);
const FAR = 200;      // far beyond today's tables, because they will grow

test('the XP curve always rises, also far past the last rank', () => {
  rising(steps(FAR).map((i) => G.xpToNext(i + 1)), 'XP for the next rank');
  rising(steps(FAR).map((i) => G.xpForRank(i + 1)), 'total XP');
  assert.equal(G.xpForRank(1), 0);
});

test('XP turns into the right rank at every border', () => {
  for (const r of steps(RANKS.length).map((i) => i + 1)) {
    assert.equal(G.rankOf(G.xpForRank(r)), r);
    if (r > 1) assert.equal(G.rankOf(G.xpForRank(r) - 1), r - 1);
  }
  assert.deepEqual(G.rankProgress(1e9).need, null); assert.equal(G.rankOf(1e9), RANKS.length);
});

test('there are 50 ranks or more, and each gives exactly one small thing', () => {
  assert.ok(RANKS.length >= 50);
  for (const [i, r] of RANKS.entries()) {
    assert.equal(['title', 'ribbon', 'gift', 'bonus'].filter((k) => k in r).length, 1, `rank ${i + 1}`);
    if (r.bonus) assert.ok(r.bonus[0] in G.NO_BONUS && r.bonus[1] > 0, `rank ${i + 1}`);
    if (r.ribbon) assert.match(r.colour, /^#[0-9a-f]{6}$/);
    if (r.gift) assert.ok(Number.isInteger(r.gift) && r.gift > 0);
    assert.ok(G.unlockText(r).length > 5);
  }
  for (const kind of ['title', 'ribbon']) { const all = RANKS.filter((r) => r[kind]).map((r) => r[kind]); assert.equal(new Set(all).size, all.length); }
  rising(STAGES.map((s) => s.from), 'stages'); assert.equal(STAGES[0].from, 1);
  assert.deepEqual(Object.keys(G.EFFECTS).sort(), Object.keys(G.NO_BONUS).sort());
});

test('all five tracks have 10 levels or more, and prices always rise', () => {
  assert.deepEqual(Object.keys(UPGRADES), ['table', 'lighting', 'bench', 'appraisal', 'reach']);
  for (const [id, t] of Object.entries(UPGRADES)) {
    assert.ok(t.levels >= 10, id);
    rising(steps(40).map((n) => G.levelCost(t, n)), `${id} price`);
    assert.ok(Object.keys(t.bonus).every((k) => k in G.NO_BONUS), id);
  }
});

test('no level is ever wasted, and nothing reaches 100% or free', () => {
  for (const [id, t] of Object.entries(UPGRADES)) {
    for (const key of Object.keys(t.bonus)) {
      const shown = steps(t.levels + 1).map((n) => G.EFFECTS[key].now(t.bonus[key] * n));
      assert.equal(new Set(shown).size, shown.length, `${id}: a level of ${key} changes nothing on screen`);
    }
  }
  for (const chance of [0.6, 0.7, 0.8]) { const c = steps(60).map((n) => G.closeGap(chance, n * 0.1)); rising(c, 'chance'); assert.ok(c.at(-1) < 1); }
  assert.ok(G.cheaper(100, 50) >= 1);
});

test('upgrades reach the game: spaces, repairs, checks and price cuts', () => {
  const g = S.newGame('up'); g.cash = 1e7;
  assert.equal(g.slots, 4); const start = G.nextCost(g, 'table');
  assert.ok(S.buyUpgrade(g, 'table')); assert.equal(g.slots, 5); assert.equal(g.cash, 1e7 - start);
  for (const id of Object.keys(UPGRADES)) while (S.buyUpgrade(g, id));
  assert.deepEqual(g.upgrades, Object.fromEntries(Object.entries(UPGRADES).map(([id, t]) => [id, t.levels])));
  assert.equal(S.buyUpgrade(g, 'table'), false, 'finished');
  const b = G.bonuses(g); const f = { quote: 100, severity: 'minor' };
  assert.ok(shopCost(f, b) < shopCost(f) && diyChance(f, b) > diyChance(f)); assert.equal(diyChance({ severity: 'critical' }, b), 0);
  const l = { seed: 'x', ask: 1000, floor: 900, seller: 'casual' }; const faults = [{ quote: 300 }];
  const cut = (bonus) => pointOut(l, startHaggle(l), faults, bonus).haggle.ask;
  assert.ok(cut(b.pointOut) < cut(0) && cut(b.pointOut) >= 1000 - 300, 'more off, never more than the repair');
  const poor = S.newGame('poor'); poor.cash = 10; assert.equal(S.buyUpgrade(poor, 'table'), false); assert.equal(poor.cash, 10);
});

test('new ranks hand over their gifts once', () => {
  const g = S.newGame('rank'); assert.equal(S.claimRanks(g), null);
  g.xp = G.xpForRank(8); const cash = g.cash; const news = S.claimRanks(g);
  const gift = RANKS.slice(1, 8).reduce((n, r) => n + (r.gift ?? 0), 0);
  assert.deepEqual([news.rank, news.rows.length, news.gift, g.cash], [8, 7, gift, cash + gift]);
  assert.equal(S.claimRanks(g), null); assert.equal(S.claimRanks(decode(encode(g)).state), null);
});

test('adding a rank or a level needs only a data change', () => {
  const g = S.newGame('more'); g.cash = 1e9;
  const top = RANKS.length; const levels = UPGRADES.table.levels;
  g.xp = G.xpForRank(top + 1); assert.equal(G.rankOf(g.xp), top);
  while (S.buyUpgrade(g, 'table')); S.claimRanks(g); const slots = g.slots;

  RANKS.push({ bonus: ['spaces', 2] }); UPGRADES.table.levels += 1;
  UPGRADES.cocoa = { name: 'Cocoa corner', about: 'Warm sellers.', levels: 10, cost: { base: 80, growth: 1.5 }, bonus: { patience: 1 } };

  assert.equal(S.claimRanks(g).rank, top + 1); assert.equal(g.slots, slots + 2);
  assert.ok(S.buyUpgrade(g, 'table')); assert.equal(g.upgrades.table, levels + 1); assert.equal(g.slots, slots + 3);
  assert.ok(S.buyUpgrade(g, 'cocoa')); assert.equal(G.bonuses(g).patience - G.bonuses({ xp: g.xp }).patience, 1);
  assert.ok(shopView(g).includes('Cocoa corner') && shopView(g).includes(`Rank ${top + 1}`));
  const again = decode(encode(g)).state; assert.deepEqual([again.upgrades, again.slots, again.rankSeen], [g.upgrades, g.slots, top + 1]);
  RANKS.pop(); UPGRADES.table.levels -= 1; delete UPGRADES.cocoa;
  assert.equal(decode(encode(g)).state.slots, CONFIG.start.tableSpaces + G.bonuses({ xp: g.xp }).spaces + levels, 'a smaller table never breaks a save');
});
