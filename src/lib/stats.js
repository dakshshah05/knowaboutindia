// Areas in square kilometres. Jammu and Kashmir, and Ladakh, count the area India
// administers, and the census figures of Jammu and Kashmir include Ladakh before 1951. Andhra Pradesh included Telangana until 2014.
const AREA = { AN: 8249, AP: 162970, AR: 83743, AS: 78438, BR: 94163, CH: 114, CT: 135192, DD: 111, DL: 1483, DN: 491, GA: 3702, GJ: 196244, HP: 55673, HR: 44212, JH: 79716, JK: 42241, LA: 59146, KA: 191791, KL: 38852, LD: 32, MH: 307713, ML: 22429, MN: 22327, MP: 308252, MZ: 21081, NL: 16579, OR: 155707, PB: 50362, PY: 490, RJ: 342239, SK: 7096, TG: 112077, TN: 130060, TR: 10486, UP: 240928, UT: 53483, WB: 88752 };
const AP_SPLIT = { year: 2014, pop2011: 49577103, unitedArea: 275045 };

export const areaAt = (code, y) =>
  code === 'AP' && y < AP_SPLIT.year ? AP_SPLIT.unitedArea : AREA[code];

const points = (obj) =>
  Object.entries(obj)
    .map(([y, v]) => [+y, v])
    .sort((a, b) => a[0] - b[0]);

function between(pts, y) {
  if (!pts.length || y < pts[0][0]) return null;
  const i = pts.findLastIndex((p) => p[0] <= y);
  const [y0, v0] = pts[i];
  if (y0 === y) return { value: v0, basis: 'measured', from: y0 };
  const next = pts[i + 1];
  if (!next) return { value: v0, basis: 'latest', from: y0 };
  return { value: v0 + ((next[1] - v0) * (y - y0)) / (next[0] - y0), basis: 'estimate', from: y0 };
}

export function populationAt(stats, code, y) {
  const s = stats[code];
  let pts = points(s.pop);
  if (y > 2011 && s.est2023) {
    const base = code === 'AP' && y >= AP_SPLIT.year ? AP_SPLIT.pop2011 : s.pop[2011];
    const perYear = (s.est2023 - base) / 12;
    return { value: base + perYear * (y - 2011), basis: 'projection', from: 2011 };
  }
  return between(pts, y);
}

export const METRICS = {
  pop: { label: 'Population', unit: '', first: 1901, about: 'People living here' },
  density: { label: 'Density', unit: 'per sq km', first: 1901, about: 'People per square kilometre' },
  lit: { label: 'Literacy', unit: '%', first: 1951, about: 'Share of people who can read and write' },
  sex: { label: 'Sex ratio', unit: 'women per 1,000 men', first: 2001, about: 'Women for every 1,000 men' },
  gsdp: { label: 'Economy', unit: 'lakh crore', first: 2011, about: 'Value of goods and services in a year, at that year\'s prices' },
};

export function valueAt(stats, code, metric, y) {
  if (metric === 'pop') return populationAt(stats, code, y);
  if (metric === 'density') {
    const p = populationAt(stats, code, y);
    return p && { ...p, value: p.value / areaAt(code, y) };
  }
  const v = between(points(stats[code][metric]), y);
  return v && metric === 'gsdp' ? { ...v, value: v.value / 1000 } : v;
}

// Points worth plotting: what was counted or published, not what we interpolate.
export function seriesFor(stats, code, metric) {
  if (metric === 'pop' || metric === 'density') {
    const ys = Object.keys(stats[code].pop).map(Number);
    if (stats[code].est2023) ys.push(2023);
    return ys.sort((a, b) => a - b).map((x) => ({ x, y: valueAt(stats, code, metric, x).value }));
  }
  return points(stats[code][metric]).map(([x, v]) => ({ x, y: metric === 'gsdp' ? v / 1000 : v }));
}

export function formatValue(metric, v) {
  if (v == null) return 'No data';
  if (metric === 'pop') return people(v);
  if (metric === 'lit') return `${v.toFixed(1)}%`;
  if (metric === 'gsdp') return v < 1 ? `₹${Math.round(v * 1e5).toLocaleString('en-IN')} crore` : `₹${v.toFixed(v < 10 ? 2 : 1)} lakh crore`;
  return Math.round(v).toLocaleString('en-IN');
}

export function people(v) {
  if (v >= 1e7) return `${(v / 1e7).toFixed(2)} crore`;
  if (v >= 1e5) return `${(v / 1e5).toFixed(2)} lakh`;
  return Math.round(v).toLocaleString('en-IN');
}
