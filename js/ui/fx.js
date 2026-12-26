// Movement: counting numbers, sparkles and the spotlight. Everything has a still version.
import { CONFIG } from '../config.js';
import { itemById } from '../data/items.js';
import { itemArt, tierIcon } from './art.js';
import { esc } from './dom.js';
import { julzFace, julzPicture } from './julz.js';
import { play } from './sound.js';

const calmQuery = matchMedia('(prefers-reduced-motion: reduce)');
export const isCalm = () => calmQuery.matches;

const running = new WeakMap();
// Counts from the number shown to the new one. write(n) turns the number into text.
export function countTo(el, to, write, from = running.get(el)?.now ?? to) {
  cancelAnimationFrame(running.get(el)?.frame);
  const job = { now: from, frame: 0 };
  running.set(el, job);
  if (isCalm() || from === to || document.hidden) { job.now = to; el.textContent = write(to); return; }
  const begin = performance.now(); const length = 650;
  const step = (time) => {
    const k = Math.min(1, Math.max(0, (time - begin) / length));
    job.now = k === 1 ? to : Math.round(from + (to - from) * (1 - (1 - k) ** 3));
    el.textContent = write(job.now);
    if (k < 1) job.frame = requestAnimationFrame(step);
  };
  job.frame = requestAnimationFrame(step);
}

const STAR = '<svg viewBox="0 0 24 24"><path d="M12 0q2 10 12 12-10 2-12 12-2-10-12-12 10-2 12-12z"/></svg>';
export function sparkles(x, y, n = 16, host = document.body) {
  if (isCalm()) return;
  const box = document.createElement('div');
  box.className = 'sparkles'; box.setAttribute('aria-hidden', 'true');
  // Inside a dialog or the spotlight, positions count from its own corner.
  const from = host === document.body ? { left: 0, top: 0 } : host.getBoundingClientRect();
  box.style.left = `${x - from.left}px`; box.style.top = `${y - from.top + (host === document.body ? 0 : host.scrollTop)}px`;
  box.innerHTML = Array.from({ length: n }, (_, i) => {
    const angle = (i / n) * Math.PI * 2 + Math.random() * 0.5; const far = 60 + Math.random() * 110;
    return `<i style="--x:${Math.round(Math.cos(angle) * far)}px;--y:${Math.round(Math.sin(angle) * far - 30)}px;--s:${(0.5 + Math.random()).toFixed(2)};--d:${Math.round(Math.random() * 140)}ms">${STAR}</i>`;
  }).join('');
  host.append(box);
  setTimeout(() => box.remove(), 1300);
}

let closeSpotlight = null;
export const spotlightOpen = () => closeSpotlight !== null;

// Epic and above get the whole screen. A tap or any key skips it. done() always runs once.
// remark: what Julz says about it, { text, mood }. For the two grandest tiers she skates in.
export function spotlight(itemId, done = () => {}, remark = null) {
  closeSpotlight?.();
  const item = itemById(itemId); const tier = CONFIG.tiers[item.tier];
  play(item.tier);
  const back = document.activeElement;
  const box = document.createElement('div');
  box.className = `spotlight ${item.tier}${isCalm() ? ' calm' : ''}`;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', `${tier.label} find: ${item.name}`); box.tabIndex = -1;
  box.style.setProperty('--time', `${tier.revealMs}ms`);
  // The hearts fall around the item only, and fade out before they reach the words.
  const petals = item.tier === 'special' ? `<div class="petals">${Array.from({ length: 18 }, (_, i) => `<i style="--l:${(i * 37) % 100}%;--w:${900 + (i % 6) * 350}ms;--h:${(i % 5) * 160}ms">${tierIcon('special')}</i>`).join('')}</div>` : '';
  box.innerHTML = `<div class="beam left"></div><div class="beam right"></div><div class="rays"></div>
    <div class="star-item">${petals}${itemArt(itemId)}</div>
    <div class="star-words"><p class="tier ${item.tier}">${tierIcon(item.tier)}${tier.label}</p><h2>${esc(item.name)}</h2>${item.story ? `<p>${esc(item.story)}</p>` : ''}${remark ? `<div class="says">${['exotic', 'special'].includes(item.tier) ? julzPicture({ look: 'skating', mood: remark.mood }) : julzFace(remark.mood)}<p>${esc(remark.text)}</p></div>` : ''}<p class="skip">Tap to continue</p></div>`;
  document.body.append(box);
  box.focus({ preventScroll: true });
  if (item.tier !== 'special') setTimeout(() => { if (box.isConnected) sparkles(innerWidth / 2, innerHeight * 0.38, 10 + tier.revealMs / 100, box); }, tier.revealMs * 0.45);
  const opened = performance.now();
  const close = () => {
    if (!box.isConnected) return;
    removeEventListener('keydown', onKey, true);
    box.remove(); closeSpotlight = null;
    if (back?.isConnected) back.focus({ preventScroll: true });
    done();
  };
  const tryClose = () => { if (performance.now() - opened > 350) close(); };
  const onKey = (e) => { e.preventDefault(); e.stopPropagation(); if (!e.repeat) tryClose(); };
  box.addEventListener('click', (e) => { e.stopPropagation(); tryClose(); });
  addEventListener('keydown', onKey, true);
  closeSpotlight = close;
}

export const isBig = (tier) => CONFIG.tiers[tier].revealMs >= CONFIG.tiers.epic.revealMs;
