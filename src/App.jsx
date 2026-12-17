import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { NavLink, Link, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import Loader from './components/Loader.jsx';
import Chakra from './components/Chakra.jsx';
import { useTheme } from './lib/hooks.js';
import { pause } from './lib/sound.js';
import { SoundSwitch } from './components/Sound.jsx';
import { MAP } from './data/index.js';
import { scrollToY, startScroll } from './lib/scroll.js';
import Home from './pages/Home.jsx';
import State from './pages/State.jsx';

const Around = lazy(() => import('./pages/Around.jsx'));
const Weather = lazy(() => import('./pages/Weather.jsx'));
const Currency = lazy(() => import('./pages/Currency.jsx'));
const Quiz = lazy(() => import('./pages/Quiz.jsx'));
const Borders = lazy(() => import('./pages/Borders.jsx'));
const Politics = lazy(() => import('./pages/Politics.jsx'));
const Land = lazy(() => import('./pages/Land.jsx'));
const Culture = lazy(() => import('./pages/Culture.jsx'));
const Journeys = lazy(() => import('./pages/Journeys.jsx'));
const Places = lazy(() => import('./pages/Places.jsx'));
const Compare = lazy(() => import('./pages/Compare.jsx'));
const Review = lazy(() => import('./pages/Review.jsx'));

const LINKS = [
  ['/', 'Map'],
  ['/borders', 'Borders'],
  ['/politics', 'Politics'],
  ['/land', 'Land'],
  ['/culture', 'Culture'],
  ['/3d', '360°'],
];
const MORE = [
  ['/journeys', 'Journeys and railways', 'The Buddha’s walk, Dandi, the first trains'],
  ['/places', 'Places', 'Forts, temples, stations and villages'],
  ['/compare', 'Compare', 'Two states side by side'],
  ['/quiz', 'Quiz', 'By map, photograph and music'],
  ['/weather', 'Weather', 'Every capital, right now'],
  ['/currency', 'Currency', 'Rupees and back'],
  ['/review', 'Review', 'Tell us what you think'],
];

export default function App() {
  const { pathname } = useLocation();
  const [theme, toggle] = useTheme();
  useEffect(startScroll, []);
  const code = /^\/state\/(\w+)/.exec(pathname)?.[1].toUpperCase();
  const here = MAP[code] ? code : null;
  useEffect(() => {
    if (!here) pause(false);
    // A state page picks its own starting place from the year in the address.
    if (!pathname.startsWith('/state/')) scrollToY(0, true);
    // On a phone the menu scrolls sideways, so bring the current page into view.
    const menu = document.querySelector('.nav nav');
    const on = menu.querySelector('.active');
    if (on) menu.scrollLeft = on.offsetLeft - menu.offsetLeft - (menu.clientWidth - on.clientWidth) / 2;
  }, [pathname, here]);

  return (
    <MotionConfig reducedMotion="user">
      <Loader />
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main').focus(); }}>
        Skip to content
      </a>
      <header className="nav">
        <Link to="/" className="brand">
          <Chakra className="brand-mark" />
          Know About India
        </Link>
        <nav aria-label="Main">
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} end>
              {label}
            </NavLink>
          ))}
        </nav>
        <More />
        {here && <SoundSwitch code={here} />}
        <button className="theme" onClick={toggle} aria-label={theme === 'day' ? 'Switch to night colours' : 'Switch to day colours'}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={theme === 'day' ? 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z' : 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0-5v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5M6.5 17.5 5 19'} />
          </svg>
        </button>
      </header>
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<p className="page-wait">Loading…</p>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/state/:code" element={<State />} />
            <Route path="/3d" element={<Around />} />
            <Route path="/borders" element={<Borders />} />
            <Route path="/politics" element={<Politics />} />
            <Route path="/land" element={<Land />} />
            <Route path="/culture" element={<Culture />} />
            <Route path="/journeys" element={<Journeys />} />
            <Route path="/places" element={<Places />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/weather" element={<Weather />} />
            <Route path="/currency" element={<Currency />} />
            <Route path="/quiz" element={<Quiz />} />
            <Route path="/review" element={<Review />} />
            <Route
              path="*"
              element={
                <section className="page">
                  <h1>This page doesn’t exist</h1>
                  <p><Link to="/">Go to the map</Link> and pick a state from there.</p>
                </section>
              }
            />
          </Routes>
        </Suspense>
      </main>
      <footer className="foot">
        Map shapes © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>, adjusted to India’s official outline. Not a survey map.{' '}
        <a href="https://github.com/dakshshah05/knowaboutindia#sources">All sources</a>
      </footer>
    </MotionConfig>
  );
}

function More() {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const shut = (e) => (e.type === 'keydown' ? e.key === 'Escape' : !box.current.contains(e.target)) && setOpen(false);
    document.addEventListener('pointerdown', shut);
    document.addEventListener('keydown', shut);
    return () => {
      document.removeEventListener('pointerdown', shut);
      document.removeEventListener('keydown', shut);
    };
  }, [open]);
  return (
    <div className="more" ref={box}>
      <button aria-expanded={open} className={MORE.some(([to]) => to === pathname) ? 'here' : ''} onClick={() => setOpen(!open)}>
        More <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 9 7 7 7-7" /></svg>
      </button>
      {open && (
        <nav className="more-list" aria-label="More pages">
          {MORE.map(([to, label, about]) => <NavLink key={to} to={to} end>{label}<small>{about}</small></NavLink>)}
        </nav>
      )}
    </div>
  );
}
