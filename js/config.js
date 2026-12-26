// ALL balance numbers live here. Keep CLAUDE.md in step when one changes.
export const CONFIG = {
  start: { cash: 500, rank: 1, garageSlots: 4 },

  feed: {
    size: 12,
    refillSeconds: 45,      // seconds of play before an empty slot refills
    minAffordable: 4,       // at least this many must cost no more than your cash
    cashFitShare: 0.5,      // share of listings drawn from categories that suit your cash
    affordableTries: 60,
  },

  fees: { localBuyer: 0.05, otherPlayer: 0 },

  pricing: { estimateLow: 0.94, estimateHigh: 1.06, trend: 1 },

  conditions: {
    'Like New':  { share: 12, value: 1.00, damageOdds: 0.12 },
    'Good':      { share: 30, value: 0.85, damageOdds: 0.25 },
    'Fair':      { share: 32, value: 0.68, damageOdds: 0.40 },
    'Rough':     { share: 19, value: 0.48, damageOdds: 0.58 },
    'For Parts': { share: 7,  value: 0.28, damageOdds: 0.80 },
  },

  variants: {
    common:   { share: 75, mult: 1.0 },
    uncommon: { share: 20, mult: 1.4 },
    rare:     { share: 5,  mult: 2.5 },
  },

  // ask = share of the estimate, drop = how far below the asking price they will go,
  // knows = chance that they already knew about the damage
  sellers: {
    casual:    { share: 34, askLow: 0.80, askHigh: 1.00, dropLow: 0.08, dropHigh: 0.18, risk: 1.0, patience: 4, knows: 0.30 },
    rush:      { share: 16, askLow: 0.68, askHigh: 0.86, dropLow: 0.10, dropHigh: 0.25, risk: 1.1, patience: 3, knows: 0.40 },
    collector: { share: 18, askLow: 0.92, askHigh: 1.12, dropLow: 0.04, dropHigh: 0.12, risk: 0.5, patience: 5, knows: 0.50 },
    reseller:  { share: 18, askLow: 0.88, askHigh: 1.08, dropLow: 0.08, dropHigh: 0.20, risk: 1.0, patience: 4, knows: 0.60 },
    sketchy:   { share: 14, askLow: 0.55, askHigh: 0.80, dropLow: 0.10, dropHigh: 0.30, risk: 1.9, patience: 3, knows: 0.90 },
  },

  categories: {
    cards:       { label: 'Trading cards', rank: 1, low: 20, high: 400 },
    electronics: { label: 'Electronics',   rank: 1, low: 40, high: 900 },
    parts:       { label: 'Car parts',     rank: 1, low: 60, high: 1200 },
  },

  damage: {
    maxChance: 0.92,
    bargainLine: 0.85,        // asking below this share of the estimate raises the odds
    countShares: { 1: 65, 2: 27, 3: 8 },
    severities: {
      minor:    { share: 55, low: 0.05, high: 0.10 },
      major:    { share: 33, low: 0.14, high: 0.24 },
      critical: { share: 12, low: 0.30, high: 0.45 },
    },
    quoteLow: 0.35, quoteHigh: 1.05,   // repair quote as a share of the value lost
    minValueShare: 0.15,
    protectedPurchases: 3,             // the first purchases cannot hide a critical fault
  },

  inspection: { checks: 3, findChance: 0.70, maxFindChance: 0.95, clueChance: 0.60, falseClueChance: 0.20 },

  haggle: {
    leverageShare: 0.6,       // share of found repair quotes that lowers the hidden price
    // Pointing out damage always cuts the asking price at once: a share of the leverage,
    // or the minimum share of the current ask if that is more, and never less than $1.
    pointOut: { aware: { share: 0.60, min: 0.05 }, unaware: { share: 0.35, min: 0.03 } },
    floorMin: 0.5,            // never below this share of the original asking price
    acceptBase: 0.35, acceptRange: 0.65,
    insultLine: 0.8,
    refusedDrop: 0.40,        // share of the gap to your offer
    lowDrop: 0.25,            // share of the gap to the hidden price
    cashNowBonus: 0.20,
    walkCallback: 0.45,       // chance they call you back with a final price
    walkFinal: 0.35,          // final price = hidden price + this share of the gap
    sliderMin: 0.4, sliderStart: 0.88,
  },

  repair: {
    diyCost: 0.55,                                        // share of the shop quote
    diySuccess: { minor: 0.80, major: 0.60, critical: 0 },  // 0 = shop only
  },

  offers: {
    perMinute: 4,             // at a fair price
    held: 4, lastSeconds: 120,
    fairLow: 0.95, fairHigh: 1.05,
    fadeWidth: 0.30, fadePower: 1.5,       // interest reaches zero this far above fairHigh
    lowSlope: 1.5, lowMin: 0.6,
    maxOverRecommended: 1.12,
    sliderLow: 0.5, sliderHigh: 1.35,
    buyers: {
      lowballer: { share: 25, low: 0.72, high: 0.84 },
      fair:      { share: 45, low: 0.88, high: 0.97 },
      keen:      { share: 25, low: 0.98, high: 1.00 },
      fan:       { share: 5,  low: 1.03, high: 1.10 },
    },
  },

  xp: { base: 12, perRootDollar: 2, loss: 5 },

  // A free item when the garage is empty and cash is below this line.
  curbFind: { cashBelow: 30, valueLow: 40, valueHigh: 120, tries: 400 },
};
