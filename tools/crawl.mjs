// Collects dated facts for every state from Wikidata (CC0) and writes
// tools/raw/<CODE>.raw.json. tools/digest.mjs turns those into public/archive. Run: node tools/crawl.mjs [CODE ...]
import { mkdir, writeFile } from 'node:fs/promises';

const TITLE = {
  AN: 'Andaman and Nicobar Islands', AP: 'Andhra Pradesh', AR: 'Arunachal Pradesh', AS: 'Assam', BR: 'Bihar', CH: 'Chandigarh',
  CT: 'Chhattisgarh', DD: 'Daman and Diu', DL: 'Delhi', DN: 'Dadra and Nagar Haveli', GA: 'Goa', GJ: 'Gujarat', HP: 'Himachal Pradesh',
  HR: 'Haryana', JH: 'Jharkhand', JK: 'Jammu and Kashmir (union territory)', KA: 'Karnataka', KL: 'Kerala', LD: 'Lakshadweep',
  MH: 'Maharashtra', ML: 'Meghalaya', MN: 'Manipur', MP: 'Madhya Pradesh', MZ: 'Mizoram', NL: 'Nagaland', OR: 'Odisha',
  PB: 'Punjab, India', PY: 'Puducherry (union territory)', RJ: 'Rajasthan', SK: 'Sikkim', TG: 'Telangana', TN: 'Tamil Nadu',
  TR: 'Tripura', UP: 'Uttar Pradesh', UT: 'Uttarakhand', WB: 'West Bengal',
};
const EXTRA = { JK: ['Ladakh'] };
const UA = { 'User-Agent': 'india-history-site-builder/1.0', Accept: 'application/sparql-results+json' };
const OUT = process.env.RAW ?? 'tools/raw';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function ask(query, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch('https://query.wikidata.org/sparql', {
        method: 'POST', headers: { ...UA, 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ query }),
        signal: AbortSignal.timeout(75000),
      });
      if (r.ok) return (await r.json()).results.bindings;
      console.log('  retry', r.status);
      await sleep(+(r.headers.get('retry-after') ?? 0) * 1000 || 6000 * (i + 1));
    } catch (e) {
      console.log('  retry', e.name);
      await sleep(5000);
    }
  }
  return null;
}

const ids = {};
{
  const names = Object.entries(TITLE).concat(Object.entries(EXTRA).flatMap(([c, l]) => l.map((n) => [c, n])));
  const u = new URL('https://en.wikipedia.org/w/api.php');
  u.search = new URLSearchParams({ action: 'query', prop: 'pageprops', ppprop: 'wikibase_item', redirects: 1, format: 'json', formatversion: 2, titles: names.map((n) => n[1]).join('|') });
  const { query } = await (await fetch(u, { headers: UA })).json();
  const to = Object.fromEntries((query.redirects ?? []).map((r) => [r.from, r.to]));
  for (const [c, n] of names) {
    const page = query.pages.find((p) => p.title === (to[n] ?? n));
    if (!page?.pageprops) throw new Error(`No item for ${n}`);
    (ids[c] ??= []).push(page.pageprops.wikibase_item);
  }
}

// Light lookups first (the heavy joins time out), then details in batches.
const ENWIKI = '?a schema:about ?i; schema:isPartOf <https://en.wikipedia.org/>.';
const things = (q, prop, min) => `SELECT DISTINCT ?i WHERE { ?i wdt:P131+ wd:${q}; wdt:${prop} ?w; wikibase:sitelinks ?l. FILTER(?l >= ${min}) ${ENWIKI} }`;
const located = (q) => `SELECT DISTINCT ?i WHERE { ?p wdt:P131* wd:${q}. ?i wdt:P276 ?p; wdt:P585|wdt:P580 ?w. ${ENWIKI} }`;
const people = (q, min) => `SELECT DISTINCT ?i WHERE { ?pl wdt:P131* wd:${q}. ?i wdt:P19 ?pl; wikibase:sitelinks ?l. FILTER(?l >= ${min}) ${ENWIKI} }`;
const details = (list, prop) => `SELECT ?i ?name ?about ?links (MIN(?w) AS ?when) (SAMPLE(?pr) AS ?prec) (SAMPLE(?c) AS ?at) (GROUP_CONCAT(DISTINCT ?tl; separator="|") AS ?type) WHERE {
  VALUES ?i { ${list.map((x) => `wd:${x}`).join(' ')} }
  ?i p:${prop}/psv:${prop} [ wikibase:timeValue ?w; wikibase:timePrecision ?pr ]; wikibase:sitelinks ?links.
  ?a schema:about ?i; schema:isPartOf <https://en.wikipedia.org/>; schema:name ?name.
  OPTIONAL { ?i schema:description ?about. FILTER(LANG(?about) = "en") }
  OPTIONAL { ?i wdt:P625 ?c }
  OPTIONAL { ?i wdt:P31 ?t. ?t rdfs:label ?tl. FILTER(LANG(?tl) = "en") }
} GROUP BY ?i ?name ?about ?links`;
async function rowsFor(find, prop) {
  const found = await ask(find);
  if (!found) return null;
  const list = found.map((r) => r.i.value.split('/').pop());
  const out = [];
  for (let k = 0; k < list.length; k += 150) out.push(...((await ask(details(list.slice(k, k + 150), prop))) ?? []));
  return out;
}

const year = (iso) => +/^(-?\d+)-/.exec(iso)[1];
const only = process.argv.slice(2);
await mkdir(OUT, { recursive: true });
async function crawl(c) {
  const seen = new Map();
  const take = (rows, verb) => {
    for (const r of rows ?? []) {
      const y = year(r.when.value);
      const id = r.i.value.split('/').pop();
      if (!y || y > 2026 || y < -2600) continue;
      const old = seen.get(id);
      if (old && old.y <= y) continue;
      const at = r.at && /Point\(([-\d.]+) ([-\d.]+)\)/.exec(r.at.value);
      seen.set(id, {
        y, p: +r.prec.value, v: verb, n: r.name.value, d: r.about?.value ?? '', t: r.type?.value ?? '', l: +r.links.value,
        ...(at && { at: [+(+at[1]).toFixed(3), +(+at[2]).toFixed(3)] }),
      });
    }
  };
  const log = [];
  for (const q of ids[c]) {
    for (const [verb, prop, min] of [['founded', 'P571', 2], ['opened', 'P1619', 1], ['happened', 'P585', 1], ['happened', 'P585b', 1], ['began', 'P580', 2]]) {
      const rows = await rowsFor(prop === 'P585b' ? located(q) : things(q, prop, min), prop === 'P585b' ? 'P585' : prop);
      log.push(`${prop}:${rows ? rows.length : 'FAILED'}`);
      take(rows, verb);
      await sleep(400);
    }
    const rows = (await rowsFor(people(q, 10), 'P569')) ?? (await rowsFor(people(q, 25), 'P569'));
    log.push(`born:${rows ? rows.length : 'FAILED'}`);
    take(rows, 'born');
  }
  await writeFile(`${OUT}/${c}.raw.json`, JSON.stringify([...seen.values()].sort((a, b) => a.y - b.y)));
  console.log(c, seen.size, log.join(' '));
}
const todo = only.length ? only : Object.keys(TITLE);
await Promise.all([0, 1, 2].map(async () => { while (todo.length) await crawl(todo.shift()); }));
