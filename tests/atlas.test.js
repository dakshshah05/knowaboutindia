import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { hemicycle } from '../src/lib/elections.js';
import { mapToLatLon, measure, toMap } from '../src/lib/geo.js';
import { parsePowers } from '../src/lib/powers.js';
import { parseGroups, parseRows, parseRulers } from '../src/lib/rulers.js';
import { DRIFT, FLIGHTS } from '../src/data/flights.js';
import { TRAINS } from '../src/data/trains.js';

const text = (f) => fs.readFileSync(new URL(`../src/data/${f}`, import.meta.url), 'utf8');
const atlas = (f) => JSON.parse(fs.readFileSync(new URL(`../public/atlas/${f}.json`, import.meta.url), 'utf8'));
const codes = Object.keys(JSON.parse(text('map.json')));
const known = (list, what) => list.forEach((c) => assert.ok(codes.includes(c), `${what}: ${c}`));
const inIndia = ([lat, lon], what) => assert.ok(lat > 5 && lat < 38 && lon > 66 && lon < 99, `${what}: ${lat},${lon}`);

test('every history map uses real regions and runs forward in time', () => {
  const regions = atlas('regions');
  const snaps = parsePowers(text('powers.txt'), regions);
  assert.ok(snaps.length >= 38);
  snaps.forEach((s, i) => {
    if (i) assert.ok(s.year > snaps[i - 1].year, s.title);
    for (const id of Object.keys(s.by)) assert.ok(regions[id], `${s.year} ${id}`);
  });
  assert.ok(Object.values(snaps.find((s) => s.year === -250).by).includes('Mauryan Empire'));
});

test('rulers, festivals, land and routes parse, with real states and places', () => {
  assert.ok(parseRulers(text('rulers.txt')).every((h) => h.rulers.length));
  const festivals = parseRows(text('festivals.txt'));
  assert.deepEqual([...new Set(festivals.map((r) => +r[0]))].sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  for (const r of festivals) {
    assert.equal(r.length, 5, r.join('|'));
    known(r[2].split(',').filter((c, i) => c !== 'IN' || i), r[1]);
  }
  for (const r of parseRows(text('land.txt'))) {
    assert.ok(['soil', 'crop', 'mineral'].includes(r[0]) && r.length === 4, r.join('|'));
    known(r[2].split(','), r[1]);
  }
  for (const { head, rows } of parseGroups(text('routes.txt'))) {
    assert.ok(head.length === 4 && rows.length > 1, head[0]);
    for (const r of rows) assert.ok(r[0].split(',').map(Number).every(Number.isFinite) && r.length === 3, r.join('|'));
  }
});

test('flights and trains stay over the map', () => {
  for (const [name, , stops] of FLIGHTS) stops.forEach((s) => inIndia(s, `${name}, ${s[2]}`));
  for (const [name, , , stops] of TRAINS) stops.forEach((s) => inIndia(s, `${name}, ${s[2]}`));
  assert.ok(DRIFT[0] && DRIFT[200]);
});

test('map positions convert both ways', () => {
  for (const at of [[8.08, 77.55], [34.16, 77.58], [23.5, 91.2]]) mapToLatLon(...toMap(...at)).forEach((v, i) => assert.ok(Math.abs(v - at[i]) < 1e-6));
  const m = measure('M0 0l10 0 0 10 -10 0z');
  assert.ok(Object.values(m).flat().every(Number.isFinite));
});

test('election seats add up and every seat gets a place in the chamber', () => {
  const { years, assembly, names } = atlas('elections');
  assert.equal(Object.keys(years).length, 18);
  for (const [y, e] of Object.entries(years)) {
    const won = e.parties.reduce((a, p) => a + p[1], 0);
    assert.ok(Math.abs(won - e.seats) <= 4, `${y}: ${won} of ${e.seats}`);
    e.parties.forEach((p) => assert.ok(names[p[0]], p[0]));
  }
  assert.equal(years[2024].parties.find((p) => p[0] === 'BJP')[1], 240);
  assert.ok(assembly.length > 350);
  assert.equal(hemicycle(543).length, 543);
});

test('every state has its own files and facts', () => {
  const facts = JSON.parse(text('facts.json'));
  for (const c of codes) {
    assert.ok(atlas(`districts/${c}`).length, c);
    assert.ok(atlas(`places/${c}`).length, c);
    assert.ok(Array.isArray(atlas(`villages/${c}`)), c);
    assert.ok(facts[c].area > 0, c);
  }
  const { top, kinds } = atlas('top');
  for (const [k] of kinds) assert.ok(top[k].length, k);
});

test('lists only name real states', () => {
  atlas('gi').forEach((r) => known(r[2], r[0]));
  atlas('heritage').forEach((r) => known(r[2], r[1]));
  const w = atlas('wild');
  w.tiger.forEach((r) => known(r[2], r[0]));
  w.ramsar.forEach((r) => known(r[1], r[0]));
  w.sanctuaries.forEach((r) => known([r[1]], r[0]));
});

test('rain, storms and plates cover what the pages ask for', () => {
  const { lat, lon, mm } = atlas('rain');
  assert.ok(mm.length === 12 && mm.every((m) => m.length === lat.length * lon.length));
  assert.ok(atlas('storms').every((s) => s[4].length >= 4));
  const { land, india } = atlas('plates');
  for (let t = 0; t <= 200; t += 10) assert.ok(land[t].length && india[t].length, t);
});
