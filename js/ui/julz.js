// Julz, the shop guide: an original character drawn in code.
// Moods: happy, excited, teasing, surprised. Looks: everyday (fuzzy boots) and skating (ice skates and scarf).
const INK = '#3b2f45';
const CREAM = '#fff8ee';
const HAIR = '#f3e2c4';
const HAIR2 = '#dcc29b';
const SKIN = '#e8bd9d';
const SKIN2 = '#d8a385';
const SUIT = '#f7bfd1';
const SUIT2 = '#e99db7';
const BOW = '#ec7fa4';
const BOW2 = '#cf5c86';
const FUZZ = '#ead3b3';
const BOOT = '#cda47a';
const BOOT2 = '#a97f58';

const p = (d, f, more = '') => `<path d="${d}" fill="${f}" ${more}/>`;
const l = (d, s, w = 1.4) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const e = (x, y, rx, ry, f, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${more}/>`;
const at = (x, y, k, body, turn = 0) => `<g transform="translate(${x} ${y}) scale(${k})${turn ? ` rotate(${turn})` : ''}">${body}</g>`;
const bow = (x, y, k, turn = 0) => at(x, y, k, `${p('M-1 1l-4 8 4-1 1 3 2-9z', BOW2)}${p('M1 1l4 8-4-1-1 3-2-9z', BOW2)}${p('M0 0q-4-7-9-5-2 5 0 9 5 1 9-4z', BOW)}${p('M0 0q4-7 9-5 2 5 0 9-5 1-9-4z', BOW)}${c(0, 0, 2.2, BOW2)}`, turn);
const spark = (x, y, s, f) => p(`M${x} ${y - s}q${s * 0.2} ${s * 0.8} ${s} ${s}q${-s * 0.8} ${s * 0.2} ${-s} ${s}q${-s * 0.2} ${-s * 0.8} ${-s} ${-s}q${s * 0.8} ${-s * 0.2} ${s} ${-s}z`, f);

const eyes = (x, y = 1) => `${e(x, y, 1.9, 2.3, INK)}${c(x + 0.7, y - 0.8, 0.7, '#fff')}${l(`M${x + Math.sign(x) * 1.6} ${y - 0.9}q${Math.sign(x) * 0.9} 0 ${Math.sign(x) * 1.5}-.7`, INK, 0.9)}`;
const SMILE = 'M-3.600 5.500q3.600 1.200 7.200 0-.4 4.200-3.600 4.200t-3.600-4.200z';
const MOODS = {
  happy: eyes(-4.4) + eyes(4.4) + l('M-6.600-3.400q1.800-1.900 4-1.300M6.600-3.400q-1.800-1.900-4-1.300', HAIR2, 1.1) + p(SMILE, '#fff') + l(SMILE, INK, 0.9),
  excited: l('M-7 1.800q2.600-4.400 5.200 0M1.800 1.800q2.600-4.400 5.200 0', INK, 1.7) + l('M-7-4q2.400-2 4.800-.6M7-4q-2.400-2-4.800-.6', HAIR2, 1.1) + p('M-4.200 4.800h8.400q0 6.200-4.200 6.200t-4.200-6.200z', '#8e3a53') + p('M-2.400 9.600q2.400-2.200 4.800 0-1 1.400-2.400 1.400t-2.400-1.400z', '#f08ba4'),
  teasing: eyes(-4.4) + l('M2.200 1.600q2.300 1.700 4.800-.2', INK, 1.7) + l('M-6.800-4.600q2.200-1.800 4.400-.4M6.400-2.800q-2-.8-4-.2', HAIR2, 1.1) + l('M-2.400 7q3.600 2 6.200-1.200', INK, 1.4),
  surprised: `${e(-4.4, 0.8, 2.4, 3, INK)}${e(4.4, 0.8, 2.4, 3, INK)}${c(-3.5, -0.4, 1, '#fff')}${c(5.3, -0.4, 1, '#fff')}` + l('M-6.800-5.400q2.200-1.800 4.200-.8M6.800-5.400q-2.200-1.800-4.200-.8', HAIR2, 1.1) + e(0, 7.6, 1.8, 2.4, '#8e3a53'),
};

const hairBack = (length) => p(`M-13.500-1q-1-14 13.500-14T13.500-1q.5 ${length * 0.5} 3 ${length}-6 2.500-9 .5V2H-7.500v${length - 1.5}q-3 2-9-.5 2.500-${length * 0.5} 3-${length}z`, HAIR2);
const head = (mood) => `${e(0, 1, 10, 11.2, SKIN)}${e(-6.6, 5, 2.2, 1.3, '#f08ba4', 'opacity=".55"')}${e(6.6, 5, 2.2, 1.3, '#f08ba4', 'opacity=".55"')}${MOODS[mood] ?? MOODS.happy}
  ${p('M.3-14.600Q-13.500-15-13.500-1q0 7-1.600 13 3.600.6 5.200-2.500Q-10.500 3-9.600-1.500-4.500-4 .3-14.600z', HAIR)}${p('M-.3-14.600Q13.500-15 13.500-1q0 7 1.600 13-3.600.6-5.200-2.500Q10.500 3 9.600-1.500 4.500-4-.3-14.600z', HAIR)}
  ${l('M0-14.500q-3 5-7.500 8.500M0-14.500q3 5 7.500 8.500', HAIR2, 0.8)}${bow(10, -10, 0.62, 24)}`;
// Two front locks that fall over the shoulders.
const locks = (n) => p(`M-13.800 4q-2.500 ${n * 0.5}-2.600 ${n} 4 2 6.300-.5 1-${n * 0.4}-.4-${n - 1}z`, HAIR) + p(`M13.800 4q2.500 ${n * 0.5} 2.600 ${n}-4 2-6.300-.5-1-${n * 0.4} .4-${n - 1}z`, HAIR);

export const julzFace = (mood = 'happy') => `<svg class="face" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#d9f1e6"/><path d="M0 24a24 24 0 0 1 48 0z" fill="#e8dcf7"/>
  ${at(24, 21, 1, hairBack(30))}${p('M20.500 29h7v7h-7z', SKIN2)}${p('M9 48q1-12.500 11.500-14h7Q38 35.500 39 48z', SKIN)}${p('M12.500 48q0-5 2-7.500 9.500 2.500 19 0 2 2.500 2 7.500z', SUIT)}${at(24, 21, 1, locks(24) + head(mood))}</svg>`;

const warmer = (x, y) => `${p(`M${x - 7.5} ${y}q7.500-2.500 15 0l1.500 27q-9 3-18 0z`, CREAM)}${l(`M${x - 7} ${y + 5}q7 2 14 0M${x - 7.6} ${y + 12}q7.600 2 15.200 0M${x - 8} ${y + 19}q8 2 16 0`, '#dccbd3', 1.3)}${l([-4, 0, 4].map((n) => `M${x + n - 1} ${y + 7.5}l1 2 1-2M${x + n - 1} ${y + 14.5}l1 2 1-2M${x + n - 1} ${y + 21.5}l1 2 1-2`).join(''), '#dccbd3', 1)}`;
const fluff = (x, y, w, f) => Array.from({ length: 6 }, (_, i) => c(x - w + (i * w * 2) / 5, y + (i % 2 ? 0.8 : -0.4), 2.7, f)).join('');
const boot = (x, y, side) => `${p(`M${x - 8} ${y}h16v12l${side > 0 ? '5 2q3 2 2 6H' : '0 8H'}${side > 0 ? x - 8 : x - 15}${side > 0 ? 'z' : `q-1-4 2-6l5-2z`}`, BOOT)}${p(`M${side > 0 ? x - 8.5 : x - 15.5} ${y + 18}h24v2.500q0 1.500-1.500 1.500h-21q-1.500 0-1.500-1.500z`, BOOT2)}${l(`M${x - 4} ${y + 6}v3M${x + 2} ${y + 9}v3M${x - 1} ${y + 13}v2`, FUZZ, 1)}${fluff(x, y + 1, 7.6, FUZZ)}${bow(x + side * 6.5, y + 3.5, 0.55)}`;
const skate = (x, y, side) => `${p(`M${x - 7} ${y}h14v11l${side > 0 ? '6 3q3 2 2 5H' : '0 8H'}${side > 0 ? x - 7 : x - 15}${side > 0 ? 'z' : 'q-1-3 2-5l6-3z'}`, CREAM)}${p(`M${side > 0 ? x - 7 : x - 15} ${y + 17}h22v2.500h-22z`, HAIR2)}${p(`M${x - 5 + side * 3} ${y + 19}h3v4h-3zM${x + 3 + side * 3} ${y + 19}h3v4h-3z`, '#8fa5b8')}${l(side > 0 ? `M${x - 9} ${y + 24}h25q3 0 3-3` : `M${x + 9} ${y + 24}h-25q-3 0-3-3`, '#8fa5b8', 2.6)}${l(`M${x - 3} ${y + 4}h6M${x - 3} ${y + 8}h6`, BOW, 1.3)}${bow(x, y + 0.5, 0.55)}`;

const ARM = 8.5;
const hand = (x, y) => c(x, y, 5, SKIN);

// 120 x 200, standing. The waving arm is on the right.
function everyday(mood) {
  return `${at(60, 42, 1.75, hairBack(38))}${p('M55 58h10v12H55z', SKIN2)}
    ${l('M41 75q-9 14-7 27', SKIN, ARM)}${hand(34.5, 104)}${l('M79 75q14 2 21-17', SKIN, ARM)}${hand(101, 54)}
    ${p('M36 78q1-9 13-10.500h22q12 1.500 13 10.500l-6 7H42z', SKIN)}
    ${p('M42 77q18 5 36 0l-3 21q5 8 6 24 0 5-1 10H63l-3-14-3 14H40q-1-5-1-10 1-16 6-24z', SUIT)}${p('M42 77q4 1.200 8 1.800-2 12 1 20-6 8-6 33h-5q-1-5-1-10 1-16 6-24z', SUIT2, 'opacity=".6"')}
    ${l('M45.500 97q14.500 4 29 0', SUIT2, 2)}${bow(60, 79.5, 0.7)}
    ${p('M43 130h14v8H43zM63 130h14v8H63z', SUIT)}${warmer(50, 136)}${warmer(70, 136)}${boot(50, 163, -1)}${boot(70, 163, 1)}
    ${at(60, 42, 1.75, locks(29) + head(mood))}`;
}

// Gliding to the left on one bent knee, the free leg stretched out behind, in ice skates and the striped scarf.
function skating(mood) {
  const free = `${l('M66 117Q80 124 88 136', SUIT, 17)}${at(87, 134, 1, warmer(0, -3), -104)}${at(111, 128, 0.92, skate(0, 0, -1), -138)}`;
  const standing = `${l('M52 116Q43 128 47 141', SUIT, 18)}${at(47, 138, 1, warmer(0, 0) + skate(0, 27, -1), 4)}`;
  const top = `${at(58, 42, 1.75, hairBack(36), -10)}
    ${l('M78 76q15 2 27 13', SKIN, ARM)}${hand(107, 91)}${p('M54 58h10v12H54z', SKIN2)}
    ${p('M36 78q1-9 13-10.500h22q12 1.500 13 10.500l-6 7H42z', SKIN)}
    ${p('M42 77q18 5 36 0l-3 21q5 8 2 20-4 10-18 10-16 0-17-10 0-10 3-20z', SUIT)}${p('M42 77q4 1.200 8 1.800-2 12 1 20-5 9-3 27-7-2-8-7 0-10 5-20z', SUIT2, 'opacity=".6"')}${l('M45.500 97q14.500 4 29 0', SUIT2, 2)}
    ${l('M43 76q-14-1-26-13', SKIN, ARM)}${hand(14, 61)}
    ${p('M72 70q18-4 36 3l-3 12q-16-6-32-4z', '#e3b65c')}${p('M82 68.500q5-.3 9 .3l-2 11.500q-4-.5-8-.2zM99 70.500q5 1.200 9 2.500l-3 12q-4-1.600-8-2.600z', CREAM)}
    ${at(58, 42, 1.75, locks(12) + head(mood), 5)}${p('M38 66q21 9 42 0 4 6 0 12-21 9-42 0-4-6 0-12z', '#e3b65c')}${p('M46 69q4 1.400 7 1.700v11.500q-4-.5-7-1.400zM65 70.700q4-.3 7-1.700v11.500q-3 1-7 1.400z', CREAM)}`;
  return `${free}${standing}<g transform="rotate(-9 58 116)">${top}</g>`;
}

export const julzFigure = ({ mood = 'happy', look = 'everyday' } = {}) => (look === 'skating' ? skating(mood) : everyday(mood));
export const julzPicture = (o) => `<svg class="julz" viewBox="${o?.look === 'skating' ? '0 0 146 200' : '0 0 120 200'}" aria-hidden="true">${julzFigure(o)}</svg>`;
export { spark };
