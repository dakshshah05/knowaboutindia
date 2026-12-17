import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { More, Seg, Sheet, States, Stops, Wait, n, poly, useTab } from '../components/Atlas.jsx';
import { CODES, MAP, asset, nameOf } from '../data/index.js';
import facts from '../data/facts.json';
import { DRIFT, FLIGHTS, PEAKS } from '../data/flights.js';
import landText from '../data/land.txt?raw';
import terrain from '../data/terrain.json';
import { useJson, useTheme, useTitle } from '../lib/hooks.js';
import { mapToLatLon, toMap } from '../lib/geo.js';
import { parseRows } from '../lib/rulers.js';

const TABS = [['relief', 'India in 3D'], ['rain', 'The monsoon'], ['wild', 'Wild places'], ['risk', 'Earthquakes and cyclones'], ['soil', 'Soils, crops and minerals'], ['drift', 'Deep time']];
const TITLE = { relief: 'Fly over India', rain: 'Follow the rain', wild: 'Where the wild things live', risk: 'Where the ground shakes and the storms land', soil: 'What the ground gives', drift: 'How India got here' };

export default function Land() {
  const [tab, setTab] = useTab(TABS);
  useTitle(TITLE[tab]);
  return (
    <section className="page wide">
      <header className="lead">
        <h1>{TITLE[tab]}</h1>
        <Seg label="Land" options={TABS} value={tab} onChange={setTab} />
      </header>
      {{ relief: <Relief />, rain: <Rain />, wild: <Wild />, risk: <Risk />, soil: <Soil />, drift: <Drift /> }[tab]}
    </section>
  );
}

/* 3D */
const b = CODES.map((c) => MAP[c].b);
const [X0, Y0] = [Math.min(...b.map((v) => v[0])), Math.min(...b.map((v) => v[1]))];
const COUNTRY = { b: [X0, Y0, Math.max(...b.map((v) => v[0] + v[2])) - X0, Math.max(...b.map((v) => v[1] + v[3])) - Y0], d: CODES.map((c) => MAP[c].d).join('') };
const INDIAN = new Set(['Ganga', 'Yamuna', 'Brahmaputra', 'Siang', 'Lohit', 'Indus', 'Jhelum', 'Chenab', 'Ravi', 'Beas', 'Sutlej', 'Godavari', 'Krishna', 'Mahanadi', 'Narmada', 'Tapi', 'Kaveri', 'Kollidam', 'Chambal', 'Ghaghara', 'Gandak', 'Kosi', 'Son', 'Betwa', 'Bhima', 'Teesta', 'Manas', 'Mahi', 'Penner', 'Brahmani', 'Sankh', 'Tungabhadra', 'Wainganga', 'Indravati', 'Banas', 'Tel', 'Palar', 'Barak', 'Parbati']);

