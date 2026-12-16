// Light-to-dark ramps for the map. Night runs the other way, so more is always
// further from the background.
const RAMPS = {
  day: ['#fdf9ff', '#b9b0e8', '#6a5fc0', '#201a63'],
  night: ['#322b85', '#7d5f8c', '#cf9a4a', '#ffe08a'],
};
export const BLANK = { day: '#e39f00', night: '#211c63' };

// Fixed ranges, so a colour means the same thing in every year.
export const RANGE = {
  pop: { lo: 0, hi: 2.4e8, shape: (t) => Math.sqrt(t), ends: ['0', '24 crore'] },
  density: { lo: 5, hi: 12000, shape: null, ends: ['5', '12,000 per sq km'] },
  lit: { lo: 0, hi: 100, shape: (t) => t, ends: ['0%', '100%'] },
  sex: { lo: 700, hi: 1100, shape: (t) => t, ends: ['700', '1,100 women per 1,000 men'] },
};

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

export function colourFor(metric, value, theme) {
  if (value == null) return BLANK[theme];
  const { lo, hi, shape } = RANGE[metric];
  const raw = shape ? shape((value - lo) / (hi - lo)) : Math.log(value / lo) / Math.log(hi / lo);
  const t = Math.min(0.9999, Math.max(0, raw)) * (RAMPS[theme].length - 1);
  const i = Math.floor(t);
  const [a, b] = [rgb(RAMPS[theme][i]), rgb(RAMPS[theme][i + 1])];
  return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * (t - i))).join(' ')})`;
}
export const rampCss = (theme) => `linear-gradient(90deg, ${RAMPS[theme].join(', ')})`;
