import { lazy, Suspense, useEffect } from 'react';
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
const Review = lazy(() => import('./pages/Review.jsx'));

const LINKS = [
  ['/', 'Map'],
  ['/quiz', 'Map quiz'],
  ['/3d', 'India in 360°'],
  ['/weather', 'Weather'],
  ['/currency', 'Currency'],
  ['/review', 'Review'],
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
    </MotionConfig>
  );
}
