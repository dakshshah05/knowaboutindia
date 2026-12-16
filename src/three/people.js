import * as THREE from 'three';
import { Pen } from './pen.js';

// Small jointed figures. They stand for the kinds of people who lived in each era, not for
// named individuals. Every figure faces +z and is about 1.7 units tall.

const SKIN = ['#8d5a3a', '#a56b45', '#7a4a30', '#b97f57'];
const G = '#f9b81c';
const W = '#f7f1e6';
const D = '#2b2148';

// wear: skirt | robe | trousers | wrap. head: see HATS. prop: see PROPS. act: see act().
const FOLK = {
  tribal: { wear: 'wrap', top: null, low: '#a8432f', head: 'feather', prop: 'spear', act: 'stand', beads: 1 },
  islander: { wear: 'wrap', top: null, low: '#c79a4b', head: 'curls', prop: 'bow', act: 'stand' },
  naga: { wear: 'wrap', top: '#b5202f', low: D, head: 'feather', prop: 'spear', act: 'stamp', beads: 1 },
  potter: { wear: 'skirt', top: null, low: W, head: 'bun', prop: 'pot', act: 'work', beads: 1 },
  farmer: { wear: 'skirt', top: W, low: W, head: 'turban', hat: '#e8641b', prop: 'sickle', act: 'work', beard: 'tache' },
  weaver: { wear: 'robe', top: '#3f7f8f', low: '#3f7f8f', head: 'cap', hat: W, prop: 'cloth', act: 'show', beard: 'full' },
  monk: { wear: 'robe', top: '#d9702a', low: '#b5472a', head: 'shaven', prop: 'bowl', act: 'pray', sash: '#f0a03c' },
  priest: { wear: 'skirt', top: null, low: W, head: 'knot', prop: 'lamp', act: 'lamp', sash: '#f58a1f' },
  scholar: { wear: 'robe', top: W, low: '#e6d6b4', head: 'bun', prop: 'book', act: 'show', sash: '#3a3f8f' },
  king: { wear: 'skirt', top: '#8f2148', low: '#d9a437', head: 'crown', prop: 'sword', act: 'command', cape: '#d8364f', beads: 1, beard: 'tache' },
  queen: { wear: 'robe', top: '#b5205f', low: '#d8364f', head: 'veil', hat: G, act: 'command', beads: 1, lady: 1, cape: '#f0a03c' },
  soldier: { wear: 'skirt', top: '#a5652f', low: '#c9443e', head: 'helmet', prop: 'spear', shield: '#8d3a2a', act: 'stand', beard: 'tache' },
  greek: { wear: 'skirt', top: '#c9a24b', low: W, head: 'crest', prop: 'spear', shield: '#c9a24b', act: 'stand', skin: '#d9a57d' },
  sultan: { wear: 'robe', top: '#2f6f5f', low: '#2f6f5f', head: 'turban', hat: W, prop: 'sabre', act: 'command', beard: 'full', sash: G },
  mughal: { wear: 'robe', top: '#e8dcc0', low: '#c9443e', head: 'plume', hat: '#d8364f', prop: 'flower', act: 'command', beard: 'full', sash: G, beads: 1 },
  nawab: { wear: 'robe', top: '#5f3f8f', low: W, head: 'cap', hat: G, prop: 'flower', act: 'command', beard: 'tache', sash: G, beads: 1 },
  rajput: { wear: 'robe', top: '#e8641b', low: W, head: 'turban', hat: '#d8364f', prop: 'sabre', shield: '#4b3a2a', act: 'command', beard: 'big', sash: '#8f2148' },
  maratha: { wear: 'robe', top: '#f0e2c0', low: '#e8641b', head: 'turban', hat: '#e8641b', prop: 'sabre', shield: '#6b4328', act: 'command', beard: 'tache', sash: '#8f2148' },
  sikh: { wear: 'robe', top: '#2f4f9f', low: W, head: 'tallturban', hat: '#2f4f9f', prop: 'sabre', shield: '#3a2f2a', act: 'stand', beard: 'full', sash: G },
  ahom: { wear: 'skirt', top: '#2b2148', low: '#c9443e', head: 'turban', hat: W, prop: 'sword', act: 'command', sash: G },
  gurkha: { wear: 'trousers', top: '#2f5f4a', low: '#2f5f4a', head: 'bush', hat: '#8a7a4a', prop: 'kukri', act: 'stand' },
  tipu: { wear: 'robe', top: '#d9a437', low: W, head: 'turban', hat: '#2f6f5f', prop: 'sabre', act: 'command', stripes: 1, beard: 'tache', sash: '#8f2148' },
  merchant: { wear: 'robe', top: '#c98a2b', low: W, head: 'turban', hat: '#3f7f8f', prop: 'sack', act: 'show', beard: 'full', sash: '#8f2148' },
  mason: { wear: 'skirt', top: null, low: '#c9955c', head: 'band', hat: '#c9443e', prop: 'hammer', act: 'hammer', beard: 'tache' },
  painter: { wear: 'skirt', top: null, low: '#e8a03c', head: 'bun', prop: 'brush', act: 'paint' },
  dancer: { wear: 'robe', top: '#d8364f', low: '#2f8f5a', head: 'bun', hat: G, act: 'dance', beads: 1, lady: 1, sash: G },
  musician: { wear: 'robe', top: '#8f2148', low: W, head: 'cap', hat: G, prop: 'lute', act: 'strum', beard: 'tache' },
  portuguese: { wear: 'trousers', top: '#7a2333', low: '#2b2148', head: 'feltbrim', hat: '#2b2148', prop: 'sword', act: 'command', skin: '#e0b08c', beard: 'full', cape: '#2b2148' },
  friar: { wear: 'robe', top: '#5a4030', low: '#5a4030', head: 'tonsure', prop: 'cross', act: 'pray', skin: '#e0b08c' },
  french: { wear: 'trousers', top: '#2f4f9f', low: W, head: 'tricorne', hat: '#22204a', prop: 'sword', act: 'command', skin: '#e6b895' },
  officer: { wear: 'trousers', top: '#c5303a', low: W, head: 'pith', hat: W, prop: 'cane', act: 'command', skin: '#e6b895', beard: 'tache', belt: 1 },
  memsahib: { wear: 'robe', top: '#cfe0ee', low: '#cfe0ee', head: 'sunhat', hat: '#f3e3c2', prop: 'parasol', act: 'stand', skin: '#eec3a2', lady: 1 },
  sepoy: { wear: 'trousers', top: '#b5303a', low: '#2b2f55', head: 'shako', hat: D, prop: 'rifle', act: 'stand', beard: 'tache', belt: 1 },
  satyagrahi: { wear: 'skirt', top: W, low: W, head: 'gandhicap', hat: W, prop: 'tricolour', act: 'march' },
  netaji: { wear: 'robe', top: '#e9dcc0', low: W, head: 'gandhicap', hat: W, act: 'speak', vest: '#6b5a48' },
  jawan: { wear: 'trousers', top: '#5f6f42', low: '#4f5f38', head: 'beret', hat: '#8f2a35', prop: 'rifle', act: 'salute', belt: 1 },
  prisoner: { wear: 'trousers', top: '#e6e0d2', low: '#e6e0d2', head: 'cap', hat: '#e6e0d2', prop: 'rope', act: 'march', stripes: 1 },
  refugee: { wear: 'robe', top: '#8a8fae', low: W, head: 'bundle', hat: '#c98a4a', prop: 'staff', act: 'march' },
  worker: { wear: 'trousers', top: '#f58a1f', low: '#3a3f6f', head: 'hardhat', hat: G, prop: 'hammer', act: 'hammer' },
  architect: { wear: 'trousers', top: '#4b4f6f', low: '#33365a', head: 'glasses', prop: 'scroll', act: 'show', skin: '#e6b895' },
  student: { wear: 'trousers', top: '#3f9bc9', low: '#33365a', head: 'hair', prop: 'phone', act: 'wave', pack: '#e0577f' },
  woman: { wear: 'robe', top: '#d84f7f', low: '#f0a03c', head: 'braid', act: 'wave', lady: 1, sash: '#d84f7f', beads: 1 },
  teapicker: { wear: 'robe', top: '#3f8f5b', low: '#d8364f', head: 'scarf', hat: G, act: 'pick', lady: 1, basket: 1 },
};

