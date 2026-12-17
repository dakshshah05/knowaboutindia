import { memo, useMemo } from 'react';
import { asset } from '../data/index.js';
import powersText from '../data/powers.txt?raw';
import { measure } from '../lib/geo.js';
import { useJson } from '../lib/hooks.js';
import { parsePowers } from '../lib/powers.js';

// The regions of the history map, measured once, and who held each of them in each year.
export function useRegions() {
  const r = useJson(asset('atlas/regions.json'));
  const data = useMemo(() => {
    if (!r.data) return null;
    const regions = Object.fromEntries(Object.entries(r.data).map(([id, v]) => [id, { ...v, ...measure(v.d) }]));
    return { regions, snaps: parsePowers(powersText, regions) };
  }, [r.data]);
  return { ...r, data };
}

export default memo(function RegionMap({ regions, fill, dim, onHover, onPick }) {
  return (
    <g className="regs">
      {Object.entries(regions).map(([id, r]) => (
        <path key={id} d={r.d} style={{ fill: fill(id) }} className={dim?.(id) ? 'dim' : ''} onPointerEnter={() => onHover?.(id)} onClick={() => onPick?.(id)} />
      ))}
    </g>
  );
});
