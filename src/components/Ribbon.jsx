import { motion } from 'motion/react';
import { LAST, toPos, yearLabel } from '../lib/time.js';

// The whole story at a glance: each ruling era as a segment you can click.
export default function Ribbon({ eras, year, onYear }) {
  return (
    <div className="ribbon" role="group" aria-label="Eras">
      {eras.map((e) => {
        const on = year >= e.from && year < (e.to ?? LAST + 1);
        const from = toPos(e.from);
        const span = toPos(e.to ?? LAST) - from;
        return (
          <div key={e.from} className="ribbon-seg" style={{ flexGrow: span }}>
            <button
              className={on ? 'on' : ''}
              aria-current={on ? 'true' : undefined}
              aria-label={`${e.title}, from ${yearLabel(e.from)}`}
              title={`${e.title}, from ${yearLabel(e.from)}`}
              onClick={() => onYear(e.from)}
            >
              <span>{e.title}</span>
            </button>
            {on && (
              <motion.i
                layoutId="ribbon-pin"
                className="ribbon-pin"
                style={{ left: `${Math.min(1, (toPos(year) - from) / span) * 100}%` }}
                transition={{ type: 'spring', stiffness: 260, damping: 30 }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
