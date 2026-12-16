import { useEffect, useRef, useState } from 'react';
import { MAP, asset } from '../data/index.js';
import { LANDMARKS } from '../data/landmarks.js';
import terrain from '../data/terrain.json';
import { useTheme } from '../lib/hooks.js';

const Btn = ({ label, d, onClick }) => (
  <button onClick={onClick} aria-label={label} title={label}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>
  </button>
);

// A 3D model you can turn. `mode` is "landmark" or "relief". It starts when it comes into view.
export default function Model({ code, mode = 'landmark', pins, label }) {
  const canvas = useRef(null);
  const view = useRef(null);
  const [theme] = useTheme();
  const [state, setState] = useState('wait');
  useEffect(() => {
    let gone = false;
    let seen = false;
    const el = canvas.current;
    const fit = () => view.current?.size(el.clientWidth, el.clientHeight);
    const box = new ResizeObserver(fit);
    const watch = new IntersectionObserver(async ([e]) => {
      if (e.isIntersecting && !seen) {
        seen = true;
        try {
          const { createViewer } = await import('../three/viewer.js');
          const v = await createViewer(el, {
            mode, code, map: MAP[code], top: terrain[code], terrain: asset(`terrain/${code}.png`), spec: LANDMARKS[code].spec, pins,
            calm: matchMedia('(prefers-reduced-motion: reduce)').matches,
            night: document.documentElement.dataset.theme === 'night',
          });
          if (gone) return v.dispose();
          view.current = v;
          fit();
          v.run(true);
          setState('ready');
        } catch (err) {
          console.error(err);
          if (!gone) setState('failed');
        }
      } else view.current?.run(e.isIntersecting);
    }, { rootMargin: '120px' });
    watch.observe(el);
    box.observe(el);
    return () => {
      gone = true;
      watch.disconnect();
      box.disconnect();
      view.current?.dispose();
      view.current = null;
    };
  }, [code, mode, pins]);
  useEffect(() => view.current?.night(theme === 'night'), [theme]);

  return (
    <div className="model">
      <canvas key={`${code}${mode}`} ref={canvas} role="img" aria-label={label} />
      {state === 'wait' && <p className="model-note">Building the model…</p>}
      {state === 'failed' && <p className="model-note">This browser can’t draw 3D. Turn on hardware acceleration in its settings, then reload.</p>}
      {state === 'ready' && (
        <div className="model-ctl">
          <Btn label="Turn left" d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" onClick={() => view.current.turn(-0.5)} />
          <Btn label="Turn right" d="m15 14 5-5-5-5m5 5H10a6 6 0 0 0 0 12h3" onClick={() => view.current.turn(0.5)} />
          <Btn label="Zoom in" d="M12 5v14M5 12h14" onClick={() => view.current.zoom(0.8)} />
          <Btn label="Zoom out" d="M5 12h14" onClick={() => view.current.zoom(1.25)} />
        </div>
      )}
    </div>
  );
}

// The landmark, the state in relief and, where one exists, a detailed model on Sketchfab.
export function ModelTabs({ code, name, pins }) {
  const { name: what, place, scan } = LANDMARKS[code];
  const [tab, setTab] = useState('landmark');
  const tabs = [['landmark', what], ['relief', `${name} in relief`], ...(scan ? [['scan', scan[1] === what ? 'Detailed model' : scan[1]]] : [])];
  return (
    <section className="in3d" aria-labelledby="in3d-h">
      <h2 id="in3d-h">Turn it in 3D</h2>
      <div className="seg" role="group" aria-label="Choose a model">
        {tabs.map(([k, t]) => (
          <button key={k} aria-pressed={tab === k} className={tab === k ? 'lit' : ''} onClick={() => setTab(k)}>{t}</button>
        ))}
      </div>
      {tab === 'scan' ? (
        <div className="model">
          <iframe title={`${scan[1]}, 3D model`} src={`https://sketchfab.com/models/${scan[0]}/embed?autostart=1&dnt=1`} allow="autoplay; fullscreen; xr-spatial-tracking" allowFullScreen />
        </div>
      ) : (
        <Model key={code + tab} code={code} mode={tab} pins={tab === 'relief' ? pins : undefined} label={tab === 'landmark' ? `Model of ${what}, ${place}` : `${name} with its hills raised`} />
      )}
      <p className="fine">
        {tab === 'landmark' && `${what}, ${place}. A simplified model made for this site. Drag to turn it.`}
        {tab === 'relief' && `Real elevation, with heights exaggerated. The highest point is about ${terrain[code].toLocaleString('en-IN')} m. Gold marks are places in the archive below.`}
        {tab === 'scan' && <>Model by {scan[2]}, streamed from <a href={`https://sketchfab.com/3d-models/${scan[0]}`}>Sketchfab</a>.</>}
      </p>
    </section>
  );
}
