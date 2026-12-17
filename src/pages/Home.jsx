import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import IndiaMap from '../components/IndiaMap.jsx';
import StateSearch from '../components/StateSearch.jsx';
import PetalTrail from '../components/PetalTrail.jsx';
import Dome from '../components/Dome.jsx';
import { CODES, CONTENT, HISTORY, STATS, nameOf } from '../data/index.js';
import { METRICS, formatValue, valueAt } from '../lib/stats.js';
import { RANGE, colourFor, rampCss } from '../lib/colour.js';
import { useTheme, useTitle } from '../lib/hooks.js';

const YEARS = [1901, 1911, 1921, 1931, 1941, 1951, 1961, 1971, 1981, 1991, 2001, 2011, 2023];
const ASKED = [
  ['/borders?year=-250', 'How big was Ashoka’s empire?', 'Watch the borders move over 4,600 years'],
  ['/land', 'What does the Himalaya look like from above?', 'Fly along rivers and mountains in 3D'],
  ['/politics', 'Who won in 1952, and in 2024?', 'Every general election since the first'],
  ['/land?tab=rain', 'When does the monsoon reach Mumbai?', 'Rain across India, month by month'],
  ['/culture', 'What does one sentence look like in 17 languages?', 'Languages, festivals, crafts, food and dance'],
  ['/journeys', 'Where did the Buddha walk?', 'Old journeys and famous trains, stop by stop'],
  ['/land?tab=drift', 'Was India once joined to Africa?', 'Follow the plate for 200 million years'],
  ['/places', 'What is near my village?', 'Nearly 120,000 places to search'],
];
const SHOWN = ['pop', 'density', 'lit', 'sex'];