const HATS = {
  shaven: () => {},
  hair: (p, c, s) => p.ball(0, 1.47, -0.03, 0.225, '#231b2e', 0.19),
  glasses: (p) => { p.ball(0, 1.47, -0.03, 0.225, '#4a3a33', 0.19); for (const s of [-1, 1]) p.ring(s * 0.085, 1.4, 0.205, 0.06, 0.014, D); },
  curls: (p) => p.each(9, (i, t) => p.ball(Math.cos(t * 6.28) * 0.15, 1.53, Math.sin(t * 6.28) * 0.15 - 0.03, 0.09, '#1d1626')).ball(0, 1.58, -0.02, 0.15, '#1d1626'),
  bun: (p, c) => { p.ball(0, 1.46, -0.04, 0.23, '#231b2e', 0.2).ball(0, 1.64, -0.12, 0.11, '#231b2e'); if (c) p.ring(0, 1.6, -0.1, 0.11, 0.03, c, 6.28, [1.2, 0, 0]); },
  braid: (p) => { p.ball(0, 1.46, -0.04, 0.235, '#231b2e', 0.2); p.each(4, (i) => p.ball(0, 1.3 - i * 0.13, -0.24, 0.07, '#231b2e')); p.ball(0, 1.45, 0.22, 0.022, '#d8364f'); },
  knot: (p) => p.ball(0, 1.6, -0.1, 0.07, '#231b2e').box(0, 1.46, 0.212, 0.14, 0.02, 0.02, '#f58a1f'),
  tonsure: (p) => p.ring(0, 1.45, -0.02, 0.2, 0.05, '#5a4030', 6.28, [Math.PI / 2, 0, 0]),
  band: (p, c) => p.ball(0, 1.47, -0.03, 0.22, '#231b2e', 0.18).tube(0, 1.42, 0, 0.235, 0.07, c, 1, 12),
  turban: (p, c) => { p.each(3, (i) => p.ball(0, 1.5 + i * 0.065, -0.01, 0.27 - i * 0.05, c, 0.1)); p.ball(0.08, 1.56, 0.2, 0.05, G); },
  tallturban: (p, c) => { p.each(4, (i) => p.ball(0, 1.49 + i * 0.075, -0.01, 0.27 - i * 0.045, c, 0.1)); p.ring(0, 1.6, 0.2, 0.09, 0.015, '#dfe6f2'); },
  plume: (p, c) => { p.each(3, (i) => p.ball(0, 1.5 + i * 0.06, -0.01, 0.26 - i * 0.05, c, 0.09)); p.tube(0, 1.6, 0.18, 0.05, 0.3, W, 0, 5).ball(0, 1.58, 0.22, 0.04, G); },
  cap: (p, c) => p.ball(0, 1.46, -0.04, 0.225, '#231b2e', 0.16).tube(0, 1.5, 0, 0.2, 0.13, c, 0.86, 12),
  gandhicap: (p, c) => p.ball(0, 1.45, -0.04, 0.225, '#3a3240', 0.16).box(0, 1.5, 0, 0.2, 0.17, 0.46, c, [-0.08, 0, 0]),
  helmet: (p) => p.turned('dome', 0, 1.44, 0, 0.26, 0.26, '#b98a3a', 10).tube(0, 1.68, 0, 0.035, 0.18, '#b98a3a', 0, 5),
  crest: (p) => { p.turned('dome', 0, 1.43, 0, 0.26, 0.26, '#c9a24b', 10); p.each(6, (i) => p.box(0, 1.66 - Math.abs(i - 2) * 0.03, 0.14 - i * 0.08, 0.05, 0.16, 0.09, '#d8364f')); },
  crown: (p) => { p.ball(0, 1.44, -0.05, 0.23, '#231b2e', 0.18); p.tube(0, 1.5, 0, 0.21, 0.1, G, 1.08, 10); p.each(5, (i, t, o) => p.tube(o * 0.085, 1.58, 0.17 - Math.abs(o) * 0.05, 0.05, 0.16 + (i === 2 ? 0.12 : 0), G, 0, 5)); p.ball(0, 1.56, 0.22, 0.035, '#d8364f'); },
  veil: (p, c) => { p.ball(0, 1.46, -0.05, 0.25, '#f0a03c', 0.23).box(0, 1, -0.23, 0.42, 0.5, 0.05, '#f0a03c'); p.tube(0, 1.55, 0.1, 0.12, 0.12, c, 0.6, 8); },
  scarf: (p, c) => p.ball(0, 1.46, -0.03, 0.25, c, 0.21).box(0, 1.2, -0.22, 0.26, 0.2, 0.05, c),
  feather: (p) => { p.ball(0, 1.46, -0.03, 0.225, '#1d1626', 0.18); p.tube(0, 1.47, 0, 0.235, 0.06, '#d8364f', 1, 12); for (const s of [-1, 0, 1]) p.box(s * 0.09, 1.52, -0.08, 0.06, 0.36, 0.02, s ? W : D, [0, 0, -s * 0.28]); },
  pith: (p, c) => p.tube(0, 1.49, 0, 0.33, 0.035, c, 0.9, 14).turned('dome', 0, 1.51, 0, 0.235, 0.21, c, 12).tube(0, 1.51, 0, 0.24, 0.04, '#b98a4a', 1, 12),
  shako: (p, c) => p.tube(0, 1.5, 0, 0.21, 0.3, c, 1.06, 12).ball(0, 1.66, 0.21, 0.05, G).box(0, 1.49, 0.2, 0.24, 0.025, 0.14, c),
  beret: (p, c) => p.ball(0, 1.46, -0.03, 0.225, '#231b2e', 0.14).ball(0.05, 1.55, 0, 0.25, c, 0.09).ball(0.02, 1.54, 0.21, 0.035, G),
  bush: (p, c) => p.tube(0, 1.5, 0, 0.37, 0.03, c, 0.96, 14).tube(0, 1.52, 0, 0.22, 0.17, c, 0.85, 12),
  sunhat: (p, c) => p.ball(0, 1.43, -0.05, 0.24, '#8a5a35', 0.2).tube(0, 1.52, 0, 0.38, 0.03, c, 0.95, 14).turned('dome', 0, 1.54, 0, 0.22, 0.15, c, 10).tube(0, 1.54, 0, 0.23, 0.05, '#e0577f', 1, 12),
  feltbrim: (p, c) => p.ball(0, 1.43, -0.05, 0.235, '#3a2a22', 0.2).tube(0, 1.53, 0, 0.33, 0.03, c, 0.95, 12).tube(0, 1.55, 0, 0.21, 0.15, c, 0.8, 10).box(-0.18, 1.62, -0.08, 0.05, 0.3, 0.1, '#d8364f', [-0.5, 0, 0.3]),
  tricorne: (p, c) => p.ball(0, 1.42, -0.06, 0.24, W, 0.22).tube(0, 1.52, 0, 0.36, 0.1, c, 0.9, 3).tube(0, 1.55, 0, 0.2, 0.13, c, 0.85, 8),
  hardhat: (p, c) => p.tube(0, 1.49, 0.03, 0.28, 0.03, c, 1, 12).turned('dome', 0, 1.5, 0, 0.245, 0.2, c, 12).box(0, 1.66, 0, 0.06, 0.05, 0.3, c),
  bundle: (p, c) => p.ball(0, 1.46, -0.03, 0.225, '#3a3240', 0.17).ball(0, 1.78, 0, 0.3, c, 0.22).ball(0.06, 2, 0, 0.08, c),
};

