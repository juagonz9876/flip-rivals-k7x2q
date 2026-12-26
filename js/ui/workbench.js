import { SPOTS } from '../data/text.js';
import { itemById } from '../data/items.js';
import { money, shelfFull } from '../state.js';
import { bonuses } from '../systems/growth.js';
import { diyChance, diyCost, shopCost, valueLost } from '../systems/repair.js';
import { itemArt } from './art.js';
import { BACK, badge, esc, tierBadge, traits } from './dom.js';
import { sellingView } from './selling.js';

function faultCard(item, f, state) {
  const label = `${SPOTS[f.spot].label}: ${f.name}`;
  if (f.repaired) return `<li class="fault fixed"><b>${esc(label)}</b><p>Repaired</p></li>`;
  const bonus = bonuses(state);
  const chance = diyChance(f, bonus);
  const diy = diyCost(f, bonus);
  const shop = shopCost(f, bonus);
  const locked = Boolean(item.sale);
  return `<li class="fault"><b>${esc(label)}</b>${item.fresh?.includes(f.spot) ? '<em>New</em>' : ''}
    <p>Lowers the value by ${money(valueLost(item, f))}${f.failed ? `. Home repair failed ${f.failed === 1 ? 'once' : `${f.failed} times`}` : ''}</p>
    ${locked ? '' : `<div class="fixes">
      <button data-act="shop" data-id="${f.spot}" ${shop > state.cash ? 'disabled' : ''}><b>Shop, ${money(shop)}</b><small>Always works</small></button>
      <button data-act="diy" data-id="${f.spot}" ${!chance || diy > state.cash ? 'disabled' : ''}><b>${chance ? `Do it yourself, ${money(diy)}` : 'Do it yourself'}</b><small>${chance ? `Works ${Math.round(chance * 100)}% of the time` : 'Too badly damaged'}</small></button>
    </div>`}</li>`;
}

export function workbenchView(item, state, view) {
  const pins = itemById(item.itemId).spots.map(([spot, x, y]) => {
    const f = item.faults.find((k) => k.spot === spot);
    return f ? `<span class="pin ${f.repaired ? 'ok' : 'bad'}" style="left:${x / 1.2}%;top:${y / 0.9}%">${f.repaired ? '✓' : '!'}</span>` : '';
  }).join('');
  const open = item.faults.filter((f) => !f.repaired).length;
  return `<div class="meet bench">
    <div class="left">
      <button class="back" data-act="to-garage">${BACK}Your table</button>
      <div class="stage ${item.cat}"><div class="frame">${itemArt(item.itemId, item.tag)}${pins}</div></div>
      <header><h1>${esc(item.title)}</h1><p class="labels">${tierBadge(item.tier)}${badge(item.tag)}</p>
        <p class="prices">Paid <b>${money(item.paid)}</b>${item.repairs ? ` <span>Repairs ${money(item.repairs)}</span>` : ''}</p><p class="hint">${esc(itemById(item.itemId).makerName)}. ${traits(item)}.</p></header>
    </div>
    <div class="right">
      <section><h2>Workbench <span>${open ? `${open} to fix` : 'Nothing to fix'}</span></h2>
        ${item.faults.length ? `<ul class="faults">${item.faults.map((f) => faultCard(item, f, state)).join('')}</ul>` : '<p class="hint clean">You checked it over completely. No damage at all.</p>'}
        ${view.benchNote ? `<p class="note">${esc(view.benchNote)}</p>` : ''}
        ${item.sale && open ? '<p class="hint">Take the item down to repair it.</p>' : ''}</section>
      ${sellingView(item, view)}
      ${item.sale ? '' : `<button data-act="shelve" ${shelfFull(state) ? 'disabled' : ''}>${shelfFull(state) ? 'The shelf is full' : 'Put on the shelf'}</button>`}
    </div></div>`;
}
