// The map outline is a plain Mercator projection, so real coordinates can be placed on it.
const K = 20.9387;
const LON0 = 68.18401;
const merc = (lat) => (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI;
const TOP = merc(37.084109);

export const toMap = (lat, lon) => [(lon - LON0) * K, (TOP - merc(lat)) * K];

// Area and middle of an outline made of "M x y l dx dy dx dy … z" loops.
export function measure(d) {
  let area = 0;
  let cx = 0;
  let cy = 0;
  for (const loop of d.split('M').slice(1)) {
    const v = loop.match(/-?\d*\.?\d+/g).map(Number);
    let [x, y] = v;
    const [x0, y0] = v;
    let [a, mx, my] = [0, 0, 0];
    for (let i = 2; i <= v.length; i += 2) {
      const [p, q] = i < v.length ? [x + v[i], y + v[i + 1]] : [x0, y0];
      const c = x * q - p * y;
      a += c;
      mx += (x + p) * c;
      my += (y + q) * c;
      [x, y] = [p, q];
    }
    area += a / 2;
    cx += mx / 6;
    cy += my / 6;
  }
  return { area: Math.abs(area), cx: cx / area, cy: cy / area };
}

const deg = 180 / Math.PI;
export const mapToLatLon = (x, y) => [(2 * Math.atan(Math.exp((TOP - y / K) / deg)) - Math.PI / 2) * deg, x / K + LON0];