function Relief() {
  const r = useJson(asset('atlas/rivers.json'));
  const canvas = useRef(null);
  const view = useRef(null);
  const [theme] = useTheme();
  const [state, setState] = useState('wait');
  const [trip, setTrip] = useState(null);
  const [stop, setStop] = useState(null);
  useEffect(() => {
    if (!r.data) return undefined;
    let gone = false;
    const el = canvas.current;
    const fit = () => view.current?.size(el.clientWidth, el.clientHeight);
    const box = new ResizeObserver(fit);
    const watch = new IntersectionObserver(([e]) => view.current?.run(e.isIntersecting));
    (async () => {
      try {
        const { createCountry } = await import('../three/country.js');
        const v = await createCountry(el, {
          map: COUNTRY, top: terrain.IN, terrain: asset('terrain/IN.png'), peaks: PEAKS, onStop: setStop,
          rivers: r.data.filter(([name]) => INDIAN.has(name)).flatMap(([, , lines]) => lines),
          calm: matchMedia('(prefers-reduced-motion: reduce)').matches, night: document.documentElement.dataset.theme === 'night',
        });
        if (gone) return v.dispose();
        view.current = v;
        fit();
        v.run(true);
        box.observe(el);
        watch.observe(el);
        setState('ready');
      } catch (e) {
        console.error(e);
        if (!gone) setState('failed');
      }
    })();
    return () => { gone = true; box.disconnect(); watch.disconnect(); view.current?.dispose(); view.current = null; };
  }, [r.data]);
  useEffect(() => view.current?.night(theme === 'night'), [theme]);
  const start = (i) => {
    setTrip(i);
    setStop(null);
    view.current?.fly(i == null ? null : FLIGHTS[i][2]);
    if (i != null) canvas.current.scrollIntoView({ block: 'center', behavior: 'smooth' });
  };
  const now = trip != null && stop != null ? FLIGHTS[trip][2][stop] : null;
  return (
    <>
      <div className="sheet relief">
        <canvas ref={canvas} role="img" aria-label="India in relief, with its rivers" />
        {state !== 'ready' && <p className="model-note">{state === 'failed' || r.error ? 'This browser can’t draw 3D. Turn on hardware acceleration in its settings, then reload.' : 'Raising the mountains…'}</p>}
        {now ? <p className="caption" aria-live="polite"><b>{now[2]}</b>{now[3]}</p> : state === 'ready' && <p className="caption"><b>India</b>Drag to turn it, or pick a flight below.</p>}
        {state === 'ready' && trip == null && (
          <div className="model-ctl">
            {[['Turn left', 'M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3', (v) => v.turn(-0.5)], ['Turn right', 'm15 14 5-5-5-5m5 5H10a6 6 0 0 0 0 12h3', (v) => v.turn(0.5)], ['Zoom in', 'M12 5v14M5 12h14', (v) => v.zoom(0.8)], ['Zoom out', 'M5 12h14', (v) => v.zoom(1.25)]].map(([t, d, f]) => (
              <button key={t} aria-label={t} title={t} onClick={() => f(view.current)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg></button>
            ))}
          </div>
        )}
      </div>
      {trip != null && (
        <div className="hops">
          {FLIGHTS[trip][2].map((s, i) => <button key={s[2]} aria-current={i === stop ? 'step' : undefined} onClick={() => view.current?.jump(i)}>{s[2]}</button>)}
          <button className="pill" onClick={() => start(null)}>Back to all of India</button>
        </div>
      )}
      <div className="flights">
        {FLIGHTS.map(([t, d], i) => <button key={t} aria-pressed={i === trip} disabled={state !== 'ready'} onClick={() => start(i)}><b>{t}</b>{d}</button>)}
      </div>
      <p className="fine">Real elevation from the open Terrain Tiles dataset, with heights exaggerated. Rivers from Natural Earth. The outline follows the Survey of India, so it includes land held by Pakistan and China.</p>
    </>
  );
}

/* Rain */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WET = [[0, [74, 62, 122]], [10, [121, 104, 150]], [40, [216, 190, 140]], [100, [116, 196, 160]], [200, [44, 160, 190]], [400, [40, 110, 220]], [800, [120, 70, 220]], [1600, [240, 90, 190]]];
const wet = (v) => {
  const i = Math.max(1, WET.findIndex(([m]) => m >= v));
  if (v >= 1600) return WET.at(-1)[1];
  const [[a, p], [c, q]] = [WET[i - 1], WET[i]];
  return p.map((x, k) => x + ((q[k] - x) * (v - a)) / (c - a));
};
const ONSET = [['1 Jun', 'Thiruvananthapuram', 8.52, 76.94], ['4 Jun', 'Chennai', 13.08, 80.27], ['8 Jun', 'Hyderabad', 17.39, 78.49], ['10 Jun', 'Pune', 18.52, 73.86], ['11 Jun', 'Mumbai', 19.08, 72.88], ['11 Jun', 'Kolkata', 22.57, 88.36], ['15 Jun', 'Nagpur', 21.15, 79.09], ['16 Jun', 'Raipur', 21.25, 81.63], ['21 Jun', 'Ahmedabad', 23.02, 72.57], ['27 Jun', 'Delhi', 28.61, 77.21], ['8 Jul', 'Far north-west', 27.0, 70.6]];
const MOOD = [
  'Dry and cool. A little rain comes to Punjab and Kashmir from storms born over the Mediterranean.', 'Wheat ripens on that winter rain.', 'The land heats up. Dust storms start in the north.',
  'Mango showers in Kerala, and violent evening storms in Bengal called Kalbaishakhi.', 'The hottest month in the north, near 45°. The sea waits.', 'The monsoon reaches Kerala around 1 June and races up both coasts.',
  'It covers the whole country by about 8 July. Mawsynram and Cherrapunji are the wettest places on Earth.', 'Still pouring. The Ganga and Brahmaputra flood.', 'It starts to leave Rajasthan in the middle of the month.',
  'The winds turn. Tamil Nadu’s own rainy season begins.', 'Cyclone season in the Bay of Bengal.', 'Rain only in the far south. Snow in the mountains.',
];

function Rain() {
  const r = useJson(asset('atlas/rain.json'));
  const [m, setM] = useState(5);
  const [at, setAt] = useState(null);
  const pictures = useMemo(() => {
    if (!r.data) return null;
    const { lat, lon, mm } = r.data;
    const [W, H] = [212, 243]; // a third of the map's size
    const cells = new Float32Array(W * H * 2);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const [la, lo] = mapToLatLon(-12 + i * 3, -16 + j * 3);
      cells[(j * W + i) * 2] = Math.min(lat.length - 1.001, Math.max(0, (la - lat[0]) / (lat[1] - lat[0])));
      cells[(j * W + i) * 2 + 1] = Math.min(lon.length - 1.001, Math.max(0, (lo - lon[0]) / (lon[1] - lon[0])));
    }
    const c = document.createElement('canvas');
    [c.width, c.height] = [W, H];
    const g = c.getContext('2d');
    return mm.map((v) => {
      const img = g.createImageData(W, H);
      for (let k = 0; k < W * H; k++) {
        const [u, w] = [cells[k * 2], cells[k * 2 + 1]];
        const [a, o] = [Math.floor(u), Math.floor(w)];
        const p = a * lon.length + o;
        const val = (v[p] * (1 - w + o) + v[p + 1] * (w - o)) * (1 - u + a) + (v[p + lon.length] * (1 - w + o) + v[p + lon.length + 1] * (w - o)) * (u - a);
        const [R, G, B] = wet(val);
        img.data.set([R, G, B, 255], k * 4);
      }
      g.putImageData(img, 0, 0);
      return c.toDataURL();
    });
  }, [r.data]);
  const point = (e) => {
    const s = e.currentTarget.ownerSVGElement;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(s.getScreenCTM().inverse());
    const [la, lo] = mapToLatLon(p.x, p.y);
    const { lat, lon } = r.data;
    const near = (l, v) => l.reduce((best, x, i) => (Math.abs(x - v) < Math.abs(l[best] - v) ? i : best), 0);
    setAt([near(lat, la) * lon.length + near(lon, lo), CODES.find((c) => document.elementsFromPoint(e.clientX, e.clientY).some((x) => x.dataset?.code === c))]);
  };
  if (!pictures) return <Wait r={r} what="The rain map" />;
  const year = at && r.data.mm.map((v) => v[at[0]]);
  return (
    <>
      <div className="split">
        <div>
          <Sheet label={`Rain in ${MONTHS[m]}`} onLeave={() => setAt(null)} note={at ? <><b>{n(year[m])} mm in {MONTHS[m]}</b>{at[1] ? `${nameOf(at[1])}, ` : ''}{n(year.reduce((a, v) => a + v, 0))} mm in a year here</> : 'Point anywhere to read the rain.'}>
            <defs><clipPath id="land">{CODES.map((c) => <path key={c} d={MAP[c].d} />)}</clipPath></defs>
            <g clipPath="url(#land)">
              {pictures.map((p, i) => <image key={i} href={p} x={-12} y={-16} width={636} height={729} className="rain" style={{ opacity: i === m ? 1 : 0 }} preserveAspectRatio="none" />)}
            </g>
            <g className="sts-lines">{CODES.map((c) => <path key={c} d={MAP[c].d} />)}</g>
            {CODES.map((c) => <path key={c} data-code={c} d={MAP[c].d} fill="transparent" onPointerMove={point} />)}
            {(m === 5 || m === 6) && ONSET.filter(([d]) => d.endsWith(m === 5 ? 'Jun' : '')).map(([d, t, la, lo]) => {
              const [x, y] = toMap(la, lo);
              return <g key={t} className="front"><circle cx={x} cy={y} r="4" /><text x={x + 7} y={y + 4}>{d}</text></g>;
            })}
          </Sheet>
          <Stops items={MONTHS} at={m} onChange={setM} label="Month" pace={1300} autoplay />
        </div>
        <div className="side">
          <p className="big-year">{MONTHS[m]}</p>
          <p>{MOOD[m]}</p>
          <ul className="scale" aria-label="Rain in a month">{WET.map(([v, c]) => <li key={v}><i style={{ background: `rgb(${c.join(' ')})` }} />{v}</li>)}</ul>
          <p className="fine">Millimetres in a month, averaged over many years.</p>
          <h2>When it usually arrives</h2>
          <ol className="dates">{ONSET.map(([d, t]) => <li key={t}><b>{d}</b>{t}</li>)}</ol>
          <p className="fine">Normal dates set by the India Meteorological Department in 2020. Each year differs by a week or so.</p>
        </div>
      </div>
      <RainYears />
      <p className="fine">Monthly rain from NASA POWER, on a grid of about 50 km, which flattens the wettest hills. Mawsynram really gets nearly 12,000 mm a year. Yearly rain from India Meteorological Department records of 36 regions, 1901 to 2015.</p>
    </>
  );
}

