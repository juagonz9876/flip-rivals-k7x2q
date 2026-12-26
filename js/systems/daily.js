// The new day: fresh listings, three Daily Deals and a gentle streak. No page access.
import { CONFIG } from '../config.js';
import { generateListing } from './listings.js';

const D = CONFIG.daily;
const dayNumber = (day) => { const [y, m, d] = day.split('-').map(Number); return Date.UTC(y, m - 1, d) / 86400000; };
export const daysBetween = (from, to) => Math.round(dayNumber(to) - dayNumber(from));

// A few missed days change nothing. After a longer break the streak is halved, never lost.
export function nextStreak(streak, gap) {
  return gap <= D.graceDays + 1 ? streak + 1 : Math.max(1, Math.ceil(streak / 2));
}
export const streakGift = (streak) => Math.min(D.giftMax, D.giftBase + D.giftPerDay * streak);

// The same date gives the same deals to every player. Only the id belongs to this game.
export function dailyDeals(day, owner) {
  return D.maxAsks.map((maxAsk, i) => {
    const seed = `daily/${day}/${i}`;
    let best = null;
    for (let n = 0; n < D.tries; n++) {
      const deal = generateListing(`${seed}~${n}`, { cash: maxAsk, isProtected: true });
      if (!best || (deal.ask <= maxAsk && (best.ask > maxAsk || deal.ask > best.ask))) best = deal;
      if (deal.ask <= maxAsk && deal.ask >= maxAsk * D.minAskShare && deal.ask <= deal.estimate * D.askBelow) { best = deal; break; }
    }
    return { ...best, id: `${owner}/${day}/${i}`, daily: true };
  });
}
