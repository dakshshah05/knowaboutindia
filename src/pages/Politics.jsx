import { useCallback, useDeferredValue, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Seg, Sheet, Stops, WIDE, Wait, n, useTab } from '../components/Atlas.jsx';
import RegionMap, { useRegions } from '../components/RegionMap.jsx';
import { CODES, asset, nameOf } from '../data/index.js';
import facts from '../data/facts.json';
import rulersText from '../data/rulers.txt?raw';
import { BILL, CONSTITUTION, LISTS, PARTS } from '../data/works.js';
import { hemicycle, onMap, partyHue } from '../lib/elections.js';
import { useJson, useTitle } from '../lib/hooks.js';
import { parseRulers } from '../lib/rulers.js';
import { yearLabel } from '../lib/time.js';

const TABS = [['votes', 'Elections'], ['rulers', 'Rulers and leaders'], ['now', 'Who governs today'], ['works', 'How India works'], ['changes', 'Constitution changes']];
const TITLE = { votes: 'How India has voted', rulers: 'Twenty-five centuries of rulers', now: 'Who governs each state today', works: 'How India works', changes: 'Every change to the Constitution' };

export default function Politics() {
  const [tab, setTab] = useTab(TABS);
  useTitle(TITLE[tab]);
  return (
    <section className="page wide">
      <header className="lead">
        <h1>{TITLE[tab]}</h1>
        <Seg label="Politics" options={TABS} value={tab} onChange={setTab} />
      </header>
      {tab === 'votes' && <Votes />}
      {tab === 'rulers' && <Rulers />}
      {tab === 'now' && <Today />}
      {tab === 'works' && <Works />}
      {tab === 'changes' && <Changes />}
    </section>
  );
}

const pct = (v) => `${v.toFixed(1)}%`;

function Votes() {
  const e = useJson(asset('atlas/elections.json'));
  const r = useRegions();
  if (!e.data || !r.data) return <Wait r={e.error ? e : r} what="The results" />;
  return <Results data={e.data} {...r.data} />;
}

function Results({ data, regions, snaps }) {
  const years = Object.keys(data.years);
  const [at, setAt] = useState(years.length - 1);
  const [state, setState] = useState(null); // as the count names it
  const [hover, setHover] = useState(null);
  const year = years[at];
  const el = data.years[year];
  const snap = useMemo(() => snaps.findLast((s) => s.year <= +year), [snaps, year]);
  // Map name to the state whose votes were counted there.
  const counted = useMemo(() => {
    const held = new Set(Object.values(snap.by));
    const out = {};
    for (const s of Object.keys(el.states)) {
      const m = onMap(s, held);
      if (m && (!out[m] || s.replace(/&/g, 'and') === m)) out[m] = s;
    }
    // Votes of 2014 were counted for undivided Andhra Pradesh.
    if (held.has('Telangana') && !out.Telangana) out.Telangana = out['Andhra Pradesh'];
    return out;
  }, [snap, el]);
  const fill = useCallback((id) => {
    const s = counted[snap.by[id]];
    if (!regions[id].s) return '#2a2470';
    return s ? partyHue(el.states[s][2][0]?.[0] ?? 'IND') : '#4a4390';
  }, [counted, snap, el, regions]);
  const dim = useCallback((id) => state && counted[snap.by[id]] !== state, [state, counted, snap]);
  const pick = useCallback((id) => setState((s) => { const c = counted[snap.by[id]] ?? null; return s === c ? null : c; }), [counted, snap]);
  const here = state && el.states[state];
  const show = here ? { seats: here[0], turnout: here[1], parties: here[2] } : el;
  const over = hover && counted[snap.by[hover]];
  const assembly = data.assembly.filter((a) => a[0] === (state ?? 'Uttar Pradesh'));

  return (
    <>
      <div className="split">
        <div>
          <Sheet
            view={WIDE}
            label={`Map of the ${year} election`}
            onLeave={() => setHover(null)}
            note={over ? <><b>{over}</b> {data.names[el.states[over][2][0]?.[0]]} won {el.states[over][2][0]?.[1]} of {el.states[over][0]}</> : 'Each state takes the colour of the party that won most of its seats.'}
          >
            <RegionMap regions={regions} fill={fill} dim={dim} onHover={setHover} onPick={pick} />
          </Sheet>
          <Stops items={years} at={at} onChange={setAt} label="Election year" pace={1800} />
        </div>
        <div className="side">
          <p className="big-year">{year}</p>
          <h2>{state ?? 'The Lok Sabha'}</h2>
          <Chamber parties={show.parties} seats={show.seats} />
          <p>
            {show.seats} seats{state ? '' : ` filled by ${n(el.candidates)} candidates`}. {pct(show.turnout)} of {state ? 'voters' : `${(el.electors / 1e7).toFixed(1)} crore voters`} turned out.
            {!state && <> {Math.floor(el.seats / 2) + 1} seats make a majority.</>}
          </p>
          <Parties list={show.parties} names={data.names} seats={show.seats} />
          {state && <button className="pill" onClick={() => setState(null)}>Back to all India</button>}
        </div>
      </div>
      <section>
        <h2>Assembly elections in {state ?? 'Uttar Pradesh'}</h2>
        <p>{state ? '' : 'Pick another state on the map. '}{assembly.length ? `${assembly.length} elections, newest first. The bar shows how the seats were shared.` : 'It has not had an assembly election.'}</p>
        <ul className="rows">
          {[...assembly].reverse().map(([, y, seats, turnout, parties], i) => (
            <li key={y + i}>
              <b>{y}</b>
              <span className="bar" role="img" aria-label={parties.map((p) => `${p[0]} ${p[1]}`).join(', ')}>
                {parties.map((p) => <i key={p[0]} style={{ width: `${(p[1] / seats) * 100}%`, background: partyHue(p[0]) }} title={`${data.names[p[0]]}: ${p[1]}`} />)}
              </span>
              <span>{data.names[parties[0]?.[0]]} {parties[0]?.[1]} of {seats}</span>
              <small>{turnout ? `${pct(turnout)} voted` : ''}</small>
            </li>
          ))}
        </ul>
      </section>
      <p className="fine">
        Results of the {years.length} general elections and {data.assembly.length} assembly elections published by the Election Commission of India, as compiled by the
        open <a href="https://github.com/sameerumralkar/india-lok-sabha-results">india-lok-sabha-results</a> project. Party names are the ones used at the time. In 1977 the Janata Party stood on
        the Bharatiya Lok Dal’s symbol, so the count lists it there. Later by-elections and members changing party are not included.
      </p>
    </>
  );
}

