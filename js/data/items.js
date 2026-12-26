// The item catalog. Every name is made up.
//
// A base type is a kind of thing. Its items are the entries in the Flipdex:
//   key: [tier, name, maker, base value]
// An item's id is "<type id>-<key>". Ids are written into saves: never change or reuse one.
// To grow the catalog, add keys here, or add a new file of types and spread it into TYPES.
// spots: [spot id, x, y] on a 120 x 90 picture.
import { MAKERS } from './makers.js';
import { SPECIALS, STORIES } from './stories.js';

const BOOT = [['leather', 86, 52], ['ankle', 44, 40], ['tongue', 64, 22], ['eyelets', 74, 40], ['sole', 58, 66]];
const BLADE = [['edge', 50, 68], ['picks', 100, 56], ['plate', 60, 24], ['chrome', 36, 46], ['screws', 84, 30]];
const DRESS = [['crystals', 60, 30], ['mesh', 44, 16], ['zip', 74, 44], ['hem', 40, 72], ['seam', 78, 68]];
const PIN = [['enamel', 60, 34], ['plating', 38, 48], ['clasp', 80, 28], ['post', 60, 64], ['backing', 90, 76]];
const CARD = [['corners', 45, 17], ['edges', 78, 34], ['surface', 60, 40], ['centering', 43, 54], ['back', 74, 72]];
const PAPER = [['spine', 38, 44], ['cover', 62, 30], ['corners', 82, 14], ['pages', 82, 72], ['ink', 56, 62]];
const MEDAL = [['ribbon', 48, 16], ['clasp', 66, 34], ['plating', 46, 58], ['engraving', 62, 60], ['rim', 72, 76]];
const POSTER = [['creases', 60, 24], ['corners', 34, 14], ['ink', 46, 48], ['signature', 76, 66], ['pinholes', 84, 14]];
const JACKET = [['zip', 60, 46], ['cuffs', 24, 62], ['lining', 60, 16], ['patch', 76, 34], ['seam', 44, 72]];
const CUP = [['plating', 50, 26], ['handle', 86, 28], ['stem', 60, 54], ['engraving', 66, 74], ['base', 42, 78]];

