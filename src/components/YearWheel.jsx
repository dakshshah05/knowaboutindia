import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from 'motion/react';
import { FIRST, LAST, MAX_POS, STEP_DEG, clamp, gridYears, nearestStop, nextIn, parseYear, prevIn, stopsFor, toPos, toYear, yearLabel } from '../lib/time.js';

const GRID = gridYears();
const SPOKES = Array.from({ length: 24 }, (_, i) => i * STEP_DEG);
const polar = (r, deg) => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)];
const wrap = (deg) => ((((deg + 180) % 360) + 360) % 360) - 180;
const NEAR = 8; // spokes drawn either side of the needle

const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);

// A year picker shaped like the Ashoka Chakra. One spoke is one step of time.
// `side="left"` reads at three o'clock, `side="bottom"` at twelve o'clock.
export default function YearWheel({ year, onChange, events, eras, side = 'left' }) {
  const still = useReducedMotion();
  const face = useRef(null);
  const pos = useMotionValue(toPos(year));
  const drag = useRef(null);
  const live = useRef(year); // the year last sent to the parent
  const moving = useRef(null);
  const [mid, setMid] = useState(Math.round(toPos(year)));
  const [shown, setShown] = useState(year);
  const [typing, setTyping] = useState(null);
  const [wrong, setWrong] = useState(false);
  const [playing, setPlaying] = useState(false);

  const eventYears = useMemo(() => [...new Set(events.map((e) => e.year))], [events]);
  const stops = useMemo(() => stopsFor([...eventYears, ...eras.map((e) => e.from)]), [eventYears, eras]);
  const needle = side === 'left' ? 0 : -90;
  const turn = useTransform(pos, (p) => `rotate(${needle - p * STEP_DEG}deg)`);

  useMotionValueEvent(pos, 'change', (p) => {
    setMid(Math.round(p));
    setShown(toYear(p));
  });

  const emit = useCallback(
    (y) => {
      if (y === live.current) return;
      live.current = y;
      navigator.vibrate?.(4);
      onChange(y);
    },
    [onChange],
  );

  const glide = useCallback(
    (y, quick) => {
      moving.current?.stop();
      const to = toPos(y);
      if (still) return pos.set(to);
      const gap = Math.abs(to - pos.get());
      moving.current = animate(
        pos,
        to,
        quick
          ? { type: 'spring', stiffness: 260, damping: 30 }
          : { duration: clamp(0.35 + gap * 0.02, 0.4, 1.6), ease: [0.3, 0, 0.1, 1] },
      );
    },
    [pos, still],
  );

  // The year was changed from outside: by a card, the timeline or the address bar.
  useEffect(() => {
    if (drag.current || year === live.current) return;
    live.current = year;
    glide(year);
  }, [year, glide]);
  useEffect(() => () => moving.current?.stop(), []);

  const go = useCallback(
    (y, quick = true) => {
      if (y == null) return;
      emit(y);
      glide(y, quick);
    },
    [emit, glide],
  );
  const take = (y, quick) => {
    setPlaying(false);
    go(y, quick);
  };

  const angle = (e) => {
    const b = face.current.getBoundingClientRect();
    return (Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180) / Math.PI;
  };
  const down = (e) => {
    if (e.button) return;
    setPlaying(false);
    moving.current?.stop();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { a: angle(e), t: e.timeStamp, speed: 0, moved: 0, x: e.clientX, y: e.clientY };
  };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    const a = angle(e);
    const step = -wrap(a - d.a) / STEP_DEG;
    const dt = Math.max(1, e.timeStamp - d.t);
    d.speed = d.speed * 0.6 + (step / dt) * 400;
    d.a = a;
    d.t = e.timeStamp;
    d.moved = Math.max(d.moved, Math.hypot(e.clientX - d.x, e.clientY - d.y));
    const p = clamp(pos.get() + step, 0, MAX_POS);
    pos.set(p);
    emit(nearestStop(stops, p));
  };
  const up = (e) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    // A tap brings that part of the rim to the needle. A flick keeps rolling.
    const tapped = d.moved < 6;
    const extra = tapped ? wrap(angle(e) - needle) / STEP_DEG : e.timeStamp - d.t > 80 ? 0 : clamp(d.speed * 0.3, -14, 14);
    go(nearestStop(stops, clamp(pos.get() + extra, 0, MAX_POS)));
  };

  useEffect(() => {
    const el = face.current;
    let sum = 0;
    const roll = (e) => {
      e.preventDefault();
      setPlaying(false);
      sum += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(sum) < 40) return;
      const y = sum > 0 ? nextIn(stops, live.current) : prevIn(stops, live.current);
      sum = 0;
      go(y);
    };
    el.addEventListener('wheel', roll, { passive: false });
    return () => el.removeEventListener('wheel', roll);
  }, [stops, go]);

  const keys = (e) => {
    const y = live.current;
    const to = {
      ArrowRight: () => nextIn(stops, y),
      ArrowDown: () => nextIn(stops, y),
      ArrowLeft: () => prevIn(stops, y),
      ArrowUp: () => prevIn(stops, y),
      PageDown: () => nextIn(eventYears, y),
      PageUp: () => prevIn(eventYears, y),
      Home: () => FIRST,
      End: () => LAST,
    }[e.key];
    if (!to) return;
    e.preventDefault();
    take(to());
  };

  // Play walks through every recorded event in order.
  useEffect(() => {
    if (!playing) return;
    const next = nextIn(eventYears, year);
    if (next == null) return setPlaying(false);
    const t = setTimeout(() => onChange(next), 3200);
    return () => clearTimeout(t);
  }, [playing, year, eventYears, onChange]);

  const play = () => {
    if (!playing) onChange(nextIn(eventYears, year) ?? eventYears[0]);
    setPlaying(!playing);
  };

  const submit = (e) => {
    e.preventDefault();
    const y = parseYear(typing);
    if (y == null) return setWrong(true);
    setTyping(null);
    setWrong(false);
    go(y, false);
  };

  const isNear = (y, n = NEAR) => Math.abs(toPos(y) - mid) <= n;
  const before = prevIn(eventYears, year);
  const after = nextIn(eventYears, year);

  return (
    <div className={`wheel wheel-${side}`}>
      <div
        ref={face}
        className="wheel-face"
        role="slider"
        tabIndex={0}
        aria-label="Year. Arrow keys move one step. Page Up and Page Down jump between events."
        aria-valuemin={FIRST}
        aria-valuemax={LAST}
        aria-valuenow={year}
        aria-valuetext={yearLabel(year)}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={keys}
      >
        <motion.div className="wheel-turn" style={{ transform: turn }}>
          <svg viewBox="-500 -500 1000 1000" aria-hidden="true">
            <circle r="498" className="w-rim" />
            <circle r="392" className="w-disc" />
            {eras.map((e, i) => {
              // One arc per ruling era, clipped to the visible stretch of time.
              const a = Math.max(toPos(e.from), mid - NEAR - 2) * STEP_DEG + 0.5;
              const b = Math.min(toPos(e.to ?? LAST), mid + NEAR + 2) * STEP_DEG - 0.5;
              if (b - a < 1) return null;
              return <path key={e.from} className={i % 2 ? 'w-era odd' : 'w-era'} d={`M${polar(374, a)}A374 374 0 ${b - a > 180 ? 1 : 0} 1 ${polar(374, b)}`} />;
            })}
            {SPOKES.map((a) => (
              <path key={a} className="w-spoke" d="M64 0 210 11 352 0 210-11Z" transform={`rotate(${a})`} />
            ))}
            <circle r="70" className="w-hub" />
            <circle r="26" className="w-pin" />
            {GRID.filter((y) => isNear(y)).map((y) => (
              <g key={y} transform={`rotate(${toPos(y) * STEP_DEG})`} className={toPos(y) === mid ? 'w-tick on' : 'w-tick'}>
                <line x1="396" x2="408" />
                <text transform={side === 'left' ? 'translate(440 0)' : 'translate(438 0) rotate(90)'} textAnchor="middle" dy=".34em">
                  {y < 0 ? `${-y} BCE` : y}
                </text>
              </g>
            ))}
            {events.filter((e) => isNear(e.year)).map((e) => {
              const [cx, cy] = polar(486, toPos(e.year) * STEP_DEG);
              return <circle key={e.year + e.title} cx={cx} cy={cy} r="7" className={`w-mark k-${e.kind}`} />;
            })}
          </svg>
        </motion.div>
      </div>

      <div className="wheel-read">
        {typing == null ? (
          <button className="wheel-year" onClick={() => { setPlaying(false); setTyping(''); }} title="Type a year">
            <span className="digits">{Math.abs(shown)}</span>
            {shown < 1000 && <span className="age">{shown < 0 ? 'BCE' : 'CE'}</span>}
            <span className="sr">. Click to type a year.</span>
          </button>
        ) : (
          <form className="wheel-type" onSubmit={submit}>
            <input
              autoFocus
              value={typing}
              onChange={(e) => { setTyping(e.target.value); setWrong(false); }}
              onKeyDown={(e) => e.key === 'Escape' && setTyping(null)}
              onBlur={() => !typing && setTyping(null)}
              placeholder="1857"
              aria-label="Year, for example 1857 or 261 BCE"
              aria-invalid={wrong}
            />
            <button>Go</button>
            {wrong && <p role="alert">Enter a year from 2600 BCE to 2026.</p>}
          </form>
        )}
        <div className="wheel-ctl">
          <button onClick={() => take(before, false)} disabled={before == null} aria-label="Previous event" title="Previous event">
            <Icon d="m15 5-7 7 7 7" />
          </button>
          <button onClick={play} aria-label={playing ? 'Pause history' : 'Play history'} title={playing ? 'Pause history' : 'Play history'} className={playing ? 'on' : ''}>
            <Icon d={playing ? 'M8 5v14M16 5v14' : 'M8 5v14l11-7Z'} />
          </button>
          <button onClick={() => take(after, false)} disabled={after == null} aria-label="Next event" title="Next event">
            <Icon d="m9 5 7 7-7 7" />
          </button>
        </div>
        <p className="wheel-hint">Drag the wheel, or click the year to type one.</p>
      </div>
    </div>
  );
}
