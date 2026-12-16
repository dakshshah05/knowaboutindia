import { forwardRef, memo, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { HISTORY, INDIA, MAP, SCENES, STATS, asset, nameOf } from '../data/index.js';
import terrain from '../data/terrain.json';
import { KINDS, PRIME_MINISTERS, inOffice } from '../lib/history.js';
import { track } from '../lib/scenes.js';
import { scrollToY } from '../lib/scroll.js';
import { LAST, toPos, toYear, yearLabel } from '../lib/time.js';

const TRAVEL = 0.4; // matches three/flight.js
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const names = (list) => [...new Set(list.map((t) => t[2]))];

// What to read while standing in one era.
function plan(code, rows) {
  const { eras, events } = HISTORY[code];
  return eras.map((era, i) => {
    const end = era.to ?? LAST + 1;
    const within = (y) => y >= era.from && y < end;
    const extra = (rows ?? []).filter((r) => within(r.year));
    const best = [...extra].sort((a, b) => b.fame - a.fame).slice(0, 6).sort((a, b) => a.year - b.year);
    return {
      ...era,
      scene: SCENES[code][i],
      cards: events.filter((e) => within(e.year)),
      india: INDIA.filter((e) => within(e.year)).slice(0, 2),
      extra: extra.length,
      best,
    };
  });
}

const Era = memo(function Era({ code, era, i, onState, onEra, rowsReady }) {
  const last = (era.to ?? LAST + 1) - 1;
  const modern = last >= 1947;
  const cms = modern ? names(STATS[code].cms.filter(([s, e]) => +s.slice(0, 4) <= last && (!e || +e.slice(0, 4) >= era.from))) : [];
  return (
    <section className="chapter" data-era={i} aria-labelledby={`era-${i}`}>
      <div className="chapter-air" />
      <div className="chapter-cards">
        <article className="tale lead">
          <p className="tale-top"><b>{yearLabel(era.from)} to {era.to ? yearLabel(era.to) : 'today'}</b><span>{era.scene.place}</span></p>
          <h2 id={`era-${i}`}>{era.title}</h2>
          <p>{era.note}</p>
          {era.with.length > 0 && (
            <div className="allies">
              <p>Under the same rule, in whole or in part:</p>
              {era.with.map((c) => <button key={c} className="pill" onClick={() => onState(c)}>{nameOf(c)}</button>)}
            </div>
          )}
          {cms.length > 0 && (
            <details>
              <summary>{cms.length === 1 ? 'One chief minister' : `${cms.length} chief ministers`} in these years</summary>
              <p>{cms.join(', ')}</p>
            </details>
          )}
        </article>
        {era.cards.map((e) => (
          <article key={e.year + e.title} className={`tale k-${e.kind}`} data-year={e.year}>
            <p className="tale-top"><b>{yearLabel(e.year)}</b><span className="kind">{KINDS[e.kind]}</span></p>
            <h3>{e.title}</h3>
            <p>{e.text}</p>
          </article>
        ))}
        {era.india.length > 0 && (
          <article className="tale nation-tale">
            <h3>Meanwhile across India</h3>
            {era.india.map((n) => <p key={n.year + n.text}><b>{yearLabel(n.year)}</b> {n.text}</p>)}
          </article>
        )}
        {rowsReady && era.extra > 0 && (
          <article className="tale more">
            <h3>{era.extra === 1 ? 'One more entry' : `${era.extra.toLocaleString('en-IN')} more entries`} from this time</h3>
            <ul>{era.best.map((r) => <li key={r.id}><b>{r.when}</b> {r.title}{r.verb && `, ${r.verb.toLowerCase()}`}</li>)}</ul>
            {era.extra > era.best.length && <button className="pill" onClick={onEra}>See them all in the archive</button>}
          </article>
        )}
      </div>
    </section>
  );
});

// The scroll flight. `onYear(year)` reports where the reader is in time.
// The ref offers goTo(year), which scrolls to that moment.
const Journey = forwardRef(function Journey({ code, rows, start, theme, wide, onYear, onState, onArchive, children }, ref) {
  const box = useRef(null);
  const canvas = useRef(null);
  const banner = useRef(null);
  const flight = useRef(null);
  const lines = useRef(null); // scroll position to flight position, and to time
  const onYearNow = useRef(onYear);
  onYearNow.current = onYear;
  const placed = useRef(null); // where the page first opened, until the reader moves
  const eras = useMemo(() => plan(code, rows), [code, rows]);
  const [era, setEra] = useState(0);
  const [state, setState] = useState('wait');
  const eraCount = eras.length;

  // Measure the page, then work out which year and camera position belong to each scroll position.
  const measure = useRef(null);
  measure.current = () => {
    const el = box.current;
    if (!el) return;
    const base = el.getBoundingClientRect().top + window.scrollY;
    const vh = window.innerHeight;
    const path = [[base, -1]];
    const time = [[base, toPos(eras[0].from)]];
    const chaps = [...el.querySelectorAll('.chapter')];
    const add = (y, v) => time.push([Math.max(y, time.at(-1)[0] + 1), Math.max(v, time.at(-1)[1])]);
    chaps.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      const top = r.top + window.scrollY;
      const air = c.firstElementChild.offsetHeight;
      path.push([top, i], [top + air * 0.88, i + TRAVEL]);
      add(top + air * 0.5, toPos(eras[i].from));
      const cards = [...c.querySelectorAll('[data-year]')].map((card) => {
        const b = card.getBoundingClientRect();
        return [b.top + window.scrollY + b.height / 2 - vh * 0.52, toPos(+card.dataset.year)];
      });
      add(Math.min(top + air * 1.12, (cards[0]?.[0] ?? Infinity) - 110), toPos(eras[i].from));
      for (const [mid, v] of cards) {
        add(mid - 60, v);
        add(mid, v);
      }
    });
    const end = base + el.offsetHeight;
    const land = el.querySelector('.landing').getBoundingClientRect().top + window.scrollY - vh * 0.35;
    path.push([land, eraCount], [land + vh, eraCount + 0.8]);
    add(land + vh * 0.5, toPos(LAST));
    lines.current = { path: track(path), time: track(time), base, end };
  };

  const wasInside = useRef(true);
  const follow = useRef(null);
  follow.current = (jump) => {
    const l = lines.current;
    if (!l) return;
    const y = window.scrollY;
    let p = l.path.at(y);
    const year = toYear(l.time.at(y));
    const now = Math.max(0, Math.min(eraCount - 1, Math.floor(p)));
    const t = (p - now) / TRAVEL;
    const b = banner.current;
    if (b) {
      // The era's name rushes up and past as you fly into it.
      const on = p > 0 && p < eraCount && t > 0.12 && t < 0.98;
      b.style.visibility = on ? 'visible' : 'hidden';
      if (on) {
        const a = Math.min(1, (t - 0.12) / 0.3) * Math.min(1, (0.98 - t) / 0.16);
        b.style.opacity = a;
        b.style.transform = `perspective(900px) translateZ(${-1400 + t * 1750}px) rotateX(${(0.6 - t) * 26}deg)`;
      }
    }
    setEra(now);
    if (still()) {
      p = p < 0 ? -1 : p >= eraCount ? eraCount + 0.8 : now + 0.72;
      jump = true;
    }
    flight.current?.to(p, year, jump);
    const seen = y < l.end && y + window.innerHeight > l.base;
    flight.current?.run(seen && !document.hidden);
    const inside = y < l.end - window.innerHeight * 0.3;
    if (inside || wasInside.current) onYearNow.current(inside ? year : LAST);
    wasInside.current = inside;
  };

  useImperativeHandle(ref, () => ({
    inside: () => !!lines.current && window.scrollY < lines.current.end - window.innerHeight * 0.3,
    goTo(year, now) {
      measure.current();
      scrollToY(lines.current.time.back(toPos(Math.max(year, eras[0].from))), now);
    },
  }), [eras]);

  useLayoutEffect(() => {
    measure.current();
    // Runs again when the archive arrives and makes the page longer.
    if (placed.current == null || (start != null && Math.abs(placed.current - window.scrollY) < 4)) {
      scrollToY(start == null ? 0 : lines.current.time.back(toPos(Math.max(start, eras[0].from))), true);
      placed.current = window.scrollY;
    }
    follow.current();
  }, [eras, start]);

  useEffect(() => {
    const onScroll = () => follow.current();
    const re = new ResizeObserver(() => {
      measure.current();
      follow.current();
    });
    re.observe(box.current);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onScroll);
    return () => {
      re.disconnect();
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onScroll);
    };
  }, []);

  const ready = !!rows;
  useEffect(() => {
    if (!ready) return undefined;
    let gone = false;
    const el = canvas.current;
    const fit = () => {
      const [w, h] = [el.clientWidth, el.clientHeight];
      flight.current?.size(w, h, w >= 960 ? { left: Math.min(h * 0.37, w * 0.2) + 110, right: Math.min(430, w * 0.34), bottom: 0 } : { left: 0, right: 0, bottom: h * 0.2 });
    };
    const re = new ResizeObserver(fit);
    (async () => {
      try {
        const { createFlight } = await import('../three/flight.js');
        if (gone) return;
        const f = await createFlight(el, {
          code, map: MAP[code], top: terrain[code], terrain: asset(`terrain/${code}.png`), scenes: SCENES[code],
          pins: rows.filter((r) => r.at).map((r) => ({ at: r.at, y: r.year })).slice(0, 900),
          night: document.documentElement.dataset.theme === 'night',
          small: innerWidth < 960,
          calm: still(),
        });
        if (gone) return f.dispose();
        flight.current = f;
        f.night(document.documentElement.dataset.theme === 'night'); // it may have changed while loading
        re.observe(el);
        fit();
        follow.current(true);
        setState('ready');
      } catch (e) {
        console.error(e);
        if (!gone) setState('failed');
      }
    })();
    return () => {
      gone = true;
      re.disconnect();
      flight.current?.dispose();
      flight.current = null;
    };
  }, [code, ready]);
  useEffect(() => flight.current?.night(theme === 'night'), [theme]);

  const pm = era === eraCount - 1 ? inOffice(PRIME_MINISTERS, LAST)[0]?.[2] : null;
  return (
    <div className={`journey ${state}`} ref={box}>
      <div className="stage">
        {/* A new canvas per state: a WebGL context can't be handed over. */}
        <canvas key={code} ref={canvas} aria-hidden="true" />
        <div className="banner" ref={banner} aria-hidden="true">
          <b>{eras[era].title}</b>
          <span>{yearLabel(eras[era].from)}, {eras[era].scene.place}</span>
        </div>
        {state === 'wait' && <p className="stage-note">Raising the hills…</p>}
        {state === 'failed' && <p className="stage-note">3D is switched off in this browser. The whole story is still here as text.</p>}
      </div>
      <div className="chapters">
        {children}
        {eras.map((e, i) => <Era key={e.from} code={code} era={e} i={i} rowsReady={ready} onState={onState} onEra={onArchive} />)}
        <section className="landing">
          <div>
            <h2>{nameOf(code)}, all of it at once</h2>
            <p>Every scene you flew through, set close to where it happened.{pm && ` ${pm} is prime minister.`}</p>
          </div>
        </section>
      </div>
    </div>
  );
});
export default Journey;
