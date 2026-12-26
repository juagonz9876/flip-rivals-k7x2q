// The rank table. To add a rank, add a line at the bottom. Nothing else needs to change:
// the XP it takes comes from a formula (CONFIG.ranks), and the last line is always the top rank.
//
// Each rank gives exactly one small thing:
//   title:  a title for the shop card
//   ribbon: a ribbon colour for the shop card, with its colour code
//   gift:   cash, once
//   bonus:  [what, how much], for good. The possible things are listed in js/systems/growth.js under EFFECTS.
export const RANKS = [
  { title: 'New Dealer' },                      // rank 1, where everybody starts
  { gift: 40 },
  { bonus: ['spaces', 1] },
  { ribbon: 'Mint', colour: '#a8e0c8' },
  { title: 'Lace Tightener' },                  // 5
  { bonus: ['find', 0.05] },
  { gift: 100 },
  { bonus: ['shelf', 4] },
  { title: 'Bow Expert' },
  { bonus: ['spaces', 1] },                     // 10
  { ribbon: 'Lavender', colour: '#c9b1ec' },
  { bonus: ['repairs', 0.03] },
  { title: 'Rink Regular' },
  { gift: 250 },
  { bonus: ['patience', 1] },                   // 15
  { bonus: ['buyers', 0.05] },
  { title: 'Sequin Spotter' },
  { ribbon: 'Sky', colour: '#a5d3f0' },
  { bonus: ['shelf', 4] },
  { bonus: ['spaces', 1] },                     // 20
  { title: 'Cocoa Connoisseur' },
  { bonus: ['diy', 0.08] },
  { gift: 500 },
  { bonus: ['stay', 15] },
  { bonus: ['checks', 1] },                     // 25
  { title: 'Blade Whisperer' },
  { ribbon: 'Peach', colour: '#f8c5a6' },
  { bonus: ['xp', 0.05] },
  { bonus: ['pointOut', 0.10] },
  { bonus: ['spaces', 1] },                     // 30
  { title: 'Ice Resurfacing Philosopher' },
  { gift: 1000 },
  { bonus: ['find', 0.10] },
  { bonus: ['shelf', 6] },
  { title: 'Keeper of the Good Shelf' },        // 35
  { ribbon: 'Champagne', colour: '#ecd08f' },
  { bonus: ['buyers', 0.08] },
  { bonus: ['repairs', 0.05] },
  { gift: 2000 },
  { bonus: ['spaces', 1] },                     // 40
  { title: 'Snowloop Scholar' },
  { bonus: ['stay', 15] },
  { bonus: ['diy', 0.10] },
  { ribbon: 'Midnight', colour: '#5d5288' },
  { bonus: ['patience', 1] },                   // 45
  { title: 'Treasure of the Rink' },
  { bonus: ['xp', 0.10] },
  { gift: 5000 },
  { bonus: ['spaces', 1] },
  { title: 'Legend of Puddle Rink' },           // 50
];

// What the shop is called as it grows. from: the first rank of the stage.
export const STAGES = [
  { from: 1, name: 'Folding table' },
  { from: 10, name: 'Rink-side shop' },
  { from: 20, name: 'Cozy boutique' },
  { from: 35, name: 'Grand boutique' },
];

// Everybody has this ribbon from the start.
export const FIRST_RIBBON = { ribbon: 'Blush', colour: '#f7bfd1' };
