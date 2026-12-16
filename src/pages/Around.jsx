import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Look, Thumb } from '../components/Look.jsx';
import { CODES, MAP, nameOf } from '../data/index.js';
import { AROUND, FAMOUS, VIEWS } from '../data/around.js';
import { useTitle } from '../lib/hooks.js';
import { scrollToY } from '../lib/scroll.js';

export default function Around() {
  const [params, setParams] = useSearchParams();
  const view = VIEWS[params.get('at')] ?? FAMOUS[0];
  const [playing, setPlaying] = useState(null); // the film that has been started
  useTitle(`${view.place} in 360°`);
  const pick = (v) => {
    setPlaying(v.id);
    setParams({ at: v.id }, { replace: true });
    scrollToY(0);
  };
  const [x, y, w, h] = MAP[view.code].b;
  const m = Math.max(w, h) * 0.06;
  return (
    <section className="page around">
      <header className="around-top">
        <h1>{view.place}</h1>
        <Link to={`/state/${view.code}`}>
          <svg viewBox={`${x - m} ${y - m} ${w + 2 * m} ${h + 2 * m}`} aria-hidden="true"><path d={MAP[view.code].d} /></svg>
          {nameOf(view.code)}, its history and music
        </Link>
      </header>
      <Look view={view} playing={playing === view.id} onPlay={() => setPlaying(view.id)} />
      <h2>The places everyone asks for</h2>
      <div className="thumbs big">{FAMOUS.map((v) => <Thumb key={v.id} view={v} on={v === view} onPick={pick} state />)}</div>
      <h2>Every state and territory</h2>
      {CODES.map((c) => (
        <section key={c} className="around-state" aria-label={nameOf(c)}>
          <h3><Link to={`/state/${c}`}>{nameOf(c)}</Link></h3>
          <div className="thumbs">{AROUND[c].map((v) => <Thumb key={v.id} view={v} on={v === view} onPick={pick} />)}</div>
        </section>
      ))}
    </section>
  );
}
