import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parseScenes, track } from '../src/lib/scenes.js';
import { parseHistory } from '../src/lib/history.js';
import { toMap } from '../src/lib/geo.js';
import { chapters, yearsIn } from '../src/lib/wiki.js';
import { BUILDINGS } from '../src/three/buildings.js';
import { figure, isFigure } from '../src/three/people.js';
import { Pen, paint } from '../src/three/pen.js';

const read = (f) => fs.readFileSync(new URL(`../src/data/${f}`, import.meta.url), 'utf8');
const scenes = { ...parseScenes(read('scenes-north.txt')), ...parseScenes(read('scenes-south.txt')) };
const history = { ...parseHistory(read('history-north.txt')), ...parseHistory(read('history-south.txt')) };
const map = JSON.parse(read('map.json'));
const terrain = JSON.parse(read('terrain.json'));
const landmarks = fs.readFileSync(new URL('../src/data/landmarks.js', import.meta.url), 'utf8');
const codes = Object.keys(map);

test('every era of every state has a scene, in the right order and place', () => {
  for (const c of codes) {
    assert.deepEqual(scenes[c].map((s) => s.year), history[c].eras.map((e) => e.from), c);
    const [x, y, w, h] = map[c].b;
    for (const s of scenes[c]) {
      const [a, b] = toMap(s.lat, s.lon);
      const slack = 3;
      assert.ok(a > x - slack && a < x + w + slack && b > y - slack && b < y + h + slack, `${c} ${s.place}`);
      assert.ok(BUILDINGS[s.set], `${c} ${s.set}`);
      assert.equal(s.people.length, 3, `${c} ${s.place}`);
      for (const p of s.people) assert.ok(isFigure(p), `${c} ${p}`);
    }
  }
});

test('every building and figure can be built', () => {
  for (const [name, make] of Object.entries(BUILDINGS)) {
    const pen = new Pen(1);
    make(pen);
    const at = pen.geometry().attributes.position.array;
    assert.ok(at.length > 0 && at.every(Number.isFinite), name);
  }
  for (const p of new Set(codes.flatMap((c) => scenes[c].flatMap((s) => s.people)))) figure(p, paint()).step(1.2, 0.4);
});

test('every state has a 3D landmark, terrain and an archive', () => {
  for (const c of codes) {
    const [, set, people] = new RegExp(`^  ${c}: \\[.*, '(\\w+)', '([\\w,]+)'\\]`, 'm').exec(landmarks);
    assert.ok(BUILDINGS[set], c);
    for (const p of people.split(',')) assert.ok(isFigure(p), `${c} ${p}`);
    assert.ok(terrain[c] > 0, c);
    for (const f of [`terrain/${c}.png`, `archive/${c}.json`])
      assert.ok(fs.statSync(new URL(`../public/${f}`, import.meta.url)).size > 1, f);
    for (const r of JSON.parse(fs.readFileSync(new URL(`../public/archive/${c}.json`, import.meta.url))))
      assert.ok(Number.isInteger(r[0]) && r[4] && 'scabnp'.includes(r[3]), `${c} ${r[4]}`);
  }
});

test('scroll position and time convert both ways', () => {
  const t = track([[0, 5], [100, 5], [200, 9], [260, 9], [400, 20]]);
  assert.equal(t.at(150), 7);
  assert.equal(t.back(9), 260);
  assert.equal(t.at(t.back(12)), 12);
  assert.equal(t.back(99), 400);
});

test('a Wikipedia article splits into chapters with years', () => {
  const list = chapters('Intro in 1500.\n== Early ==\nFrom 300 BCE to 200 CE.\n=== Trade ===\nShips.\n== References ==\nSkip 1999.\n== Later ==\nIn 1947.');
  assert.deepEqual(list.map((c) => c.title), ['Overview', 'Early', 'Later']);
  assert.deepEqual(list[1].years, [-300, 200]);
  assert.equal(yearsIn('nothing here'), null);
});