export const TYPES = [
  // Boots
  { id: 'practice', cat: 'boots', name: 'Practice boots', spots: BOOT, hint: 'The pair everybody starts in.', items: {
    a: ['common', 'First Lesson boots', 'northpond', 45], b: ['uncommon', 'Early Bird boots', 'littleaxel', 110], c: ['rare', 'Quiet Morning boots', 'northpond', 260] } },
  { id: 'freestyle', cat: 'boots', name: 'Freestyle boots', spots: BOOT, hint: 'Stiff enough to land something brave.', items: {
    a: ['uncommon', 'Skyhop boots', 'northpond', 150], b: ['epic', 'Northern Sky boots', 'silverloop', 620] } },
  { id: 'rental', cat: 'boots', name: 'Rental skates', spots: BOOT, hint: 'A size too big, and a stranger wore them first.', items: {
    a: ['common', 'Counter Nine rentals', 'unknown', 30], b: ['common', 'Old Blue rentals', 'pondlight', 38] } },
  { id: 'dance', cat: 'boots', name: 'Ice dance boots', spots: BOOT, hint: 'Cut low, for deep knees and dramatic looks.', items: {
    a: ['uncommon', 'Soft Knee boots', 'silverloop', 135], b: ['legendary', 'Midnight Tango boots', 'feather', 1500] } },

  // Blades
  { id: 'starter', cat: 'blades', name: 'Starter blades', spots: BLADE, hint: 'Honest steel, small toe picks.', items: {
    a: ['common', 'Pond Hopper blades', 'glacier', 40], b: ['common', 'Tuesday Class blades', 'pondlight', 52] } },
  { id: 'jump', cat: 'blades', name: 'Freestyle blades', spots: BLADE, hint: 'Its toe picks mean business.', items: {
    a: ['uncommon', 'Lift-Off blades', 'glacier', 165], b: ['rare', 'High Rafters blades', 'glacier', 380], c: ['mythic', 'Aurora Steel blades', 'silverloop', 3800] } },
  { id: 'slim', cat: 'blades', name: 'Dance blades', spots: BLADE, hint: 'Short in the heel, so nobody trips a partner.', items: {
    a: ['uncommon', 'Close Hold blades', 'silverloop', 175], b: ['epic', 'Whisper Edge blades', 'glacier', 700] } },
  { id: 'figure', cat: 'blades', name: 'Figure blades', spots: BLADE, hint: 'Made for drawing perfect circles before breakfast.', items: {
    a: ['rare', 'Patch Session blades', 'glacier', 340], b: ['legendary', 'Gilded Eight blades', 'swan', 1900] } },

  // Guards
  { id: 'hard', cat: 'guards', name: 'Hard guards', spots: [['channel', 60, 40], ['spring', 60, 60], ['ends', 20, 46], ['grip', 88, 58], ['shell', 36, 30]], hint: 'Clack, clack, clack, all the way to the snack bar.', items: {
    a: ['common', 'Click-Clack guards', 'pondlight', 32], b: ['common', 'Bubblegum guards', 'littleaxel', 36], c: ['uncommon', 'Two-Tone guards', 'glacier', 85] } },
  { id: 'soaker', cat: 'guards', name: 'Blade soakers', spots: [['terry', 40, 40], ['elastic', 60, 24], ['ends', 98, 50], ['seam', 74, 58], ['paint', 24, 58]], hint: 'Little pajamas for blades.', items: {
    a: ['common', 'Sleepy Bear soakers', 'hearth', 30], b: ['uncommon', 'Granny Stitch soakers', 'hearth', 82] } },
  { id: 'glow', cat: 'guards', name: 'Light-up guards', spots: [['bulb', 34, 40], ['battery', 60, 58], ['spring', 78, 44], ['shell', 92, 34], ['ends', 20, 58]], hint: 'You can see these coming down a dark hallway.', items: {
    a: ['uncommon', 'Disco Hallway guards', 'littleaxel', 120], b: ['rare', 'Northern Glow guards', 'pondlight', 210] } },

  // Costumes
  { id: 'pdress', cat: 'costumes', name: 'Practice dress', spots: DRESS, hint: 'Plain, stretchy, and has seen every fall.', items: {
    a: ['common', 'Navy Everyday dress', 'thimble', 55], b: ['uncommon', 'Berry Swirl dress', 'thimble', 125] } },
  { id: 'cdress', cat: 'costumes', name: 'Competition dress', spots: DRESS, hint: 'Someone sewed on every crystal by hand.', items: {
    a: ['rare', 'Snow Bell dress', 'feather', 390], b: ['epic', 'Rose Window dress', 'feather', 780], c: ['mythic', 'Thousand Crystal dress', 'thimble', 4600] } },
  { id: 'gown', cat: 'costumes', name: 'Ice dance gown', spots: DRESS, hint: 'Half fabric, half wind.', items: {
    a: ['rare', 'Slow Waltz gown', 'thimble', 410], b: ['legendary', 'Harborlight gown', 'feather', 2100] } },
  { id: 'show', cat: 'costumes', name: 'Show costume', spots: [['fur', 60, 22], ['eyes', 54, 32], ['zip', 60, 58], ['seam', 38, 56], ['hem', 76, 80]], hint: 'There is a person in there, and they are very warm.', items: {
    a: ['uncommon', 'Third Penguin costume', 'thimble', 145], b: ['rare', 'Polar Bear Captain costume', 'thimble', 290] } },

  // Pins
  { id: 'club', cat: 'pins', name: 'Club pin', spots: PIN, hint: 'Every rink has one. Every jacket has twelve.', items: {
    a: ['common', 'Lantern Lake Club pin', 'swan', 34], b: ['common', 'Puddle Rink pin', 'swan', 30], c: ['uncommon', 'Founders Club pin', 'swan', 95] } },
  { id: 'event', cat: 'pins', name: 'Event pin', spots: PIN, hint: 'Traded in hallways by people with serious vests.', items: {
    a: ['uncommon', 'Snowdrop Juniors pin', 'swan', 90], b: ['rare', 'Winter Cup staff pin', 'swan', 230] } },
  { id: 'lanyard', cat: 'pins', name: 'Pin lanyard', spots: [['clasp', 60, 14], ['ribbon', 40, 34], ['enamel', 48, 66], ['plating', 74, 58], ['post', 82, 32]], hint: 'A whole career, hanging around one neck.', items: {
    a: ['rare', 'Hallway Trader lanyard', 'swan', 270], b: ['epic', 'Twenty Winters lanyard', 'swan', 560] } },

  // Trading cards
  { id: 'card', cat: 'cards', name: 'Skater card', spots: CARD, hint: 'Small, shiny, and never leaves its sleeve.', items: {
    a: ['common', 'Pip Larkspur novice card', 'press', 36], b: ['uncommon', 'Mirabel Frost card', 'press', 130], c: ['epic', 'Mirabel Frost gold foil card', 'press', 640] } },
  { id: 'team', cat: 'cards', name: 'Team card', spots: CARD, hint: 'Sixteen smiles and one person blinking.', items: {
    a: ['common', 'Snowflake Synchro card', 'press', 33], b: ['rare', 'Snowflake Synchro error card', 'press', 320] } },
  { id: 'pack', cat: 'cards', name: 'Sealed card pack', spots: [['foil', 60, 34], ['crimp', 60, 12], ['corners', 40, 20], ['ink', 60, 56], ['back', 78, 76]], hint: 'Do not open it. Do not even think about it.', items: {
    a: ['uncommon', 'Series Two pack', 'press', 105], b: ['legendary', 'Series One pack', 'press', 1250] } },

  // Programs
  { id: 'program', cat: 'programs', name: 'Event program', spots: PAPER, hint: 'Has scores scribbled in the margins.', items: {
    a: ['common', 'Lantern Lake Open program', 'press', 31], b: ['uncommon', 'Winter Cup program', 'press', 88] } },
  { id: 'showbook', cat: 'programs', name: 'Ice show program', spots: PAPER, hint: 'Mostly pictures. Some of them are of a bear.', items: {
    a: ['common', 'Frosty Follies program', 'press', 37], b: ['rare', 'Opening Night program', 'press', 240] } },
  { id: 'ticket', cat: 'programs', name: 'Ticket stub', spots: [['perforation', 88, 44], ['corners', 22, 28], ['ink', 48, 40], ['surface', 62, 56], ['back', 34, 62]], hint: 'Proof that somebody was really there.', items: {
    a: ['common', 'Balcony stub', 'press', 30], b: ['epic', 'Front Row stub, the big night', 'press', 480] } },

  // Medals
  { id: 'local', cat: 'medals', name: 'Local medal', spots: MEDAL, hint: 'Heavier than it looks. So was the day.', items: {
    a: ['common', 'Puddle Rink bronze', 'swan', 48], b: ['uncommon', 'Lantern Lake silver', 'swan', 140] } },
  { id: 'major', cat: 'medals', name: 'Championship medal', spots: MEDAL, hint: 'Someone cried on a podium wearing this.', items: {
    a: ['epic', 'Winter Cup bronze', 'swan', 790], b: ['legendary', 'Winter Cup silver', 'swan', 2000] } },
  { id: 'rosette', cat: 'medals', name: 'Rosette', spots: [['ribbon', 46, 76], ['seam', 78, 42], ['ink', 60, 40], ['clasp', 60, 16], ['paint', 40, 26]], hint: 'For effort, attendance, and not biting anyone.', items: {
    a: ['common', 'Good Try rosette', 'hearth', 30], b: ['uncommon', 'Best Spiral rosette', 'hearth', 80] } },

  // Posters
  { id: 'tour', cat: 'posters', name: 'Show poster', spots: POSTER, hint: 'It hung in a bakery window for a whole winter.', items: {
    a: ['common', 'Frosty Follies poster', 'press', 42], b: ['uncommon', 'Moonlight on Ice poster', 'press', 118] } },
  { id: 'signed', cat: 'posters', name: 'Signed poster', spots: POSTER, hint: 'The squiggle in the corner is the expensive part.', items: {
    a: ['rare', 'Mirabel Frost signed poster', 'press', 360], b: ['epic', 'Winter Cup finalists poster', 'press', 750] } },
  { id: 'photo', cat: 'posters', name: 'Framed photo', spots: [['glass', 60, 30], ['corners', 28, 16], ['ink', 54, 50], ['signature', 76, 64], ['seam', 96, 46]], hint: 'Everyone in it has very large hair.', items: {
    a: ['common', 'Club Night photo', 'unknown', 39], b: ['rare', 'First Ice Machine photo', 'unknown', 190] } },

  // Warm-up jackets
  { id: 'clubjacket', cat: 'jackets', name: 'Club jacket', spots: JACKET, hint: 'Worn zipped to the chin at six in the morning.', items: {
    a: ['common', 'Lantern Lake jacket', 'maple', 60], b: ['uncommon', 'Coach\'s Spare jacket', 'maple', 155] } },
  { id: 'teamjacket', cat: 'jackets', name: 'Team jacket', spots: JACKET, hint: 'The back is embroidered. The pockets have tissues.', items: {
    a: ['rare', 'Snowflake Synchro jacket', 'maple', 330], b: ['epic', 'Winter Cup team jacket', 'maple', 690] } },
  { id: 'legwarmers', cat: 'jackets', name: 'Leg warmers', spots: [['elastic', 44, 14], ['terry', 44, 44], ['seam', 76, 40], ['hem', 76, 74], ['paint', 42, 72]], hint: 'Fashion, then not fashion, then fashion.', items: {
    a: ['common', 'Candy Stripe leg warmers', 'hearth', 34], b: ['uncommon', 'Fireside leg warmers', 'hearth', 86] } },

  // Trophies
  { id: 'cup', cat: 'trophies', name: 'Trophy cup', spots: CUP, hint: 'It has held flowers, soup, and one hamster.', items: {
    a: ['uncommon', 'Puddle Rink cup', 'swan', 160], b: ['rare', 'Lantern Lake cup', 'swan', 400] } },
  { id: 'crystal', cat: 'trophies', name: 'Crystal award', spots: [['facets', 60, 26], ['shine', 48, 44], ['stem', 60, 60], ['engraving', 66, 76], ['base', 40, 78]], hint: 'Throws tiny rainbows on the ceiling.', items: {
    a: ['epic', 'Frozen Leap crystal', 'silverloop', 720], b: ['mythic', 'Starfall crystal', 'silverloop', 5200] } },
  { id: 'statue', cat: 'trophies', name: 'Skater figurine', spots: [['plating', 60, 40], ['handle', 84, 22], ['picks', 50, 66], ['engraving', 66, 78], ['base', 40, 78]], hint: 'One leg up, forever, with no complaints.', items: {
    a: ['common', 'Wobbly Spiral figurine', 'swan', 58], b: ['exotic', 'Golden Spiral figurine', 'swan', 9500] } },

  // Rink life
  { id: 'thermos', cat: 'rinklife', name: 'Rink thermos', spots: [['lid', 60, 14], ['seal', 60, 26], ['flask', 52, 50], ['handle', 82, 44], ['paint', 54, 72]], hint: 'Still warm. Nobody knows how.', items: {
    a: ['common', 'Bleachers thermos', 'pondlight', 35], b: ['uncommon', 'Dawn Patrol thermos', 'pondlight', 92] } },
  { id: 'bag', cat: 'rinklife', name: 'Skate bag', spots: [['zip', 60, 34], ['strap', 60, 12], ['lining', 40, 48], ['patch', 80, 52], ['wheels', 34, 78]], hint: 'Contains three single gloves.', items: {
    a: ['common', 'Everything bag', 'pondlight', 50], b: ['rare', 'First Class rolling bag', 'maple', 280] } },
  { id: 'tape', cat: 'rinklife', name: 'Program music tape', spots: [['reel', 44, 44], ['label', 60, 26], ['window', 60, 44], ['case', 90, 30], ['screws', 28, 68]], hint: 'Two minutes forty seconds, cut with scissors.', items: {
    a: ['common', 'Do Not Rewind tape', 'unknown', 32], b: ['uncommon', 'Long Program mixtape', 'unknown', 98] } },
  { id: 'plush', cat: 'rinklife', name: 'Toss plush', spots: [['fur', 60, 26], ['eyes', 52, 34], ['stuffing', 60, 62], ['seam', 38, 58], ['tag', 80, 74]], hint: 'It flew through the air and landed on the ice.', items: {
    a: ['common', 'Brave Little Fox plush', 'hearth', 40], b: ['rare', 'Center Ice Bear plush', 'hearth', 220] } },
];

