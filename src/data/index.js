import north from './history-north.txt?raw';
import south from './history-south.txt?raw';
import india from './india.txt?raw';
import scenesNorth from './scenes-north.txt?raw';
import scenesSouth from './scenes-south.txt?raw';
import stats from './stats.json';
import content from './content.json';
import map from './map.json';
import { parseHistory, parseIndia } from '../lib/history.js';
import { parseScenes } from '../lib/scenes.js';

export const HISTORY = { ...parseHistory(north), ...parseHistory(south) };
export const SCENES = { ...parseScenes(scenesNorth), ...parseScenes(scenesSouth) };
export const INDIA = parseIndia(india);
export const STATS = stats;
export const CONTENT = content;
export const MAP = map;
export const CODES = Object.keys(map).sort((a, b) => content[a].name.localeCompare(content[b].name));
export const nameOf = (code) => content[code].name;
export const asset = (path) => `${import.meta.env.BASE_URL}${path}`;

// Capital coordinates, for the weather.
export const PLACE = {
  AN: [11.67, 92.74], AP: [16.51, 80.52], AR: [27.08, 93.61], AS: [26.14, 91.79], BR: [25.59, 85.14],
  CH: [30.73, 76.78], CT: [21.25, 81.63], DD: [20.41, 72.83], DL: [28.61, 77.21], DN: [20.27, 73.02],
  GA: [15.49, 73.83], GJ: [23.22, 72.65], HP: [31.1, 77.17], HR: [30.73, 76.78], JH: [23.34, 85.31],
  JK: [34.08, 74.8], KA: [12.97, 77.59], KL: [8.52, 76.94], LA: [34.16, 77.58], LD: [10.57, 72.64], MH: [19.08, 72.88],
  ML: [25.58, 91.89], MN: [24.82, 93.94], MP: [23.26, 77.41], MZ: [23.73, 92.72], NL: [25.67, 94.11],
  OR: [20.3, 85.82], PB: [30.73, 76.78], PY: [11.94, 79.83], RJ: [26.91, 75.79], SK: [27.33, 88.61],
  TG: [17.39, 78.49], TN: [13.08, 80.27], TR: [23.83, 91.29], UP: [26.85, 80.95], UT: [30.32, 78.03],
  WB: [22.57, 88.36],
};

const ALIASES = {
  OR: 'orissa', KL: 'keralam', PY: 'pondicherry', TN: 'madras', UP: 'up united provinces', MP: 'mp',
  AP: 'ap', WB: 'wb bengal', JK: 'j&k kashmir srinagar', LA: 'leh kargil', UT: 'uttaranchal uk', KA: 'mysore', DL: 'new delhi',
  HP: 'hp', MH: 'bombay', CT: 'chattisgarh',
};

export function searchStates(text) {
  const q = text.trim().toLowerCase();
  if (!q) return [];
  const score = (c) => {
    const name = nameOf(c).toLowerCase();
    if (name.startsWith(q)) return 0;
    if (name.split(' ').some((w) => w.startsWith(q))) return 1;
    if (`${ALIASES[c] ?? ''} ${content[c].capital.toLowerCase()}`.split(' ').some((w) => w.startsWith(q))) return 2;
    return name.includes(q) ? 3 : 9;
  };
  return CODES.map((c) => [score(c), c]).filter(([s]) => s < 9).sort((a, b) => a[0] - b[0]).map(([, c]) => c);
}