function RainYears() {
  const r = useJson(asset('atlas/rainyears.json'));
  const [area, setArea] = useState('Kerala');
  const [at, setAt] = useState(null);
  if (!r.data) return <Wait r={r} what="The yearly record" />;
  const v = r.data[area][1];
  const got = v.filter((x) => x != null);
  const mean = got.reduce((a, x) => a + x, 0) / got.length;
  const top = Math.max(...got);
  const y = (i) => 1901 + i;
  const [low, high] = [v.indexOf(Math.min(...got)), v.indexOf(top)];
  const i = at ?? high;
  return (
    <section className="rain-years">
      <h2>Good years and bad years</h2>
      <select value={area} onChange={(e) => setArea(e.target.value)} aria-label="Region">{Object.keys(r.data).map((a) => <option key={a}>{a}</option>)}</select>
      <svg viewBox="0 0 1150 210" className="rain-bars" role="img" aria-label={`Yearly rain in ${area}`} onPointerLeave={() => setAt(null)}>
        {v.map((x, k) => x != null && <rect key={k} x={k * 10} width="8.4" y={200 - (x / top) * 190} height={(x / top) * 190} className={k === i ? 'on' : x < mean * 0.8 ? 'dry' : ''} />)}
        {v.map((x, k) => <rect key={`h${k}`} x={k * 10} width="10" y="0" height="200" fill="transparent" onPointerEnter={() => setAt(k)} />)}
        <line x1="0" x2="1150" y1={200 - (mean / top) * 190} y2={200 - (mean / top) * 190} />
      </svg>
      <p><b>{y(i)}: {v[i] == null ? 'no record' : `${n(v[i])} mm`}</b>{v[i] != null && `, ${Math.abs(Math.round((v[i] / mean - 1) * 100))}% ${v[i] >= mean ? 'above' : 'below'} the average of ${n(mean)} mm.`} Wettest {y(high)}, driest {y(low)}. Pink years had a fifth less rain than usual.</p>
    </section>
  );
}