// Held in the right hand, which hangs at (0, -0.42) from the shoulder.
const PROPS = {
  spear: (p) => p.tube(0.03, -1, 0.1, 0.02, 1.95, '#6b4328', 1, 5).tube(0.03, 0.95, 0.1, 0.05, 0.22, '#c9cfdd', 0, 4),
  bow: (p) => p.ring(0.02, -0.35, 0.1, 0.5, 0.02, '#6b4328', 2.6, [0, Math.PI / 2, -1.3 + Math.PI]),
  sword: (p) => p.box(0.02, -0.47, 0.06, 0.16, 0.035, 0.05, G).box(0.02, -0.45, 0.38, 0.05, 0.02, 0.66, '#dfe6f2'),
  sabre: (p) => p.box(0.02, -0.47, 0.06, 0.12, 0.035, 0.05, G).box(0.02, -0.46, 0.26, 0.05, 0.02, 0.4, '#dfe6f2').box(0.02, -0.42, 0.56, 0.045, 0.02, 0.28, '#dfe6f2', [-0.35, 0, 0]),
  kukri: (p) => p.box(0.02, -0.45, 0.16, 0.05, 0.02, 0.22, '#dfe6f2').box(0.02, -0.48, 0.34, 0.07, 0.02, 0.18, '#dfe6f2', [0.4, 0, 0]),
  staff: (p) => p.tube(0.03, -1, 0.08, 0.022, 1.45, '#6b4328', 1, 5),
  cane: (p) => p.tube(0.03, -0.98, 0.06, 0.018, 0.6, D, 1, 5).ball(0.03, -0.38, 0.06, 0.035, G),
  pot: (p) => p.turned('vase', -0.16, -0.45, 0.2, 0.17, 0.34, '#c8794a', 10),
  bowl: (p) => p.turned('disc', -0.1, -0.45, 0.14, 0.1, 0.09, D, 10),
  lamp: (p) => p.turned('disc', 0, -0.44, 0.14, 0.13, 0.05, G, 10).tube(0, -0.38, 0.14, 0.045, 0.16, '#ff9d2e', 0, 5),
  sickle: (p) => p.tube(0, -0.5, 0.06, 0.02, 0.16, '#6b4328', 1, 5).ring(0, -0.46, 0.24, 0.16, 0.018, '#c9cfdd', 3.4, [0, Math.PI / 2, 0]),
  cloth: (p) => ['#d8364f', G, '#3f7f8f'].forEach((c, i) => p.box(-0.18, -0.8 + i * 0.15, 0.15, 0.42, 0.15, 0.03, c)),
  book: (p) => p.box(-0.12, -0.5, 0.2, 0.36, 0.03, 0.15, '#e6cf9a').box(-0.12, -0.53, 0.2, 0.38, 0.03, 0.17, '#8a5432'),
  scroll: (p) => p.box(-0.18, -0.5, 0.24, 0.5, 0.02, 0.34, '#f4f7ff').box(-0.18, -0.48, 0.24, 0.34, 0.01, 0.03, '#3f7fc4'),
  sack: (p) => p.ball(0.04, -0.6, 0.06, 0.17, '#b98a4a', 0.2).ball(0.04, -0.42, 0.06, 0.05, '#8a5432'),
  hammer: (p) => p.tube(0, -0.44, 0.02, 0.022, 0.5, '#6b4328', 1, 5, [Math.PI / 2, 0, 0]).box(0, -0.53, 0.5, 0.1, 0.18, 0.1, '#6d7a94'),
  brush: (p) => p.tube(0, -0.44, 0.05, 0.014, 0.3, '#6b4328', 1, 5, [1.2, 0, 0]).ball(0, -0.34, 0.35, 0.035, '#d8364f'),
  lute: (p) => p.ball(-0.2, -0.46, 0.2, 0.19, '#a8622f', 0.2, 0.09).box(-0.02, -0.3, 0.2, 0.06, 0.72, 0.04, '#6b4328', [0, 0, -0.9]),
  flower: (p) => p.tube(0, -0.42, 0.07, 0.012, 0.2, '#3f8f5b', 1, 4).ball(0, -0.2, 0.07, 0.06, '#e0577f'),
  cross: (p) => p.box(0, -0.45, 0.08, 0.04, 0.5, 0.03, '#b98a4a').box(0, -0.14, 0.08, 0.22, 0.04, 0.03, '#b98a4a'),
  rifle: (p) => p.tube(0.04, -0.75, 0.08, 0.022, 1.45, '#3a3a4a', 1, 5).box(0.04, -0.85, 0.08, 0.06, 0.42, 0.1, '#6b4328'),
  parasol: (p) => p.tube(0.02, -0.5, 0.07, 0.014, 1.3, '#6b4328', 1, 4).tube(0.02, 0.68, 0.07, 0.5, 0.2, '#f3c9d4', 0, 10),
  tricolour: (p) => { p.tube(0.03, -0.5, 0.07, 0.016, 1.6, '#6b4328', 1, 4); ['#2f8f3a', '#fff', '#f58a1f'].forEach((c, i) => p.box(0.27, 0.7 + i * 0.12, 0.07, 0.48, 0.12, 0.015, c)); },
  rope: (p) => p.ring(0, -0.5, 0.08, 0.1, 0.025, '#b98a4a'),
  phone: (p) => p.box(-0.02, -0.46, 0.1, 0.1, 0.18, 0.02, D, [-0.5, 0, 0]),
};

