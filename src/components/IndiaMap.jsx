import { forwardRef, memo, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { createPopper } from '@popperjs/core';
import { animate, useReducedMotion } from 'motion/react';
import { MAP, CODES, nameOf } from '../data/index.js';

const VIEW = [-10, -14, 632, 724];
// Each outline starts with a relative move, so pin the first point before joining them.
const ALL = Object.values(MAP).map((m) => m.d.replace(/^m\s*(\S+)\s/, 'M$1 l')).join(' ');
export const TINY = CODES.filter((c) => MAP[c].b[2] * MAP[c].b[3] < 130);
const ISLANDS = ['AN', 'LD'];
export const centre = (c) => [MAP[c].b[0] + MAP[c].b[2] / 2, MAP[c].b[1] + MAP[c].b[3] / 2];

// The map's thickness. It has its own layer so hovering a state never repaints it.
const Slab = memo(() => (
  <svg viewBox={VIEW.join(' ')} className="map-slab" aria-hidden="true">
    {[12, 9, 6, 3].map((y) => (
      <path key={y} d={ALL} transform={`translate(0 ${y})`} />
    ))}
  </svg>
));

const Region = memo(function Region({ code, fill, label, className, onPick, onHover }) {
  const pick = onPick && (() => onPick(code));
  const [x, y] = centre(code);
  const small = TINY.includes(code);
  return (
    <g
      className={`region ${className}`}
      style={{ fill }}
      onClick={pick}
      onPointerEnter={(e) => e.pointerType === 'mouse' && onHover(code)}
      onPointerLeave={() => onHover(null)}
      onFocus={(e) => e.currentTarget.matches(':focus-visible') && onHover(code, e.currentTarget)}
      onBlur={() => onHover(null)}
      onKeyDown={(e) => {
        if (!pick || (e.key !== 'Enter' && e.key !== ' ')) return;
        e.preventDefault();
        pick();
      }}
      {...(pick ? { role: 'button', tabIndex: 0, 'aria-label': label } : {})}
    >
      <path d={MAP[code].d} />
      {small && <circle cx={x} cy={y} r="5.5" className="pin" />}
      {(small || ISLANDS.includes(code)) && (
        <ellipse cx={x} cy={y} rx={Math.max(10, MAP[code].b[2] / 2)} ry={Math.max(10, MAP[code].b[3] / 2)} className="hit" />
      )}
    </g>
  );
});

const IndiaMap = forwardRef(function IndiaMap(
  { fillFor, classFor, onPick, tip, labelFor = nameOf, slab = false, lift = true, label = 'Map of India' },
  ref,
) {
  const svg = useRef(null);
  const tipEl = useRef(null);
  const popper = useRef(null);
  const mouse = useRef([0, 0]);
  const anchor = useRef(null);
  const [hover, setHover] = useState(null);
  const still = useReducedMotion();

  const onHover = useCallback((code, el = null) => {
    anchor.current = el;
    setHover(code);
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      // Flies into one state. Resolves when the camera arrives.
      zoomTo(code) {
        setHover(null);
        if (still) return Promise.resolve();
        const [x, y, w, h] = MAP[code].b;
        const width = Math.max(w * 1.5, h * 1.3, 26);
        const height = (width * VIEW[3]) / VIEW[2];
        const to = [x + w / 2 - width / 2, y + h / 2 - height / 2, width, height];
        return animate(0, 1, {
          duration: 0.85,
          ease: [0.7, 0, 0.2, 1],
          onUpdate: (t) => svg.current?.setAttribute('viewBox', VIEW.map((v, i) => v + (to[i] - v) * t).join(' ')),
        });
      },
    }),
    [still],
  );

  const hasTip = Boolean(tip);
  useEffect(() => {
    if (!hasTip) return;
    const at = {
      getBoundingClientRect: () => anchor.current?.getBoundingClientRect() ?? new DOMRect(...mouse.current, 0, 0),
    };
    popper.current = createPopper(at, tipEl.current, {
      placement: 'top',
      modifiers: [
        { name: 'offset', options: { offset: [0, 18] } },
        { name: 'preventOverflow', options: { padding: 12 } },
      ],
    });
    return () => popper.current.destroy();
  }, [hasTip]);
  useEffect(() => {
    popper.current?.update();
  }, [hover]);

  const up = hover && lift && onPick ? MAP[hover] : null;

  return (
    <div
      className="map"
      onPointerMove={(e) => {
        mouse.current = [e.clientX, e.clientY];
        if (hover) popper.current?.update();
      }}
    >
      {slab && <Slab />}
      <svg ref={svg} viewBox={VIEW.join(' ')} className="map-top" role="group" aria-label={label}>
        {CODES.map((c) => (
          <Region key={c} code={c} fill={fillFor?.(c)} className={classFor?.(c) ?? ''} label={labelFor(c)} onPick={onPick} onHover={onHover} />
        ))}
        {up && (
          <g className="raised" key={hover}>
            {TINY.includes(hover) && <circle cx={centre(hover)[0]} cy={centre(hover)[1]} r="8" />}
            <path d={up.d} className="raised-side" transform="translate(0 4)" />
            <path d={up.d} className="raised-side" transform="translate(0 2)" />
            <path d={up.d} />
          </g>
        )}
      </svg>
      {hasTip && (
        <div ref={tipEl} className={`tip ${hover ? 'on' : ''}`} role="tooltip">
          {hover && tip(hover)}
        </div>
      )}
    </div>
  );
});
export default IndiaMap;
