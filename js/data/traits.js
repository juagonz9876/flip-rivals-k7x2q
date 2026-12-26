// Eras and quirks. Each copy of an item gets one of each. mult changes its value.
export const ERAS = {
  '1950s':  { share: 6,  mult: 1.20 },
  '1970s':  { share: 12, mult: 1.10 },
  '1980s':  { share: 20, mult: 1.05 },
  '1990s':  { share: 24, mult: 1.00 },
  '2000s':  { share: 20, mult: 0.95 },
  Modern:   { share: 18, mult: 1.00 },
};

// only: categories it can appear on. No "only" means anything.
export const QUIRKS = {
  none:     { share: 30, mult: 1.00, text: 'Nothing unusual' },
  cocoa:    { share: 9,  mult: 0.97, text: 'Smells of cocoa' },
  nametag:  { share: 9,  mult: 0.96, text: 'Someone else\'s name inside' },
  lucky:    { share: 8,  mult: 1.08, text: 'Lucky penny taped to it' },
  onelady:  { share: 7,  mult: 1.06, text: 'One very careful owner' },
  glitter:  { share: 8,  mult: 1.02, text: 'Sheds glitter forever' },
  note:     { share: 6,  mult: 1.10, text: 'Comes with a good luck note' },
  boxed:    { share: 5,  mult: 1.15, text: 'Still has the original box' },
  misprint: { share: 5,  mult: 1.18, text: 'Charming spelling mistake', only: ['cards', 'programs', 'posters', 'pins', 'medals'] },
  autograph:{ share: 4,  mult: 1.22, text: 'Signed, nobody can read it', only: ['cards', 'programs', 'posters', 'jackets', 'boots'] },
  squeak:   { share: 6,  mult: 0.95, text: 'Squeaks on left turns', only: ['boots', 'blades', 'rinklife'] },
  solo:     { share: 4,  mult: 1.14, text: 'Worn for one perfect program', only: ['costumes', 'boots', 'jackets'] },
};

export const quirksFor = (cat) =>
  Object.fromEntries(Object.entries(QUIRKS).filter(([, q]) => !q.only || q.only.includes(cat)));
