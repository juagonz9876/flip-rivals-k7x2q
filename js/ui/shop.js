// The Shop screen: your card, your rank and the upgrades. Also the rank-up and new-day dialogs.
import { NAME_MAX } from '../systems/profile.js';
import { RANKS } from '../data/ranks.js';
import { UPGRADES } from '../data/upgrades.js';
import { money } from '../state.js';
import { EFFECTS, bonuses, levelOf, nextCost, rankProgress, ribbonsFor, stageOf, titlesFor, unlockText } from '../systems/growth.js';
import { esc, plural, says } from './dom.js';

const colourOf = (state) => ribbonsFor(state.xp).find((r) => r.ribbon === state.profile.ribbon).colour;

const card = (state, rank) => `<section class="shopcard" style="--ribbon:${colourOf(state)}">
  <p class="stagename">${stageOf(rank).name}</p><h2>${esc(state.profile.shop)}</h2>
  <p>Run by <b>${esc(state.profile.player)}</b></p><p class="ribbon">${esc(state.profile.title)}</p>
  <button data-act="edit-profile">Edit the shop card</button></section>`;

// How many of the coming ranks are listed.
const AHEAD = 3;

function rankCard(state) {
  const { rank, into, need } = rankProgress(state.xp);
  const next = RANKS.slice(rank, rank + AHEAD);
  return `<section class="overall knit"><p><b>Rank ${rank}</b><span>${need ? `${into} of ${need} XP to rank ${rank + 1}` : `Top rank for now, with ${state.xp} XP`}</span></p>
    <span class="track" role="img" aria-label="Rank progress"><i style="width:${need ? (into / need) * 100 : 100}%"></i></span>
    ${next.length ? `<ol class="next">${next.map((r, i) => `<li><b>Rank ${rank + i + 1}</b> ${esc(unlockText(r))}</li>`).join('')}</ol>` : '<p class="hint">More ranks will come. Your XP keeps counting.</p>'}</section>`;
}

function upgrade(state, id, sum) {
  const track = UPGRADES[id];
  const level = levelOf(state, id);
  const cost = nextCost(state, id);
  const rows = Object.entries(track.bonus).map(([key, step]) =>
    `<div><dt>${EFFECTS[key].label}</dt><dd>${EFFECTS[key].now(sum[key])}${cost === null ? '' : ` <span>next ${EFFECTS[key].now(sum[key] + step)}</span>`}</dd></div>`).join('');
  const short = cost !== null && cost > state.cash;
  return `<li class="upgrade"><h3>${track.name} <small>${cost === null ? 'Finished' : `Level ${level} of ${track.levels}`}</small></h3>
    <span class="track" aria-hidden="true"><i style="width:${(level / track.levels) * 100}%"></i></span>
    <p class="hint">${track.about}</p><dl class="sums">${rows}</dl>
    ${cost === null ? '' : `<button data-act="upgrade" data-id="${id}" ${short ? 'disabled' : ''} aria-label="Upgrade ${track.name} for ${money(cost)}">${short ? `${money(cost)}, not enough cash yet` : `Upgrade for ${money(cost)}`}</button>`}</li>`;
}

export function shopView(state) {
  const { rank } = rankProgress(state.xp);
  const sum = bonuses(state);
  return `<h1>Your shop</h1><div class="shopfront">${card(state, rank)}${rankCard(state)}</div>
    <h2 class="gap">Upgrades <span>They work right away</span></h2>
    <ul class="upgrades">${Object.keys(UPGRADES).map((id) => upgrade(state, id, sum)).join('')}</ul>
    <p class="hint streakline">Day streak: ${state.daily.streak}. Best: ${state.daily.best}. A day or two off never breaks it.</p>`;
}

export const profileView = (state) => `<form method="dialog" id="profile-form"><h2>Your shop card</h2>
  <p class="hint">This stays on your device. A nickname is perfect.</p>
  <label class="field">Your name<input id="p-player" maxlength="${NAME_MAX.player}" value="${esc(state.profile.player)}" autocomplete="off" spellcheck="false"></label>
  <label class="field">Shop name<input id="p-shop" maxlength="${NAME_MAX.shop}" value="${esc(state.profile.shop)}" autocomplete="off" spellcheck="false"></label>
  <label class="field">Title<select id="p-title">${titlesFor(state.xp).map((t) => `<option ${t === state.profile.title ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
  <fieldset class="swatches"><legend>Ribbon</legend>${ribbonsFor(state.xp).map((r) => `<label style="--ribbon:${r.colour}"><input type="radio" name="ribbon" value="${esc(r.ribbon)}" ${r.ribbon === state.profile.ribbon ? 'checked' : ''}><span>${esc(r.ribbon)}</span></label>`).join('')}</fieldset>
  <button class="main" value="save">Save</button><button value="cancel">Cancel</button></form>`;

export const rankUpView = ({ rank, rows, gift }, remark) => `<form method="dialog"><h2>You are rank ${rank} now</h2>
  ${says(remark, 'note')}<ul class="unlocks">${rows.map((r, i) => `<li><b>Rank ${rank - rows.length + 1 + i}</b> ${esc(unlockText(r))}</li>`).join('')}</ul>
  ${gift ? `<p>${money(gift)} is in your cash box.</p>` : ''}<button class="main">Lovely</button></form>`;

const BOWS = 7;
export const newDayView = ({ streak, gift }, remark) => `<form method="dialog"><h2>A new day at the rink</h2>${says(remark, 'note')}
  <div class="week" role="img" aria-label="Day ${streak} of your streak">${Array.from({ length: BOWS }, (_, i) => `<i class="${i < ((streak - 1) % BOWS) + 1 ? 'on' : ''}"></i>`).join('')}</div>
  <p>${plural(streak, 'day')} in your streak. Dot left <b>${money(gift)}</b> in your cash box.</p>
  <p class="hint">The listings are fresh, and three Daily Deals are only here today.</p><button class="main">Open the shop</button></form>`;