const geo = new Map();
const model = (key, make) => {
  if (!geo.has(key)) geo.set(key, make());
  return geo.get(key);
};
const draw = (fn, seed) => {
  const p = new Pen(seed);
  fn(p);
  return p.parts.length ? p.geometry() : null;
};

function folkModel(name) {
  const f = FOLK[name];
  const skin = f.skin ?? SKIN[name.length % 4];
  const long = f.wear === 'robe' || f.wear === 'skirt';
  const body = draw((p) => {
    const top = f.top ?? skin;
    p.tube(0, 0.62, 0, f.lady ? 0.19 : 0.21, 0.5, top, f.lady ? 1.05 : 1.22, 10);
    if (f.wear === 'robe') p.tube(0, 0.1, 0, f.lady ? 0.33 : 0.31, 0.62, f.low, 0.6, 10);
    if (f.wear === 'skirt') p.tube(0, 0.3, 0, 0.29, 0.42, f.low, 0.74, 10);
    if (f.wear === 'wrap') p.tube(0, 0.45, 0, 0.26, 0.24, f.low, 0.86, 10);
    if (f.wear === 'trousers') p.tube(0, 0.56, 0, 0.23, 0.12, f.low, 1, 10);
    if (f.belt) p.tube(0, 0.66, 0, 0.235, 0.07, '#3a2a22', 1, 10).box(0, 0.66, 0.22, 0.1, 0.07, 0.03, G).box(0, 0.64, 0.215, 0.08, 0.6, 0.03, W, [0, 0, 0.6]);
    if (f.sash) p.box(0, 0.66, 0.21, 0.09, 0.56, 0.05, f.sash, [0, 0, -0.62]).tube(0, 0.64, 0, 0.245, 0.08, f.sash, 1, 10);
    if (f.vest) p.tube(0, 0.6, -0.015, 0.25, 0.46, f.vest, 1.12, 10).box(0, 0.6, 0.22, 0.12, 0.46, 0.06, f.top);
    if (f.stripes) p.each(4, (i) => p.tube(0, 0.66 + i * 0.12, 0, 0.222 + i * 0.011, 0.04, D, 1, 10));
    if (f.cape) p.box(0, 0.28, -0.25, 0.5, 0.8, 0.04, f.cape, [0.12, 0, 0]);
    if (f.beads) p.ring(0, 1.06, 0.06, 0.16, 0.022, G, 6.283, [1.15, 0, 0]);
    if (f.pack) p.box(0, 0.72, -0.3, 0.32, 0.4, 0.17, f.pack);
    if (f.basket) p.tube(0, 0.7, -0.36, 0.17, 0.42, '#b98a4a', 1.35, 9).ball(0, 1.13, -0.36, 0.2, '#57a35a', 0.1);
    p.tube(0, 1.1, 0, 0.08, 0.12, skin, 1, 8).ball(0, 1.38, 0, 0.215, skin, 0.225, 0.21);
    for (const s of [-1, 1]) p.ball(s * 0.08, 1.4, 0.19, 0.028, '#17101f', 0.036, 0.02).ball(s * 0.21, 1.37, 0, 0.045, skin);
    p.ball(0, 1.35, 0.215, 0.032, skin);
    if (f.beard === 'tache' || f.beard === 'big') p.box(0, 1.285, 0.2, f.beard === 'big' ? 0.26 : 0.17, 0.035, 0.04, '#1d1626');
    if (f.beard === 'full') p.ball(0, 1.25, 0.1, 0.17, f.skin ? '#6b4328' : '#231b2e', 0.15, 0.13);
    HATS[f.head]?.(p, f.hat);
    if (f.lady) for (const s of [-1, 1]) p.ball(s * 0.22, 1.3, 0.02, 0.025, G);
  }, 3);
  const sleeve = f.top && !['potter', 'mason'].includes(name) ? f.top : skin;
  const arm = (right) => draw((p) => {
    p.ball(0, 0, 0, 0.09, sleeve).tube(0, -0.24, 0, 0.066, 0.25, sleeve, 1.2, 7).tube(0, -0.42, 0, 0.05, 0.2, skin, 1.2, 7).ball(0, -0.44, 0, 0.062, skin);
    if (f.beads) p.tube(0, -0.39, 0, 0.065, 0.035, G, 1, 8);
    if (right && f.prop) PROPS[f.prop](p);
    if (!right && f.shield) p.turned('dome', -0.1, -0.3, 0.06, 0.26, 0.1, f.shield, 12, [0, 0, Math.PI / 2]).ball(-0.2, -0.3, 0.06, 0.05, G);
  }, 5);
  const leg = draw((p) => {
    const c = f.wear === 'trousers' ? f.low : skin;
    p.tube(0, -0.56, 0, 0.065, 0.56, c, 1.3, 7).ball(0, -0.57, 0.05, 0.075, f.wear === 'trousers' ? '#2a2030' : skin, 0.05, 0.13);
  }, 6);
  return { body, right: arm(true), left: arm(false), leg, act: f.act, long };
}