export default function Home() {
  useTitle();
  const [theme] = useTheme();
  const go = useNavigate();
  const still = useReducedMotion();
  const map = useRef(null);
  const hero = useRef(null);
  const [metric, setMetric] = useState('pop');
  const [i, setI] = useState(YEARS.length - 1);
  const [playing, setPlaying] = useState(false);
  const [leaving, setLeaving] = useState(null);

  const years = YEARS.filter((y) => y >= METRICS[metric].first);
  const year = years[Math.min(i, years.length - 1)];
  const at = years.indexOf(year);

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => (at < years.length - 1 ? setI(at + 1) : setPlaying(false)), 1100);
    return () => clearTimeout(t);
  }, [playing, at, years.length]);

  const values = useMemo(
    () => Object.fromEntries(CODES.map((c) => [c, valueAt(STATS, c, metric, year)?.value ?? null])),
    [metric, year],
  );
  const top = useMemo(
    () => CODES.filter((c) => values[c] != null).sort((a, b) => values[b] - values[a]).slice(0, 10),
    [values],
  );

  // The whole map leans a little towards the pointer.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spring = { stiffness: 90, damping: 18 };
  const ry = useSpring(useTransform(px, [-0.5, 0.5], [-11, 11]), spring);
  const rx = useSpring(useTransform(py, [-0.5, 0.5], [22, 6]), spring);
  const lean = (e) => {
    if (still || leaving || e.pointerType !== 'mouse') return;
    const b = hero.current.getBoundingClientRect();
    px.set((e.clientX - b.left) / b.width - 0.5);
    py.set((e.clientY - b.top) / b.height - 0.5);
  };
  const { scrollY } = useScroll();
  const drift = useTransform(scrollY, [0, 700], [0, still ? 0 : 120]);

  const pick = useCallback(
    async (code) => {
      if (leaving) return;
      setLeaving(code);
      setPlaying(false);
      ry.set(0);
      rx.set(0);
      await map.current?.zoomTo(code);
      go(`/state/${code}`);
    },
    [leaving, go, rx, ry],
  );

  const tip = useCallback(
    (c) => (
      <>
        <strong>{nameOf(c)}</strong>
        <em lang="und">{HISTORY[c].native}</em>
        <span>{METRICS[metric].label}, {year}: {formatValue(metric, values[c])}</span>
        <span>Capital: {CONTENT[c].capital}</span>
      </>
    ),
    [metric, year, values],
  );
  const fillFor = useCallback((c) => (c === leaving ? undefined : colourFor(metric, values[c], theme)), [metric, values, theme, leaving]);
  const classFor = useCallback((c) => (leaving ? (c === leaving ? 'picked' : 'gone') : ''), [leaving]);

  const choose = (m) => {
    setMetric(m);
    setI(99);
    setPlaying(false);
  };

  return (
    <>
      <section className={`hero ${leaving ? 'leaving' : ''}`} ref={hero} onPointerMove={lean}>
        <PetalTrail />
        <div className="hero-copy">
          <h1>Pick a state, then spin back time</h1>
          <p>
            Choose any of India’s states and territories. Turn the wheel to any year
            since 2600 BCE to see who ruled, what happened and how people lived.
          </p>
          <StateSearch onPick={pick} />
          <button className="text-btn" onClick={() => pick(CODES[Math.floor(Math.random() * CODES.length)])}>
            Surprise me with a state
          </button>
        </div>

        <motion.div className="hero-map" style={{ y: drift }}>
          <motion.div className="hero-tilt" style={{ rotateX: still ? 0 : rx, rotateY: still ? 0 : ry }}>
            <IndiaMap ref={map} onPick={pick} tip={tip} fillFor={fillFor} classFor={classFor} slab label="Map of India. Choose a state." />
          </motion.div>
        </motion.div>

        <div className="hero-key">
          <div className="seg" role="group" aria-label="Colour the map by">
            {SHOWN.map((m) => (
              <button key={m} aria-pressed={m === metric} onClick={() => choose(m)}>
                {m === metric && <motion.span layoutId="seg" className="seg-on" />}
                <span>{METRICS[m].label}</span>
              </button>
            ))}
          </div>
          <div className="years">
            <button className="round" onClick={() => { if (!playing && at === years.length - 1) setI(0); setPlaying(!playing); }} aria-label={playing ? 'Pause' : `Play from ${years[0]}`}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={playing ? 'M8 5v14M16 5v14' : 'M8 5v14l11-7Z'} /></svg>
            </button>
            <input
              type="range"
              min="0"
              max={years.length - 1}
              value={at}
              onChange={(e) => { setPlaying(false); setI(+e.target.value); }}
              aria-label="Year shown on the map"
              aria-valuetext={String(year)}
            />
            <output>{year}</output>
          </div>
          <div className="ramp">
            <span style={{ background: rampCss(theme) }} />
            <div><small>{RANGE[metric].ends[0]}</small><small>{RANGE[metric].ends[1]}</small></div>
          </div>
        </div>
      </section>

      <section className="rank">
        <div>
          <h2>{METRICS[metric].label} in {year}</h2>
          <p>
            The ten highest. Press play beside the year and watch them trade places
            {year === 2023 && metric !== 'lit' ? '. Figures for 2023 are official projections, because the last census was in 2011.' : '.'}
          </p>
        </div>
        <ol>
          {top.map((c, n) => (
            <motion.li key={c} layout transition={{ type: 'spring', stiffness: 170, damping: 24 }}>
              <button onClick={() => go(`/state/${c}`)}>
                <span className="rank-n">{n + 1}</span>
                <span className="rank-name">{nameOf(c)}</span>
                <span className="rank-bar"><i style={{ transform: `scaleX(${values[c] / values[top[0]]})` }} /></span>
                <span className="rank-v">{formatValue(metric, values[c])}</span>
              </button>
            </motion.li>
          ))}
        </ol>
      </section>

      <section className="gallery">
        <h2>Thirty-seven places to start</h2>
        <p>Drag to spin the globe. Click a photograph to open its state.</p>
        <Dome />
      </section>

      <section className="explore" aria-labelledby="ex-h">
        <h2 id="ex-h">Or start from a question</h2>
        <ul>
          {ASKED.map(([to, q, a]) => <li key={to + q}><Link to={to}><b>{q}</b><span>{a}</span></Link></li>)}
        </ul>
      </section>
    </>
  );
}
