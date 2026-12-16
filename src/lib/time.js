// The year wheel moves in steps, one step per spoke. Steps are centuries in the
// distant past, decades from 1500, and single years from 1900, so recent history
// gets more of the wheel. `toPos` and `toYear` convert between the two.

export const FIRST = -2600;
export const LAST = 2026;
export const STEP_DEG = 15; // 24 spokes

const BANDS = [
  { from: FIRST, to: 1500, size: 100 },
  { from: 1500, to: 1900, size: 10 },
  { from: 1900, to: LAST, size: 1 },
];
let acc = 0;
for (const b of BANDS) {
  b.pos = acc;
  acc += (b.to - b.from) / b.size;
}
export const MAX_POS = acc;

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function toPos(year) {
  const y = clamp(year, FIRST, LAST);
  const b = BANDS.find((x) => y <= x.to);
  return b.pos + (y - b.from) / b.size;
}

export function toYear(pos) {
  const p = clamp(pos, 0, MAX_POS);
  const b = BANDS.findLast((x) => p >= x.pos);
  return Math.round(b.from + (p - b.pos) * b.size);
}

export function gridYears() {
  const out = [];
  for (const b of BANDS) for (let y = b.from; y < b.to; y += b.size) out.push(y);
  out.push(LAST);
  return out;
}

// Years the wheel can come to rest on: every spoke, plus every dated event.
export function stopsFor(eventYears) {
  return [...new Set([...gridYears(), ...eventYears])].sort((a, b) => a - b);
}

export function nearestStop(stops, pos) {
  let best = stops[0];
  let gap = Infinity;
  for (const y of stops) {
    const d = Math.abs(toPos(y) - pos);
    if (d < gap) [best, gap] = [y, d];
  }
  return best;
}

export const nextIn = (years, y) => years.find((v) => v > y);
export const prevIn = (years, y) => years.findLast((v) => v < y);

export const yearLabel = (y) => (y < 0 ? `${-y} BCE` : y < 1000 ? `${y} CE` : `${y}`);

// Reads "1857", "261 BCE", "261bc", "-261" or "320 CE".
export function parseYear(text) {
  const m = /^\s*(-?\d{1,4})\s*(bce?|ce|ad)?\s*$/i.exec(text);
  if (!m) return null;
  let y = Number(m[1]);
  if (/^bc/i.test(m[2] || '')) y = -Math.abs(y);
  return y === 0 || y < FIRST || y > LAST ? null : y;
}

export function since(y, ref) {
  // There is no year zero.
  const n = ref - y - (y < 0 && ref > 0 ? 1 : 0);
  return Math.abs(n);
}
