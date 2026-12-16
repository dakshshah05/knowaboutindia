import { useEffect, useRef, useState } from 'react';
import Tilt from './Tilt.jsx';
import { asset } from '../data/index.js';
import { yearLabel } from '../lib/time.js';

function status(p, year) {
  if (!('y' in p)) return { text: '' };
  if (p.y == null) return { text: 'Shaped by nature' };
  // The site is older than the building that stands there today.
  if (p.now) return { text: `Today’s ${p.now} dates from ${yearLabel(p.y)}` };
  return p.y > year ? { text: `Not here until ${yearLabel(p.y)}`, missing: true } : { text: `Here since ${yearLabel(p.y)}` };
}

export function Places({ items, year, onYear }) {
  const [open, setOpen] = useState(null);
  const box = useRef(null);
  useEffect(() => {
    if (open) box.current.showModal();
  }, [open]);
  const missing = items.filter((p) => status(p, year).missing).length;

  return (
    <section className="places" aria-labelledby="pl-h">
      <h2 id="pl-h">Places to see</h2>
      <p>
        {missing
          ? `${missing} of these did not exist yet in ${yearLabel(year)}. Turn the wheel forward and they appear.`
          : 'Click a photograph to read about it.'}
      </p>
      <div className="place-grid">
        {items.map((p) => {
          const s = status(p, year);
          return (
            <Tilt key={p.n} as="button" className={`place ${s.missing ? 'missing' : ''}`} onClick={() => setOpen(p)}>
              <img src={asset(p.img)} alt="" loading="lazy" />
              <span className="place-cap">
                <b>{p.n}</b>
                {s.text && <small>{s.text}</small>}
              </span>
            </Tilt>
          );
        })}
      </div>
      <dialog ref={box} className="photo" onClose={() => setOpen(null)} onClick={(e) => e.target === box.current && box.current.close()} aria-labelledby="ph-h">
        {open && (
          <div>
            <img src={asset(open.img)} alt={open.n} />
            <div className="photo-text">
              <h3 id="ph-h">{open.n}</h3>
              <p>{open.d}</p>
              {open.y != null && open.y !== year && (
                <button className="pill solid" onClick={() => { onYear(open.y); box.current.close(); }}>Go to {yearLabel(open.y)}</button>
              )}
              <button className="pill" onClick={() => box.current.close()}>Close</button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}

// An endless row of dishes. It stops when you point at it or tab into it.
export function FoodRail({ items }) {
  const copies = Math.max(2, 2 * Math.ceil(6 / items.length));
  return (
    <section className="food" aria-labelledby="fd-h">
      <h2 id="fd-h">On the plate today</h2>
      <div className="rail">
        <ul style={{ '--n': (items.length * copies) / 2 }}>
          {Array.from({ length: copies }, (_, k) =>
            items.map((f) => (
              <li key={k + f.n} aria-hidden={k > 0}>
                <img src={asset(f.img)} alt="" loading="lazy" />
                <div>
                  <b>{f.n}</b>
                  <p>{f.d}</p>
                </div>
              </li>
            )),
          )}
        </ul>
      </div>
    </section>
  );
}
