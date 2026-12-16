import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { KINDS } from '../lib/history.js';
import { wikiUrl } from '../lib/archive.js';
import { yearLabel } from '../lib/time.js';

const PAGE = 60;
const AGES = [['All time', -9999, 9999], ['Before 1200', -9999, 1199], ['1200 to 1756', 1200, 1756], ['1757 to 1946', 1757, 1946], ['1947 to 1999', 1947, 1999], ['Since 2000', 2000, 9999]];

// Everything dated: the events on the wheel, plus the crawled entries.
export default function Archive({ events, rows, error, retry, onFly }) {
  const [kind, setKind] = useState(null);
  const [age, setAge] = useState(0);
  const [text, setText] = useState('');
  const [famous, setFamous] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const q = useDeferredValue(text.trim().toLowerCase());
  const all = useMemo(
    () => [
      ...events.map((e, i) => ({ id: `e${i}`, year: e.year, when: yearLabel(e.year), kind: e.kind, title: e.title, about: e.text, fame: 999, own: true })),
      ...(rows ?? []),
    ].sort((a, b) => a.year - b.year || b.fame - a.fame),
    [events, rows],
  );
  const list = useMemo(() => {
    const [, lo, hi] = AGES[age];
    const l = all.filter((e) => e.year >= lo && e.year <= hi && (!kind || e.kind === kind) && (!q || `${e.title} ${e.about} ${e.when}`.toLowerCase().includes(q)));
    return famous ? [...l].sort((a, b) => b.fame - a.fame) : l;
  }, [all, kind, age, q, famous]);
  useEffect(() => setShown(PAGE), [kind, age, q, famous]);

  return (
    <section className="archive" aria-labelledby="ar-h">
      <h2 id="ar-h">The archive, {all.length.toLocaleString('en-IN')} dated entries</h2>
      <div className="archive-bar">
        <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Search forts, battles, people, years" aria-label="Search the archive" />
        <select value={age} onChange={(e) => setAge(+e.target.value)} aria-label="Period">
          {AGES.map(([t], i) => <option key={t} value={i}>{t}</option>)}
        </select>
        <select value={famous ? 1 : 0} onChange={(e) => setFamous(e.target.value === '1')} aria-label="Order">
          <option value={0}>Oldest first</option>
          <option value={1}>Best known first</option>
        </select>
      </div>
      <div className="filters" role="group" aria-label="Show only">
        <button aria-pressed={!kind} onClick={() => setKind(null)}>Everything</button>
        {Object.entries(KINDS).map(([k, label]) => (
          <button key={k} className={`k-${k}`} aria-pressed={kind === k} onClick={() => setKind(kind === k ? null : k)}><i /> {label}</button>
        ))}
      </div>
      {error && <p>The crawled entries didn’t load. <button className="link" onClick={retry}>Try again</button></p>}
      <p className="fine" aria-live="polite">{list.length ? `${list.length.toLocaleString('en-IN')} match` : 'Nothing matches. Try a shorter word or another period.'}</p>
      <ol className="archive-list">
        {list.slice(0, shown).map((e) => (
          <li key={e.id} className={`k-${e.kind} ${e.own ? 'own' : ''}`}>
            <button className="archive-year" onClick={() => onFly(e.year)} title={`Fly to ${yearLabel(e.year)}`}>{e.when}</button>
            <div>
              <b>{e.own ? e.title : <a href={wikiUrl(e.title)} target="_blank" rel="noreferrer">{e.title}</a>}</b>
              <span>{[e.verb, e.about].filter(Boolean).join('. ')}</span>
            </div>
          </li>
        ))}
      </ol>
      {list.length > shown && <button className="pill solid" onClick={() => setShown(shown + PAGE * 2)}>Show {Math.min(PAGE * 2, list.length - shown)} more</button>}
      <p className="fine">Linked entries come from <a href="https://www.wikidata.org/">Wikidata</a> and open on Wikipedia. Volunteers keep those dates, so check them before relying on one.</p>
    </section>
  );
}
