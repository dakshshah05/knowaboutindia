import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { toPos, toYear, gridYears, stopsFor, nearestStop, parseYear, yearLabel, since, FIRST, LAST, MAX_POS } from '../src/lib/time.js';
import { parseHistory, parseIndia, eraAt, lastAt, inOffice, PRIME_MINISTERS } from '../src/lib/history.js';
import { populationAt, valueAt, seriesFor, formatValue, METRICS } from '../src/lib/stats.js';

const read = (f) => fs.readFileSync(new URL(`../src/data/${f}`, import.meta.url), 'utf8');
const history = { ...parseHistory(read('history-north.txt')), ...parseHistory(read('history-south.txt')) };
const stats = JSON.parse(read('stats.json'));
const content = JSON.parse(read('content.json'));
const map = JSON.parse(read('map.json'));
const codes = Object.keys(map);

test('year and wheel position convert both ways', () => {
  assert.equal(toPos(FIRST), 0);
  assert.equal(toPos(LAST), MAX_POS);
  for (const y of [...gridYears(), 1857, 1191, 1505, -261, 1899]) assert.equal(toYear(toPos(y)), y);
});

test('position always increases with year', () => {
  for (let y = FIRST; y < LAST; y++) assert.ok(toPos(y + 1) > toPos(y), y);
});

test('the wheel can rest on an event between two spokes', () => {
  const stops = stopsFor([1857]);
  assert.equal(nearestStop(stops, toPos(1857.2)), 1857);
  assert.equal(nearestStop(stops, toPos(1851)), 1850);
});

test('typed years are understood', () => {
  assert.equal(parseYear('1857'), 1857);
  assert.equal(parseYear('261 BCE'), -261);
  assert.equal(parseYear('320 ce'), 320);
  for (const bad of ['', 'abc', '0', '3000', '9999 BC']) assert.equal(parseYear(bad), null);
  assert.equal(yearLabel(-261), '261 BCE');
  assert.equal(since(-1, 1), 1);
});

test('every state on the map has history, figures and content', () => {
  assert.equal(codes.length, 37);
  for (const c of codes) {
    const h = history[c];
    assert.ok(h.eras.length >= 5 && h.events.length >= 6, c);
    assert.ok(stats[c].pop[2011] > 0 && content[c].places.length > 0, c);
    h.eras.forEach((e, i) => {
      if (i) assert.ok(e.from > h.eras[i - 1].from, `${c} ${e.title}`);
      for (const w of e.with) assert.ok(map[w] && w !== c, `${c} ${e.title} ${w}`);
    });
    for (const e of h.events) assert.ok(e.year >= FIRST && e.year <= LAST, `${c} ${e.title}`);
  }
});

test('every picture exists', () => {
  for (const c of codes) {
    const s = content[c];
    for (const p of [...s.places, ...s.food, s.tradition])
      if (p.img) assert.ok(fs.existsSync(new URL(`../public/${p.img}`, import.meta.url)), p.img);
  }
});

test('census totals match the published India totals within half a percent', () => {
  const india = { 1901: 238396327, 1921: 251321213, 1941: 318660580, 1951: 361088090, 1981: 683329097, 2011: 1210854977 };
  for (const [y, total] of Object.entries(india)) {
    // Andhra Pradesh's census figures already include Telangana.
    const sum = codes.filter((c) => c !== 'TG').reduce((a, c) => a + (stats[c].pop[y] ?? 0), 0);
    assert.ok(Math.abs(sum / total - 1) < 0.005, `${y}: ${sum} vs ${total}`);
  }
});

test('population is exact in census years, estimated between, empty before 1901', () => {
  assert.equal(populationAt(stats, 'GJ', 2011).value, 60439692);
  assert.equal(populationAt(stats, 'GJ', 1955).basis, 'estimate');
  assert.equal(populationAt(stats, 'GJ', 1857), null);
  assert.ok(populationAt(stats, 'AP', 2014).value < populationAt(stats, 'AP', 2013).value);
  assert.notEqual(populationAt(stats, 'MZ', 2011).value, populationAt(stats, 'NL', 2011).value);
});

test('every metric can be charted and formatted', () => {
  for (const m of Object.keys(METRICS))
    for (const c of codes) {
      seriesFor(stats, c, m).forEach((p) => assert.ok(Number.isFinite(p.y), `${c} ${m}`));
      assert.equal(typeof formatValue(m, valueAt(stats, c, m, 2020)?.value), 'string');
    }
});

test('rulers and office holders resolve by year', () => {
  assert.equal(eraAt(history.GJ.eras, 1955).title, 'Bombay State');
  assert.equal(eraAt(history.GJ.eras, 1960).title, 'State of India');
  assert.equal(eraAt(history.MZ.eras, 1000), null);
  assert.equal(lastAt(history.GJ.events, -2600), -1);
  assert.deepEqual(inOffice(PRIME_MINISTERS, 1970).map((t) => t[2]), ['Indira Gandhi']);
  assert.ok(inOffice(stats.GJ.cms, 2010).some((t) => t[2] === 'Narendra Modi'));
  assert.ok(parseIndia(read('india.txt')).length > 50);
});
