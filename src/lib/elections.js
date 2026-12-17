import { hueOf } from './powers.js';

// Party colours follow the ones newspapers use. Others get a steady colour from their name.
const PARTY = {
  INC: '#2a9fe0', BJP: '#f5821f', BJS: '#f5a94a', CPI: '#d6262b', CPM: '#b3131b', CPIM: '#b3131b', BLD: '#2f9d6a', JD: '#35b07a', SP: '#e8484d', BSP: '#3b55c9', AITC: '#31c47f',
  DMK: '#e0433f', ADMK: '#1f8a4c', TDP: '#f7cf2e', YSRCP: '#1c6fc2', TRS: '#e0559b', BRS: '#e0559b', AAP: '#1f7fd1', SHS: '#f26c2a', NCP: '#26b3c4', RJD: '#3f9b46', 'JD(U)': '#1d8a4e', BJD: '#2c9c5a', SAD: '#f3a73b', JKN: '#d84a4a', AGP: '#5d9bd5', IND: '#9a96b8', SWA: '#4fa3a0', PSP: '#e2766b', SSP: '#c9484d', TVK: '#c43a3a', JMM: '#2f8f4e',
};
export const partyHue = (p) => PARTY[p] ?? hueOf(p);

// The vote counts use today's names for states. The maps use the names of the time.
const OLD = {
  Odisha: ['Orissa'], Puducherry: ['Pondicherry', 'French India'], 'Tamil Nadu': ['Madras'], Karnataka: ['Mysore'], Uttarakhand: ['Uttaranchal'],
  Lakshadweep: ['Laccadive Islands'], Telangana: ['Andhra Pradesh'], 'Andhra Pradesh': ['Andhra'],
};
export function onMap(state, held) {
  const plain = state.replace(/&/g, 'and');
  return [plain, ...(OLD[state] ?? [])].find((s) => held.has(s)) ?? null;
}

// Seats in a half circle, filled from left to right.
export function hemicycle(seats, rows = Math.max(3, Math.round(Math.sqrt(seats) / 2.1))) {
  const radii = Array.from({ length: rows }, (_, i) => 0.42 + (0.58 * i) / (rows - 1 || 1));
  const all = radii.reduce((a, r) => a + r, 0);
  let left = seats;
  const out = radii.flatMap((r, i) => {
    const k = i === rows - 1 ? left : Math.round((seats * r) / all);
    left -= k;
    return Array.from({ length: k }, (_, j) => {
      const a = Math.PI * (1 - (k === 1 ? 0.5 : j / (k - 1)));
      return [a, Math.cos(a) * r, -Math.sin(a) * r];
    });
  });
  return out.sort((p, q) => q[0] - p[0]);
}
