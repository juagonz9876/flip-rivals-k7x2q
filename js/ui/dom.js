export const esc = (v) => String(v).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
export const tagClass = (tag) => tag.toLowerCase().replace(' ', '-');
export const badge = (tag) => `<span class="tag ${tagClass(tag)}">${esc(tag)}</span>`;
export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
