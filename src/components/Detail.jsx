import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Wait, n } from './Atlas.jsx';
import Finder from './Finder.jsx';
import { asset, nameOf } from '../data/index.js';
import facts from '../data/facts.json';
import festivalText from '../data/festivals.txt?raw';
import landText from '../data/land.txt?raw';
import { useJson } from '../lib/hooks.js';
import { parseRows } from '../lib/rulers.js';

const FESTIVALS = parseRows(festivalText);
const LAND = parseRows(landText);

// Everything else we know about one state. Its data loads when the reader gets near.
export default function Detail({ code }) {
  const box = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const w = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '900px' });
    w.observe(box.current);
    return () => w.disconnect();
  }, []);
  return <div ref={box} className="detail">{near && <><Facts code={code} /><Known code={code} /></>}</div>;
}

function Facts({ code }) {
  const f = facts[code];
  const name = nameOf(code);
  const latin = (v) => v && <>{v[0]} {v[1] && <i lang="la">{v[1]}</i>}</>;
  const of = (g) => LAND.filter((r) => r[0] === g && r[2].split(',').includes(code)).map((r) => r[1]).join(', ');
  const rows = [
    ['Status', f.kind === 'State' ? `State since ${f.formed}` : f.formed && `Union territory since ${f.formed}`],
    ['Area', f.area && `${n(f.area)} sq km`],
    ['Largest city', f.largest],
    ['Official language', f.official && `${f.official}${f.also ? `. Also ${f.also}` : ''}`],
    [f.kind === 'State' || f.cm ? 'Chief minister' : null, f.cm && `${f.cm[0]}${f.cm[2] ? ` (${f.cm[2]})` : ''}, since ${f.cm[1]}`],
    ['Seats', [f.assembly && `${f.assembly} in its assembly`, f.mps && `${f.mps} in the Lok Sabha`].filter(Boolean).join(', ')],
    ['Income per person', f.percap?.[0] && `₹${n(f.percap[0])} in 2024–25`],
    ['Forest', f.forest?.[0] && `${n(f.forest[0])} sq km, ${((f.forest[0] / f.area) * 100).toFixed(1)}% of the land`],
    ['Number plates start with', f.plate],
    ['State day', f.day && [f.day[0], f.day[1]].filter(Boolean).join(', ')],
    ['Animal', latin(f.animal)], ['Bird', latin(f.bird)], ['Flower', latin(f.flower)], ['Tree', latin(f.tree)],
    ['Soils', of('soil')], ['Main crops', of('crop')], ['Minerals', of('mineral')],
  ].filter(([k, v]) => k && v);
  return (
    <section aria-labelledby="fa-h">
      <h2 id="fa-h">{name} in detail</h2>
      <dl className="defs">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <p className="fine">As of December 2026. <Link to={`/compare?a=${code}&b=${code === 'KL' ? 'RJ' : 'KL'}`}>Compare {name} with another state</Link></p>
    </section>
  );
}

function Known({ code }) {
  const gi = useJson(asset('atlas/gi.json'));
  const wild = useJson(asset('atlas/wild.json'));
  const world = useJson(asset('atlas/heritage.json'));
  const dance = useJson(asset('atlas/dances.json'));
  const all = [gi, wild, world, dance];
  const name = nameOf(code);
  const bad = all.find((r) => r.error);
  if (bad || all.some((r) => !r.data)) return <section><Wait r={bad ?? gi} what="The rest" /></section>;
  const names = (list, at = 1) => list.filter((r) => [].concat(r[at]).includes(code)).map((r) => r[0]);
  const heritage = (k) => world.data.filter((h) => h[0] === k && h[2].includes(code)).map((h) => `${h[1]} (${h[3]})`);
  const [, folk = [], classical] = dance.data.find(([c]) => c === code) ?? [];
  const groups = [
    ['World Heritage Sites', heritage('w')],
    ['UNESCO living traditions', heritage('i')],
    ['Festivals', FESTIVALS.filter((r) => r[2].split(',').includes(code)).map((r) => r[1])],
    ['Dances', [classical, ...folk].filter(Boolean)],
    ['Made only here', names(gi.data, 2)],
    ['Tiger reserves', names(wild.data.tiger, 2)],
    ['Wetlands on the Ramsar list', names(wild.data.ramsar)],
    ['Sanctuaries', names(wild.data.sanctuaries)],
  ].filter(([, v]) => v.length);
  return (
    <>
      <section>
        <h2>What {name} is known for</h2>
        <dl className="defs">{groups.map(([t, v]) => <div key={t}><dt>{t} <small>{v.length}</small></dt><dd><Long list={v} /></dd></div>)}</dl>
      </section>
      <section>
        <h2>Every corner of {name}</h2>
        <p>Its districts, and the forts, temples, rivers, stations, towns and villages in them.</p>
        <Finder code={code} />
        <p className="fine">District figures from the 2011 census. Places and villages from Wikidata.</p>
      </section>
    </>
  );
}

function Long({ list, show = 14 }) {
  const [all, setAll] = useState(false);
  return <>{(all ? list : list.slice(0, show)).join(', ')}{!all && list.length > show && <> <button className="link" onClick={() => setAll(true)}>and {list.length - show} more</button></>}</>;
}
