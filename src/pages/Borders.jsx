import { useCallback, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Sheet, Stops, WIDE, Wait } from '../components/Atlas.jsx';
import RegionMap, { useRegions } from '../components/RegionMap.jsx';
import { MAP, nameOf } from '../data/index.js';
import { useTitle } from '../lib/hooks.js';
import { holders, hueOf } from '../lib/powers.js';
import { yearLabel } from '../lib/time.js';

const NONE = '#4a4390';

export default function Borders() {
  const r = useRegions();
  if (!r.data) return <section className="page"><h1>Who held India, year by year</h1><Wait r={r} what="The map" /></section>;
  return <Map {...r.data} />;
}

function Map({ regions, snaps }) {
  const [params, setParams] = useSearchParams();
  const years = snaps.map((s) => s.year);
  const asked = Number(params.get('year'));
  const at = asked ? Math.max(0, years.findLastIndex((y) => y <= asked)) : 0;
  const snap = snaps[at];
  useTitle(`India in ${yearLabel(snap.year)}`);
  const [hover, setHover] = useState(null);
  const [power, setPower] = useState(null);
  const held = useMemo(() => holders(snap), [snap]);
  const area = (ids) => ids.reduce((a, id) => a + regions[id].area, 0);
  const total = useMemo(() => Object.values(regions).reduce((a, r) => a + r.area, 0), [regions]);
  const chosen = held.some(([p]) => p === power) ? power : null;

  const go = useCallback((i) => { setHover(null); setParams({ year: years[i] }, { replace: true }); }, [setParams, snaps]); // eslint-disable-line react-hooks/exhaustive-deps
  const fill = useCallback((id) => (snap.by[id] ? hueOf(snap.by[id]) : NONE), [snap]);
  const dim = useCallback((id) => chosen && snap.by[id] !== chosen, [snap, chosen]);
  const pick = useCallback((id) => setPower((p) => (p === snap.by[id] ? null : snap.by[id] ?? null)), [snap]);

  const list = held.map(([p, ids]) => [p, ids, area(ids)]).sort((a, b) => b[2] - a[2]);
  // Names sit on the region nearest the middle of what each power held.
  const names = list.filter(([, , a]) => a > total * 0.012).slice(0, 14).map(([p, ids, a]) => {
    const cx = ids.reduce((s, id) => s + regions[id].cx * regions[id].area, 0) / a;
    const cy = ids.reduce((s, id) => s + regions[id].cy * regions[id].area, 0) / a;
    const near = ids.reduce((b, id) => (Math.hypot(regions[id].cx - cx, regions[id].cy - cy) < Math.hypot(regions[b].cx - cx, regions[b].cy - cy) ? id : b));
    return [p, regions[near].cx, regions[near].cy, Math.min(21, 8 + Math.sqrt(a) / 17)];
  });
  const on = hover && regions[hover];
  const was = hover && snap.by[hover];

  return (
    <section className="page wide">
      <header className="lead">
        <h1>Who held India, year by year</h1>
        <p>From the Indus cities to the states of today, in {snaps.length} maps. Press play and watch the borders move.</p>
      </header>
      <div className="split">
        <div>
          <Sheet
            view={WIDE}
            label={`Map of who ruled in ${yearLabel(snap.year)}`}
            onLeave={() => setHover(null)}
            note={on ? <><b>{was ?? 'Smaller local powers'}</b> {on.s ? `In ${nameOf(on.s)} today` : 'Outside India today'}</> : 'Point at a region, or tap it, to see who held it.'}
          >
            <RegionMap regions={regions} fill={fill} dim={dim} onHover={setHover} onPick={pick} />
            <g className="sts-lines" aria-hidden="true">{Object.entries(MAP).map(([c, m]) => <path key={c} d={m.d} />)}</g>
            <g className="names" aria-hidden="true">
              {names.map(([p, x, y, s]) => <Label key={p} text={p} x={x} y={y} size={s} faded={chosen && p !== chosen} />)}
            </g>
          </Sheet>
          <Stops items={years} at={at} onChange={go} label="Year of the map" text={yearLabel} pace={2400} />
        </div>
        <div className="side">
          <p className="big-year">{yearLabel(snap.year)}</p>
          <h2>{snap.title}</h2>
          <p>{snap.note}</p>
          <ul className="keys">
            {list.map(([p, , a]) => (
              <li key={p}>
                <button aria-pressed={p === chosen} onClick={() => setPower(p === chosen ? null : p)}>
                  <i style={{ background: hueOf(p) }} />{p}
                  <small>{a / total < 0.01 ? 'under 1%' : `${Math.round((a / total) * 100)}%`}</small>
                </button>
              </li>
            ))}
          </ul>
          {on?.s && <p><Link to={`/state/${on.s}?year=${Math.min(snap.year, 2026)}`}>Open {nameOf(on.s)} in {yearLabel(snap.year)}</Link></p>}
          <p className="fine">
            Percentages are shares of the map drawn here. Borders follow the edges of today’s districts, so they are close, never exact,
            and old empires had no sharp edges. Before 1947 the outline of today’s states is only there to help you find your place.
          </p>
        </div>
      </div>
    </section>
  );
}

// Long names break into two lines.
function Label({ text, x, y, size, faded }) {
  const words = text.split(' ');
  const cut = text.length > 13 && words.length > 1 ? Math.ceil(words.length / 2) : words.length;
  const lines = [words.slice(0, cut).join(' '), words.slice(cut).join(' ')].filter(Boolean);
  return (
    <text x={x} y={y - (lines.length - 1) * size * 0.45} fontSize={size} className={faded ? 'dim' : ''}>
      {lines.map((l, i) => <tspan key={l} x={x} dy={i ? size * 0.95 : 0}>{l}</tspan>)}
    </text>
  );
}