/* Animals and machines: a body, plus legs or wheels that turn */
const BEASTS = {
  elephant: { legs: [[0.36, 0.95, 0.62], '#8b8798', 0.17], y: 0.95, body: (p) => { const c = '#9a95a8'; p.ball(0, 1.35, 0, 0.66, c, 0.62, 0.95).ball(0, 1.7, 1, 0.43, c, 0.48, 0.42); p.each(6, (i) => p.ball(0, 1.45 - i * 0.2, 1.38 + Math.sin(i * 0.5) * 0.12, 0.17 - i * 0.015, c)); for (const s of [-1, 1]) p.ball(s * 0.5, 1.72, 0.85, 0.34, '#8b8798', 0.42, 0.08).tube(s * 0.2, 1.3, 1.35, 0.05, 0.5, '#fbf3df', 0, 6, [1.2, 0, 0]).ball(s * 0.3, 1.85, 1.3, 0.04, D); p.box(0, 1.5, 0, 1.36, 0.5, 1, '#c5203f').box(0, 1.5, 0, 1.4, 0.08, 1.04, G).box(0, 1.98, 0, 0.8, 0.28, 0.75, G); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.tube(a * 0.34, 2.2, b * 0.32, 0.03, 0.6, G, 1, 5); p.tube(0, 2.8, 0, 0.62, 0.4, '#c5203f', 0, 8); p.ball(0, 2.1, 1, 0.17, G, 0.06, 0.25); } },
  horse: { legs: [[0.17, 0.78, 0.45], '#7a4a2f', 0.07], y: 0.78, body: (p) => { const c = '#8a5536'; p.ball(0, 1, 0, 0.28, c, 0.3, 0.64).box(0, 1.05, 0.52, 0.2, 0.66, 0.26, c, [0.45, 0, 0]).box(0, 1.58, 0.92, 0.18, 0.2, 0.46, c, [0.25, 0, 0]); for (const s of [-1, 1]) p.tube(s * 0.06, 1.74, 0.76, 0.04, 0.14, c, 0, 4).ball(s * 0.095, 1.7, 0.96, 0.025, D); p.each(6, (i) => p.box(0, 1.2 + i * 0.1, 0.36 + i * 0.065, 0.06, 0.16, 0.14, '#2b1a14')); p.tube(0, 0.55, -0.68, 0.09, 0.6, '#2b1a14', 0.6, 6); p.box(0, 1.1, 0, 0.6, 0.2, 0.5, '#d8364f').box(0, 1.26, 0, 0.32, 0.1, 0.42, '#5a3520'); } },
  ox: { legs: [[0.2, 0.6, 0.42], '#e0d6c4', 0.08], y: 0.6, body: (p) => { const c = '#ece3d2'; p.ball(0, 0.88, 0, 0.34, c, 0.33, 0.66).ball(0, 1.22, 0.28, 0.18, c, 0.2).box(0, 0.9, 0.72, 0.24, 0.28, 0.4, c, [0.15, 0, 0]); for (const s of [-1, 1]) p.tube(s * 0.12, 1.16, 0.74, 0.045, 0.42, D, 0, 6, [0.1, 0, -s * 0.4]).ball(s * 0.2, 1.1, 0.72, 0.09, c, 0.05).ball(s * 0.12, 1.08, 0.9, 0.025, D); p.tube(0, 0.4, -0.64, 0.025, 0.55, c, 1, 5).ball(0, 0.38, -0.64, 0.06, D); p.ring(0, 0.95, 0.5, 0.26, 0.03, '#e8641b', 6.283, [0.3, 0, 0]); } },
  camel: { legs: [[0.18, 0.98, 0.48], '#b98a55', 0.07], y: 0.98, body: (p) => { const c = '#cfa06a'; p.ball(0, 1.25, 0, 0.3, c, 0.32, 0.7).ball(0, 1.62, -0.05, 0.26, c, 0.3); p.each(5, (i) => p.ball(0, 1.2 + i * 0.17, 0.72 + i * 0.07, 0.13, c)); p.box(0, 1.95, 1.15, 0.18, 0.18, 0.42, c); for (const s of [-1, 1]) p.ball(s * 0.1, 2.07, 1.16, 0.025, D).tube(s * 0.07, 2.1, 1, 0.035, 0.1, c, 0, 4); p.box(0, 1.35, -0.05, 0.68, 0.36, 0.62, '#d8364f').box(0, 1.42, -0.05, 0.71, 0.07, 0.65, G); for (const s of [-1, 1]) p.ball(s * 0.4, 1.28, -0.05, 0.17, '#3f7f8f', 0.22); } },
  yak: { legs: [[0.22, 0.5, 0.42], '#2b2028', 0.09], y: 0.5, body: (p) => { const c = '#3a2c33'; p.ball(0, 0.9, 0, 0.42, c, 0.42, 0.74).box(0, 0.4, 0, 0.74, 0.42, 1.1, c).ball(0, 0.98, 0.76, 0.25, c, 0.26); for (const s of [-1, 1]) p.tube(s * 0.18, 1.1, 0.76, 0.045, 0.42, '#e6dcc6', 0, 6, [0, 0, -s * 0.8]); p.box(0, 1.15, -0.05, 0.6, 0.18, 0.5, '#d8364f').ball(0, 0.9, 1, 0.09, '#cfc6bd'); } },
  rhino: { legs: [[0.3, 0.5, 0.5], '#7c7a86', 0.14], y: 0.5, body: (p) => { const c = '#8d8b98'; p.ball(0, 0.88, 0, 0.5, c, 0.46, 0.82).ball(0, 0.9, 0.3, 0.52, '#7c7a86', 0.45, 0.3).ball(0, 0.8, 1, 0.28, c, 0.27, 0.42).tube(0, 0.95, 1.28, 0.09, 0.36, '#d9d2c2', 0, 6, [-0.2, 0, 0]); for (const s of [-1, 1]) p.ball(s * 0.18, 1.08, 0.78, 0.08, c, 0.11).ball(s * 0.22, 0.9, 1.1, 0.03, D); } },
  boat: { float: 1, body: (p) => { p.box(0, 0.05, 0, 0.62, 0.22, 1.6, '#7a4a2f'); for (const s of [-1, 1]) p.box(0, 0.16, s * 0.95, 0.48, 0.18, 0.6, '#7a4a2f', [-s * 0.42, 0, 0]); p.tube(0, 0.25, 0.1, 0.03, 1.6, '#6b4328', 1, 5).box(0.02, 0.75, 0.12, 0.95, 1, 0.03, '#f7ead0', [0, 0.3, 0.06]).box(0.02, 1.05, 0.135, 0.95, 0.12, 0.03, '#e0577f', [0, 0.3, 0.06]); } },
  train: { wheels: [[0.4, 0.2, 0.55], 0.2], body: (p) => { const c = '#2a3f6f'; p.box(0, 0.25, 0, 0.75, 0.15, 2, D).tube(0, 0.72, -0.1, 0.33, 1.1, c, 1, 12, [Math.PI / 2, 0, 0]).box(0, 0.4, -0.65, 0.8, 1, 0.65, '#b5303a').box(0, 1.4, -0.65, 0.92, 0.08, 0.8, D).box(0, 0.85, -0.33, 0.5, 0.3, 0.05, '#f7d98a'); p.tube(0, 1, 0.7, 0.11, 0.4, D, 1.3, 8).turned('dome', 0, 1, 0.25, 0.14, 0.2, G, 8).tube(0, 0.72, 1, 0.12, 0.06, '#fff0a8', 1, 10, [Math.PI / 2, 0, 0]); p.each(3, (i) => p.ball(0, 1.65 + i * 0.26, 0.6 - i * 0.26, 0.16 + i * 0.07, '#e9e4f2')); } },
  tractor: { wheels: [[0.42, 0.3, 0.45], 0.32], body: (p) => { p.box(0, 0.45, 0.25, 0.5, 0.42, 1, '#d8364f').box(0, 0.45, -0.45, 0.6, 0.3, 0.6, '#d8364f').box(0, 1.45, -0.4, 0.8, 0.06, 0.8, '#f7f1e6'); for (const s of [-1, 1]) p.tube(s * 0.32, 0.7, -0.7, 0.03, 0.75, D, 1, 5).tube(s * 0.32, 0.7, -0.1, 0.03, 0.75, D, 1, 5); p.tube(0.15, 0.85, 0.5, 0.04, 0.45, D, 1, 6); } },
  cannon: { wheels: [[0.36, 0.34, 0], 0.34], body: (p) => p.tube(0, 0.5, -0.4, 0.17, 1.35, '#5a4a3a', 0.72, 12, [1.35, 0, 0]).ring(0, 0.8, 0.88, 0.14, 0.04, '#5a4a3a').box(0, 0.2, -0.5, 0.2, 0.14, 1, '#6b4328', [0.15, 0, 0]).each(3, (i, t, o) => p.ball(0.7 + o * 0.16, 0.1, 0.5 + (i % 2) * 0.12, 0.1, D)) },
  rocket: { body: (p) => p.each(4, (i, t, o) => p.at(o * 0.28, 0.2, 0, 0, 1, () => p.tube(0, 0, 0, 0.025, 1.7, '#6b4328', 1, 4, [0.5, 0, 0]).tube(0, 1.05, 0.58, 0.08, 0.55, '#6d7a94', 1, 8, [0.5, 0, 0]).tube(0, 1.52, 0.85, 0.08, 0.18, '#d8364f', 0, 8, [0.5, 0, 0]))).box(0, 0.1, 0.25, 1.4, 0.1, 0.1, '#6b4328') },
};