/* Wild places */
const WILD = [['tiger', 'Tiger reserves'], ['ramsar', 'Wetlands'], ['biosphere', 'Biosphere reserves'], ['park', 'National parks'], ['sanctuaries', 'Sanctuaries'], ['forest', 'Forest cover'], ['animals', 'State animals']];
function Wild() {
  const w = useJson(asset('atlas/wild.json'));
  const t = useJson(asset('atlas/top.json'));
  const [kind, setKind] = useState('tiger');
  const [sel, setSel] = useState(null);
  const [text, setText] = useState('');
  const q = useDeferredValue(text.trim().toLowerCase());
  const list = useMemo(() => {
    if (!w.data || !t.data) return [];
    const L = {
      tiger: () => w.data.tiger.map((r) => ({ name: r[0], on: r[2], at: r[5], text: `Since ${r[1]}${r[4] ? `. ${n(r[4])} sq km` : ''}` })),
      ramsar: () => w.data.ramsar.map((r) => ({ name: r[0], on: r[1], text: [`Listed ${r[2]}`, r[3] && `${n(r[3])} sq km`, r[4]].filter(Boolean).join('. ') })),
      biosphere: () => w.data.biosphere.map((r) => ({ name: r[0], on: r[1], text: `Since ${r[2]}. ${n(r[4])} sq km. ${r[3]}` })),
      park: () => t.data.top.park.map((r) => ({ name: r[2], on: [r[0]], at: [r[4], r[5]], text: r[3] })),
      sanctuaries: () => w.data.sanctuaries.map((r) => ({ name: r[0], on: [r[1]], text: [r[2] && `Since ${r[2]}`, `${r[3] < 1 ? r[3] : n(r[3])} sq km`].filter(Boolean).join('. ') })),
      forest: () => CODES.filter((c) => facts[c].forest?.[0]).map((c) => [c, (facts[c].forest[0] / facts[c].area) * 100]).sort((a, z) => z[1] - a[1]).map(([c, p]) => ({ name: nameOf(c), on: [c], share: p, text: `${p.toFixed(1)}% of the land, ${n(facts[c].forest[0])} sq km` })),
      animals: () => CODES.filter((c) => facts[c].animal).map((c) => ({ name: facts[c].animal[0], on: [c], text: [nameOf(c), facts[c].bird && `Bird: ${facts[c].bird[0]}`, facts[c].flower && `Flower: ${facts[c].flower[0]}`, facts[c].tree && `Tree: ${facts[c].tree[0]}`].filter(Boolean).join('. ') })),
    };
    return L[kind]().map((x, i) => ({ ...x, id: kind + i }));
  }, [w.data, t.data, kind]);
  const shown = useMemo(() => list.filter((x) => !q || `${x.name} ${x.text} ${x.on.map(nameOf).join(' ')}`.toLowerCase().includes(q)), [list, q]);
  const pick = (k) => { setKind(k); setSel(null); };
  const share = kind === 'forest' && Object.fromEntries(list.map((x) => [x.on[0], x.share]));
  const onState = useCallback((c) => setText((v) => (v === nameOf(c) ? '' : nameOf(c))), []);
  if (!w.data || !t.data) return <Wait r={w.error ? w : t} what="The list" />;
  return (
    <>
      <Seg label="Kind of place" options={WILD} value={kind} onChange={pick} />
      <div className="split">
        <Sheet label={WILD.find(([k]) => k === kind)[1]} note={sel ? <><b>{sel.name}</b>{sel.on.map(nameOf).join(', ')}. {sel.text}</> : 'Pick a place from the list, or a state on the map.'}>
          <States on={sel?.on ?? []} fill={share ? (c) => (sel?.on[0] === c ? 'var(--sun)' : `color-mix(in oklab, #2fbf6a ${Math.min(100, share[c] ?? 0)}%, #4a3f7a)`) : undefined} onPick={onState} />
          <g className="dots">{list.filter((x) => x.at).map((x) => <circle key={x.id} cx={x.at[0]} cy={x.at[1]} r={x === sel ? 9 : 4.6} className={x === sel ? 'on' : ''} onClick={() => setSel(x)}><title>{x.name}</title></circle>)}</g>
        </Sheet>
        <div className="side">
          <input className="find" type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Search by name or state" aria-label="Search" />
          <p className="fine" aria-live="polite">{shown.length} of {list.length}</p>
          <More items={shown} page={14} className="plain">{(x) => <li key={x.id}><button aria-pressed={x === sel} onClick={() => setSel(x === sel ? null : x)}><b>{x.name}</b>{x.text}</button></li>}</More>
          <p className="fine">Lists from Wikipedia (CC BY-SA 4.0) and Wikidata, December 2026. Forest figures are the Forest Survey of India’s, which count plantations too.</p>
        </div>
      </div>
    </>
  );
}

