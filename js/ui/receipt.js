import { money } from '../state.js';
import { rankProgress } from '../systems/growth.js';
import { esc, says, tierBadge } from './dom.js';

export function receiptView(r, { cash, xp }, remark = null) {
  const { rank, into, need } = rankProgress(xp);
  const good = r.profit > 0;
  return `<form method="dialog" class="receipt"><h2>${good ? 'Sold for a profit' : r.profit === 0 ? 'Sold, broke even' : 'Sold at a loss'}</h2><p>${esc(r.item.title)}, ${tierBadge(r.item.tier)}</p>
    <dl class="sums"><div><dt>Sold for</dt><dd>${money(r.price)}</dd></div>
      <div><dt>Price paid</dt><dd>-${money(r.paid)}</dd></div>
      <div><dt>Repairs</dt><dd>${r.repairs ? '-' : ''}${money(r.repairs)}</dd></div>
      <div><dt>5% selling fee</dt><dd>-${money(r.fee)}</dd></div>
      <div class="total"><dt>Profit</dt><dd id="won" class="${r.profit < 0 ? 'minus' : 'plus'}">${good ? '+' : ''}${money(r.profit)}</dd></div>
      <div><dt>XP earned</dt><dd>+${r.xp}</dd></div>
      ${need ? `<div><dt>Still needed for rank ${rank + 1}</dt><dd>${need - into} XP</dd></div>` : ''}
      <div><dt>Cash now</dt><dd>${money(cash)}</dd></div></dl>
    ${remark ? says(remark, 'note') : ''}<button class="main">Done</button></form>`;
}
