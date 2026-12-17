import { memo, useEffect, useId, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CODES, MAP, nameOf } from '../data/index.js';

// Shared pieces for the map pages: the dark sheet every map lies on, its switches and its year bar.
export const INDIA = [-12, -16, 636, 728];
export const WIDE = [-165, -22, 800, 740]; // with the neighbours

export const n = (v) => Math.round(v).toLocaleString('en-IN');

export function Seg({ label, options, value, onChange }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map(([k, t]) => (
        <button key={k} aria-pressed={k === value} className={k === value ? 'lit' : ''} onClick={() => onChange(k)}>{t}</button>
      ))}
    </div>
  );
}

// Keeps the open tab in the address, so it can be linked to.
export function useTab(tabs, key = 'tab') {
  const [params, set] = useSearchParams();
  const tab = tabs.some(([k]) => k === params.get(key)) ? params.get(key) : tabs[0][0];
  return [tab, (k) => set(k === tabs[0][0] ? {} : { [key]: k }, { replace: true })];
}

export const Wait = ({ r, what = 'This' }) =>
  r.error ? <p>{what} didn’t load. <button className="link" onClick={r.retry}>Try again</button></p> : <p className="page-wait" role="status">Loading…</p>;

export function Sheet({ view = INDIA, label, note, children, className = '', onLeave }) {
  return (
    <figure className={`sheet ${className}`}>
      <svg viewBox={view.join(' ')} role="group" aria-label={label} onPointerLeave={onLeave}>{children}</svg>
      <figcaption aria-live="polite">{note}</figcaption>
    </figure>
  );
}

// The states as plain shapes. `on` is a list of codes to light up.
export const States = memo(function States({ on, fill, onPick, onHover }) {
  const set = on && new Set(on);
  const button = (c) => onPick && {
    role: 'button', tabIndex: 0, 'aria-label': nameOf(c), onClick: () => onPick(c),
    onKeyDown: (e) => ['Enter', ' '].includes(e.key) && (e.preventDefault(), onPick(c)),
  };
  return (
    <g className="sts">
      {CODES.map((c) => (
        <path key={c} d={MAP[c].d} className={set?.has(c) ? 'on' : ''} style={fill && { fill: fill(c) }} onPointerEnter={onHover && (() => onHover(c))} {...button(c)}>
          {!onHover && <title>{nameOf(c)}</title>}
        </path>
      ))}
    </g>
  );
});

// A slider over a list of stops, with a play button.
export function Stops({ items, at, onChange, label, text = String, pace = 1400, autoplay = false }) {
  const [playing, setPlaying] = useState(autoplay && !matchMedia('(prefers-reduced-motion: reduce)').matches);
  const id = useId();
  useEffect(() => {
    if (!playing) return undefined;
    const t = setTimeout(() => (at < items.length - 1 ? onChange(at + 1) : setPlaying(false)), pace);
    return () => clearTimeout(t);
  }, [playing, at, items.length, onChange, pace]);
  const go = (i) => {
    setPlaying(false);
    onChange(i);
  };
  return (
    <div className="stops">
      <button className="round" aria-label={playing ? 'Pause' : 'Play'} onClick={() => { if (!playing && at === items.length - 1) onChange(0); setPlaying(!playing); }}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={playing ? 'M8 5v14M16 5v14' : 'M8 5v14l11-7Z'} /></svg>
      </button>
      <button className="step" aria-label="Back" disabled={!at} onClick={() => go(at - 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg></button>
      <label htmlFor={id} className="sr">{label}</label>
      <input id={id} type="range" min="0" max={items.length - 1} value={at} onChange={(e) => go(+e.target.value)} aria-valuetext={text(items[at])} />
      <button className="step" aria-label="Forward" disabled={at === items.length - 1} onClick={() => go(at + 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg></button>
      <output htmlFor={id}>{text(items[at])}</output>
    </div>
  );
}

export function StatePick({ value, onChange, label = 'State', all = 'All India' }) {
  return (
    <select value={value ?? ''} onChange={(e) => onChange(e.target.value || null)} aria-label={label}>
      {all && <option value="">{all}</option>}
      {CODES.map((c) => <option key={c} value={c}>{nameOf(c)}</option>)}
    </select>
  );
}

// A list that shows a page at a time.
export function More({ items, page = 60, className, children }) {
  const [shown, setShown] = useState(page);
  useEffect(() => setShown(page), [items, page]);
  return (
    <>
      <ul className={className}>{items.slice(0, shown).map(children)}</ul>
      {items.length > shown && <button className="pill" onClick={() => setShown(shown + page * 2)}>Show {Math.min(page * 2, items.length - shown)} more</button>}
    </>
  );
}

export const poly = (a) => {
  let s = '';
  for (let i = 0; i < a.length; i += 2) s += `${i ? 'L' : 'M'}${a[i]} ${a[i + 1]}`;
  return s;
};
