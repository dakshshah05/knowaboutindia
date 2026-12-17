import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { INDIA, More, Sheet, States, Wait, n } from './Atlas.jsx';
import { MAP, asset, nameOf } from '../data/index.js';
import { useJson } from '../lib/hooks.js';
import { yearLabel } from '../lib/time.js';

const HIGH = new Set(['peak', 'pass', 'hill', 'glacier']);
const plain = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function frame(code) {
  if (!code) return INDIA;
  const [x, y, w, h] = MAP[code].b;
  const W = Math.max(w * 1.12, (h * 1.12) / 1.05, 6);
  return [x + w / 2 - W / 2, y + h / 2 - (W * 1.05) / 2, W, W * 1.05];
}

// One state's towns, forts, rivers, stations and villages, or the best known places of all India.
export default function Finder({ code = null, start = '' }) {
  const top = useJson(asset('atlas/top.json'));
  const local = useJson(asset(code ? `atlas/places/${code}.json` : 'atlas/top.json'));
  const areas = useJson(asset(code ? `atlas/districts/${code}.json` : 'atlas/top.json'));
  const [villages, setVillages] = useState(null);
  const [kind, setKind] = useState(start);
  const [text, setText] = useState('');
  const [sel, setSel] = useState(null);
  const [over, setOver] = useState(null);
  const q = plain(useDeferredValue(text.trim()));
  const kinds = top.data?.kinds;

  useEffect(() => { setSel(null); setOver(null); setVillages(null); }, [code]);
  useEffect(() => {
    if (kind !== 'village' || !code || villages) return undefined;
    const stop = new AbortController();
    fetch(asset(`atlas/villages/${code}.json`), { signal: stop.signal })
      .then((r) => (r.ok ? r.json() : []))
      .then((v) => setVillages(v.map(([name, x, y], i) => ({ id: `v${i}`, kind: 'village', name, text: 'Village', x, y, key: plain(name) }))))
      .catch(() => {});
    return () => stop.abort();
  }, [kind, code, villages]);

  const all = useMemo(() => {
    if (!kinds || !local.data || (code ? !Array.isArray(local.data) : Array.isArray(local.data))) return null;
    const make = ([k, name, d, x, y, , id, extra], c, i) => ({ id: `${id}${c}${i}`, q: id, c, kind: kinds[k][0], label: kinds[k][1], name, text: d, x, y, extra, key: plain(`${name} ${d}`), fame: 0 });
    if (code) return local.data.map((r, i) => make(r, code, i));
    return Object.values(local.data.top).flat().sort((a, b) => b[6] - a[6]).map(([c, ...r], i) => make(r, c, i));
  }, [kinds, local.data, code]);
  const count = useMemo(() => {
    const t = {};
    for (const p of all ?? []) t[p.kind] = (t[p.kind] ?? 0) + 1;
    return t;
  }, [all]);
  const list = useMemo(() => (kind === 'village' ? villages ?? [] : all ?? []).filter((p) => (!kind || p.kind === kind) && (!q || p.key.includes(q))), [all, villages, kind, q]);
  const view = frame(code);
  const s = view[2] / 636;
  const dots = useMemo(() => list.map((p) => `M${p.x} ${p.y}h0`).join(''), [list]);

  if (!all) return <Wait r={local.error ? local : top} what="The list of places" />;
  const nearest = (e) => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(e.currentTarget.getScreenCTM().inverse());
    let best = null;
    let d = (18 * s) ** 2;
    for (const t of list) {
      const v = (t.x - p.x) ** 2 + (t.y - p.y) ** 2;
      if (v < d) [best, d] = [t, v];
    }
    setSel(best);
  };
  const about = (p) => [p.text || p.label, p.extra && (HIGH.has(p.kind) ? `${n(p.extra)} metres high` : `Since ${yearLabel(p.extra)}`)].filter(Boolean).join('. ');
  const label = kind === 'village' ? 'Villages' : kinds.find(([k]) => k === kind)?.[1];
  const district = areas.data && Array.isArray(areas.data) ? areas.data : [];

  return (
    <div className="split finder">
      <Sheet
        view={view}
        label={code ? `Places in ${nameOf(code)}` : 'Places in India'}
        note={sel ? <><b>{sel.name}</b>{about(sel)}{sel.c && !code ? `, ${nameOf(sel.c)}` : ''}</> : over ? <><b>{over[0]}</b>{[over[1] && `Headquarters: ${over[1]}`, over[2] && `${n(over[2])} people`, over[3] && `${n(over[3])} sq km`].filter(Boolean).join('. ')}</> : code ? 'Point at a district, or click near a dot.' : 'Click near a dot to see what is there.'}
      >
        {code ? (
          <g className="sts dist">{district.length ? district.map((d) => <path key={d[0]} d={d[4]} style={{ strokeWidth: 1.2 * s }} onPointerEnter={() => setOver(d)} />) : <path d={MAP[code].d} />}</g>
        ) : <States />}
        <path className="crowd" d={dots} style={{ strokeWidth: (list.length > 1500 ? 2.6 : 4.6) * s }} />
        {sel && <circle className="found" cx={sel.x} cy={sel.y} r={8 * s} style={{ strokeWidth: 2.4 * s }} />}
        <ClickPlane onClick={nearest} />
      </Sheet>
      <div className="side">
        <input className="find" type="search" value={text} onChange={(e) => { setText(e.target.value); setSel(null); }} placeholder={code ? `Search ${nameOf(code)}` : 'Search India'} aria-label="Search places" />
        <select value={kind} onChange={(e) => { setKind(e.target.value); setSel(null); }} aria-label="Kind of place">
          <option value="">Every kind of place</option>
          {kinds.filter(([k]) => count[k]).map(([k, t, total]) => <option key={k} value={k}>{t} ({n(code ? count[k] : total)})</option>)}
          {code && <option value="village">Village</option>}
        </select>
        <p className="fine" aria-live="polite">{kind === 'village' && !villages ? 'Loading the villages…' : `${n(list.length)} ${kind ? `on the map: ${label.toLowerCase()}` : 'places on the map'}`}{!code && !q && '. These are the best known. Pick a state for the full list.'}</p>
        <More items={list} page={12} className="plain">
          {(p) => (
            <li key={p.id}>
              <button aria-pressed={p === sel} onClick={() => setSel(p === sel ? null : p)}><b>{p.name}</b>{about(p)}{!code && p.c ? `. ${nameOf(p.c)}` : ''}</button>
              {p === sel && p.q && <a href={`https://www.wikidata.org/wiki/Special:GoToLinkedPage/enwiki/Q${p.q}`} target="_blank" rel="noreferrer">Read about {p.name} on Wikipedia</a>}
            </li>
          )}
        </More>
      </div>
    </div>
  );
}

// Catches clicks between the dots. Districts stay hoverable, because it only listens on the whole map.
function ClickPlane({ onClick }) {
  const [el, setEl] = useState(null);
  useEffect(() => {
    const svg = el?.ownerSVGElement;
    if (!svg) return undefined;
    svg.addEventListener('click', onClick);
    return () => svg.removeEventListener('click', onClick);
  }, [el, onClick]);
  return <g ref={setEl} />;
}
