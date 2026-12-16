// Turns the raw crawl into small files the site loads: public/archive/<CODE>.json.
// Each row is [year, precision, verb, kind, title, about, fame, lon, lat].
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';

const KIND = [
  ['c', /battle|war|siege|riot|massacre|attack|bombing|rebellion|uprising|conflict|mutiny|shooting|assassination|terror|blast|raid/],
  ['n', /flood|earthquake|cyclone|landslide|famine|drought|avalanche|storm|national park|wildlife|sanctuary|protected area|tiger reserve|biosphere|lake|waterfall|bird|epidemic/],
  ['a', /temple|mosque|church|cathedral|monastery|gurdwara|mandir|stupa|shrine|basilica|tomb|mausoleum|dargah|museum|theatre|film|festival|music|art|matha|math\b|cave|synagogue|religio|diocese|newspaper|magazine|sculpture|monument|memorial|archaeolog|library/],
  ['b', /station|bridge|dam\b|airport|port\b|road|highway|railway|metro|power|reservoir|canal|factory|company|business|enterprise|mill|stadium|hospital|building|fort|palace|lighthouse|skyscraper|mall|hotel|tower|bank|tunnel|line|brand|industr|refinery|cricket ground|garden|park/],
  ['s', /./],
];
const NAME = { founded: 'founded', opened: 'opened', happened: '', began: 'began', born: 'born' };
const DULL = /^(Wikimedia|list of)/i;
await mkdir('public/archive', { recursive: true });
let total = 0;
const count = {};
for (const f of (await readdir('tools/raw')).filter((x) => x.endsWith('.raw.json'))) {
  const code = f.slice(0, 2);
  const rows = JSON.parse(await readFile(`tools/raw/${f}`, 'utf8'));
  const out = [];
  for (const r of rows) {
    if (DULL.test(r.d) || DULL.test(r.n)) continue;
    if (r.p <= 7 && r.y > 1700) continue; // "20th century" says too little
    if (r.v === 'born' && /deity|\bgod\b|goddess|mytholog|fictional|avatar/i.test(`${r.d} ${r.t}`)) continue;
    const hay = `${r.t} ${r.d} ${r.n}`.toLowerCase();
    const kind = r.v === 'born' ? 'p' : KIND.find(([, re]) => re.test(r.v === 'happened' ? hay : `${r.t} ${r.d}`.toLowerCase()))?.[0] ?? 's';
    out.push([r.y, r.p, NAME[r.v], kind, r.n, r.d.slice(0, 140), r.l, ...(r.at ?? [])]);
  }
  out.sort((a, b) => a[0] - b[0] || b[6] - a[6]);
  await writeFile(`public/archive/${code}.json`, JSON.stringify(out));
  total += out.length;
  count[code] = out.length;
}
await writeFile('src/data/archive-counts.json', JSON.stringify(count));
console.log(total, 'rows', JSON.stringify(count));