/* Hazards */
const DECADES = Array.from({ length: 19 }, (_, i) => 1840 + i * 10);
function Risk() {
  const q = useJson(asset('atlas/quakes.json'));
  const s = useJson(asset('atlas/storms.json'));
  const [what, setWhat] = useState('storms');
  const [d, setD] = useState(DECADES.length - 1);
  const [sel, setSel] = useState(null);
  if (!q.data || !s.data) return <Wait r={q.error ? q : s} what="The record" />;
  const from = DECADES[d];
  const storms = s.data.filter(([y]) => y >= from && y < from + 10);
  const quakes = [...q.data.usgs].sort((a, z) => z[3] - a[3]);
  const day = (iso) => new Date(`${iso}T00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  return (
    <>
      <Seg label="Show" options={[['storms', 'Cyclone tracks'], ['quakes', 'Earthquakes']]} value={what} onChange={(v) => { setWhat(v); setSel(null); }} />
      <div className="split">
        <div>
          <Sheet view={[-110, -40, 800, 770]} label={what === 'storms' ? `Storms of the ${from}s` : 'Earthquakes since 1900'} onLeave={() => setSel(null)} note={sel ? <><b>{sel[0]}</b>{sel[1]}</> : what === 'storms' ? 'Each line is one storm. Point at it for its name and date.' : 'Bigger circles are stronger. Pale ones are deep.'}>
            <States />
            {what === 'storms' ? (
              <g className="tracks" key={from}>{storms.map((t, i) => <path key={i} pathLength="1" d={poly(t[4])} style={{ '--w': t[3] >= 64 ? 3 : t[3] >= 34 ? 2 : 1.1, animationDelay: `${i * 18}ms` }} className={t[3] >= 64 ? 'big' : ''} onPointerEnter={() => setSel([t[2] || (t[3] >= 64 ? 'Severe cyclone' : 'Storm'), `${day(`${t[0]}-${t[1]}`)}${t[3] ? `. Winds up to ${Math.round(t[3] * 1.852)} km/h` : ''}`])} />)}</g>
            ) : (
              <g className="shocks">{quakes.map((k, i) => <circle key={i} cx={k[1]} cy={k[2]} r={1.6 * 1.9 ** (k[3] - 6) + 1.4} className={k[4] > 70 ? 'deep' : ''} onPointerEnter={() => setSel([`Magnitude ${k[3]}`, `${k[5]}. ${day(k[0])}`])} />)}</g>
            )}
          </Sheet>
          {what === 'storms' && <Stops items={DECADES} at={d} onChange={setD} label="Decade" text={(v) => `${v}s`} pace={1500} />}
        </div>
        <div className="side">
          {what === 'storms' ? (
            <>
              <p className="big-year">{from}s</p>
              <p><b>{storms.length} storms and depressions</b> crossed today’s India in these ten years{from === 2020 ? ' so far' : ''}. {storms.filter((t) => t[3] >= 64).length} of them had winds of hurricane strength.</p>
              <p>Most are born in the Bay of Bengal in May, or from October to December, and turn towards Odisha, Andhra, Tamil Nadu or Bengal. The 1999 storm killed about 10,000 people in Odisha. When Phailin came in 2013 nearly a million people had been moved, and fewer than 50 died.</p>
              <p className="fine">Tracks since 1842 from NOAA’s IBTrACS. Winds before 1970 were rarely measured, so early storms look weaker than they were, and many were missed.</p>
            </>
          ) : (
            <>
              <h2>The strongest, and the worst</h2>
              <p>India pushes into Asia along the Himalaya, so the north and north-east shake hardest. Kutch is on an old crack of its own.</p>
              <More items={q.data.felt} page={12} className="plain">{(k, i) => <li key={i}><div><b>{k[1]}, {k[2]}</b>{/^\d{4}-/.test(k[0]) ? day(k[0]) : k[0]}{k[3] && `. Deaths: ${k[3]}`}{k[4] && `. ${k[4]}`}</div></li>}</More>
              <p className="fine">Circles: {quakes.length} earthquakes of magnitude 6 or more since 1900, from the US Geological Survey. List from Wikipedia, CC BY-SA 4.0.</p>
            </>
          )}
        </div>
      </div>
    </>
  );
}

/* Soils, crops, minerals */
const GROUPS = [['soil', 'Soils'], ['crop', 'Crops'], ['mineral', 'Minerals']];
function Soil() {
  const rows = useMemo(() => parseRows(landText).map(([g, name, on, text]) => ({ g, name, on: on.split(','), text })), []);
  const [g, setG] = useState('soil');
  const [sel, setSel] = useState(rows[0]);
  const list = rows.filter((r) => r.g === g);
  const [state, setState] = useState(null);
  const swap = (k) => { setG(k); setSel(rows.find((r) => r.g === k)); setState(null); };
  return (
    <>
      <Seg label="Show" options={GROUPS} value={g} onChange={swap} />
      <div className="split">
        <Sheet label={`${sel.name} in India`} note={state ? <><b>{nameOf(state)}</b>{rows.filter((r) => r.on.includes(state)).map((r) => r.name).join(', ')}</> : <><b>{sel.name}</b>{sel.on.map(nameOf).join(', ')}</>}>
          <States fill={(c) => { const i = sel.on.indexOf(c); return c === state ? '#ff5a8d' : i < 0 ? '#39318c' : `color-mix(in oklab, var(--sun) ${100 - (i * 55) / sel.on.length}%, #39318c)`; }} onPick={(c) => setState(c === state ? null : c)} />
        </Sheet>
        <div className="side">
          <ul className="plain">{list.map((r) => <li key={r.name}><button aria-pressed={r === sel} onClick={() => { setSel(r); setState(null); }}><b>{r.name}</b>{r.text}</button></li>)}</ul>
          <p className="fine">The brightest states have or grow the most. Whole states are coloured, so a mine in one district lights up all of it. The order is from recent government figures and shifts from year to year.</p>
        </div>
      </div>
    </>
  );
}

/* Plates */
const AGES = Array.from({ length: 21 }, (_, i) => 200 - i * 10);
function Drift() {
  const r = useJson(asset('atlas/plates.json'));
  const [at, setAt] = useState(0);
  if (!r.data) return <Wait r={r} what="The old map" />;
  const age = AGES[at];
  const note = DRIFT[Object.keys(DRIFT).map(Number).filter((k) => k >= age).sort((a, z) => a - z)[0]];
  const flip = (p) => poly(p.map((v, i) => (i % 2 ? -v : v)));
  return (
    <>
      <div className="split">
        <div>
          <Sheet view={[-30, -68, 180, 146]} className="globe" label={`The world ${age} million years ago`} note={age ? 'Pink is India. The shapes are the coasts of today, moved back to where they were.' : 'Pink is India, where it is today.'}>
            {[-60, -30, 0, 30, 60].map((l) => <line key={l} x1="-30" x2="150" y1={-l} y2={-l} className={l ? 'grid' : 'grid eq'} />)}
            <g className="old">{r.data.land[age].map((p, i) => <path key={i} d={flip(p)} />)}</g>
            <path className="ours" d={flip(r.data.india[age])} />
          </Sheet>
          <Stops items={AGES} at={at} onChange={setAt} label="Millions of years ago" text={(v) => (v ? `${v} million` : 'Today')} pace={900} autoplay />
        </div>
        <div className="side">
          <p className="big-year">{age || 'Today'}</p>
          {age > 0 && <p>million years ago</p>}
          <h2>{note[0]}</h2>
          <p>{note[1]}</p>
          <p className="fine">Positions from the GPlates Web Service with the Müller and others model of 2019. The bright line is the equator.</p>
        </div>
      </div>
      <section>
        <h2>Older still</h2>
        <ol className="line">
          <li><b>3.4 billion years</b> The Singhbhum rocks of Jharkhand and Odisha, among the first land to stand above the sea.</li>
          <li><b>1.6 billion years</b> The Vindhyan sandstones begin to settle. They would build Sanchi, Khajuraho and Parliament.</li>
          <li><b>700 million years</b> The Aravalli range is already old, one of the oldest mountain chains on Earth.</li>
          <li><b>300 million years</b> Forests in a cold Gondwana sink into swamps and become the coal of Jharia and Talcher.</li>
          <li><b>66 million years</b> The Deccan lava, and the end of the dinosaurs.</li>
          <li><b>12 million years</b> Apes live in the Siwalik hills. Their jaws have been found near Haritalyangar in Himachal.</li>
          <li><b>1.5 million years</b> Stone hand axes are left at Attirampakkam near Chennai.</li>
          <li><b>74,000 years</b> Ash from the Toba volcano in Sumatra falls over India. It still lies in the Son valley.</li>
          <li><b>About 65,000 years</b> Modern humans reach India along the coast. The Andaman islanders descend from early settlers.</li>
          <li><b>10,000 years and more</b> Painters work in the rock shelters of Bhimbetka.</li>
        </ol>
      </section>
    </>
  );
}
