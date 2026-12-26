// Item catalog. spots: [spot id, x, y] on a 120 x 90 picture. Every name is made up.
const card = [['corners', 45, 17], ['edges', 78, 34], ['surface', 60, 40], ['centering', 43, 52], ['back', 74, 72]];

export const ITEMS = [
  { id: 'emberling', cat: 'cards', name: 'Emberling starter card', base: 25, spots: card },
  { id: 'mossgolem', cat: 'cards', name: 'Moss Golem card', base: 40, spots: card },
  { id: 'tidalwyrm', cat: 'cards', name: 'Tidal Wyrm card', base: 65, spots: card },
  { id: 'moonmoth', cat: 'cards', name: 'Moon Moth card', base: 95, spots: card },
  { id: 'stormfinch', cat: 'cards', name: 'Storm Finch card', base: 140, spots: card },
  { id: 'rookie', cat: 'cards', name: 'Rook Halden rookie card', base: 210, spots: card },
  { id: 'clockfox', cat: 'cards', name: 'Clockwork Fox card', base: 290, spots: card },
  { id: 'sunserpent', cat: 'cards', name: 'Sun Serpent first print', base: 390, spots: card },

  { id: 'speaker', cat: 'electronics', name: 'Bumble portable speaker', base: 60,
    spots: [['buttons', 60, 17], ['speaker', 40, 46], ['casing', 82, 34], ['battery', 80, 62], ['port', 60, 72]] },
  { id: 'watch', cat: 'electronics', name: 'Orbit S2 smartwatch', base: 120,
    spots: [['strap', 60, 12], ['screen', 53, 42], ['buttons', 82, 40], ['sensor', 70, 57], ['battery', 60, 78]] },
  { id: 'headphones', cat: 'electronics', name: 'Hush Pro headphones', base: 160,
    spots: [['hinge', 60, 13], ['earpads', 34, 56], ['speaker', 84, 50], ['battery', 88, 70], ['port', 34, 76]] },
  { id: 'tablet', cat: 'electronics', name: 'Slate 10 tablet', base: 240,
    spots: [['screen', 58, 40], ['casing', 22, 20], ['buttons', 98, 24], ['battery', 80, 62], ['port', 40, 74]] },
  { id: 'camera', cat: 'electronics', name: 'Pixelry M5 camera', base: 420,
    spots: [['buttons', 88, 22], ['lens', 60, 50], ['sensor', 60, 30], ['casing', 24, 44], ['battery', 94, 64]] },
  { id: 'phone', cat: 'electronics', name: 'Nimbus 9 phone', base: 480,
    spots: [['lens', 50, 16], ['screen', 60, 38], ['buttons', 80, 30], ['battery', 60, 58], ['port', 60, 80]] },
  { id: 'drone', cat: 'electronics', name: 'Kestrel camera drone', base: 610,
    spots: [['motor', 24, 26], ['casing', 60, 36], ['battery', 78, 50], ['gimbal', 58, 64], ['sensor', 96, 28]] },
  { id: 'laptop', cat: 'electronics', name: 'Aerolite 14 laptop', base: 840,
    spots: [['screen', 60, 28], ['hinge', 36, 52], ['buttons', 60, 65], ['battery', 88, 72], ['port', 20, 70]] },

  { id: 'alternator', cat: 'parts', name: 'Voltek alternator', base: 95,
    spots: [['bearing', 60, 46], ['wiring', 88, 22], ['mounts', 28, 24], ['casing', 84, 56], ['seals', 44, 70]] },
  { id: 'headlight', cat: 'parts', name: 'Lumen projector headlight', base: 150,
    spots: [['lens', 40, 38], ['bulb', 68, 46], ['wiring', 100, 58], ['mounts', 94, 26], ['seals', 46, 66]] },
  { id: 'radiator', cat: 'parts', name: 'Frostline radiator', base: 190,
    spots: [['fins', 60, 34], ['core', 42, 54], ['tank', 18, 38], ['mounts', 100, 20], ['seals', 100, 68]] },
  { id: 'exhaust', cat: 'parts', name: 'Growler sport exhaust', base: 280,
    spots: [['welds', 32, 44], ['rust', 60, 38], ['mounts', 72, 60], ['casing', 84, 40], ['core', 102, 56]] },
  { id: 'coilovers', cat: 'parts', name: 'Lowdown coilover set', base: 460,
    spots: [['mounts', 42, 14], ['spring', 42, 36], ['seals', 78, 48], ['threads', 42, 60], ['bearing', 78, 78]] },
  { id: 'brakes', cat: 'parts', name: 'Clampwell brake kit', base: 540,
    spots: [['rotor', 40, 30], ['piston', 88, 36], ['seals', 86, 58], ['bearing', 52, 48], ['rust', 34, 66]] },
  { id: 'seat', cat: 'parts', name: 'Hugger bucket seat', base: 680,
    spots: [['fabric', 60, 24], ['foam', 56, 58], ['casing', 80, 34], ['mounts', 82, 64], ['rails', 60, 80]] },
  { id: 'turbo', cat: 'parts', name: 'Whistler T3 turbo', base: 1050,
    spots: [['blades', 42, 44], ['shaft', 64, 44], ['seals', 70, 62], ['casing', 90, 34], ['mounts', 92, 66]] },
];

export const itemById = (id) => ITEMS.find((i) => i.id === id);
