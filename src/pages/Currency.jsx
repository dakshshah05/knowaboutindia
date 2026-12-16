import { useState } from 'react';
import { useJson, useTitle } from '../lib/hooks.js';

const COMMON = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'JPY', 'AUD', 'SGD'];
const show = (n) => n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: n < 1 ? 4 : 2 });
const names = new Intl.DisplayNames(['en'], { type: 'currency' });
const label = (c) => {
  try {
    return names.of(c);
  } catch {
    return c;
  }
};

export default function Currency() {
  useTitle('Currency');
  const { data, error, retry } = useJson('https://open.er-api.com/v6/latest/INR');
  const [amount, setAmount] = useState('100');
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('INR');
  const rates = data?.rates;
  const n = Number(amount);
  const ok = amount !== '' && Number.isFinite(n) && n >= 0;
  const result = rates && ok ? (n / rates[from]) * rates[to] : null;
  const options = rates && [...COMMON, ...Object.keys(rates).filter((c) => !COMMON.includes(c)).sort()];
  const pick = (id, text, value, set) => (
    <label htmlFor={id}>
      {text}
      <select id={id} value={value} onChange={(e) => set(e.target.value)}>
        {options.map((c) => <option key={c} value={c}>{c}, {label(c)}</option>)}
      </select>
    </label>
  );
  return (
    <section className="page">
      <h1>What’s that in rupees?</h1>
      {error && <p>Exchange rates didn’t load. <button className="link" onClick={retry}>Try again</button></p>}
      {!data && !error && <p>Loading today’s rates…</p>}
      {rates && (
        <div className="fx">
          <label htmlFor="amt">
            Amount
            <input id="amt" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} aria-invalid={!ok} />
          </label>
          {pick('from', 'From', from, setFrom)}
          <button className="round" onClick={() => { setFrom(to); setTo(from); }} aria-label="Swap currencies">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h15m-4-4 4 4-4 4M20 16H5m4-4-4 4 4 4" /></svg>
          </button>
          {pick('to', 'To', to, setTo)}
          <output aria-live="polite">
            {ok ? <><strong>{show(result)}</strong> {label(to)}</> : 'Enter an amount, such as 100.'}
          </output>
          <ul>
            {COMMON.filter((c) => c !== 'INR').map((c) => (
              <li key={c}><button onClick={() => { setFrom(c); setTo('INR'); setAmount('1'); }}>1 {c}<b>₹{show(1 / rates[c])}</b></button></li>
            ))}
          </ul>
        </div>
      )}
      <p className="fine">
        {data && `Updated ${new Date(data.time_last_update_unix * 1000).toLocaleDateString('en-IN', { dateStyle: 'long' })}. `}
        <a href="https://www.exchangerate-api.com">Rates by Exchange Rate API</a>.
      </p>
    </section>
  );
}
