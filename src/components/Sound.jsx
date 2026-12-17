import { SOUNDS } from '../data/sounds.js';
import { nameOf } from '../data/index.js';
import { useSound } from '../lib/sound.js';

const Bars = ({ state }) => (
  <span className={`bars ${state}`} aria-hidden="true">
    {state === 'on' || state === 'wait' ? <><i /><i /><i /><i /></> : <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7Z" /></svg>}
  </span>
);

// Sits under the state's name. The same recording is described in full further down.
export function SoundPill({ code }) {
  const { state, toggle } = useSound(code);
  const playing = state === 'on' || state === 'wait';
  return (
    <button className="sound-pill" onClick={toggle} aria-label={`${playing ? 'Pause' : 'Play'}: ${SOUNDS[code].title}`}>
      <Bars state={state} />
      <span>
        <b>{SOUNDS[code].title}</b>
        <small>{{ off: `Hear ${nameOf(code)}`, wait: 'Loading…', blocked: 'Click anywhere to hear it', on: 'Playing. Press to pause', failed: 'Didn’t load. Press to try again' }[state]}</small>
      </span>
    </button>
  );
}

// In the top bar, so it can be silenced from anywhere on the page.
export function SoundSwitch({ code }) {
  const { state, toggle } = useSound(code);
  const playing = state === 'on' || state === 'wait';
  return (
    <button className={`theme sound-switch${playing ? ' on' : ''}`} onClick={toggle} aria-label={playing ? 'Pause the sound' : `Hear ${nameOf(code)}`} title={playing ? 'Pause the sound' : `Hear ${nameOf(code)}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={playing ? 'M4 9v6h4l5 4V5L8 9H4Zm12-.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12' : 'M4 9v6h4l5 4V5L8 9H4Zm12.5.5 5 5m0-5-5 5'} />
      </svg>
    </button>
  );
}

export default function Sound({ code }) {
  const { title, note, by, licence, page } = SOUNDS[code];
  const { state, toggle } = useSound(code);
  const playing = state === 'on' || state === 'wait';
  return (
    <section className="listen" aria-labelledby="listen-h">
      <button className="listen-play" onClick={toggle} aria-label={`${playing ? 'Pause' : 'Play'} ${title}`}><Bars state={state} /></button>
      <div>
        <h2 id="listen-h">{title}</h2>
        <p>{note}</p>
        <p className="fine" role="status">
          {state === 'wait' && 'Loading the recording… '}
          {state === 'blocked' && 'Your browser holds sound back until you click or tap the page. '}
          {state === 'failed' && 'The recording didn’t load. Check your connection and press play again. '}
          <a href={page} target="_blank" rel="noreferrer">{by}</a>{licence && `, ${licence}`}
        </p>
      </div>
    </section>
  );
}
