import { useMemo } from 'react';
import { MAP, asset } from '../data/index.js';
import { toMap } from './geo.js';
import { useJson } from './hooks.js';
import { yearLabel } from './time.js';

const VERB = { founded: 'Founded', opened: 'Opened', began: 'Began', born: 'Born', '': '' };

// Some entries carry coordinates from another state, so those get no marker.
const inside = (code, lon, lat) => {
  const [x, y, w, h] = MAP[code].b;
  const [a, b] = toMap(lat, lon);
  return a > x && a < x + w && b > y && b < y + h;
};

// Dated facts from Wikidata for one state. Loaded only when a state is opened.
export function useArchive(code) {
  const { data, error, retry } = useJson(asset(`archive/${code}.json`));
  const rows = useMemo(
    () => data?.map(([year, precision, verb, kind, title, about, fame, lon, lat], i) => ({
      id: i, year, kind, title, about, fame, verb: VERB[verb], at: lon != null && inside(code, lon, lat) ? [lon, lat] : null,
      when: precision <= 7 ? `about ${yearLabel(year)}` : precision === 8 ? `${yearLabel(year)}s` : yearLabel(year),
    })),
    [data, code],
  );
  return { rows, error, retry };
}
export const wikiUrl = (title) => `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;
