import { memo, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import YearWheel from '../components/YearWheel.jsx';
import Journey from '../components/Journey.jsx';
import Archive from '../components/Archive.jsx';
import LongRead from '../components/LongRead.jsx';
import LookAround from '../components/Look.jsx';
import Sound, { SoundPill } from '../components/Sound.jsx';
import { ModelTabs } from '../components/Model.jsx';
import Ribbon from '../components/Ribbon.jsx';
import Numbers from '../components/Numbers.jsx';
import { FoodRail, Places } from '../components/Places.jsx';
import Detail from '../components/Detail.jsx';
import WeatherNow from '../components/WeatherNow.jsx';
import { CODES, CONTENT, HISTORY, MAP, asset } from '../data/index.js';
import { useArchive } from '../lib/archive.js';
import { useMedia, useTheme, useTitle } from '../lib/hooks.js';
import { scrollToY } from '../lib/scroll.js';
import { carryOn } from '../lib/sound.js';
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
  const info = CONTENT[code];
  const hist = HISTORY[code];
  const asked = parseYear(params.get('year') ?? '');
  const [first] = useState(asked);
  const [year, setYear] = useState(asked ?? hist.eras[0].from);
  const wide = useMedia('(min-width: 960px)');
  const [theme] = useTheme();
  const journey = useRef(null);
  const hand = useRef(false); // true while the wheel, not the scroll, is choosing the year
  const archive = useArchive(code);
  useTitle(`${info.name} in ${yearLabel(year)}`);

  useEffect(() => {
    const release = (e) => {
      if (!e.target.closest?.('.wheel')) hand.current = false;
    };
    const kinds = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    kinds.forEach((k) => window.addEventListener(k, release, { passive: true, capture: true }));
    return () => kinds.forEach((k) => window.removeEventListener(k, release, { capture: true }));
  }, []);

  useEffect(() => { carryOn(code); }, [code]);

  const fromScroll = useCallback((y) => hand.current || setYear(y), []);
  const fromWheel = useCallback((y) => {
    hand.current = true;
    setYear(y);
    if (journey.current?.inside()) journey.current.goTo(y);
  }, []);
  const fly = useCallback((y) => {
    hand.current = true;
    setYear(y);
    journey.current?.goTo(y);
  }, []);
  const choose = useCallback((y) => setYear(y), []);
  const onState = useCallback((c) => c !== code && go(`/state/${c}?year=${year}`), [code, go, year]);
  const toArchive = useCallback(() => scrollToY(document.querySelector('.archive').getBoundingClientRect().top + window.scrollY - 80), []);

  // Keep the year in the address so a moment can be shared. Wait for things to settle.
  const seen = useRef(asked);
  useEffect(() => {
    if (asked !== seen.current) {
      // The address changed from outside: a link, the back button or a typed URL.
      seen.current = asked;
      if (asked != null && asked !== year) {
        fly(asked);
        return undefined;
      }
    }
    if (asked === year || (asked == null && year === hist.eras[0].from)) return undefined;
    const t = setTimeout(() => {
      seen.current = year;
      setParams({ year }, { replace: true, preventScrollReset: true });
    }, 600);
    return () => clearTimeout(t);
  }, [asked, year, setParams, fly, hist]);

  const calm = useDeferredValue(year);
  return (
    <div className="state">
      <aside className="time-rail" aria-label="Choose a year">
        <div className="time"><YearWheel year={year} onChange={fromWheel} events={hist.events} eras={hist.eras} side={wide ? 'left' : 'bottom'} /></div>
      </aside>
      <Journey ref={journey} code={code} rows={archive.rows ?? (archive.error ? NONE : null)} start={first} theme={theme} wide={wide} onYear={fromScroll} onState={onState} onArchive={toArchive}>
        <header className="arrive">
          <p className={`native s-${hist.script}`} lang="und">{hist.native}</p>
          <h1>{info.name}</h1>
          <p className="facts">Capital: {info.capital}. Widely spoken: {info.languages.join(', ')}.</p>
          <div className="arrive-row">
            <SoundPill code={code} />
            <p className="arrive-cue"><i aria-hidden="true" />Scroll to fly through {Math.round((LAST - hist.eras[0].from) / 100) * 100} years</p>
          </div>
        </header>
      </Journey>
      <Details code={code} year={calm} choose={choose} fly={fly} archive={archive} />
    </div>
  );
}
const NONE = [];

const Details = memo(function Details({ code, year, choose, fly, archive }) {
  const info = CONTENT[code];
  const hist = HISTORY[code];
  const n = CODES.indexOf(code);
  const pins = useMemo(() => archive.rows?.filter((r) => r.at), [archive.rows]);
  const [prev, next] = [CODES.at(n - 1), CODES[(n + 1) % CODES.length]];
  return (
    <div className="story">
      <Ribbon eras={hist.eras} year={year} onYear={fly} />
      <LookAround code={code} />
      <Sound code={code} />
      <ModelTabs code={code} name={info.name} pins={pins} />
      <Numbers code={code} year={year} onYear={choose} />
      <LongRead code={code} name={info.name} year={year} />
      <Archive events={hist.events} rows={archive.rows} error={archive.error} retry={archive.retry} onFly={fly} />
      <Places items={info.places} year={year} onYear={choose} />
      <section className="today">
        <h2>{info.name} today</h2>
        {year !== LAST && <p className="fine">This part stays in the present, whatever the wheel says.</p>}
        <div className="today-grid">
          <div className="about"><p>{info.about}</p></div>
          <WeatherNow code={code} capital={info.capital} />
          <figure className="tradition">
            {info.tradition.img && <img src={asset(info.tradition.img)} alt={`Traditional dress or performance in ${info.name}`} loading="lazy" />}
            <figcaption><b>Traditions</b> {info.tradition.d}</figcaption>
          </figure>
        </div>
      </section>
      <FoodRail items={info.food} />
      <Detail code={code} />
      <nav className="onward" aria-label="More states">
        <Link to={`/state/${prev}`}>{CONTENT[prev].name}</Link>
        <Link to="/">Back to the map</Link>
        <Link to={`/state/${next}`}>{CONTENT[next].name}</Link>
      </nav>
    </div>
  );
});
