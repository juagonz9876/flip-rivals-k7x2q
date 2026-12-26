import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../js/config.js';
import { decode, encode } from '../js/save.js';
import * as S from '../js/state.js';
import { dailyDeals, daysBetween, nextStreak, streakGift } from '../js/systems/daily.js';
import { cleanName, makeProfile } from '../js/systems/profile.js';
import { xpForRank } from '../js/systems/growth.js';

const D = CONFIG.daily;
const day = (n) => new Date(Date.UTC(2027, 0, 1 + n)).toISOString().slice(0, 10);
const daily = (g) => g.feed.map((s) => s.listing).filter((l) => l?.daily);

test('days are counted by the calendar, across months, years and clock changes', () => {
  assert.equal(daysBetween('2026-12-31', '2027-01-01'), 1); assert.equal(daysBetween('2027-03-13', '2027-03-15'), 2);
  assert.equal(daysBetween('2028-02-28', '2028-03-01'), 2); assert.equal(daysBetween('2027-01-02', '2027-01-01'), -1);
});

test('both players get the same three deals, and they are real deals', () => {
  for (let n = 0; n < 366; n++) {
    const mine = dailyDeals(day(n), 'a'); const yours = dailyDeals(day(n), 'b');
    const same = (l) => ({ ...l, id: '' });
    assert.deepEqual(mine.map(same), yours.map(same)); assert.equal(mine.length, 3);
    assert.equal(new Set([...mine, ...yours].map((l) => l.id)).size, 6);
    for (const [i, l] of mine.entries()) assert.ok(l.ask <= D.maxAsks[i] && l.ask <= l.estimate * D.askBelow && l.faults.every((f) => f.severity !== 'critical'), `${day(n)} deal ${i + 1}`);
  }
  assert.notDeepEqual(dailyDeals(day(1), 'a').map((l) => l.seed), dailyDeals(day(2), 'a').map((l) => l.seed));
});

test('the first day keeps the tutorial, and a new day refreshes the feed', () => {
  const g = S.newGame('days'); const lesson = g.feed[0].listing;
  assert.deepEqual(S.startDay(g, day(0)), { first: true, gap: 0, streak: 1, gift: 0 });
  assert.equal(g.feed[0].listing, lesson); assert.equal(daily(g).length, 3); assert.equal(g.cash, 500);
  assert.equal(S.startDay(g, day(0)), null);
  g.tutorial = 'done'; const before = g.feed.map((s) => s.listing.id);
  const talking = g.feed[7].listing; S.openHaggle(g, talking.id);
  const news = S.startDay(g, day(1));
  assert.deepEqual([news.streak, news.gift, g.cash], [2, streakGift(2), 500 + streakGift(2)]);
  assert.equal(g.feed[7].listing, talking, 'a deal in progress stays');
  assert.ok(g.feed.every((s, i) => s.listing && (i === 7 || !before.includes(s.listing.id)))); assert.equal(daily(g).length, 3);
  assert.ok(g.feed.filter((s) => s.listing.ask <= g.cash).length >= CONFIG.feed.minAffordable);
  assert.deepEqual(decode(encode(g)).state.feed.map((s) => Boolean(s.listing.daily)), g.feed.map((s) => Boolean(s.listing.daily)));
});

test('the streak is gentle', () => {
  assert.equal(nextStreak(5, 1), 6); assert.equal(nextStreak(5, D.graceDays + 1), 6);
  assert.equal(nextStreak(9, D.graceDays + 2), 5); assert.equal(nextStreak(9, 400), 5); assert.equal(nextStreak(1, 90), 1);
  let last = 0; for (let s = 1; s < 40; s++) { assert.ok(streakGift(s) >= last && streakGift(s) <= D.giftMax); last = streakGift(s); }
});

test('changing the clock gives nothing for free and never gets stuck', () => {
  const g = S.newGame('clock'); S.startDay(g, day(10)); const { cash } = g;
  assert.equal(S.startDay(g, day(9)), null); assert.equal(g.daily.day, day(10), 'one day back is a time zone');
  assert.equal(S.startDay(g, day(2)), null); assert.equal(g.daily.day, day(2)); assert.equal(g.cash, cash); assert.equal(g.daily.streak, 1);
  const ids = () => [...g.feed.map((s) => s.listing), ...g.garage].filter(Boolean).map((l) => l.id);
  const deal = daily(g)[0]; g.cash = 5000; S.acceptAsk(g, deal.id); S.buy(g, deal.id);
  S.startDay(g, day(8)); S.startDay(g, day(2)); assert.equal(new Set(ids()).size, ids().length); decode(encode(g));
});

test('names are tidied, titles and ribbons must be earned', () => {
  assert.equal(cleanName('  Kit \n  Lane ', 'player'), 'Kit Lane'); assert.equal(cleanName('', 'player'), 'Dealer'); assert.equal(cleanName('\u202e\u0000', 'shop'), 'The Folding Table');
  assert.equal([...cleanName('🎀'.repeat(50), 'player')].length, 20);
  const g = S.newGame('card'); assert.deepEqual(g.profile, { player: 'Dealer', shop: 'The Folding Table', title: 'New Dealer', ribbon: 'Blush' });
  S.setProfile(g, { player: 'Kit', title: 'Bow Expert', ribbon: 'Mint' }); assert.deepEqual([g.profile.player, g.profile.title, g.profile.ribbon], ['Kit', 'New Dealer', 'Blush']);
  g.xp = xpForRank(9); S.setProfile(g, { title: 'Bow Expert', ribbon: 'Mint' });
  assert.deepEqual(decode(encode(g)).state.profile, { player: 'Kit', shop: 'The Folding Table', title: 'Bow Expert', ribbon: 'Mint' });
  assert.equal(makeProfile({ player: { a: 1 }, title: 'constructor' }, 0).title, 'New Dealer');
});

test('a version 3 save keeps everything and gains the shop, the days and its ranks', () => {
  const g = S.newGame('v3'); Object.assign(g, { tutorial: 'done', xp: 700, cash: 1234, flips: 20 });
  const old = JSON.parse(encode(g)); old.version = 3; for (const k of ['upgrades', 'rankSeen', 'daily', 'profile']) delete old.state[k];
  const { state, from } = decode(JSON.stringify(old));
  assert.equal(from, 3); assert.deepEqual([state.cash, state.flips, state.xp, state.rankSeen, state.daily.day], [1234, 20, 700, 1, '']);
  assert.deepEqual(state.feed, decode(encode(g)).state.feed);
  assert.ok(S.claimRanks(state).rank > 3); assert.ok(S.startDay(state, day(0)).first);
});

test('damaged shop data is refused or put right', () => {
  const bad = (change) => { const x = JSON.parse(encode(S.newGame('bad'))); change(x.state); return () => decode(JSON.stringify(x)).state; };
  assert.throws(bad((s) => { s.daily.day = '<b>'; })); assert.throws(bad((s) => { s.upgrades = null; })); assert.throws(bad((s) => { s.upgrades.table = -1; }));
  assert.throws(bad((s) => { delete s.daily; }));
  const { upgrades, slots, rankSeen } = bad((s) => { s.upgrades = { table: 999, nope: 3 }; s.slots = 400; s.rankSeen = 40; })();
  assert.deepEqual([upgrades, slots, rankSeen], [{ table: 12 }, 16, 1]);
});
