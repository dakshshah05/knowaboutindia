import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import YearWheel from '../components/YearWheel.jsx';
import EraPanel from '../components/EraPanel.jsx';
import { AllEvents, EventStack } from '../components/EventStack.jsx';
import Ribbon from '../components/Ribbon.jsx';
import Numbers from '../components/Numbers.jsx';
import { FoodRail, Places } from '../components/Places.jsx';
import WeatherNow from '../components/WeatherNow.jsx';
import { CODES, CONTENT, HISTORY, MAP, asset } from '../data/index.js';
import { useMedia, useTitle } from '../lib/hooks.js';
import { LAST, parseYear, yearLabel } from '../lib/time.js';

export default function StatePage() {
  const { code: raw } = useParams();
  const code = raw.toUpperCase();
  if (!MAP[code]) {
    return (
      <section className="page">
        <h1>No state has the code “{raw}”</h1>
        <p><Link to="/">Choose one from the map</Link>.</p>
      </section>
    );
  }
  return <StateView key={code} code={code} />;
}

function StateView({ code }) {
  const go = useNavigate();
  const [params, setParams] = useSearchParams();
  const [year, setYear] = useState(() => parseYear(params.get('year') ?? '') ?? 1947);
  const wide = useMedia('(min-width: 960px)');
  const info = CONTENT[code];
  const hist = HISTORY[code];
  useTitle(`${info.name} in ${yearLabel(year)}`);

  const onYear = useCallback((y) => setYear(y), []);
  const onState = useCallback((c) => c !== code && go(`/state/${c}?year=${year}`), [code, go, year]);

  // Keep the year in the address so a moment can be shared. Wait for the wheel to settle.
  const asked = parseYear(params.get('year') ?? '');
  const seen = useRef(asked);
  useEffect(() => {
    if (asked !== seen.current) {
      // The address changed from outside: a link, the back button or a typed URL.
      seen.current = asked;
      if (asked != null && asked !== year) {
        setYear(asked);
        return undefined;
      }
    }
    if (asked === year) return undefined;
    const t = setTimeout(() => {
      seen.current = year;
      setParams({ year }, { replace: true });
    }, 400);
    return () => clearTimeout(t);
  }, [asked, year, setParams]);

  const n = CODES.indexOf(code);
  const [x, y, w, h] = MAP[code].b;

  return (
    <div className="state">
      <aside className="time" aria-label="Choose a year">
        <YearWheel year={year} onChange={onYear} events={hist.events} eras={hist.eras} side={wide ? 'left' : 'bottom'} />
      </aside>
      <div className="story">
        <motion.header className="who" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
          <svg viewBox={`${x - 2} ${y - 2} ${w + 4} ${h + 4}`} className="who-shape" aria-hidden="true">
            <path d={MAP[code].d} />
          </svg>
          <p className={`native s-${hist.script}`} lang="und">{hist.native}</p>
          <h1>{info.name}</h1>
          <p className="facts">
            Capital: {info.capital}. Widely spoken: {info.languages.join(', ')}.
          </p>
        </motion.header>

        <Ribbon eras={hist.eras} year={year} onYear={onYear} />
        <EraPanel code={code} year={year} onYear={onYear} onState={onState} />
        <EventStack code={code} year={year} onYear={onYear} />
        <Numbers code={code} year={year} onYear={onYear} />
        <Places items={info.places} year={year} onYear={onYear} />
        <AllEvents code={code} year={year} onYear={onYear} />

        <section className="today">
          <h2>{info.name} today</h2>
          {year !== LAST && <p className="fine">This part stays in the present, whatever the wheel says.</p>}
          <div className="today-grid">
            <div className="about">
              <p>{info.about}</p>
            </div>
            <WeatherNow code={code} capital={info.capital} />
            <figure className="tradition">
              {info.tradition.img && <img src={asset(info.tradition.img)} alt={`Traditional dress or performance in ${info.name}`} loading="lazy" />}
              <figcaption><b>Traditions</b> {info.tradition.d}</figcaption>
            </figure>
          </div>
        </section>
        <FoodRail items={info.food} />

        <nav className="onward" aria-label="More states">
          <Link to={`/state/${CODES.at(n - 1)}?year=${year}`}>{CONTENT[CODES.at(n - 1)].name}</Link>
          <Link to="/">Back to the map</Link>
          <Link to={`/state/${CODES[(n + 1) % CODES.length]}?year=${year}`}>{CONTENT[CODES[(n + 1) % CODES.length]].name}</Link>
        </nav>
      </div>
    </div>
  );
}
