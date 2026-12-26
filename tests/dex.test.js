import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../js/config.js';
import { ITEMS } from '../js/data/items.js';
import { discover, filterItems, progress, recordSale } from '../js/systems/dex.js';
import { lesson } from '../js/systems/tutorial.js';
import * as S from '../js/state.js';

const buyOne = (g, day) => { const l = g.feed.find((s) => s.listing && s.listing.ask <= g.cash).listing; S.acceptAsk(g, l.id); return S.buy(g, l.id, day); };

test('buying records the item, with the first date only', () => {
  const g = S.newGame('dex'); const o = buyOne(g, '2026-01-05');
  assert.ok(o.isNew); assert.deepEqual(g.dex[o.itemId], { found: '2026-01-05', best: null, sold: 0 });
  assert.equal(discover(g.dex, o.itemId, '2026-02-01'), false);
  assert.equal(g.dex[o.itemId].found, '2026-01-05');
});

test('sales count, and the best flip is kept, even when all were losses', () => {
  const dex = {};
  for (const p of [-20, -5, -9]) recordSale(dex, 'practice-a', p, '2026-01-01');
  assert.deepEqual(dex['practice-a'], { found: '2026-01-01', best: -5, sold: 3 });
  recordSale(dex, 'practice-a', 40, '2026-01-02'); assert.equal(dex['practice-a'].best, 40);
});

test('completion per category adds up, and Specials do not hold it back', () => {
  const p = progress({ 'practice-a': {}, 'special-table': {} });
  assert.deepEqual([p.overall.found, p.special.found, p.byCategory.boots.found], [1, 1, 1]);
  assert.equal(Object.values(p.byCategory).reduce((s, c) => s + c.total, 0), p.overall.total);
  assert.equal(p.overall.total + p.special.total, ITEMS.length);
});

test('filters combine', () => {
  assert.equal(filterItems().length, ITEMS.length);
  assert.ok(filterItems({ cat: 'boots', tier: 'common' }).every((i) => i.cat === 'boots' && i.tier === 'common'));
});

test('the shelf keeps doubles without using table space', () => {
  const g = S.newGame('shelf'); const o = buyOne(g, 'd');
  assert.ok(S.toShelf(g, o.id)); assert.deepEqual([g.garage.length, g.shelf.length], [0, 1]);
  assert.equal(S.listForSale(g, o.id, 10), false, 'cannot sell from the shelf');
  assert.ok(S.toTable(g, o.id)); assert.deepEqual([g.garage.length, g.shelf.length], [1, 0]);
  S.openWorkbench(g, o.id); S.listForSale(g, o.id, 10);
  assert.equal(S.toShelf(g, o.id), false, 'not while it is on sale');
  S.takeDown(g, o.id); g.shelf = Array.from({ length: CONFIG.shelf.spaces }, () => ({ tier: 'common' }));
  assert.equal(S.toShelf(g, o.id), false, 'the shelf has a limit');
});

test('a full table blocks taking things off the shelf, and shelf stock means you are not broke', () => {
  const g = S.newGame('full'); const o = buyOne(g, 'd'); S.toShelf(g, o.id); g.cash = 0;
  assert.equal(S.isBroke(g), false);
  g.garage = Array(g.slots).fill({}); assert.equal(S.toTable(g, o.id), false);
});

test('a seller\'s tell is learned after one finished meeting', () => {
  const g = S.newGame('tell'); const l = g.feed[0].listing;
  assert.equal(S.knowsTell(g, l.who), false);
  S.haggleMove(g, l.id, { type: 'offer', amount: 1 });
  assert.ok(l.meet.log.some((m) => m.who === 'tell'));
  S.haggleMove(g, l.id, { type: 'offer', amount: 1 });
  assert.equal(l.meet.haggle.status, 'gone'); assert.ok(S.knowsTell(g, l.who));
});

test('the lessons follow a whole first flip and then stop', () => {
  const g = S.newGame('learn'); const l = g.feed[0].listing; const seen = [];
  const at = (view, listing, item) => { const x = lesson(g, view, listing, item); seen.push(x?.id); return x; };
  at({ screen: 'market' });
  at({ screen: 'meet', stage: 'look' }, l);
  S.inspect(g, l.id, l.faults[0].spot); at({ screen: 'meet', stage: 'look' }, l);
  S.openHaggle(g, l.id); at({ screen: 'meet', stage: 'deal' }, l);
  S.haggleMove(g, l.id, { type: 'pointOut' }); at({ screen: 'meet', stage: 'deal' }, l);
  S.acceptAsk(g, l.id); at({ screen: 'meet', stage: 'deal' }, l);
  const o = S.buy(g, l.id, 'd'); at({ screen: 'garage' });
  S.openWorkbench(g, o.id); at({ screen: 'item' }, null, o);
  S.repair(g, o.id, o.faults[0].spot, 'shop'); at({ screen: 'item' }, null, o);
  S.listForSale(g, o.id, S.recommended(o)); at({ screen: 'item' }, null, o);
  while (!S.liveOffers(o).length) S.tick(g, 1);
  at({ screen: 'item' }, null, o);
  assert.ok(S.acceptOffer(g, o.id, S.liveOffers(o)[0].n, 'd').taught);
  assert.equal(at({ screen: 'market' }), null);
  assert.deepEqual(seen, ['pick', 'check', 'talk', 'point', 'offer', 'pay', 'bench', 'repair', 'list', 'wait', 'sell', undefined]);
});
