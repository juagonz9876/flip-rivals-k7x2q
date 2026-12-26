// The upgrade tracks. To add a level, raise the number after "levels". To add a track, add a block.
// Price of the next level = base x growth for every level you already have.
// bonus: what each level adds. The possible things are listed in js/systems/growth.js under EFFECTS.
export const UPGRADES = {
  table: {
    name: 'Table space', about: 'More room, so more flips at the same time.',
    levels: 12, cost: { base: 150, growth: 1.65 }, bonus: { spaces: 1 },
  },
  lighting: {
    name: 'Lighting', about: 'Better lamps, so your checks miss less.',
    levels: 12, cost: { base: 100, growth: 1.6 }, bonus: { find: 0.07 },
  },
  bench: {
    name: 'Repair bench', about: 'Cheaper repairs, and home repairs that work more often.',
    levels: 12, cost: { base: 110, growth: 1.6 }, bonus: { repairs: 0.025, diy: 0.05 },
  },
  appraisal: {
    name: 'Appraisal', about: 'You explain damage better, so sellers take more off the price.',
    levels: 12, cost: { base: 90, growth: 1.6 }, bonus: { pointOut: 0.10 },
  },
  reach: {
    name: 'Buyer reach', about: 'More people hear about your table, so offers come faster.',
    levels: 12, cost: { base: 120, growth: 1.6 }, bonus: { buyers: 0.06 },
  },
};