function beastModel(name) {
  const b = BEASTS[name];
  const leg = b.legs && draw((p) => p.tube(0, -b.legs[0][1], 0, b.legs[2], b.legs[0][1] + 0.1, b.legs[1], 1.15, 8), 4);
  const wheel = b.wheels && draw((p) => { p.ring(0, 0, 0, b.wheels[1], 0.05, D, 6.283, [0, Math.PI / 2, 0]); p.each(3, (i) => p.box(0, -b.wheels[1], 0, 0.05, b.wheels[1] * 2, 0.05, '#8a5432', [0, 0, 0])); p.box(0, -0.03, -b.wheels[1], 0.05, 0.05, b.wheels[1] * 2, '#8a5432'); }, 4);
  return { ...b, body: draw(b.body, 8), leg, wheel };
}

export const isFigure = (n) => n in FOLK || n in BEASTS;
export const isBeast = (n) => n in BEASTS;

// Returns a group with step(time, walking), where walking runs from 1 (striding) to 0 (arrived).
export function figure(name, material) {
  const g = new THREE.Group();
  const add = (geometry, x = 0, y = 0, z = 0, to = g) => {
    const m = new THREE.Mesh(geometry, material);
    m.castShadow = true;
    m.position.set(x, y, z);
    to.add(m);
    return m;
  };
  const phase = Math.random() * 6;

  if (name in BEASTS) {
    const b = model(name, () => beastModel(name));
    const body = add(b.body);
    const limbs = [];
    if (b.leg) {
      const [x, y, z] = b.legs[0];
      [[1, 1, 0], [-1, 1, Math.PI], [1, -1, Math.PI], [-1, -1, 0]].forEach(([a, c, o]) => limbs.push([add(b.leg, a * x, y, c * z), o]));
    }
    const wheels = [];
    if (b.wheel) {
      const [x, y, z] = b.wheels[0];
      for (const a of [1, -1]) for (const c of z ? [1, 0, -1] : [0]) wheels.push(add(b.wheel, a * x, y, c * z));
    }
    g.step = (t, walk) => {
      const s = t * 5 + phase;
      limbs.forEach(([l, o]) => (l.rotation.x = Math.sin(s + o) * 0.5 * walk));
      wheels.forEach((w) => (w.rotation.x = walk * 9 + (name === 'train' ? t * 2 : 0)));
      body.position.y = b.float ? Math.sin(t * 1.5 + phase) * 0.05 : Math.abs(Math.sin(s)) * 0.04 * walk + Math.sin(t * 1.7 + phase) * 0.012;
      body.rotation.z = b.float ? Math.sin(t * 1.1 + phase) * 0.06 : 0;
    };
    return g;
  }

  const f = model(name, () => folkModel(name));
  const body = new THREE.Group();
  g.add(body);
  add(f.body, 0, 0, 0, body);
  const right = add(f.right, -0.29, 1.04, 0, body);
  const left = add(f.left, 0.29, 1.04, 0, body);
  const legs = [add(f.leg, 0.11, 0.62, 0), add(f.leg, -0.11, 0.62, 0)];
  const act = ACTS[f.act] ?? ACTS.stand;
  g.step = (t, walk) => {
    const s = t * 7 + phase;
    const still = 1 - walk;
    const a = act(t + phase);
    const swing = Math.sin(s) * 0.65 * walk;
    const legSwing = f.long ? 0.4 : 0.62;
    const march = (a.march ?? 0) * still;
    legs[0].rotation.x = Math.sin(s) * legSwing * walk + Math.sin(t * 5 + phase) * 0.32 * march;
    legs[1].rotation.x = -Math.sin(s) * legSwing * walk - Math.sin(t * 5 + phase) * 0.32 * march;
    right.rotation.set(-swing * 0.5 + (a.rx ?? 0) * still, 0, -0.1 + (a.rz ?? 0) * still);
    left.rotation.set(swing * 0.8 + (a.lx ?? 0) * still, 0, 0.1 + (a.lz ?? 0) * still);
    body.position.y = Math.abs(Math.sin(s)) * 0.05 * walk + (a.y ?? 0) * still;
    body.rotation.set((a.bend ?? 0) * still, (a.turn ?? 0) * still, (a.sway ?? 0) * still);
  };
  return g;
}

