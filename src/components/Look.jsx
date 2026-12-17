import { useState } from 'react';
import { nameOf } from '../data/index.js';
import { AROUND } from '../data/around.js';
import { pause } from '../lib/sound.js';

export const still = (id, size = 'hq') => `https://i.ytimg.com/vi/${id}/${size}default.jpg`;

// A 360° film. It loads from YouTube only once someone presses play.
export function Look({ view, playing, onPlay }) {
  const start = () => {
    pause(false);
    onPlay();
  };
  return (
    <figure className="look">
      <div className="look-box">
        {playing ? (
          <iframe
            key={view.id}
            title={`${view.place}, 360° film`}
            src={`https://www.youtube-nocookie.com/embed/${view.id}?autoplay=1&rel=0&playsinline=1`}
            allow="autoplay; fullscreen; accelerometer; gyroscope; encrypted-media; picture-in-picture; xr-spatial-tracking"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <button className="look-start" onClick={start}>
            <img src={still(view.id, 'maxres')} alt="" onLoad={(e) => e.target.naturalWidth < 200 && (e.target.src = still(view.id))} onError={(e) => { if (!e.target.src.includes('hq')) e.target.src = still(view.id); }} />
            <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7Z" /></svg>Look around</span>
          </button>
        )}
      </div>
      <figcaption>
        <b>{view.place}</b>
        <span>Drag the picture to turn. If it looks flat on a phone, <a href={`https://www.youtube.com/watch?v=${view.id}`} target="_blank" rel="noreferrer">open it in YouTube</a>. Filmed by {view.by}.</span>
      </figcaption>
    </figure>
  );
}

export const Thumb = ({ view, on, onPick, state }) => (
  <button className={`thumb${on ? ' on' : ''}`} aria-pressed={on} onClick={() => onPick(view)}>
    <img src={still(view.id, 'mq')} alt="" loading="lazy" width="320" height="180" />
    <b>{view.place}</b>
    {state && <small>{nameOf(view.code)}</small>}
  </button>
);

// The films of one state, on its own page.
export default function LookAround({ code }) {
  const views = AROUND[code];
  const [view, setView] = useState(views[0]);
  const [playing, setPlaying] = useState(false);
  const pick = (v) => {
    pause(false);
    setView(v);
    setPlaying(true);
  };
  return (
    <section aria-labelledby="look-h">
      <h2 id="look-h">Stand there in 360°</h2>
      <Look view={view} playing={playing} onPlay={() => setPlaying(true)} />
      {views.length > 1 && <div className="thumbs">{views.map((v) => <Thumb key={v.id} view={v} on={v === view} onPick={pick} />)}</div>}
    </section>
  );
}
