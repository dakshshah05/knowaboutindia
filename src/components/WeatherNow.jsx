import { PLACE } from '../data/index.js';
import { useJson } from '../lib/hooks.js';
import { skyText, weatherUrl } from '../lib/weather.js';

const day = (iso) => new Date(`${iso}T12:00`).toLocaleDateString('en-IN', { weekday: 'long' });

export default function WeatherNow({ code, capital }) {
  const { data, error, retry } = useJson(weatherUrl([PLACE[code]]));
  return (
    <section className="sky" aria-labelledby="sky-h">
      <h2 id="sky-h">Weather now in {capital.replace(/ \(.*/, '')}</h2>
      {error && <p>The weather service didn’t answer. <button className="link" onClick={retry}>Try again</button></p>}
      {!data && !error && <p>Checking the sky…</p>}
      {data && (
        <>
          <p className="sky-now">
            <strong>{Math.round(data.current.temperature_2m)}°C</strong>
            <span>{skyText(data.current.weather_code)}. Humidity {data.current.relative_humidity_2m}%, wind {Math.round(data.current.wind_speed_10m)} km/h.</span>
          </p>
          <ul>
            {data.daily.time.slice(1).map((t, i) => (
              <li key={t}>
                <b>{day(t)}</b>
                <span>{skyText(data.daily.weather_code[i + 1])}</span>
                <span>{Math.round(data.daily.temperature_2m_min[i + 1])}–{Math.round(data.daily.temperature_2m_max[i + 1])}°</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
