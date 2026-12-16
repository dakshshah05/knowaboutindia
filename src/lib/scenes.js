// Reads the scene lists. The format is described at the top of data/scenes-north.txt.
export function parseScenes(text) {
  const out = {};
  let cur;
  text.split(/\r?\n/).forEach((line, i) => {
    if (!line.trim() || line.startsWith('//')) return;
    const head = /^# (\w\w)$/.exec(line);
    if (head) return void (cur = out[head[1]] = []);
    const [year, place, at, set, people] = line.split(' | ');
    if (!people) throw new Error(`Scene line ${i + 1}: ${line}`);
    const [lat, lon] = at.split(',').map(Number);
    cur.push({ year: +year, place, lat, lon, set, people: people.trim().split(',') });
  });
  return out;
}

// Joins known points [x, y] into a lookup that works both ways. Both columns only ever rise.
export function track(points) {
  const look = (v, a, b) => {
    if (v <= points[0][a]) return points[0][b];
    for (let i = 1; i < points.length; i++) {
      const [p, q] = [points[i - 1], points[i]];
      if (v <= q[a]) return q[a] === p[a] ? (p[b] + q[b]) / 2 : p[b] + ((q[b] - p[b]) * (v - p[a])) / (q[a] - p[a]);
    }
    return points.at(-1)[b];
  };
  // Where the second column stays level, the way back lands at the end of the level part.
  const back = (v) => {
    const same = points.findLast((p) => Math.abs(p[1] - v) < 1e-6);
    return same ? same[0] : look(v, 1, 0);
  };
  return { at: (x) => look(x, 0, 1), back };
}
