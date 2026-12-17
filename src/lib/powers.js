// Reads data/powers.txt: who held which region in each of its years.
// `regions` maps a region id to { s: state code, d: outline }.
export function parsePowers(text, regions) {
  const inState = {};
  for (const [id, r] of Object.entries(regions)) if (r.s) (inState[r.s] ??= []).push(id);
  const out = [];
  let cur;
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    if (!line || line.startsWith('//')) return;
    const head = /^@(-?\d+) ([^|]+) \| (.+)$/.exec(line);
    if (head) return void out.push((cur = { year: +head[1], title: head[2], note: head[3], by: {} }));
    const m = /^([^:]+): (.+)$/.exec(line);
    if (!m) throw new Error(`Powers line ${i + 1}: ${line}`);
    for (const id of m[2].split(/\s+/)) {
      const ids = /^[A-Z]{2}$/.test(id) ? inState[id] : regions[id] && [id];
      if (!ids) throw new Error(`Powers line ${i + 1}: no region called ${id}`);
      for (const r of ids) cur.by[r] = m[1];
    }
  });
  return out;
}

// [power, [region ids]], largest first.
export function holders(snap) {
  const out = {};
  for (const [id, p] of Object.entries(snap.by)) (out[p] ??= []).push(id);
  return Object.entries(out).sort((a, b) => b[1].length - a[1].length);
}

// Colours for powers. A name keeps its colour through every year, so you can watch it spread.
const HUES = ['#e2502f', '#3b6fd8', '#2f9d6a', '#b04fc4', '#f0a21c', '#1fa3b5', '#d93d78', '#7a8f2a', '#6a55d1', '#c77a3a', '#3d8f8f', '#a8445a', '#5a9be0', '#86b83e', '#d985c0', '#8a6a4f'];
const FIXED = {
  'Mughal Empire': '#2f9d6a', 'Mauryan Empire': '#f0a21c', 'Gupta Empire': '#d93d78', 'East India Company': '#d8452f', 'British India': '#d8452f',
  'Maratha Confederacy': '#f07f1c', 'Delhi Sultanate': '#1fa3b5', 'Vijayanagara Empire': '#b04fc4', 'Chola Empire': '#d8452f', Pakistan: '#7f86a8', Bangladesh: '#9aa08a', Nepal: '#a3939c', Bhutan: '#b0a58c', 'Sri Lanka': '#8fa3a3',
};
export const hueOf = (name) => {
  if (FIXED[name]) return FIXED[name];
  let h = 7;
  for (const c of name) h = (h * 33 + c.charCodeAt(0)) >>> 0;
  return HUES[h % HUES.length];
};
