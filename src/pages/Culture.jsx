import { useDeferredValue, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { More, Seg, Sheet, StatePick, States, Wait, n, useTab } from '../components/Atlas.jsx';
import { CODES, CONTENT, asset, nameOf } from '../data/index.js';
import festivalText from '../data/festivals.txt?raw';
import { useJson, useTitle } from '../lib/hooks.js';
import { parseRows } from '../lib/rulers.js';

const TABS = [['words', 'Languages'], ['days', 'Festivals'], ['made', 'Crafts and produce'], ['plate', 'Food and dress'], ['dance', 'Dances'], ['heritage', 'World heritage']];
const TITLE = { words: 'One sentence, many scripts', days: 'A festival in every month', made: 'Things made in one place only', plate: 'What people eat and wear', dance: 'How India dances', heritage: 'What the world agreed to keep' };

export default function Culture() {
  const [tab, setTab] = useTab(TABS);
  useTitle(TITLE[tab]);
  return (
    <section className="page wide">
      <header className="lead">
        <h1>{TITLE[tab]}</h1>
        <Seg label="Culture" options={TABS} value={tab} onChange={setTab} />
      </header>
      {{ words: <Words />, days: <Days />, made: <Made />, plate: <Plate />, dance: <Dances />, heritage: <Heritage /> }[tab]}
    </section>
  );
}

const has = (list, q) => !q || list.join(' ').toLowerCase().includes(q);

/* Languages */
const ARTICLE = { Hindi: 'hin', Bengali: 'ben', Marathi: 'mar', Telugu: 'tel', Tamil: 'tam', Gujarati: 'guj', Urdu: 'urd', Kannada: 'kan', Malayalam: 'mal', Punjabi: 'pan', Maithili: 'mai', Sanskrit: 'san', Khasi: 'kha', Mizo: 'lus', Bhojpuri: 'bho', Magahi: 'mag', English: 'eng' };
const BCP = { hin: 'hi', ben: 'bn', mar: 'mr', tel: 'te', tam: 'ta', guj: 'gu', urd: 'ur', kan: 'kn', mal: 'ml', pan: 'pa', mai: 'mai', san: 'sa', kha: 'kha', lus: 'lus', bho: 'bho', mag: 'mag', eng: 'en' };
const HOME = { Bhojpuri: ['BR', 'UP', 'JH'], Magahi: ['BR', 'JH'], Maithili: ['BR', 'JH'], Khasi: ['ML'], Mizo: ['MZ'], Kashmiri: ['JK'], Dogri: ['JK'], Santali: ['JH', 'WB', 'OR'], Bodo: ['AS'], Sindhi: ['GJ', 'MH', 'RJ'], Sanskrit: ['UT', 'HP'], 'Bhili/Bhilodi': ['MP', 'RJ', 'GJ', 'MH'], Gondi: ['MP', 'CT', 'MH', 'TG'], Tulu: ['KA', 'KL'], Garo: ['ML'], Ho: ['JH', 'OR'], Mundari: ['JH', 'OR'], Kurukh: ['JH', 'CT', 'OR'], Khandeshi: ['MH'], 'Meitei (Manipuri)': ['MN'], Nepali: ['SK', 'WB'] };
const WORDS = [
  ['2600 BCE', 'Indus cities stamp short signs on seals. Nobody can read them yet.'],
  ['1500 to 1000 BCE', 'The Rigveda is composed in an early Sanskrit, and passed on by memory.'],
  ['about 400 BCE', 'Panini describes Sanskrit in some 4,000 rules. Linguists still study them.'],
  ['about 260 BCE', 'Ashoka has his edicts cut in Prakrit, mostly in Brahmi. Nearly every Indian script comes from it.'],
  ['200 BCE onwards', 'Tamil is written in caves, on pots and coins. The Sangam poems follow.'],
  ['150 CE', 'The rock at Junagadh carries the first long inscription in Sanskrit.'],
  ['about 450', 'The Halmidi stone, one of the oldest texts in Kannada.'],
  ['575', 'The first dated stone in Telugu, at Erragudipadu.'],
  ['800 to 1200', 'Bengali, Odia, Assamese, Marathi, Gujarati, Hindi and Malayalam take shape as written languages.'],
  ['1300s', 'Amir Khusrau writes verse in Persian and in the speech of Delhi, the parent of Hindi and Urdu.'],
  ['1837', 'James Prinsep reads Brahmi, and Ashoka speaks again after about a thousand years.'],
  ['1898 to 1928', 'George Grierson’s survey counts 179 languages and 544 dialects.'],
  ['1950', 'The Constitution lists 14 languages. It now lists 22.'],
  ['1956', 'State borders are redrawn round languages.'],
  ['2004 to 2024', 'Eleven are named classical: Tamil, Sanskrit, Telugu, Kannada, Malayalam, Odia, Marathi, Pali, Prakrit, Assamese and Bengali.'],
];

function Words() {
  const r = useJson(asset('atlas/languages.json'));
  const [sel, setSel] = useState('Hindi');
  const [text, setText] = useState('');
  const q = useDeferredValue(text.trim().toLowerCase());
  const data = useMemo(() => {
    if (!r.data) return null;
    const d = r.data;
    const count = { ...d.speakers };
    for (const [l, v] of [...d.small.slice(1), ...d.tongues.slice(1)]) {
      const name = l === 'Lushai/Mizo' ? 'Mizo' : l;
      if (v && !count[name]) count[name] = [null, null, v];
    }
    delete count['Lushai/Mizo'];
    for (const l of [...Object.keys(d.scheduled), 'English']) count[l] ??= [null, null, null];
    const where = {};
    for (const [c, main, also] of d.official) for (const l of Object.keys(count)) if (`${main} ${also}`.includes(l)) (where[l] ??= []).push(c);
    const base = (l) => l.split(/[ (/]/)[0];
    const listed = (l) => Object.entries(d.scheduled).find(([k]) => base(k) === base(l))?.[1];
    return { count, where, listed, article: d.article, list: Object.entries(count).sort((a, b) => (b[1][2] ?? 0) - (a[1][2] ?? 0)).map(([l]) => l) };
  }, [r.data]);
  if (!data) return <Wait r={r} what="The languages" />;
  const key = ARTICLE[sel];
  const info = data.listed(sel);
  const on = data.where[sel] ?? HOME[sel] ?? [];
  const [, , now] = data.count[sel];
  return (
    <>
      <div className="split">
        <Sheet label={`Where ${sel} is spoken`} note={<><b>{sel}</b>{on.length ? `${data.where[sel] ? 'Official in' : 'Spoken mainly in'} ${on.map(nameOf).join(', ')}` : 'Spoken in pockets, with no state of its own.'}</>}>
          <States on={on} />
        </Sheet>
        <div className="side">
          <h2>{sel}</h2>
          {key && <blockquote className="article" lang={BCP[key]} dir="auto">{data.article[key]}</blockquote>}
          {key && sel !== 'English' && <p className="fine">{data.article.eng} <a href="https://www.ohchr.org/en/universal-declaration-of-human-rights">Article 1, Universal Declaration of Human Rights</a></p>}
          <p>
            {now && <><b>{n(now)} people</b> called it their mother tongue in the 2011 census{data.count[sel][0] ? `, up from ${n(data.count[sel][0])} in 1991` : ''}. </>}
            {info && <>Written in {info[1]}. One of the 22 languages in the Constitution, since {info[0]}.</>}
          </p>
          <input className="find" type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Find a language" aria-label="Find a language" />
          <div className="keys scroll">{data.list.filter((l) => has([l], q)).map((l) => <button key={l} aria-pressed={l === sel} onClick={() => setSel(l)}>{l}</button>)}</div>
        </div>
      </div>
      <section>
        <h2>Forty-five centuries of writing</h2>
        <Line rows={WORDS} />
      </section>
      <p className="fine">The 2011 census is still the newest count. It grouped 19,569 answers into 121 languages with more than 10,000 speakers each, and counted languages such as Bhojpuri within Hindi. Translations from the UN. Language lists from Wikipedia, CC BY-SA 4.0.</p>
    </>
  );
}
const Line = ({ rows }) => <ol className="line">{rows.map(([d, t]) => <li key={d + t}><b>{d}</b> {t}</li>)}</ol>;

/* Festivals */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function Days() {
  const rows = useMemo(() => parseRows(festivalText).map(([m, name, on, date, text]) => {
    // IN marks a festival kept all over India. Codes after it are the places best known for it.
    const best = on.split(',').filter((c) => c !== 'IN');
    return { m: +m, name, all: on.startsWith('IN'), on: best.length ? best : CODES, date, text };
  }), []);
  const [m, setM] = useState(() => new Date().getMonth() + 1);
  const [state, setState] = useState(null);
  const [sel, setSel] = useState(null);
  const list = rows.filter((r) => (state ? r.all || r.on.includes(state) : r.m === m));
  return (
    <>
      <div className="months" role="group" aria-label="Month">
        {MONTHS.map((t, i) => <button key={t} aria-pressed={!state && m === i + 1} onClick={() => { setM(i + 1); setState(null); setSel(null); }}><b>{t.slice(0, 3)}</b>{rows.filter((r) => r.m === i + 1).length}</button>)}
      </div>
      <div className="split">
        <Sheet label="Where the festivals are held" note={sel ? <><b>{sel.name}</b>{sel.all ? `All over India${sel.on === CODES ? '' : `, and above all in ${sel.on.map(nameOf).join(', ')}`}` : sel.on.map(nameOf).join(', ')}</> : 'Pick a state to see its whole year.'}>
          <States on={sel ? sel.on : state ? [state] : [...new Set(list.filter((r) => !r.all).flatMap((r) => r.on))]} onPick={(c) => { setState(c === state ? null : c); setSel(null); }} />
        </Sheet>
        <div className="side">
          <h2>{state ? nameOf(state) : MONTHS[m - 1]}</h2>
          <ul className="plain">{list.map((r) => <li key={r.m + r.name}><button aria-pressed={r === sel} onClick={() => setSel(r === sel ? null : r)}><b>{r.name}</b>{state ? `${MONTHS[r.m - 1]}. ` : ''}{r.text}{r.date && ` In 2027: ${r.date}.`}</button></li>)}</ul>
          {state && <button className="pill" onClick={() => setState(null)}>Back to {MONTHS[m - 1]}</button>}
          <p className="fine">Most festivals follow the moon, so they can fall a month earlier or later. Dates for 2027 are the central government’s holiday list. Muslim festivals move about 11 days earlier each year and depend on the moon being seen.</p>
        </div>
      </div>
    </>
  );
}

/* GI tags */
const MADE = [
  ['before 5000 BCE', 'Farmers at Mehrgarh, west of the Indus, grow wheat, barley and later cotton.'],
  ['2600 BCE', 'Harappan workshops drill long carnelian beads and dye cotton with madder.'],
  ['1st century CE', 'Rome buys Indian muslin and pepper. Pliny complains about the cost.'],
  ['1000 to 1200', 'Chola casters make bronzes by the lost-wax method still used at Swamimalai.'],
  ['1500s', 'Mughal workshops bring carpet weaving. Portuguese ships bring chillies, potatoes, tomatoes and cashew.'],
  ['1600s', 'Calico and chintz from the Coromandel coast change how Europe dresses.'],
  ['1830s', 'Tea gardens open in Assam.'],
  ['1905', 'The Swadeshi movement asks people to buy Indian cloth. Gandhi later puts a spinning wheel at its centre.'],
  ['2004', 'Darjeeling tea becomes the first Indian product with a protected place name.'],
];
function Made() {
  const r = useJson(asset('atlas/gi.json'));
  const [kind, setKind] = useState('All');
  const [state, setState] = useState(null);
  const [text, setText] = useState('');
  const q = useDeferredValue(text.trim().toLowerCase());
  const list = useMemo(() => (r.data ?? []).filter(([name, k, on]) => (kind === 'All' || k === kind) && (!state || on.includes(state)) && has([name, ...on.map(nameOf)], q)), [r.data, kind, state, q]);
  const tally = useMemo(() => {
    const t = {};
    for (const [, k, on] of r.data ?? []) if (kind === 'All' || k === kind) on.forEach((c) => (t[c] = (t[c] ?? 0) + 1));
    return t;
  }, [r.data, kind]);
  if (!r.data) return <Wait r={r} what="The list" />;
  const top = Math.max(...Object.values(tally));
  return (
    <>
      <Seg label="Kind" options={[['All', 'Everything'], ['Craft', 'Crafts'], ['Farm', 'From the farm'], ['Food', 'Foods'], ['Made goods', 'Made goods']]} value={kind} onChange={setKind} />
      <div className="split">
        <Sheet label="Protected products by state" note={state ? <><b>{nameOf(state)}</b>{tally[state] ?? 0} products</> : 'The brighter the state, the more protected names it has.'}>
          <States fill={(c) => (c === state ? '#ff5a8d' : `color-mix(in oklab, var(--sun) ${Math.sqrt((tally[c] ?? 0) / top) * 100}%, #39318c)`)} onPick={(c) => setState(c === state ? null : c)} />
        </Sheet>
        <div className="side">
          <p>A geographical indication works like a trademark for a place. Only silk woven in Kanchipuram can be sold as Kanchipuram silk.</p>
          <div className="row"><StatePick value={state} onChange={setState} /><input className="find" type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Saree, mango, Kutch" aria-label="Search products" /></div>
          <p className="fine" aria-live="polite">{list.length} of {r.data.length}</p>
          <More items={list} page={24} className="plain two">{([name, k, on, y]) => <li key={name + y}><div><b>{name}</b>{on.map(nameOf).join(', ')}. {k}{y ? `, ${y}` : ''}</div></li>}</More>
        </div>
      </div>
      <section><h2>Older than the label</h2><Line rows={MADE} /></section>
      <p className="fine">Products from Wikipedia’s list of geographical indications in India, December 2026, CC BY-SA 4.0. New ones are registered every year.</p>
    </>
  );
}

/* Food and dress */
const ALL = CODES.flatMap((c) => CONTENT[c].food.map((f) => ({ ...f, c })));
function Plate() {
  const [state, setState] = useState(null);
  const food = useMemo(() => ALL.filter((f) => f.img && (!state || f.c === state)), [state]);
  return (
    <>
      <StatePick value={state} onChange={setState} />
      <h2>On the plate</h2>
      <More items={food} page={16} className="cards">{(f) => <li key={f.c + f.n}><img src={asset(f.img)} alt="" loading="lazy" /><b>{f.n}</b><span><Link to={`/state/${f.c}`}>{nameOf(f.c)}</Link>. {f.d}</span></li>}</More>
      <h2>On the day</h2>
      <More items={CODES.filter((c) => CONTENT[c].tradition.img && (!state || c === state))} page={8} className="cards">{(c) => <li key={c}><img src={asset(CONTENT[c].tradition.img)} alt="" loading="lazy" /><b>{nameOf(c)}</b><span>{CONTENT[c].tradition.d}</span></li>}</More>
    </>
  );
}

/* Dances */
const CLASSICAL = [
  ['Bharatanatyam', ['TN'], 'From the temples of Tamil Nadu. Banned from temples in 1947, after Rukmini Devi had already moved it to the stage.'],
  ['Kathak', ['UP', 'RJ', 'DL'], 'Storytellers’ dance of the north, with spins and a hundred ankle bells, shaped in Mughal and Lucknow courts.'],
  ['Kathakali', ['KL'], 'Painted faces and great skirts. A play lasts through the night.'],
  ['Kuchipudi', ['AP'], 'Dance drama from one village in Andhra. Dancers may balance on the rim of a brass plate.'],
  ['Odissi', ['OR'], 'Poses that match carvings in Odisha’s caves of the 1st century BCE.'],
  ['Manipuri', ['MN'], 'The Ras Lila of Krishna, in stiff mirrored skirts. Feet never strike hard.'],
  ['Mohiniyattam', ['KL'], 'A slow, swaying solo in white and gold.'],
  ['Sattriya', ['AS'], 'Begun by Sankardev in Assam’s monasteries in the 15th century. Monks danced it.'],
  ['Chhau', ['JH', 'OR', 'WB'], 'Masks, mock combat and leaps. Counted as classical by the Ministry of Culture.'],
];
function Dances() {
  const r = useJson(asset('atlas/dances.json'));
  const [sel, setSel] = useState(CLASSICAL[0]);
  if (!r.data) return <Wait r={r} what="The list" />;
  const folk = Object.fromEntries(r.data.map(([c, f]) => [c, f]));
  return (
    <>
      <div className="split">
        <Sheet label="Where each dance comes from" note={<><b>{sel[0]}</b>{sel[1].map(nameOf).join(', ')}</>}>
          <States on={sel[1]} onPick={(c) => setSel([nameOf(c), [c], null])} />
        </Sheet>
        <div className="side">
          {sel[2] === null && <><h2>{sel[0]}</h2><p>{folk[sel[1][0]]?.length ? `Folk dances: ${folk[sel[1][0]].join(', ')}.` : 'No folk dances on our list yet.'}</p></>}
          <ul className="plain">{CLASSICAL.map((d) => <li key={d[0]}><button aria-pressed={d === sel} onClick={() => setSel(d)}><b>{d[0]}</b>{d[2]}</button></li>)}</ul>
        </div>
      </div>
      <section>
        <h2>Folk dances, state by state</h2>
        <dl className="defs">{r.data.filter(([, f]) => f.length).map(([c, f]) => <div key={c}><dt>{nameOf(c)}</dt><dd>{f.join(', ')}</dd></div>)}</dl>
      </section>
      <p className="fine">Folk dances from Wikipedia, CC BY-SA 4.0. A dance is often older than the state that claims it, and several belong to more than one.</p>
    </>
  );
}

/* UNESCO */
const photo = (src) => `https://commons.wikimedia.org/wiki/File:${src.split('/').at(-2)}`;
function Heritage() {
  const r = useJson(asset('atlas/heritage.json'));
  const [kind, setKind] = useState('w');
  const [state, setState] = useState(null);
  const list = useMemo(() => (r.data ?? []).filter((h) => h[0] === kind && (!state || h[2].includes(state))), [r.data, kind, state]);
  if (!r.data) return <Wait r={r} what="The list" />;
  return (
    <>
      <div className="row"><Seg label="Kind" options={[['w', 'World Heritage Sites'], ['i', 'Living traditions'], ['t', 'On the waiting list']]} value={kind} onChange={setKind} /><StatePick value={state} onChange={setState} /></div>
      <p aria-live="polite">{list.length} {kind === 'w' ? 'sites' : kind === 'i' ? 'traditions' : 'places that India has put forward'}{state ? ` in ${nameOf(state)}` : ''}. {kind === 'i' && 'Many belong to several states, or to all of India.'}</p>
      <More items={list} page={12} className="cards">
        {([, name, on, y, text, img]) => (
          <li key={name}>
            {img && <a href={photo(img)} title="About this photograph"><img src={`https:${img}`} alt="" loading="lazy" /></a>}
            <b>{name}</b>
            <span>{on.map(nameOf).join(', ')}{on.length ? '. ' : ''}{y}</span>
            <details><summary>Read more</summary>{text}</details>
          </li>
        )}
      </More>
      <p className="fine">Text and photographs from Wikipedia and Wikimedia Commons. Click a photograph for its author and licence.</p>
    </>
  );
}
