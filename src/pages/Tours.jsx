import { useState } from 'react';
import Tilt from '../components/Tilt.jsx';
import { asset } from '../data/index.js';
import { useTitle } from '../lib/hooks.js';

const TOURS = [
  ['taj-mahal-india', 'Taj Mahal', 'UP', 'UP/place-taj-mahal'],
  ['taj-mahal-india-2', 'Taj Mahal, second flight', 'UP', 'UP/place-taj-mahal'],
  ['agra-fort-india', 'Agra Fort', 'UP', 'UP/place-agra-fort'],
  ['fatehpur-sikri-india', 'Fatehpur Sikri', 'UP'],
  ['india_varanasi', 'Varanasi', 'UP', 'UP/place-ganges-river'],
  ['akshardham-india', 'Akshardham', 'DL', 'DL/place-swaminarayan'],
  ['delhi-india', 'Delhi', 'DL', 'DL/place-india-gate'],
  ['jaipur-india', 'Jaipur', 'RJ', 'RJ/place-amber-palace'],
  ['goa-north-1', 'North Goa', 'GA', 'GA/place-baga'],
  ['goa-north-2', 'North Goa, second flight', 'GA', 'GA/place-pabo'],
  ['andaman_islands', 'Andaman Islands', 'AN', 'AN/place-port'],
  ['india', 'Highlights of India'],
];

// The players are heavy, so nothing loads from AirPano until a tour is chosen.
export default function Tours() {
  useTitle('360° tours');
  const [on, setOn] = useState(null);
  return (
    <section className="page">
      <h1>Look around in 360°</h1>
      <p>Choose a place, then drag inside the picture to look in any direction. The panoramas are hosted by AirPano.</p>
      {on && (
        <div className="player">
          <iframe key={on[0]} title={`360° view of ${on[1]}`} src={`https://www.airpano.com/embed.php?3D=${on[0]}`} allowFullScreen />
          <p>
            <b>{on[1]}</b>{' '}
            <span>Blank? Your network may block AirPano. <a href={`https://www.airpano.com/embed.php?3D=${on[0]}`} target="_blank" rel="noreferrer">Open it in a new tab</a></span>{' '}
            <button className="pill" onClick={() => setOn(null)}>Close</button>
          </p>
        </div>
      )}
      <div className="place-grid">
        {TOURS.map((t) => (
          <Tilt key={t[0]} as="button" className={`place ${on === t ? 'on' : ''} ${t[3] ? '' : 'plain'}`} onClick={() => { setOn(t); scrollTo({ top: 0, behavior: 'smooth' }); }}>
            {t[3] && <img src={asset(`images/${t[3]}.webp`)} alt="" loading="lazy" />}
            <span className="place-cap"><b>{t[1]}</b></span>
          </Tilt>
        ))}
      </div>
    </section>
  );
}
