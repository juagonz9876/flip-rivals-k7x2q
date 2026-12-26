// Original pictures, drawn as inline SVG. Items are 120 x 90, one drawing per base type.
// a, b: main colour and shade. t: trim, gold on the better tiers.
import { SELLERS } from '../data/characters.js';
import { MAKERS } from '../data/makers.js';
import { itemById } from '../data/items.js';

const INK = '#26324a';
const STEEL = '#c4d3df';
const STEEL2 = '#8fa5b8';
const CREAM = '#fff6e6';
const GOLD = '#e6ae3a';
const c = (x, y, r, f, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${more}/>`;
const e = (x, y, rx, ry, f, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${more}/>`;
const r = (x, y, w, h, f, rx = 0, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${more}/>`;
const p = (d, f, more = '') => `<path d="${d}" fill="${f}" ${more}/>`;
const l = (d, s, w = 2) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const star = (x, y, s, f) => p(`M${x} ${y - s}q${s * 0.18} ${s * 0.82} ${s} ${s}q${-s * 0.82} ${s * 0.18} ${-s} ${s}q${-s * 0.18} ${-s * 0.82} ${-s} ${-s}q${s * 0.82} ${-s * 0.18} ${s} ${-s}z`, f);
const skater = (x, y, k, f) => `<g transform="translate(${x} ${y}) scale(${k})">${c(0, -13, 3.2, f)}${l('M0-9q-1 5 1 9M1 0l1 10M1 0l12-6M-1-7l-9-4M-1-7l9-3', f, 2.6)}${p('M-4-2q5-3 9 0l2 5q-7 2-12-1z', f)}</g>`;

const runner = (gold) => p('M42 67h9l1 8H40zM80 67h9l-2 8h-9z', gold ? '#c98d1e' : STEEL2) + p('M33 74h58q8 0 11-7l4 2q-3 11-14 11H36q-6 0-6-3t3-3z', gold ? GOLD : STEEL) + p('M96 73l3 1-1 3 3-1-1 3', STEEL2);
const boot = (a, b, { top = 9, heel = '#7c5a3c', cuff = null, laces = '#fff', gold = false } = {}) =>
  runner(gold) + p('M34 60h22v7H36q-2 0-2-2zM62 62h38v4q0 1-1 1H62z', heel) +
  p(`M38 ${top}q12-4 25 0l2 23q1 7 11 10l14 5q11 4 10 15H34q-1-10 3-20z`, a) +
  p(`M38 ${top}q5-2 9-2-3 28-1 55H34q-1-10 3-20z`, b, 'opacity=".55"') +
  p(`M57 ${top - 2}q4 0 6 2l2 23q1 7 11 10l-6 6q-12-5-12-15z`, '#fff', 'opacity=".45"') +
  (cuff ? r(36, top - 3, 29, 8, cuff, 4) : '') +
  many(5, (i) => l(`M${57 + (i > 3 ? 6 : 0)} ${top + 7 + i * 7}l8 ${i > 2 ? 3 : 0}`, laces, 2.2)) + l('M66 44q6-6 10-1M66 44q-3 6 3 7', laces, 1.8);

const bladeArt = (a, b, { picks = 3, curl = false, short = false, gold = false } = {}) => {
  const m = gold ? GOLD : STEEL; const m2 = gold ? '#b57a14' : STEEL2; const x = short ? 26 : 14;
  return r(24, 20, 34, 8, a, 3) + r(66, 16, 40, 8, a, 3) + many(3, (i) => c(31 + i * 10, 24, 1.8, INK) + c(73 + i * 13, 20, 1.8, INK)) +
    p('M34 28h14l4 24H32zM74 24h20l-8 28H72z', b) + p('M36 28h5l2 24h-9zM77 24h6l-5 28h-5z', '#fff', 'opacity=".35"') +
    p(`M${x} 52h82q8 0 12-12l5 2q-2 24-20 24H${x + 4}q-8 0-8-7t4-7z`, m) + p(`M${x - 2} 61q0 5 6 5h${89 - x}q12 0 17-10-6 5-16 5z`, m2) +
    many(picks, (i) => p(`M${103 + i * 3} ${60 - i * 5}l6 1-3 5z`, m2)) + (curl ? l('M20 52q-12-2-9-12 6-5 9 1-1 4-4 2', m, 4) : '') + l(`M${x + 8} 56h60`, '#fff', 1.6);
};

const dress = (a, b, t, { skirt = 0, sleeves = true } = {}) => {
  const hem = skirt === 2 ? 'M48 44h24l22 38q-10-5-17 1-8-6-17 0-9-6-17 0-7-6-17-1z' : 'M47 44h26l17 20q-7 4-12 2-6 5-18 5t-18-5q-5 2-12-2z';
  return l('M60 8v-3q4-1 3-4', INK, 1.8) + p('M42 14l18-6 18 6-2 2-16-4-16 4z', '#a98a63') +
    (sleeves ? p('M46 15l-12 16 6 4 9-10zM74 15l12 16-6 4-9-10z', '#fff', 'opacity=".5"') + p('M34 31l-3 5 6 4 3-5zM86 31l3 5-6 4-3-5z', a) : '') +
    p(hem, b) + p(skirt === 2 ? 'M50 44h20l8 36q-6-3-10 2-4-3-8-2-9 0-10-4z' : 'M50 44h20l10 22q-8 5-20 5-12 0-18-5z', a) +
    p('M46 14q7 9 14 9t14-9l3 14-5 17H48l-5-17z', a) + p('M46 14q-2 8-3 14l5 17h6q-6-14-4-27z', b, 'opacity=".6"') +
    many(7, (i) => star(48 + i * 4, 27 + Math.abs(3 - i) * -1.6 + 5, 2, t)) + many(5, (i) => star(44 + i * 8, 58 + (i % 2) * 5, 1.8, t));
};

const cardArt = (sky, motif, a, b, t) => p('M74 12l14 4-13 66-15-3z', '#26324a', 'opacity=".18"') + r(37, 9, 46, 72, CREAM, 4) + r(40, 12, 40, 66, a, 2.5) +
  r(43, 20, 34, 34, sky, 2) + motif + r(43, 14, 24, 3.4, CREAM, 1.5) + star(74, 16, 3.4, t) + r(43, 57, 34, 18, CREAM, 2) + r(46, 61, 22, 2.4, b, 1) + r(46, 66, 28, 1.8, '#b8c0cf', 1) + r(46, 70, 18, 1.8, '#b8c0cf', 1);

const medal = (a, b, m, m2) => p('M38 4h14l12 36H52zM82 4H68L56 40h12z', a) + p('M43 4h4l12 36h-4zM77 4h-4L61 40h4z', b) + r(54, 36, 12, 7, m2, 2) +
  c(60, 62, 22, m2) + c(60, 61, 20.5, m) + c(60, 61, 16, m2, 'opacity=".35"') + skater(58, 66, 1, CREAM) + p('M43 52q5-10 15-11-9 4-13 14z', '#fff', 'opacity=".6"');

const sheet = (a, b, inner) => p('M36 10l50-3 3 76-50 1z', '#26324a', 'opacity=".16"') + r(33, 7, 54, 74, a, 2) + inner;

const jacket = (a, b, t, inner = '') => p('M44 14l-20 10-8 40 12 4 8-26v36h48V42l8 26 12-4-8-40-20-10q-16 9-32 0z', a) + p('M44 14l-20 10-8 40 6 2 12-36 4 48h22V22q-8-1-16-8z', b, 'opacity=".45"') +
  p('M44 14q16 9 32 0l-4 9q-12 5-24 0z', t) + l('M60 23v55', CREAM, 2) + r(16, 61, 13, 6, t, 2, 'transform="rotate(18 22 64)"') + r(91, 61, 13, 6, t, 2, 'transform="rotate(-18 98 64)"') + r(36, 73, 48, 5, t, 2) + inner;

const wood = (y = 72) => r(38, y, 44, 12, '#6d4630', 3) + r(38, y, 44, 4, '#8e6044', 2);

const ART = {
  practice: (a, b, t) => boot(a, b, { cuff: t }),
  freestyle: (a, b, t) => boot(a, b, { top: 6, heel: INK }) + star(48, 24, 6, t),
  rental: (a, b) => boot(a, b, { laces: '#f4d35e' }) + c(47, 24, 7.5, CREAM) + `<text x="47" y="28" font-size="11" font-weight="700" text-anchor="middle" fill="${INK}" font-family="sans-serif">9</text>`,
  dance: (a, b, t) => boot(a, b, { top: 20, heel: INK }) + l('M39 26q10-3 24 0', t, 2.4),

  starter: (a, b) => bladeArt(a, b, { picks: 1 }),
  jump: (a, b) => bladeArt(a, b, { picks: 4 }),
  slim: (a, b) => bladeArt(a, b, { picks: 2, short: true }),
  figure: (a, b) => bladeArt(a, b, { picks: 1, curl: true, gold: true }),

  hard: (a, b, t) => p('M16 26h88q8 0 8 9v16q0 9-8 9H16q-8 0-8-9V35q0-9 8-9z', b) + p('M16 26h88q8 0 8 9v8H8v-8q0-9 8-9z', a) + r(20, 32, 80, 5, INK, 2.5) + l('M48 50q3-6 6 0t6 0 6 0 6 0', STEEL, 2.6) + many(8, (i) => r(16 + i * 11.6, 60, 7, 4, INK, 1)) + star(26, 49, 4, t) + star(96, 49, 4, t),
  soaker: (a, b, t) => p('M20 34q-8 2-9 14t10 14q40 8 78 0 12-2 11-15t-11-14q-20 4-39 3t-40-2z', a) + p('M11 50q1 11 10 12 40 8 78 0 11-2 11-13-14 8-50 8t-49-7z', b, 'opacity=".6"') + r(40, 28, 42, 12, t, 6) + many(6, (i) => l(`M${45 + i * 6.4} 30v8`, '#fff', 1.4)) + many(7, (i) => c(22 + i * 13, 50 + (i % 2) * 5, 1.7, CREAM)) + c(100, 45, 2, INK) + l('M94 52q5 4 10 0', INK, 1.8),
  glow: (a, b) => many(3, (i) => e(60, 46, 56 - i * 7, 30 - i * 4, '#ffe38a', 'opacity=".22"')) + r(12, 32, 96, 26, b, 12) + r(12, 32, 96, 15, a, 9) + many(6, (i) => c(24 + i * 14.4, 45, 5, ['#ff8fb0', '#ffe066', '#8fe3ff'][i % 3]) + c(22.6 + i * 14.4, 43.4, 1.6, '#fff')) + r(48, 58, 24, 5, INK, 2),

  pdress: (a, b, t) => dress(a, b, t, { sleeves: false }),
  cdress: (a, b, t) => dress(a, b, t),
  gown: (a, b, t) => dress(a, b, t, { skirt: 2 }),
  show: (a, b, t) => e(60, 60, 27, 26, a) + e(60, 64, 17, 19, CREAM) + c(60, 27, 20, a) + c(44, 12, 6, a) + c(76, 12, 6, a) + c(44, 12, 3, b) + c(76, 12, 3, b) + e(60, 33, 9, 7, CREAM) + c(53, 24, 2.6, INK) + c(67, 24, 2.6, INK) + e(60, 30, 3.4, 2.4, INK) + p('M42 44q18 10 36 0l-1 6q-17 8-34 0z', t) + p('M70 48l9 15-6 2-7-15z', t) + p('M34 54q-14 2-12 14 7 3 14-5zM86 54q14-4 12-16-8-2-15 8z', a) + r(42, 82, 14, 6, b, 3) + r(64, 82, 14, 6, b, 3),

  club: (a, b, t) => r(30, 8, 60, 74, CREAM, 5) + r(30, 8, 60, 10, b, 5) + c(60, 48, 21, '#26324a', 'opacity=".15"') + c(60, 46, 21, t) + c(60, 46, 18, a) + p('M44 50q16-7 32 0-5 11-16 11t-16-11z', CREAM) + star(60, 39, 8, CREAM),
  event: (a, b, t) => r(30, 8, 60, 74, '#d8e8f3', 5) + r(36, 70, 48, 4, b, 2) + p('M60 16l24 14v24L60 68 36 54V30z', t) + p('M60 20l20 12v20L60 64 40 52V32z', a) + many(6, (i) => `<g transform="rotate(${i * 60} 60 42)">${l('M60 42V28M60 33l-4-4M60 33l4-4', CREAM, 2.2)}</g>`),
  lanyard: (a, b, t) => p('M34 4h9l17 40-6 6zM86 4h-9L60 44l6 6z', b) + r(54, 42, 12, 9, STEEL2, 3) + r(34, 50, 52, 34, CREAM, 5) + c(47, 61, 7, a) + star(47, 61, 4.5, CREAM) + p('M66 54l8 13H58z', '#d9577e') + r(74, 70, 9, 9, '#5a7fc4', 2) + c(60, 76, 5, t) + c(40, 24, 5, t) + c(78, 28, 5, '#6fbfb2') + c(46, 38, 4, '#d9577e'),

  card: (a, b, t) => cardArt('#d5eaf6', p('M43 48q17-6 34 0v6H43z', '#fff') + skater(58, 42, 1.15, b), a, b, t),
  team: (a, b, t) => cardArt('#fbdfe6', p('M43 48q17-5 34 0v6H43z', '#fff') + skater(49, 43, 0.75, a) + skater(60, 41, 0.85, '#d9577e') + skater(71, 43, 0.75, a), a, b, t),
  pack: (a, b, t) => p('M36 12h48v66H36z', a) + p('M36 12h16L40 78h-4z', '#fff', 'opacity=".28"') + p('M36 12l3-5 3 5 3-5 3 5 3-5 3 5 3-5 3 5 3-5 3 5 3-5 3 5 3-5 3 5 3-5 3 5v6H36z', b) + r(36, 74, 48, 6, b) + c(60, 42, 15, t) + star(60, 42, 13, CREAM) + r(43, 62, 34, 5, CREAM, 2),

  program: (a, b, t) => p('M34 12l28 5v66l-28-5z', b) + p('M88 9l-26 8v66l26-8z', a) + p('M66 20l18-5v26l-18 5z', '#d5eaf6') + skater(74, 36, 0.8, b) + l('M67 55l16-5M67 61l16-5M67 67l10-3', CREAM, 2) + star(82, 68, 3.5, t),
  showbook: (a, b, t) => p('M40 10l48 5-6 70-48-5z', '#26324a', 'opacity=".16"') + r(35, 8, 50, 72, a, 3) + r(35, 8, 7, 72, b, 2) + p('M46 34q3-18 18-18t18 18q-18 8-36 0z', t) + c(64, 46, 11, '#f0ddc2') + c(55, 37, 4, '#f0ddc2') + c(73, 37, 4, '#f0ddc2') + c(60, 45, 1.6, INK) + c(68, 45, 1.6, INK) + e(64, 50, 2.6, 1.8, INK) + r(47, 65, 34, 4, CREAM, 2) + r(52, 72, 24, 2.6, CREAM, 1),
  ticket: (a, b, t) => `<g transform="rotate(-8 60 45)">` + p('M14 26h74v38H14q0-6-5-6v-5q5 0 5-4t-5-4v-5q5 0 5-4z', a) + p('M88 26l4 3-3 4 4 3-3 4 4 4-4 4 3 4-3 4 3 4-5 4z', a) + p('M14 26h74v7H14z', b) + star(28, 49, 9, t) + r(42, 39, 38, 4, CREAM, 2) + r(42, 47, 28, 3, CREAM, 1.5) + r(42, 54, 34, 3, CREAM, 1.5) + '</g>',

  local: (a, b, t, m) => medal(a, b, m ?? '#d08a4e', '#94592a'),
  major: (a, b, t) => medal('#5a7fc4', CREAM, a, b) + many(10, (i) => `<g transform="rotate(${i * 36} 60 61)">${c(60, 43, 1.4, t)}</g>`),
  rosette: (a, b, t) => p('M46 50l-8 34 10-5 7 7 5-34zM74 50l8 34-10-5-7 7-5-34z', b) + many(14, (i) => `<g transform="rotate(${i * 25.7} 60 36)">${e(60, 14, 6.5, 9, i % 2 ? a : b)}</g>`) + c(60, 36, 18, CREAM) + c(60, 36, 15, t) + star(60, 36, 11, CREAM),

  tour: (a, b, t) => sheet('#2b3d63', b, p('M33 50q27-12 54 0v31H33z', '#d5eaf6') + c(73, 21, 8, '#fff3cf') + p('M44 7l10 46H34z', '#fff', 'opacity=".14"') + skater(59, 56, 1.5, a) + r(40, 69, 40, 5, a, 2) + star(43, 18, 3, t) + star(52, 28, 2.4, t)),
  signed: (a, b, t) => sheet(CREAM, b, r(37, 11, 46, 46, a) + p('M37 45q23-9 46 0v12H37z', '#fff') + skater(58, 46, 1.6, b) + l('M56 70q4-9 6 0t6-2q3-7 5 1t9-4', INK, 2) + r(39, 62, 14, 3, t, 1.5)),
  photo: (a, b) => r(20, 12, 80, 62, '#7b4f35', 3) + r(24, 16, 72, 54, '#a26f4b', 2) + r(29, 21, 62, 44, '#e6d9bd') + p('M29 54q31-9 62 0v11H29z', '#fff') + skater(44, 54, 1.05, '#6f5f4a') + skater(60, 53, 1.15, '#54473a') + skater(76, 54, 1.05, '#6f5f4a') + p('M29 21h22L36 65h-7z', '#fff', 'opacity=".35"'),

  clubjacket: (a, b, t) => jacket(a, b, t, c(72, 38, 6, CREAM) + star(72, 38, 4.5, t)),
  teamjacket: (a, b, t) => jacket(a, b, t, l('M40 48q20 10 40 0M40 55q20 10 40 0', CREAM, 3) + star(74, 36, 6, t)),
  legwarmers: (a, b, t) => [44, 76].map((x) => p(`M${x - 11} 10h22l2 64q-13 6-26 0z`, a) + many(4, (i) => r(x - 12, 22 + i * 13, 24, 6, i % 2 ? t : CREAM, 1)) + many(6, (i) => l(`M${x - 9 + i * 3.6} 8v6M${x - 10 + i * 4} 72v6`, b, 1.8))).join(''),

  cup: (a, b, t) => l('M42 18q-16-2-14 12t18 12M78 18q16-2 14 12t-18 12', b, 5) + p('M38 10h44q0 40-17 44v10h-10V54Q38 50 38 10z', a) + p('M38 10h12q-1 34 8 44v10h-3V54Q38 50 38 10z', b, 'opacity=".5"') + e(60, 10, 22, 4, '#fff3cf') + star(62, 28, 9, CREAM) + wood(66) + r(50, 71, 20, 4, t, 1),
  crystal: (a, b, t) => p('M60 4l20 24-8 38H48l-8-38z', a) + p('M60 4L40 28l8 38 8-36z', '#fff', 'opacity=".55"') + p('M60 4l20 24-8 38-8-36z', b, 'opacity=".55"') + p('M56 30h8l-4 36z', '#fff', 'opacity=".7"') + star(76, 14, 6, '#fff') + star(38, 46, 4, '#fff') + wood(66) + r(52, 71, 16, 4, t, 1),
  swan: (a, b, t) => e(56, 54, 30, 14, a) + p('M30 50q8-24 34-20-4 14-14 22z', b) + p('M36 50q8-16 26-16-6 10-14 16z', '#fff', 'opacity=".6"') + l('M80 54q12-10 4-24-6-12 4-16', a, 7) + c(88, 14, 5.5, a) + p('M92 12l10 3-9 3z', '#f0c457') + c(89, 13, 1.3, INK) + l('M32 60q22 8 46 0', '#fff', 1.8) + star(40, 24, 5, '#fff') + star(100, 40, 4, '#fff') + r(26, 68, 68, 5, STEEL, 2.5) + r(44, 73, 32, 10, '#6d4630', 3) + r(52, 75, 16, 4, t, 1),
  statue: (a, b, t) => skater(57, 42, 2.5, b) + skater(56, 41, 2.5, a) + p('M44 66h32l4 6H40z', t) + wood(72) + star(86, 16, 5, CREAM),

  thermos: (a, b, t) => l('M76 34q14 0 14 14t-14 14', INK, 5) + r(44, 20, 34, 64, a, 6) + r(44, 20, 10, 64, b, 5) + r(47, 6, 28, 16, INK, 4) + r(47, 6, 28, 5, '#4a5a78', 3) + r(44, 40, 34, 5, t) + r(44, 66, 34, 5, t) + star(62, 55, 7, CREAM) + l('M54 2q-3-3 0-5', STEEL2, 2),
  bag: (a, b, t) => l('M42 28q0-20 18-20t18 20', INK, 4.5) + r(20, 26, 80, 50, a, 12) + p('M20 58h80v6q0 12-12 12H32q-12 0-12-12z', b) + l('M28 36h64', CREAM, 2.4) + r(84, 33, 5, 8, t, 2) + r(66, 44, 24, 18, CREAM, 4) + star(78, 53, 7, a) + c(36, 78, 6, INK) + c(84, 78, 6, INK) + c(36, 78, 2.4, STEEL) + c(84, 78, 2.4, STEEL),
  tape: (a, b, t) => r(20, 17, 80, 56, '#26324a', 5, 'opacity=".16" transform="translate(3 3)"') + r(20, 17, 80, 56, a, 5) + r(27, 23, 66, 32, CREAM, 3) + r(27, 23, 66, 6, t, 2) + r(36, 36, 48, 15, INK, 7) + c(46, 43.5, 5.4, CREAM) + c(74, 43.5, 5.4, CREAM) + c(46, 43.5, 2, INK) + c(74, 43.5, 2, INK) + p('M36 73l4-13h40l4 13z', b) + [[26, 22], [94, 22], [26, 68], [94, 68]].map(([x, y]) => c(x, y, 1.6, STEEL)).join(''),
  plush: (a, b, t) => e(60, 64, 22, 20, a) + e(60, 67, 13, 13, CREAM) + c(60, 32, 20, a) + p('M42 22l-4-16 15 7zM78 22l4-16-15 7z', a) + p('M43 18l-2-8 8 4zM77 18l2-8-8 4z', CREAM) + e(60, 38, 10, 8, CREAM) + c(52, 30, 2.6, INK) + c(68, 30, 2.6, INK) + c(51.2, 29, 0.9, '#fff') + c(67.2, 29, 0.9, '#fff') + e(60, 35, 3, 2.2, INK) + p('M44 48q16 8 32 0l-1 6q-15 6-30 0z', t) + e(38, 60, 7, 10, b) + e(82, 60, 7, 10, b) + e(48, 83, 9, 5, b) + e(72, 83, 9, 5, b),
};

const TRIM = { common: '#f6d9c2', uncommon: '#bfe3cf', rare: '#b9d9f5' };
const WEAR = { Mint: 0, Fine: 1, Worn: 4, Rusty: 9 };

export function itemArt(itemId, tag = 'Mint') {
  const item = itemById(itemId);
  const [a, b] = item.colors ?? MAKERS[item.maker].colors;
  const marks = many(WEAR[tag], (i) => {
    const x = 44 + ((i * 37) % 30); const y = 24 + ((i * 23) % 42);
    return tag === 'Rusty' && i % 2 ? c(x, y, 1.2 + (i % 3) * 0.7, '#a4582c', 'opacity=".75"') : l(`M${x} ${y}l${4 + (i % 3) * 2} ${i % 2 ? 3 : -3}`, i % 2 ? '#ffffff99' : '#26324a66', 0.9);
  });
  return `<svg class="item" viewBox="0 0 120 90" aria-hidden="true" focusable="false">${ART[item.art ?? item.type](a, b, TRIM[item.tier] ?? '#ffd977')}${marks}</svg>`;
}

// The same drawing in one flat colour, for items not found yet.
export const silhouette = (itemId) => itemArt(itemId)
  .replace(/<text.*?<\/text>/g, '').replace(/ opacity="[^"]*"/g, '')
  .replace(/(fill|stroke)="(?!none)[^"]*"/g, '$1="currentColor"').replace('class="item"', 'class="item unknown"');

// Tier shapes, so a tier never depends on colour alone.
const SHAPES = {
  common: '<circle cx="12" cy="12" r="7.5"/>',
  uncommon: '<path d="M12 3.5 21 19.5H3z"/>',
  rare: '<path d="M12 2.5 20 12l-8 9.5L4 12z"/>',
  epic: '<path d="M12 2.5l9.3 6.8-3.6 11H6.3l-3.6-11z"/>',
  legendary: '<path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.2L12 18l-6.3 3.5L7 14.3l-5.2-5 7.1-.9z"/>',
  mythic: '<path d="M12.5 1.5c1 4 6.5 6.500 6.500 13a7 7 0 0 1-14 0c0-3 1.500-5 3.200-6.500.3 2 1 3 2.300 3.500-.7-4 .3-7.500 2-10z"/>',
  exotic: '<path d="M12 2v20M3.300 7l17.400 10M20.700 7 3.300 17M12 6 9 3.500M12 6l3-2.500M12 18l-3 2.500M12 18l3 2.500M6.800 9 3 9.800M17.200 9l3.800.8M6.800 15 3 14.200M17.200 15l3.800-.8" fill="none" stroke-width="2.600" stroke-linecap="round"/>',
  special: '<path d="M12 21C5 15.500 2.500 12.300 2.500 8.600A5 5 0 0 1 12 6.500a5 5 0 0 1 9.500 2.100C21.500 12.300 19 15.500 12 21z"/>',
  hidden: '<path d="M7.500 9a4.500 4.500 0 1 1 6.500 4c-1.500.8-2 1.500-2 3M12 20v.2" fill="none" stroke-width="3" stroke-linecap="round"/>',
};
export const tierIcon = (tier) => `<svg class="gem ${tier}" viewBox="0 0 24 24" aria-hidden="true">${SHAPES[tier]}</svg>`;

// A small round portrait. look: [hair, skin, clothes, extra]
export function portrait(look) {
  const [hair, skin, clothes, extra] = look;
  const extras = {
    scarf: r(13, 31, 22, 7, '#d9577e', 3.5) + r(28, 34, 6, 10, '#c04269', 2.5),
    cap: p('M12 18q0-11 12-11t12 11z', clothes) + r(11, 16, 26, 4, INK, 2),
    hat: p('M12 18q0-12 12-12t12 12z', clothes) + r(10, 15, 28, 6, CREAM, 3) + c(24, 5, 4, CREAM),
    bun: c(24, 5, 5.5, hair),
    glasses: c(19, 23, 4.2, 'none', `stroke="${INK}" stroke-width="1.6"`) + c(29, 23, 4.2, 'none', `stroke="${INK}" stroke-width="1.6"`) + l('M23 23h2', INK, 1.4),
    beard: p('M14 24q1 14 10 14t10-14q-3 5-10 5t-10-5z', hair),
  };
  return `<svg class="face" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#d5e8f4"/>${p('M6 48q1-14 18-14t18 14z', clothes)}${extra === 'bun' ? extras.bun : ''}${p('M12 24q-1-16 12-16t12 16l-2 8H14z', hair)}${e(24, 23.5, 10, 11.5, skin)}${p('M14 20q3-8 12-8 7 0 8 8-7 0-11-5-3 5-9 5z', hair)}${c(19.5, 23, 1.5, INK)}${c(28.5, 23, 1.5, INK)}${l('M20.500 29q3.500 2.500 7 0', INK, 1.5)}${extra === 'bun' ? '' : extras[extra] ?? ''}</svg>`;
}
export const sellerFace = (who) => portrait(SELLERS[who].look);

// Julz, the shop guide. Her signature is the gold scarf with cream stripes.
const JZ = { hair: '#4d2d52', shade: '#3a2140', skin: '#dda27c', coat: '#2f7f86', coat2: '#256a70', scarf: GOLD, scarf2: '#c98d1e' };
const jzHead = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${p('M7-13q15-5 16 9 0 11-7 15 2-9-3-14z', JZ.hair)}${p('M7-13q15-5 16 9 0 3-1 6-3-10-15-11z', JZ.shade)}${c(8, -12.5, 2.8, '#d9577e')}
  ${p('M-12 1q-1-16 12-16T12 1l-2 7h-20z', JZ.hair)}${e(0, 0.5, 10, 11.5, JZ.skin)}${p('M-10.500-1q0-11 10-11.500 10 0 11 11-6-1-9-6-4 6-12 6.500z', JZ.hair)}
  ${c(-4.2, 1, 1.5, INK)}${c(4.2, 1, 1.5, INK)}${e(-6.6, 4.6, 2, 1.2, '#d9577e', 'opacity=".45"')}${e(6.6, 4.6, 2, 1.2, '#d9577e', 'opacity=".45"')}${p('M-3.500 5q3.500 1 7 0-.5 4-3.500 4t-3.500-4z', '#fff')}${l('M-3.500 5q3.500 1 7 0-.5 4-3.500 4t-3.500-4z', INK, 1)}</g>`;

export const julzFace = () => `<svg class="face" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#f7d3dc"/>${p('M6 48q1-14 18-14t18 14z', JZ.coat)}${jzHead(23, 21, 1)}
  ${r(12, 31, 23, 7.5, JZ.scarf, 3.7)}${p('M17 31h4l-1 7.500h-4zM26 31h4l1 7.500h-4z', CREAM)}${p('M27 36h8l2 12h-8z', JZ.scarf2)}${p('M28 40h7.700l.6 3.500h-7.700z', CREAM)}</svg>`;

// Julz behind the table on the title screen, waving. 120 x 130, placed inside the title picture.
export const julzFigure = () => `${p('M84 78q14-8 17-30l11 2q-1 30-20 44z', JZ.coat2)}${c(107, 44, 8.5, CREAM)}${r(99, 48, 15, 6, '#d9577e', 3)}
  ${p('M24 130q-2-48 12-54 24-9 48 0 14 6 12 54z', JZ.coat)}${p('M24 130q-2-48 12-54 3-1 6-2-8 20-4 56z', JZ.coat2)}${l('M61 86v44', JZ.coat2, 2)}${c(66, 102, 2, CREAM)}${c(66, 116, 2, CREAM)}
  ${jzHead(60, 42, 2.1)}${r(34, 64, 52, 16, JZ.scarf, 8)}${p('M43 64h8l-2 16h-8zM67 64h8l2 16h-8z', CREAM)}
  ${p('M38 74h17l-5 44H32z', JZ.scarf2)}${p('M36.500 84h17.300l-1 9H35.500zM34.300 101h17.500l-1 9H33z', CREAM)}${l('M34 118v7M39 118v7M44 118v7M49 118v7', JZ.scarf2, 2.4)}${star(76, 92, 6, GOLD)}`;

const flake = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${many(3, (i) => `<path d="M0-6V6" stroke="#fff" stroke-width="1.6" stroke-linecap="round" transform="rotate(${i * 60})"/>`)}</g>`;
export { flake };
