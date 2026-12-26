// Works out which lesson fits what the player is doing right now. No page access.
// Returns { id, target } where target is the button or area to highlight, or null.
export function lesson(state, view, listing, item) {
  if (state.tutorial !== 'on') return null;
  const offers = item?.sale?.slots.filter(Boolean).length;
  if (item) {
    if (offers) return { id: 'sell', target: '[data-act="sell"]' };
    if (item.sale) return { id: 'wait', target: null };
    const open = item.faults.some((f) => !f.repaired);
    return open ? { id: 'repair', target: '.fault:not(.fixed)' } : { id: 'list', target: '[data-act="list"]' };
  }
  if (listing) {
    const { meet } = listing;
    const h = meet.haggle;
    if (h?.status === 'gone') return { id: 'gone', target: '[data-act="leave-gone"]' };
    if (h?.status === 'agreed') return { id: 'pay', target: '[data-act="buy"]' };
    if (view.stage === 'deal' && h) {
      return meet.found.length && !h.used.pointOut && h.status === 'open'
        ? { id: 'point', target: '[data-act="pointOut"]' } : { id: 'offer', target: '[data-act="offer"], [data-act="accept"].main' };
    }
    if (!meet.checked.length) return { id: 'check', target: '.inspect ul' };
    return { id: meet.found.length ? 'talk' : 'talkClean', target: '[data-act="deal"]' };
  }
  if (state.garage.length) return { id: 'bench', target: view.screen === 'garage' ? '[data-act="bench"]' : 'nav [data-id="garage"]' };
  return view.screen === 'market' ? { id: 'pick', target: '.listing .open' } : { id: 'pick', target: 'nav [data-id="market"]' };
}
