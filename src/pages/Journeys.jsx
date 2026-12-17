import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Seg, Sheet, States, Stops, WIDE, poly, useTab } from '../components/Atlas.jsx';
import { asset } from '../data/index.js';
import { RAIL_YEARS, TRAINS } from '../data/trains.js';
import routesText from '../data/routes.txt?raw';
import { toMap } from '../lib/geo.js';
import { useJson, useTitle } from '../lib/hooks.js';
import { parseGroups } from '../lib/rulers.js';

const TABS = [['walks', 'Great journeys'], ['trains', 'Railways']];
const onMap = (stops) => stops.map(([lat, lon, name, text]) => ({ xy: toMap(lat, lon), name, text }));
const ROUTES = parseGroups(routesText).map(({ head: [name, years, colour, about], rows }) => ({ name, years, colour, about, stops: onMap(rows.map(([at, p, t]) => [...at.split(',').map(Number), p, t])) }));
const LINES = TRAINS.map(([name, years, about, stops]) => ({ name, years, colour: '#ffcf3a', about, stops: onMap(stops) }));

export default function Journeys() {
  const [tab, setTab] = useTab(TABS);
  const trains = tab === 'trains';
  const title = trains ? 'Ride the rails' : 'Follow the people who crossed India';
  useTitle(title);
  return (
    <section className="page wide">
      <header className="lead">
        <h1>{title}</h1>
        <Seg label="Journeys" options={TABS} value={tab} onChange={setTab} />
      </header>
      <Trip key={tab} list={trains ? LINES : ROUTES} rail={trains} />
    </section>
  );
}

// Zooms to the stops, but never so far that the map loses its shape.
function frame(stops) {
  const xs = stops.map((s) => s.xy[0]);
  const ys = stops.map((s) => s.xy[1]);
  const w = Math.max(150, (Math.max(...xs) - Math.min(...xs)) * 1.3, (Math.max(...ys) - Math.min(...ys)) * 1.3 * 1.08);
  const h = w / 1.08;
  return [(Math.max(...xs) + Math.min(...xs)) / 2 - w / 2, (Math.max(...ys) + Math.min(...ys)) / 2 - h / 2, w, h];
}

function useGlide(to) {
  const [view, set] = useState(to);
  const now = useRef(to);
  const key = to.join();
  useEffect(() => {
    const from = now.current;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return void set((now.current = to));
    const t0 = performance.now();
    let id = 0;
    const step = (t) => {
      const k = Math.min(1, Math.max(0, (t - t0) / 900));
      const e = k * k * (3 - 2 * k);
      set((now.current = from.map((v, i) => v + (to[i] - v) * e)));
      if (k < 1) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return view;
}

function Trip({ list, rail }) {
  const net = useJson(asset('atlas/rail.json'));
  const [i, setI] = useState(0);
  const [at, setAt] = useState(0);
  const trip = list[i];
  const { stops } = trip;
  const view = useGlide(useMemo(() => frame(stops), [stops]));
  const s = view[2] / WIDE[2]; // keeps dots and letters the same size at any zoom
  const here = stops[at];
  const pick = (k) => { setI(k); setAt(0); };
  const move = useCallback((v) => setAt(v), []);
  return (
    <>
      <div className="split">
        <div>
          <Sheet view={view} label={trip.name} note={<><b>{here.name}</b>{here.text}</>}>
            <States />
            {rail && net.data && <path className="rails" d={net.data.map(poly).join('')} style={{ strokeWidth: 1.1 * s }} />}
            <g className="route" style={{ '--c': trip.colour }}>
              <path d={poly(stops.flatMap((p) => p.xy))} style={{ strokeWidth: 2 * s, opacity: 0.35 }} />
              <path d={poly(stops.slice(0, at + 1).flatMap((p) => p.xy))} style={{ strokeWidth: 5 * s }} />
              {stops.map((p, k) => (
                <g key={p.name + k} className={k === at ? 'now' : k < at ? 'past' : ''} onClick={() => setAt(k)}>
                  <circle cx={p.xy[0]} cy={p.xy[1]} r={(k === at ? 10 : 6) * s} style={{ strokeWidth: 2 * s }} />
                  {(k === at || stops.length < 13) && <text x={p.xy[0] + 12 * s} y={p.xy[1] + 5 * s} style={{ fontSize: (k === at ? 20 : 15) * s, strokeWidth: 4 * s }}>{p.name}</text>}
                </g>
              ))}
            </g>
          </Sheet>
          <Stops key={trip.name} items={stops} at={at} onChange={move} label="Stop" text={(p) => `${stops.indexOf(p) + 1} of ${stops.length}`} pace={1900} autoplay />
        </div>
        <div className="side">
          <h2>{trip.name}</h2>
          <p><b>{rail && /^\d{4}$/.test(trip.years) ? `Since ${trip.years}` : trip.years}.</b> {trip.about}</p>
          <div className="keys">{list.map((t, k) => <button key={t.name} aria-pressed={k === i} onClick={() => pick(k)}><i style={{ background: t.colour }} />{t.name}</button>)}</div>
          {rail ? (
            <><h2>How the network grew</h2><ol className="line">{RAIL_YEARS.map(([y, t]) => <li key={y}><b>{y}</b> {t}</li>)}</ol></>
          ) : (
            <ol className="line">{stops.map((p, k) => <li key={p.name + k}><button className="stop" aria-current={k === at ? 'step' : undefined} onClick={() => setAt(k)}><b>{p.name}</b> {p.text}</button></li>)}</ol>
          )}
        </div>
      </div>
      <p className="fine">{rail ? 'The thin web is today’s main lines, from Natural Earth. The bright line joins the main stops and isn’t the exact track.' : 'Lines join the known stops. The exact paths between them are mostly lost.'}</p>
    </>
  );
}
