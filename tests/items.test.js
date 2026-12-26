import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../js/config.js';
import { BUYERS, SELLERS } from '../js/data/characters.js';
import { CATEGORIES, ITEMS, LISTABLE, SPECIAL_ITEMS, TYPES } from '../js/data/items.js';
import { MAKERS } from '../js/data/makers.js';
import { STORIES } from '../js/data/stories.js';
import { SPOTS } from '../js/data/text.js';
import { quirksFor } from '../js/data/traits.js';
import { tellOf } from '../js/systems/haggle.js';
import { generateListing, generateTutorial } from '../js/systems/listings.js';
import * as S from '../js/state.js';

test('the catalog has 40 base types, 10 story items and about 100 items', () => {
  assert.equal(TYPES.length, 40);
  assert.equal(STORIES.length, 10);
  assert.ok(ITEMS.length >= 100);
  assert.ok(STORIES.every((s) => ['epic', 'legendary', 'mythic', 'exotic'].includes(s.tier) && s.story.length > 60));
});

test('every item is complete, has its own id, and fits its tier', () => {
  assert.equal(new Set(ITEMS.map((i) => i.id)).size, ITEMS.length);
  assert.equal(new Set(ITEMS.map((i) => i.name)).size, ITEMS.length);
  for (const i of ITEMS) {
    const tier = CONFIG.tiers[i.tier];
    assert.ok(tier && CATEGORIES[i.cat] && MAKERS[i.maker] && i.hint, i.id);
    assert.ok(i.base >= tier.low && i.base <= tier.high, `${i.id} costs ${i.base}`);
    assert.equal(new Set(i.spots.map((s) => s[0])).size, 5, i.id);
    for (const [spot] of i.spots) assert.ok(SPOTS[spot]?.clues.length >= 2, `${i.id} ${spot}`);
  }
  for (const t of Object.keys(CONFIG.tiers)) assert.ok(ITEMS.some((i) => i.tier === t), t);
  for (const c of Object.keys(CATEGORIES)) assert.ok(ITEMS.some((i) => i.cat === c) && quirksFor(c).none, c);
});

test('every haggling style has a character with both tells', () => {
  for (const t of Object.keys(CONFIG.sellers)) assert.ok(Object.values(SELLERS).some((s) => s.type === t), t);
  for (const t of Object.keys(CONFIG.offers.buyers)) assert.ok(Object.values(BUYERS).some((b) => b.type === t), t);
  for (const s of Object.values(SELLERS)) assert.ok(s.tell.room && s.tell.firm && s.tell.room !== s.tell.firm);
});

test('the tell is honest: "room" sellers can drop further', () => {
  const drop = { room: [], firm: [] };
  for (let i = 0; i < 4000; i++) { const l = generateListing(`tell${i}`); if (l.ask > 50 && l.seller === 'casual') drop[tellOf(l)].push(1 - l.floor / l.ask); }
  assert.ok(Math.min(...drop.room) >= Math.max(...drop.firm));
  assert.ok(drop.room.length > 200 && drop.firm.length > 200);
});

test('Special items never appear in listings, whatever the cash', () => {
  for (const cash of [0, 500, 20000, 1e6]) for (let i = 0; i < 8000; i++) assert.notEqual(generateListing(`s${i}`, { cash }).tier, 'special');
  assert.ok(LISTABLE.every((i) => i.tier !== 'special') && SPECIAL_ITEMS.length >= 3);
});

test('rarer tiers show up less often, and every normal tier shows up', () => {
  const n = {}; for (let i = 0; i < 30000; i++) { const { tier } = generateListing(`r${i}`, { cash: 5000 }); n[tier] = (n[tier] ?? 0) + 1; }
  const order = ['common', 'uncommon', 'rare', 'epic', 'mythic', 'exotic'].map((t) => n[t]);
  for (let i = 1; i < order.length; i++) assert.ok(order[i] > 0 && order[i] < order[i - 1], JSON.stringify(n));
});

test('only awardSpecial gives a Special, and it needs a real reason', () => {
  const g = S.newGame('award'); const { id } = SPECIAL_ITEMS[0];
  assert.equal(S.awardSpecial(g, 'practice-a', 'event'), null);
  assert.equal(S.awardSpecial(g, id, 'because'), null);
  const a = S.awardSpecial(g, id, 'milestone', '2026-01-02'); const b = S.awardSpecial(g, id, 'couple', '2026-01-03');
  assert.ok(a.isNew && !b.isNew && a.id !== b.id);
  assert.equal(g.dex[id].found, '2026-01-02');
  assert.equal(S.toTable(g, a.id), false, 'keepsakes are not for sale');
});

test('the first listing always teaches: one honest clue and a fault you will find', () => {
  for (let i = 0; i < 60; i++) {
    const l = generateTutorial(`t${i}`);
    assert.ok(l.ask <= CONFIG.tutorial.askHigh && l.faults.length === 1 && l.clues[0].spot === l.faults[0].spot, l.title);
  }
});

test('every copy has its own id', () => {
  const seen = new Set();
  for (let i = 0; i < 40; i++) {
    const g = S.newGame(`u${i}`); g.cash = 1e6; g.slots = 99;
    for (let n = 0; n < 15; n++) { const l = g.feed.find((s) => s.listing).listing; S.acceptAsk(g, l.id); const o = S.buy(g, l.id); assert.ok(!seen.has(o.id)); seen.add(o.id); S.tick(g, 60); }
  }
});