function Chamber({ parties, seats }) {
  const dots = useMemo(() => hemicycle(seats), [seats]);
  const colours = parties.flatMap(([p, won]) => Array(won).fill(partyHue(p)));
  const size = Math.min(0.06, 0.6 / Math.sqrt(seats));
  return (
    <svg className="chamber" viewBox="-1.08 -1.08 2.16 1.14" role="img" aria-label={parties.slice(0, 6).map((p) => `${p[0]} ${p[1]} seats`).join(', ')}>
      {dots.map(([, x, y], i) => <circle key={i} cx={x} cy={y} r={size} fill={colours[i] ?? '#8a84b5'} />)}
    </svg>
  );
}

function Parties({ list, names, seats }) {
  const [all, setAll] = useState(false);
  return (
    <>
      <ul className="party">
        {list.slice(0, all ? 99 : 7).map(([p, won, share]) => (
          <li key={p}><i style={{ background: partyHue(p) }} /><span>{names[p]}</span><b>{won}</b><small>{pct(share)} of votes</small></li>
        ))}
      </ul>
      {list.length > 7 && <button className="link" onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${list.length} with a seat`}</button>}
      {!list.length && <p>No seats were counted for {seats}.</p>}
    </>
  );
}

function Rulers() {
  const houses = useMemo(() => parseRulers(rulersText), []);
  const r = useJson(asset('atlas/leaders.json'));
  const [text, setText] = useState('');
  const q = useDeferredValue(text.trim().toLowerCase());
  const year = /^-?\d{1,4}( ?bce?)?$/.test(q) ? (/b/.test(q) ? -parseInt(q, 10) : parseInt(q, 10)) : null;
  const hit = (from, to, words) => (!q ? true : year != null ? from <= year && to >= year : words.toLowerCase().includes(q));
  const yr = (s) => (/(\d{4})/.exec(s)?.[1] ?? 2026) * 1;
  const found = houses.map((h) => ({ ...h, rulers: h.rulers.filter((k) => hit(k.from, k.to, `${h.name} ${k.name} ${k.note} ${h.seat}`)) })).filter((h) => h.rulers.length);
  const offices = r.data ? Object.entries(r.data).map(([o, l]) => [o, l.filter((p) => hit(yr(p[2]), yr(p[3]), `${o} ${p[0]} ${p[4]}`))]).filter(([, l]) => l.length) : [];
  const ORDER = ['Governor-General', 'President', 'Prime minister', 'Vice president', 'Chief justice', 'Speaker of the Lok Sabha'];
  offices.sort((a, b) => ORDER.indexOf(a[0]) - ORDER.indexOf(b[0]));
  return (
    <>
      <input className="find" type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a year or a name: 1605, 250 BCE, Razia" aria-label="Find a ruler by year or name" />
      <p className="fine">Years before 300 CE are scholars’ best estimates. Many more kings ruled than are listed here. For every ruler of one place, open its state page.</p>
      {!found.length && !offices.length && <p>Nobody here matches “{text}”. Try a dynasty, such as Chola, or a nearby year.</p>}
      <div className="houses">
        {found.map((h) => (
          <article key={h.name}>
            <h3>{h.name}</h3>
            <p><b>{h.seat}.</b> {h.about}</p>
            <ol>{h.rulers.map((k) => <li key={k.name + k.from}><span>{span(k.from, k.to)}</span><b>{k.name}</b> {k.note}</li>)}</ol>
          </article>
        ))}
        {r.error && <Wait r={r} what="The list since 1773" />}
        {offices.map(([o, l]) => (
          <article key={o}>
            <h3>{o === 'Governor-General' ? 'Governors-general and viceroys' : `${o.replace(/^Speaker/, 'Speakers')}${/Speaker/.test(o) ? '' : 's'}`}</h3>
            <ol>
              {l.map((p) => (
                <li key={p[0] + p[2]}><span>{p[2]} to {p[3] === 'Incumbent' ? 'today' : p[3]}</span><b>{p[0]}</b> {p[4]}{p[5] && <details><summary>In these years</summary>{p[5]}</details>}</li>
              ))}
            </ol>
          </article>
        ))}
      </div>
      <p className="fine">Officers since 1773 from Wikipedia’s lists, CC BY-SA 4.0, read in December 2026.</p>
    </>
  );
}
const span = (a, b) => (a < 0 && b < 0 ? `${-a} to ${-b} BCE` : a < 0 ? `${-a} BCE to ${b} CE` : `${a} to ${b}`);

function Today() {
  const rows = CODES.map((c) => [c, facts[c]]);
  const total = (k) => rows.reduce((a, [, f]) => a + (f[k] ?? 0), 0);
  return (
    <>
      <p>28 states and 8 union territories send {total('mps')} members to the Lok Sabha and elect {n(total('assembly'))} to their own assemblies. Dadra and Nagar Haveli, and Daman and Diu, are one territory with two seats.</p>
      <div className="table">
        <table>
          <thead><tr><th scope="col">State or territory</th><th scope="col">Chief minister</th><th scope="col">Party</th><th scope="col">Since</th><th scope="col">Assembly</th><th scope="col">Lok Sabha</th><th scope="col">Formed</th></tr></thead>
          <tbody>
            {rows.map(([c, f]) => (
              <tr key={c}>
                <th scope="row"><Link to={`/state/${c}`}>{nameOf(c)}</Link></th>
                <td>{f.cm?.[0] ?? 'Run by an administrator for the president'}</td><td>{f.cm?.[2]}</td><td>{f.cm?.[1]}</td>
                <td>{f.assembly ?? (f.cm ? '' : 'None')}</td><td>{f.mps}</td><td>{f.formed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="fine">As listed on Wikipedia in December 2026. Governments change, so check the state’s own site before relying on a name.</p>
    </>
  );
}

function Works() {
  const [step, setStep] = useState(0);
  return (
    <>
      <section className="bill">
        <h2>How a bill becomes law</h2>
        <ol>
          {BILL.map(([t], i) => (
            <li key={t} className={i <= step ? 'done' : ''}><button aria-current={i === step ? 'step' : undefined} onClick={() => setStep(i)}><i>{i + 1}</i>{t}</button></li>
          ))}
        </ol>
        <div className="bill-now" aria-live="polite">
          <h3>{BILL[step][0]}</h3>
          <p>{BILL[step][1]}</p>
          <button className="pill solid" onClick={() => setStep((step + 1) % BILL.length)}>{step === BILL.length - 1 ? 'Start again' : 'Next step'}</button>
        </div>
      </section>
      <section>
        <h2>The parts</h2>
        <dl className="defs">{PARTS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
      </section>
      <section>
        <h2>Who decides what</h2>
        <dl className="defs three">{LISTS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}.</dd></div>)}</dl>
      </section>
      <section>
        <h2>The Constitution, article by article</h2>
        <p>Adopted on 26 November 1949 and in force since 26 January 1950. It is the longest written constitution of any country.</p>
        <div className="table">
          <table>
            <thead><tr><th scope="col">Articles</th><th scope="col">About</th><th scope="col">What they say</th></tr></thead>
            <tbody>{CONSTITUTION.map(([a, t, d]) => <tr key={a}><td>{a}</td><th scope="row">{t}</th><td>{d}</td></tr>)}</tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function Changes() {
  const r = useJson(asset('atlas/amendments.json'));
  const p = useJson(asset('atlas/parties.json'));
  const [text, setText] = useState('');
  const q = useDeferredValue(text.trim().toLowerCase());
  if (!r.data) return <Wait r={r} what="The list" />;
  const list = r.data.filter((a) => !q || a.join(' ').toLowerCase().includes(q));
  return (
    <>
      <input className="find" type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Search: language, Goa, women, Indira Gandhi" aria-label="Search the amendments" />
      <p className="fine" aria-live="polite">{list.length} of {r.data.length} amendments</p>
      <ol className="amend">
        {list.map((a) => (
          <li key={a[0]}><b>{a[0]}</b><span>{a[1]}</span><p>{a[3]}</p>{a[4] && <small>Prime minister: {a[4]}</small>}</li>
        ))}
      </ol>
      {p.data && (
        <section>
          <h2>How the parties split and merged</h2>
          <ol className="line">{p.data.map(([y, kind, t], i) => <li key={i} className={kind}><b>{y}</b> {t}</li>)}</ol>
        </section>
      )}
      <p className="fine">Amendments from Wikipedia, CC BY-SA 4.0, read in December 2026. Party history from the india-lok-sabha-results project.</p>
    </>
  );
}
