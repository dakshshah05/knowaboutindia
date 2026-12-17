import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import IndiaMap from '../components/IndiaMap.jsx';
import { CODES, CONTENT, PLACE, nameOf } from '../data/index.js';
import { useJson, useTitle } from '../lib/hooks.js';
import { skyText, weatherUrl } from '../lib/weather.js';

const URL_ALL = weatherUrl(CODES.map((c) => PLACE[c]));
const STOPS = [[-5, '#3c4fc4'], [10, '#3f9bc9'], [20, '#4fb58a'], [28, '#f2b01e'], [35, '#e8641b'], [99, '#b8123f']];
const heat = (t) => STOPS.find(([max]) => t <= max)[1];

export default function Weather() {
  useTitle('Weather');
  const { data, error, retry } = useJson(URL_ALL);
  const [by, setBy] = useState('name');
  const now = useMemo(
    () => data && Object.fromEntries(CODES.map((c, i) => [c, data[i].current])),
    [data],
  );
  const order = now ? [...CODES].sort((a, b) => (by === 'name' ? 0 : now[b].temperature_2m - now[a].temperature_2m)) : [];
  return (
    <section className="page">
      <h1>Weather in every capital, right now</h1>
      {error && <p>The weather service didn’t answer. <button className="link" onClick={retry}>Try again</button></p>}
      {!data && !error && <p>Checking {CODES.length} skies…</p>}
      {now && (
        <div className="wx">
          <div className="wx-map">
            <IndiaMap
              fillFor={(c) => heat(now[c].temperature_2m)}
              tip={(c) => (
                <>
                  <strong>{nameOf(c)}</strong>
                  <span>{Math.round(now[c].temperature_2m)}°C, {skyText(now[c].weather_code).toLowerCase()}</span>
                </>
              )}
              label="Map of India coloured by temperature"
            />
            <ul className="wx-key" aria-label="Temperature colours">
              {['Below −5', '−5 to 10', '10 to 20', '20 to 28', '28 to 35', 'Over 35'].map((t, i) => (
                <li key={t}><i style={{ background: STOPS[i][1] }} />{t}°</li>
              ))}
            </ul>
          </div>
          <div>
            <div className="seg" role="group" aria-label="Sort by">
              <button aria-pressed={by === 'name'} className={by === 'name' ? 'lit' : ''} onClick={() => setBy('name')}>A to Z</button>
              <button aria-pressed={by === 'heat'} className={by === 'heat' ? 'lit' : ''} onClick={() => setBy('heat')}>Hottest first</button>
            </div>
            <ul className="wx-list">
              {order.map((c) => (
                <li key={c}>
                  <Link to={`/state/${c}`}>{nameOf(c)}<small>{CONTENT[c].capital.replace(/ \(.*/, '')}</small></Link>
                  <span>{skyText(now[c].weather_code)}</span>
                  <b>{Math.round(now[c].temperature_2m)}°</b>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
      <p className="fine">Weather data by <a href="https://open-meteo.com/">Open-Meteo</a>.</p>
    </section>
  );
}