export const CATEGORIES = {
  boots: 'Boots', blades: 'Blades', guards: 'Guards', costumes: 'Costumes', pins: 'Pins', cards: 'Trading cards',
  programs: 'Programs', medals: 'Medals', posters: 'Posters', jackets: 'Warm-ups', trophies: 'Trophies', rinklife: 'Rink life',
};

const typeById = new Map(TYPES.map((t) => [t.id, t]));

function entry(type, id, tier, name, maker, base, extra = {}) {
  return {
    id, type: type.id, cat: type.cat, typeName: type.name, spots: type.spots, hint: type.hint,
    tier, name, maker, makerName: MAKERS[maker].name, base, ...extra,
  };
}

export const ITEMS = [
  ...TYPES.flatMap((t) => Object.entries(t.items).map(([key, [tier, name, maker, base]]) => entry(t, `${t.id}-${key}`, tier, name, maker, base))),
  ...[...STORIES, ...SPECIALS].map((s) => entry(typeById.get(s.type), s.id, s.tier, s.name, s.maker, s.base, { hint: s.hint, story: s.story, colors: s.colors, ...(s.art && { art: s.art }), ...(s.fan && { fan: s.fan }), ...(s.awardedBy && { awardedBy: s.awardedBy }), ...(s.dedication && { dedication: s.dedication }) })),
];

const byId = new Map(ITEMS.map((i) => [i.id, i]));
export const itemById = (id) => byId.get(id);

// Special items are never for sale by strangers. Only awardSpecial() hands them out.
export const LISTABLE = ITEMS.filter((i) => i.tier !== 'special');
export const SPECIAL_ITEMS = ITEMS.filter((i) => i.tier === 'special');
