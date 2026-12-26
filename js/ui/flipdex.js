import { CONFIG } from '../config.js';
import { JULZ } from '../data/julz.js';
import { CATEGORIES, itemById } from '../data/items.js';
import { money } from '../state.js';
import { filterItems, progress } from '../systems/dex.js';
import { itemArt, silhouette, tierIcon } from './art.js';
import { esc, niceDate, says, tierBadge } from './dom.js';

const bar = ({ found, total }) => `<span class="track"><i style="width:${total ? (found / total) * 100 : 0}%"></i></span>`;

export function dexView(state, view) {
  const p = progress(state.dex);
  const items = filterItems({ cat: view.dexCat, tier: view.dexTier });
  const copies = {};
  for (const i of [...state.garage, ...state.shelf]) copies[i.itemId] = (copies[i.itemId] ?? 0) + 1;
  return `<h1>Flipdex</h1>
    <div class="overall knit"><p><b>${p.overall.found}</b> of ${p.overall.total} items found${p.special.found ? `, plus ${p.special.found} Special` : ''}</p>${bar(p.overall)}</div>
    <div class="cats" role="group" aria-label="Category">${[['all', 'Everything', p.overall], ...Object.entries(CATEGORIES).map(([id, label]) => [id, label, p.byCategory[id]])].map(([id, label, c]) =>
      `<button ${id === 'all' ? 'class="all" ' : ''}data-act="dex-cat" data-id="${id}" aria-pressed="${view.dexCat === id}"><span>${label}</span><small>${c.found}/${c.total}</small>${bar(c)}</button>`).join('')}</div>
    <div class="chips" role="group" aria-label="Tier"><button data-act="dex-tier" data-id="all" aria-pressed="${view.dexTier === 'all'}">All tiers</button>${Object.entries(CONFIG.tiers).map(([id, t]) =>
      `<button data-act="dex-tier" data-id="${id}" aria-pressed="${view.dexTier === id}">${tierIcon(id)}${t.label}</button>`).join('')}</div>
    ${items.length ? `<ul class="dex">${items.map((i) => {
      const e = state.dex[i.id];
      return `<li><button class="entry ${e ? 'known' : ''}" data-act="dex-open" data-id="${i.id}">
        <span class="pic ${e ? i.cat : ''}">${e ? itemArt(i.id) : silhouette(i.id)}</span><b>${e ? esc(i.name) : 'Not found yet'}</b>
        <span class="tier ${i.tier}">${tierIcon(i.tier)}${CONFIG.tiers[i.tier].label}</span>${copies[i.id] > 1 ? `<small class="double">You own ${copies[i.id]}</small>` : ''}</button></li>`;
    }).join('')}</ul>` : '<p class="empty">No items match both filters.</p>'}
    <button class="wide" data-act="tiers">About the 8 tiers</button>`;
}

export function dexEntry(state, id) {
  const i = itemById(id); const e = state.dex[id];
  if (!e) {
    return `<form method="dialog"><div class="stage unknown-stage"><div class="frame">${silhouette(id)}</div></div><h2>Not found yet</h2><p class="labels">${tierBadge(i.tier)}</p>
      <p><b>Hint:</b> ${esc(i.hint)}</p><p class="hint">${i.tier === 'special' ? 'Special items are never sold. They are earned.' : `${CATEGORIES[i.cat]}. Made by ${esc(i.makerName)}.`}</p><button class="main">Close</button></form>`;
  }
  const picture = `<div class="frame">${itemArt(id)}</div>`;
  return `<form method="dialog"><div class="stage ${i.cat}">${i.dedication ? `<button type="button" class="turn" data-act="look-inside" data-id="${id}" aria-label="Look inside">${picture}</button>` : picture}</div><div id="secret" role="status"></div><h2>${esc(i.name)}</h2><p class="labels">${tierBadge(i.tier)}</p>
    ${i.story ? `<p>${esc(i.story)}</p>` : `<p>${esc(i.hint)}</p>`}
    <dl class="sums"><div><dt>Made by</dt><dd>${esc(i.makerName)}</dd></div><div><dt>First found</dt><dd>${esc(niceDate(e.found))}</dd></div>
    <div><dt>Best flip</dt><dd class="${e.best < 0 ? 'minus' : ''}">${e.best === null ? 'Not sold yet' : `${e.best > 0 ? '+' : ''}${money(e.best)}`}</dd></div><div><dt>Number sold</dt><dd>${e.sold}</dd></div></dl>
    <button class="main">Close</button></form>`;
}

// The hidden message on a Special.
export const secretView = (id) => `<p class="engraving">${esc(itemById(id).dedication)}</p>${says({ text: JULZ.dedication, mood: JULZ.moods.dedication })}`;
