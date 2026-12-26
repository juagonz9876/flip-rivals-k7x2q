import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { CONFIG } from '../js/config.js';
import { JULZ } from '../js/data/julz.js';
import { CATEGORIES, ITEMS, LISTABLE } from '../js/data/items.js';
import { decode, encode } from '../js/save.js';
import * as S from '../js/state.js';
import { MILESTONES, dueTip, readTip } from '../js/systems/tips.js';
import { dueAward } from '../js/systems/awards.js';
import { dexEntry, secretView } from '../js/ui/flipdex.js';
import { julzFace, julzFigure } from '../js/ui/julz.js';

const played = () => Object.assign(S.newGame('julz'), { tutorial: 'done' });
const { reveals, milestones, appraisal } = JULZ;
// The moments that need variations, by name.
const moments = {
  title: JULZ.title, welcomeBack: JULZ.welcomeBack, firstFlip: JULZ.firstFlip, goodHaggle: JULZ.goodHaggle, badDeal: JULZ.badDeal, rankUp: JULZ.rankUp, newDay: JULZ.newDay, missedYou: JULZ.missedYou,
  ...reveals, ...Object.fromEntries(Object.entries(milestones).map(([id, list]) => [`milestone ${id}`, list])),
};
const lines = [...Object.values(moments).flat(), ...Object.values(JULZ.lessons), ...Object.values(appraisal).flat(), ...JULZ.aurelia, JULZ.broke, JULZ.dedication];

test('every moment has 5 to 10 different lines', () => {
  assert.deepEqual(Object.keys(reveals), ['rare', 'epic', 'legendary', 'mythic', 'exotic', 'special']);
  for (const [name, list] of Object.entries(moments)) assert.ok(list.length >= 5 && list.length <= 10, `${name} has ${list.length}`);
  assert.ok(JULZ.aurelia.length >= 8 && JULZ.aurelia.length <= 10 && JULZ.aurelia.some((x) => x.includes('Snowloop')));
  assert.equal(new Set(lines).size, lines.length, 'a line is used twice');
});

test('every lesson, milestone and category has a line, and no line is unused', () => {
  const steps = [...readFileSync('js/systems/tutorial.js', 'utf8').matchAll(/id: '(\w+)'|\? '(\w+)' : '(\w+)', target/g)].flatMap((m) => m.slice(1).filter(Boolean));
  assert.deepEqual([...new Set(steps)].sort(), Object.keys(JULZ.lessons).sort());
  assert.deepEqual(Object.keys(milestones).sort(), Object.keys(MILESTONES).sort());
  assert.deepEqual(Object.keys(appraisal).sort(), Object.keys(CATEGORIES).sort());
});

test('her lines are short, and she says her name on the title screen', () => {
  assert.ok(JULZ.title.every((x) => x.includes(JULZ.name)));
  for (const line of lines) assert.ok(typeof line === 'string' && line.trim() && line.length <= 130, line);
});

test('her words live only in the data file', () => {
  const files = ['index.html', ...readdirSync('js', { recursive: true }).filter((f) => f.endsWith('.js') && !f.endsWith('data/julz.js')).map((f) => `js/${f}`)];
  for (const f of files) { const text = readFileSync(f, 'utf8'); for (const line of lines) assert.ok(!text.includes(line), `${f}: ${line}`); }
});

test('Julz is drawn in code, with four different moods and two looks', () => {
  const moods = ['happy', 'excited', 'teasing', 'surprised'];
  assert.equal(new Set(moods.map((m) => julzFace(m))).size, 4);
  assert.ok(Object.values(JULZ.moods).every((m) => moods.includes(m)));
  assert.notEqual(julzFigure(), julzFigure({ look: 'skating' }));
  for (const art of [...moods.map((m) => julzFace(m)), julzFigure(), julzFigure({ look: 'skating', mood: 'excited' })]) assert.doesNotMatch(art, /<image|href|NaN|undefined/);
});

test('the Aurelia Specials come only from milestones or couple goals', () => {
  const special = ITEMS.filter((i) => i.fan === 'aurelia' && i.tier === 'special');
  assert.equal(special.length, 2); assert.equal(ITEMS.filter((i) => i.fan === 'aurelia').length, 3);
  for (const i of special) {
    for (const reason of ['event', 'collection', 'gift']) assert.equal(S.awardSpecial(played(), i.id, reason), null);
    for (const reason of ['milestone', 'couple']) assert.equal(S.awardSpecial(played(), i.id, reason).itemId, i.id);
  }
});

test('milestones hand over each Special once', () => {
  const g = played(); const find = (list) => { for (const i of list) g.dex[i.id] ??= { found: 'd', best: null, sold: 0 }; };
  assert.equal(dueAward(g), null);
  find(LISTABLE.filter((i) => i.cat === 'medals')); assert.equal(dueAward(g), 'special-snowloop');
  S.awardSpecial(g, 'special-snowloop', 'milestone', 'd'); assert.equal(dueAward(g), null);
  find(LISTABLE.slice(0, Math.ceil(LISTABLE.length / 2))); assert.equal(dueAward(g), 'special-golden');
  S.awardSpecial(g, 'special-golden', 'milestone', 'd'); assert.equal(dueAward(g), null);
  assert.deepEqual(decode(encode(g)).state.shelf.map((i) => i.itemId), ['special-snowloop', 'special-golden']);
});

test('exactly one Special hides a dedication, and it only shows after looking inside', () => {
  const hidden = ITEMS.filter((i) => i.dedication);
  assert.deepEqual(hidden.map((i) => [i.tier, i.dedication]), [['special', 'For Julz']]);
  const g = played(); const { id } = hidden[0];
  assert.ok(!dexEntry(g, id).includes('look-inside'));
  S.awardSpecial(g, id, 'milestone', '2026-01-02');
  assert.ok(dexEntry(g, id).includes('look-inside') && !dexEntry(g, id).includes('For Julz'));
  assert.ok(secretView(id).includes('For Julz'));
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
    canUpgrade: (g) => { g.flips = 1; g.cash = T.cashUpgrade; },
    cashMany: (g) => { g.cash = T.cashMany; }, cashSome: (g) => { g.cash = T.cashSome; },
  };
  assert.deepEqual(Object.keys(cases).sort(), Object.keys(MILESTONES).sort());
  for (const [id, set] of Object.entries(cases)) { const g = played(); set(g); assert.equal(dueTip(g), id); readTip(g, id); assert.equal(dueTip(g), null, `${id} repeats`); }
});

test('a tip that was read stays read after saving, and older saves do not get a pile of tips', () => {
  const g = played(); g.flips = CONFIG.tips.flipsFew; readTip(g, 'flipsFew');
  const again = decode(encode(g)).state; assert.deepEqual(again.tips, ['flipsFew']); assert.equal(dueTip(again), null);
  const old = JSON.parse(encode(played())); old.version = 2; delete old.state.tips; old.state.flips = 20; old.state.cash = 2000;
  const { state } = decode(JSON.stringify(old)); assert.deepEqual([...state.tips].sort(), ['cashSome', 'flipsFew', 'flipsSome']); assert.equal(dueTip(state), 'canUpgrade', 'only the tip that is new');
  const odd = JSON.parse(encode(g)); odd.state.tips = ['flipsFew', '<b>', 'flipsFew', 'constructor'];
  assert.deepEqual(decode(JSON.stringify(odd)).state.tips, ['flipsFew']);
});
