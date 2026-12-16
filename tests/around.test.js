import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { AROUND, FAMOUS, VIEWS } from '../src/data/around.js';
import { SOUNDS } from '../src/data/sounds.js';

const codes = Object.keys(JSON.parse(fs.readFileSync(new URL('../src/data/map.json', import.meta.url))));

test('every state has a 360° film', () => {
  assert.deepEqual(Object.keys(AROUND).sort(), [...codes].sort());
  const all = Object.values(AROUND).flat();
  assert.equal(new Set(all.map((v) => v.id)).size, all.length, 'a film is listed twice');
  for (const v of all) assert.ok(/^[\w-]{11}$/.test(v.id) && v.place && v.by, JSON.stringify(v));
  for (const c of codes) assert.ok(AROUND[c].length, c);
  for (const v of FAMOUS) assert.equal(VIEWS[v.id], v);
});

test('every state has a credited recording', () => {
  assert.deepEqual(Object.keys(SOUNDS).sort(), [...codes].sort());
  for (const [c, s] of Object.entries(SOUNDS)) {
    assert.ok(s.title && s.note && s.by && s.from >= 0, c);
    assert.ok(/^https:\/\/(archive|upload\.wikimedia)\.org\/\S+\.(mp3|mp4)$/.test(s.file), `${c} ${s.file}`);
    assert.ok(/^https:\/\/\S+$/.test(s.page), c);
  }
});
