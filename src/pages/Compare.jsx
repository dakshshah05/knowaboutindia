import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Sheet, StatePick, States, Stops, n } from '../components/Atlas.jsx';
import { CONTENT, HISTORY, MAP, STATS } from '../data/index.js';
import facts from '../data/facts.json';
import { eraAt } from '../lib/history.js';
import { useTitle } from '../lib/hooks.js';
import { METRICS, areaAt, formatValue, valueAt } from '../lib/stats.js';
import { yearLabel } from '../lib/time.js';

const YEARS = [-2600, -1500, -500, -250, 100, 400, 700, 1000, 1200, 1350, 1500, 1605, 1707, 1761, 1800, 1857, 1901, 1911, 1921, 1931, 1941, 1951, 1961, 1971, 1981, 1991, 2001, 2011, 2023];

export default function Compare() {
  const [params, set] = useSearchParams();
  const a = MAP[params.get('a')] ? params.get('a') : 'KL';
  const b = MAP[params.get('b')] ? params.get('b') : 'RJ';
  const [at, setAt] = useState(YEARS.length - 1);
  const year = YEARS[at];
  const pair = useMemo(() => [a, b], [a, b]);
  const name = (c) => CONTENT[c].name;
  useTitle(`${name(a)} and ${name(b)}`);
  const put = (k, v) => set({ a, b, [k]: v }, { replace: true });
  const rows = [
    ['Area', (c) => areaAt(c, year), (v) => `${n(v)} sq km`],
    ...Object.entries(METRICS).filter(([, m]) => m.first <= year).map(([k, m]) => [m.label, (c) => valueAt(STATS, c, k, year)?.value, (v) => `${formatValue(k, v)}${['density', 'sex'].includes(k) ? ` ${m.unit}` : ''}`]),
    ...(year > 2000 ? [
      ['Income per person', (c) => facts[c].percap?.[0], (v) => `₹${n(v)} in 2024–25`],
      ['Forest and tree-covered land', (c) => facts[c].forest?.[0] && (facts[c].forest[0] / facts[c].area) * 100, (v) => `${v.toFixed(1)}%`],
      ['Members of the Lok Sabha', (c) => facts[c].mps, n],
      ['Districts', (c) => facts[c].districts, n],
    ] : []),
  ].map(([label, get, say]) => ({ label, v: pair.map(get), say })).filter((r) => r.v.some((v) => v != null));
  return (
    <section className="page wide">
      <header className="lead"><h1>{name(a)} and {name(b)}</h1></header>
      <div className="split compare">
        <div>
          <Sheet label="The two states" note="Pink is the first state, yellow the second.">
            <States fill={(c) => (c === a ? '#ff5a8d' : c === b ? 'var(--sun)' : '#39318c')} />
          </Sheet>
          <Stops items={YEARS} at={at} onChange={setAt} label="Year" text={yearLabel} pace={1600} />
        </div>
        <div className="side">
          <div className="duo">
            {['a', 'b'].map((k, i) => (
              <div key={k}>
                <StatePick value={pair[i]} all={null} onChange={(v) => put(k, v)} label={i ? 'Second state' : 'First state'} />
                <Outline code={pair[i]} other={pair[1 - i]} className={k} />
                <Era code={pair[i]} year={year} />
              </div>
            ))}
          </div>
          <button className="pill" onClick={() => set({ a: b, b: a }, { replace: true })}>Swap them</button>
          <h2>In {yearLabel(year)}</h2>
          <dl className="duel">
            {rows.map(({ label, v, say }) => {
              const top = Math.max(...v.map((x) => x ?? 0)) || 1;
              return (
                <div key={label}>
                  <dt>{label}</dt>
                  {v.map((x, i) => <dd key={i}><i className={i ? 'b' : 'a'} style={{ width: `${((x ?? 0) / top) * 100}%` }} />{x == null ? 'No figure' : say(x)}</dd>)}
                </div>
              );
            })}
          </dl>
          {year < 1901 && <p className="fine">The first census that counted every state in today’s borders is 1901, so older years show rulers only.</p>}
          {year === 2023 && <p className="fine">Population for 2023 is the official projection. Literacy and sex ratio are from 2011, and the economy is the latest published year.</p>}
          <table>
            <thead><tr><th scope="col">Today</th>{pair.map((c) => <th key={c} scope="col">{name(c)}</th>)}</tr></thead>
            <tbody>
              {[['Capital', (c) => CONTENT[c].capital], ['Official language', (c) => facts[c].official], ['Formed', (c) => facts[c].formed], ['Animal', (c) => facts[c].animal?.[0]], ['Bird', (c) => facts[c].bird?.[0]], ['Flower', (c) => facts[c].flower?.[0]], ['A dish to try', (c) => CONTENT[c].food[0]?.n]].filter(([, f]) => pair.some(f)).map(([t, f]) => <tr key={t}><th scope="row">{t}</th>{pair.map((c) => <td key={c}>{f(c) || 'None chosen'}</td>)}</tr>)}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

// Both outlines share one scale, so a small state looks small.
function Outline({ code, other, className }) {
  const size = Math.max(...[code, other].flatMap((c) => [MAP[c].b[2], MAP[c].b[3]])) * 1.06;
  const [x, y, w, h] = MAP[code].b;
  return <svg viewBox={`${x + w / 2 - size / 2} ${y + h / 2 - size / 2} ${size} ${size}`} className={`outline ${className}`} aria-hidden="true"><path d={MAP[code].d} /></svg>;
}

function Era({ code, year }) {
  const era = eraAt(HISTORY[code].eras, year);
  return <p><b>{era ? era.title : 'Before its recorded history'}</b>{era?.note ? ` ${era.note}` : ''} <Link to={`/state/${code}?year=${year}`}>See it in {yearLabel(year)}</Link></p>;
}
