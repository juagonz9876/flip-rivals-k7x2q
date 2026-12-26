// Seeded random numbers. The same seed text always gives the same numbers.
function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 16; h = Math.imul(h, 2246822507);
  h ^= h >>> 13; h = Math.imul(h, 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

export function makeRng(seed) {
  let a = hash(String(seed));
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const between = (low, high) => low + (high - low) * next();
  const pick = (list) => list[Math.floor(next() * list.length)];
  // Picks a key from { key: { share } } or { key: number }.
  const weighted = (table) => {
    const rows = Object.entries(table).map(([k, v]) => [k, typeof v === 'number' ? v : v.share]);
    let left = next() * rows.reduce((sum, r) => sum + r[1], 0);
    for (const [k, share] of rows) if ((left -= share) < 0) return k;
    return rows[rows.length - 1][0];
  };
  const shuffle = (list) => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  return { next, between, pick, weighted, shuffle };
}

export function randomSeed() {
  const n = new Uint32Array(2);
  crypto.getRandomValues(n);
  return n[0].toString(36) + n[1].toString(36);
}
