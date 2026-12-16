import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { HISTORY, INDIA } from '../data/index.js';
import { KINDS, lastAt } from '../lib/history.js';
import { since, yearLabel } from '../lib/time.js';

const plural = (n, word) => `${n.toLocaleString('en-IN')} ${word}${n === 1 ? '' : 's'}`;

// A stack of cards. The top one is the latest thing to have happened by the chosen year.
export function EventStack({ code, year, onYear }) {
  const { events } = HISTORY[code];
  const i = lastAt(events, year);
  const next = events[i + 1];
  const cards = events.slice(Math.max(0, i - 2), i + 1);
  const nation = INDIA[lastAt(INDIA, year)];

  return (
    <section className="now" aria-labelledby="now-h">
      <h2 id="now-h">What had just happened</h2>
      <div className="stack" aria-live="polite">
        {i < 0 && (
          <div className="card blank">
            <h3>Nothing recorded here yet</h3>
            <p>The first event on this timeline is in {yearLabel(events[0].year)}.</p>
            <button className="pill" onClick={() => onYear(events[0].year)}>Go to {yearLabel(events[0].year)}</button>
          </div>
        )}
        <AnimatePresence initial={false}>
          {cards.map((e, n) => {
            const depth = cards.length - 1 - n;
            const gap = since(e.year, year);
            return (
              <motion.article
                key={e.year + e.title}
                className={`card k-${e.kind}`}
                inert={depth > 0}
                initial={{ opacity: 0, x: 180, rotate: 10 }}
                animate={{ opacity: 1, x: depth * 12, y: depth * -14, rotate: depth * 1.6, scale: 1 - depth * 0.035 }}
                exit={{ opacity: 0, x: 220, rotate: 14, transition: { duration: 0.22 } }}
                transition={{ type: 'spring', stiffness: 240, damping: 26 }}
                style={{ zIndex: 10 - depth }}
              >
                <p className="card-top">
                  <b>{yearLabel(e.year)}</b>
                  <span className="kind">{KINDS[e.kind]}</span>
                </p>
                <h3>{e.title}</h3>
                <p>{e.text}</p>
                <p className="ago">{gap === 0 ? 'This very year' : `${plural(gap, 'year')} before ${yearLabel(year)}`}</p>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </div>
      <div className="stack-nav">
        <button className="pill" disabled={i < 1} onClick={() => onYear(events[events.findLastIndex((e) => e.year < events[i].year)].year)}>Earlier</button>
        {next ? (
          <button className="pill solid" onClick={() => onYear(next.year)}>Next: {next.title}, {yearLabel(next.year)}</button>
        ) : (
          <span>You’ve reached the present.</span>
        )}
      </div>
      {nation && (
        <p className="nation">
          <b>Across India, {yearLabel(nation.year)}</b> {nation.text}
        </p>
      )}
    </section>
  );
}

export function AllEvents({ code, year, onYear }) {
  const { events } = HISTORY[code];
  const [kind, setKind] = useState(null);
  const list = events.filter((e) => !kind || e.kind === kind);
  const now = list[lastAt(list, year)];
  return (
    <section className="all" aria-labelledby="all-h">
      <h2 id="all-h">Every moment on the wheel</h2>
      <div className="filters" role="group" aria-label="Show only">
        <button aria-pressed={!kind} onClick={() => setKind(null)}>All {events.length}</button>
        {Object.entries(KINDS).filter(([k]) => events.some((e) => e.kind === k)).map(([k, label]) => (
          <button key={k} className={`k-${k}`} aria-pressed={kind === k} onClick={() => setKind(kind === k ? null : k)}>
            <i /> {label}
          </button>
        ))}
      </div>
      <ol>
        {list.map((e) => (
          <motion.li layout="position" key={e.year + e.title} className={`k-${e.kind} ${e.year > year ? 'later' : ''}`}>
            <button onClick={() => onYear(e.year)} aria-current={e === now ? 'true' : undefined}>
              <i />
              <b>{yearLabel(e.year)}</b>
              <span>{e.title}</span>
            </button>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}
