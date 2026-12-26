import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { CONFIG } from '../js/config.js';
import { tierIcon } from '../js/ui/art.js';

const css = readFileSync('css/theme.css', 'utf8');
const parts = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
const light = (hex) => { const [r, g, b] = parts(hex); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
// A token as [light mode, dark mode].
const token = (name) => {
  const value = css.match(new RegExp(`--${name}: ([^;]+);`))[1];
  const found = value.match(/#[0-9a-f]{6}/g);
  return found.length > 1 ? found : [found[0], found[0]];
};

test('text is readable in light and dark mode', () => {
  const pairs = [];
  for (const text of ['ink', 'soft', 'rose-ink', 'good', 'bad']) for (const ground of ['bg', 'card', 'bar', 'sunk', 'rain-1', 'rain-2', 'rain-3', 'rain-4', 'rain-5']) pairs.push([text, ground]);
  pairs.push(['on-rose', 'rose'], ['ink', 'gold-soft'], ['soft', 'gold-soft']);
  for (const [text, ground] of pairs) {
    [0, 1].forEach((mode) => {
      const ratio = contrast(token(text)[mode], token(ground)[mode]);
      assert.ok(ratio >= 4.5, `${text} on ${ground}, ${mode ? 'dark' : 'light'}: ${ratio.toFixed(2)}`);
    });
  }
});

test('tier icons stand out from cards, and every tier has its own shape', () => {
  for (const tier of ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'special']) {
    [0, 1].forEach((mode) => assert.ok(contrast(token(tier)[mode], token('card')[mode]) >= 3, `${tier} ${mode ? 'dark' : 'light'}`));
  }
  const shapes = Object.keys(CONFIG.tiers).map((t) => tierIcon(t).replace(/class="[^"]*"/, ''));
  assert.equal(new Set(shapes).size, 8);
});

test('the page asks search engines not to list it, and loads nothing from outside', () => {
  const html = readFileSync('index.html', 'utf8');
  assert.match(html, /<meta name="robots" content="noindex">/);
  assert.doesNotMatch(html + css, /(?:src|href)=["']https?:|url\(["']?https?:/);
});

test('every font file is credited in ASSETS.md', () => {
  const assets = readFileSync('ASSETS.md', 'utf8');
  for (const file of readdirSync('fonts')) assert.ok(assets.includes(file), `${file} is not listed`);
});