// Arm angles: rx and lx lift an arm forward (negative), rz and lz lift it sideways.
const sin = Math.sin;
const ACTS = {
  stand: (t) => ({ rx: -0.25, rz: -0.2, lx: -0.05, y: sin(t * 1.8) * 0.012, turn: sin(t * 0.5) * 0.16 }),
  stamp: (t) => ({ rx: -0.4, rz: -0.35 + sin(t * 4) * 0.12, y: Math.abs(sin(t * 4)) * 0.08, march: 0.8 }),
  command: (t) => ({ rx: -0.75 + sin(t * 0.9) * 0.25, rz: -0.35, lx: -0.1, lz: 0.5, turn: sin(t * 0.6) * 0.2 }),
  work: (t) => ({ bend: 0.3 + sin(t * 2.4) * 0.14, rx: -0.75 + sin(t * 2.4) * 0.4, lx: -0.7 }),
  hammer: (t) => ({ bend: 0.12, rx: -1.2 + Math.abs(sin(t * 2.8)) * 1.15 - 0.4, lx: -0.5 }),
  paint: (t) => ({ rx: -1.5 + sin(t * 2) * 0.25, rz: sin(t * 1.3) * 0.2, lx: -0.4 }),
  pray: (t) => ({ rx: -1.05, rz: 0.36, lx: -1.05, lz: -0.36, bend: 0.08 + sin(t * 0.9) * 0.05 }),
  lamp: (t) => ({ rx: -1.25 + sin(t * 2) * 0.22, rz: sin(t * 2 + 1.5) * 0.3, lx: -0.5 }),
  show: (t) => ({ rx: -0.95 + sin(t * 1.2) * 0.1, rz: 0.1, lx: -0.8, lz: sin(t * 1.4) * 0.2, turn: sin(t * 0.7) * 0.25 }),
  dance: (t) => ({ rx: -1 + sin(t * 3) * 0.8, rz: -1.5 + sin(t * 3 + 1) * 0.5, lx: -1 - sin(t * 3) * 0.8, lz: 1.5 + sin(t * 3 + 2.5) * 0.5, turn: sin(t * 1.5) * 0.9, sway: sin(t * 3) * 0.12, y: Math.abs(sin(t * 3)) * 0.07, march: 0.6 }),
  strum: (t) => ({ rx: -0.85 + sin(t * 8) * 0.09, rz: 0.3, lx: -0.9, lz: 0.25, sway: sin(t * 2) * 0.06 }),
  march: (t) => ({ rx: -0.9, lx: sin(t * 5) * 0.45, march: 1, y: Math.abs(sin(t * 5)) * 0.04 }),
  speak: (t) => ({ rx: -2.1 + sin(t * 2.2) * 0.35, rz: -0.35, lx: -0.2, lz: 0.2, turn: sin(t * 0.8) * 0.3 }),
  salute: (t) => ({ lx: -2.2, lz: -0.75, rx: -0.2, rz: -0.15, y: sin(t * 1.6) * 0.008 }),
  wave: (t) => ({ lx: -0.2, lz: 2.5 + sin(t * 5) * 0.3, rx: -0.35, sway: sin(t * 1.6) * 0.03 }),
  pick: (t) => ({ bend: 0.22, rx: -1.1 + sin(t * 4) * 0.3, lx: -1.1 - sin(t * 4) * 0.3, turn: sin(t * 0.8) * 0.2 }),
};
