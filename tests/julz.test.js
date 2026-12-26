import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { CONFIG } from '../js/config.js';
import { JULZ } from '../js/data/julz.js';
import { LISTABLE } from '../js/data/items.js';
import { decode, encode } from '../js/save.js';
import * as S from '../js/state.js';
import { MILESTONES, dueTip, readTip } from '../js/systems/tips.js';
import { julzFace, julzFigure } from '../js/ui/art.js';

const played = () => Object.assign(S.newGame('julz'), { tutorial: 'done' });
const lines = [JULZ.title.first, ...JULZ.title.back, ...Object.values(JULZ.lessons), ...Object.values(JULZ.tips), JULZ.broke];

test('every lesson and every milestone has a line, and no line is unused', () => {
  const steps = [...readFileSync('js/systems/tutorial.js', 'utf8').matchAll(/id: '(\w+)'|\? '(\w+)' : '(\w+)', target/g)].flatMap((m) => m.slice(1).filter(Boolean));
  assert.deepEqual([...new Set([...steps, 'done'])].sort(), Object.keys(JULZ.lessons).sort());
  assert.deepEqual(Object.keys(JULZ.tips).sort(), Object.keys(MILESTONES).sort());
});

test('her lines are short, and she introduces herself on the title screen', () => {
  assert.ok(JULZ.title.first.includes(JULZ.name) && JULZ.title.back.length);
  for (const line of lines) assert.ok(typeof line === 'string' && line.trim() && line.length <= 130, line);
});

test('her words live only in the data file', () => {
  const files = ['index.html', ...readdirSync('js', { recursive: true }).filter((f) => f.endsWith('.js') && !f.endsWith('julz.js')).map((f) => `js/${f}`)];
  for (const f of files) { const text = readFileSync(f, 'utf8'); for (const line of lines) assert.ok(!text.includes(line), `${f}: ${line}`); }
});

test('Julz is drawn in code and always wears the striped gold scarf', () => {
  for (const art of [julzFace(), julzFigure()]) { assert.ok(art.includes('#e6ae3a') && art.includes('#fff6e6')); assert.doesNotMatch(art, /<image|href|NaN|undefined/); }
});

test('no tips during the tutorial or in a fresh game', () => {
  const g = S.newGame('julz'); g.flips = 99; assert.equal(dueTip(g), null);
  assert.equal(dueTip(played()), null);
});

test('each milestone brings its own tip', () => {
  const copy = (itemId, n) => ({ id: `c${n}`, itemId });
  const found = (list) => Object.fromEntries(list.map((i) => [i.id, { found: 'd', best: 1, sold: 1 }]));
  const common = LISTABLE.filter((i) => i.tier === 'common'); const T = CONFIG.tips;
  const cases = {
    loss: (g) => { g.dex = { [common[0].id]: { found: 'd', best: -4, sold: 1 } }; },
    tableFull: (g) => { g.garage = common.slice(0, g.slots).map((i, n) => copy(i.id, n)); },
    double: (g) => { g.garage = [copy(common[0].id, 1)]; g.shelf = [copy(common[0].id, 2)]; },
    bigFind: (g) => { g.garage = [copy(LISTABLE.find((i) => i.tier === 'epic').id, 1)]; },
    dexCategory: (g) => { g.dex = found(LISTABLE.filter((i) => i.cat === 'medals')); },
    dexMany: (g) => { g.dex = found(LISTABLE.filter((i, n) => n % 2 === 0)); },
    dexSome: (g) => { g.dex = found(LISTABLE.filter((i, n) => n % 9 === 0).slice(0, T.dexSome)); },
    flipsMany: (g) => { g.flips = T.flipsMany; }, flipsSome: (g) => { g.flips = T.flipsSome; }, flipsFew: (g) => { g.flips = T.flipsFew; },
    cashMany: (g) => { g.cash = T.cashMany; }, cashSome: (g) => { g.cash = T.cashSome; },
  };
  assert.deepEqual(Object.keys(cases).sort(), Object.keys(MILESTONES).sort());
  for (const [id, set] of Object.entries(cases)) { const g = played(); set(g); assert.equal(dueTip(g), id); readTip(g, id); assert.equal(dueTip(g), null, `${id} repeats`); }
});

test('a tip that was read stays read after saving, and older saves do not get a pile of tips', () => {
  const g = played(); g.flips = CONFIG.tips.flipsFew; readTip(g, 'flipsFew');
  const again = decode(encode(g)).state; assert.deepEqual(again.tips, ['flipsFew']); assert.equal(dueTip(again), null);
  const old = JSON.parse(encode(played())); old.version = 2; delete old.state.tips; old.state.flips = 20; old.state.cash = 2000;
  const { state } = decode(JSON.stringify(old)); assert.deepEqual([...state.tips].sort(), ['cashSome', 'flipsFew', 'flipsSome']); assert.equal(dueTip(state), null);
  const odd = JSON.parse(encode(g)); odd.state.tips = ['flipsFew', '<b>', 'flipsFew', 'constructor'];
  assert.deepEqual(decode(JSON.stringify(odd)).state.tips, ['flipsFew']);
});
