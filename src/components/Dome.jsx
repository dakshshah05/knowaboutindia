import { useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';
import { CODES, CONTENT, asset, nameOf } from '../data/index.js';

const ROWS = 3;
const COLS = 12;

// Photographs on the outside of a globe. Drag to spin it, click one to go there.
export default function Dome() {
  const ball = useRef(null);
  const box = useRef(null);
  const still = useReducedMotion();
  const go = useNavigate();
  const shots = useMemo(() => {
    const one = CODES.map((c) => ({ c, p: CONTENT[c].places.find((p) => p.img) })).filter((s) => s.p);
    return Array.from({ length: ROWS * COLS }, (_, i) => one[(i * 7) % one.length]);
  }, []);

  useEffect(() => {
    const el = box.current;
    const s = { x: 0, y: 0, v: 0, held: null, frame: 0, seen: false, over: false };
    const paint = () => (ball.current.style.transform = `translateZ(calc(var(--r) * -1)) rotateX(${s.x}deg) rotateY(${s.y}deg)`);
    const tick = () => {
      if (!s.held) {
        const idle = still || s.over ? 0 : 0.05;
        s.v += (idle - s.v) * 0.04;
        s.y += s.v;
        paint();
      }
      s.frame = s.seen ? requestAnimationFrame(tick) : 0;
    };
    const watch = new IntersectionObserver(([e]) => {
      s.seen = e.isIntersecting;
      if (s.seen && !s.frame) s.frame = requestAnimationFrame(tick);
    });
    const down = (e) => {
      s.held = { x: e.clientX, y: e.clientY, id: e.pointerId };
      el.dataset.moved = '';
    };
    const move = (e) => {
      if (!s.held) return;
      const [dx, dy] = [e.clientX - s.held.x, e.clientY - s.held.y];
      if (!el.dataset.moved && Math.hypot(dx, dy) < 5) return;
      if (!el.dataset.moved) {
        el.dataset.moved = '1';
        el.setPointerCapture(e.pointerId);
      }
      s.v = dx * 0.14;
      s.y += s.v;
      s.x = Math.max(-18, Math.min(18, s.x - dy * 0.1));
      s.held = { ...s.held, x: e.clientX, y: e.clientY };
      paint();
    };
    const up = () => (s.held = null);
    const on = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up, pointerenter: () => (s.over = true), pointerleave: () => (s.over = false) };
    for (const k in on) el.addEventListener(k, on[k]);
    watch.observe(el);
    paint();
    return () => {
      s.seen = false;
      cancelAnimationFrame(s.frame);
      watch.disconnect();
      for (const k in on) el.removeEventListener(k, on[k]);
    };
  }, [still]);

  return (
    <div className="dome" ref={box}>
      <div className="dome-ball" ref={ball}>
        {shots.map(({ c, p }, i) => {
          const row = Math.floor(i / COLS);
          const col = (i % COLS) + (row % 2) / 2;
          return (
            <button
              key={i}
              style={{ transform: `rotateY(${(col * 360) / COLS}deg) rotateX(${(1 - row) * 24}deg) translateZ(var(--r))` }}
              onClick={() => !box.current.dataset.moved && go(`/state/${c}`)}
              tabIndex={row === 1 ? 0 : -1}
              aria-label={`${p.n}, ${nameOf(c)}`}
            >
              <img src={asset(p.img)} alt="" loading="lazy" draggable="false" />
              <span>{p.n}<small>{nameOf(c)}</small></span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
