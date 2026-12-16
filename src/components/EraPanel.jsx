import { useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import IndiaMap from './IndiaMap.jsx';
import { HISTORY, STATS, nameOf } from '../data/index.js';
import { PRIME_MINISTERS, eraAt, inOffice } from '../lib/history.js';
import { yearLabel } from '../lib/time.js';

const names = (list) => [...new Set(list.map((t) => t[2]))].join(', then ');

// Who held power here in the chosen year, and which states shared that government.
export default function EraPanel({ code, year, onYear, onState }) {
  const { eras } = HISTORY[code];
  const era = eraAt(eras, year);
  const partners = era?.with ?? [];
  const classFor = useCallback(
    (c) => (c === code ? 'me' : partners.includes(c) ? 'ally' : 'rest'),
    [code, era],
  );
  const pms = year >= 1947 ? inOffice(PRIME_MINISTERS, year) : [];
  const cms = year >= 1947 ? inOffice(STATS[code].cms, year) : [];

  return (
    <section className="era" aria-labelledby="era-h">
      <div className="era-text">
        <h2 id="era-h">Who ruled</h2>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={era?.from ?? 'none'}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.2 }}
          >
            {era ? (
              <>
                <h3>{era.title}</h3>
                <p className="era-span">{yearLabel(era.from)} to {era.to ? yearLabel(era.to) : 'today'}</p>
                <p>{era.note}</p>
              </>
            ) : (
              <>
                <h3>Before this timeline starts</h3>
                <p>The story told here begins with {eras[0].title} in {yearLabel(eras[0].from)}.</p>
                <button className="pill" onClick={() => onYear(eras[0].from)}>Go to {yearLabel(eras[0].from)}</button>
              </>
            )}
            {partners.length > 0 && (
              <div className="era-with">
                <p>Under the same rule, in whole or in part:</p>
                {partners.map((c) => (
                  <button key={c} className="pill" onClick={() => onState(c)}>{nameOf(c)}</button>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
        {year >= 1947 && (
          <dl className="office">
            <div>
              <dt>Prime minister</dt>
              <dd>{names(pms)}</dd>
            </div>
            <div>
              <dt>Chief minister</dt>
              <dd>
                {names(cms) || (STATS[code].cms.length
                  ? 'None on record this year. Central rule leaves the post empty.'
                  : 'No such post. The central government appoints an administrator.')}
              </dd>
            </div>
          </dl>
        )}
      </div>
      <div className="era-map">
        <IndiaMap classFor={classFor} onPick={onState} lift={false} tip={nameOf} label={`Map showing ${nameOf(code)} and the states that shared its rulers`} />
      </div>
    </section>
  );
}
