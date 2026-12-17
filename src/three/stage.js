import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { BUILDINGS } from './buildings.js';
import { figure, isBeast } from './people.js';
import { Pen, paint, rng } from './pen.js';
import { toMap } from '../lib/geo.js';

export const SPAN = 100; // the longer side of every state, in world units

/* Light and colour. Each age has its own sky, and night is a darker copy of it. */
const AGES = [
  [-2600, '#f4c6a0', '#d88f6c', '#ffd9a8'],
  [-400, '#f7d88c', '#d9a64c', '#ffe6b0'],
  [900, '#cdbdf2', '#8d7cd0', '#ffe0c0'],
  [1500, '#f5b3ad', '#cf6d7c', '#ffd7b8'],
  [1757, '#c9d6c4', '#6f9d92', '#fff0d0'],
  [1900, '#bcd3e6', '#5f8fb8', '#fff3dc'],
  [1960, '#a9d6f5', '#3f8fd0', '#fff8ea'],
  [2026, '#b9c4ff', '#4f62d8', '#ffffff'],
];
const NIGHT = new THREE.Color('#130f45');
const mixed = AGES.map(([y, ...c]) => [y, ...c.map((x) => new THREE.Color(x))]);

export function mood(year, night, out) {
  let i = mixed.findIndex((a) => a[0] >= year);
  if (i < 1) i = i < 0 ? mixed.length - 1 : 1;
  const [a, b] = [mixed[i - 1], mixed[i]];
  const t = THREE.MathUtils.clamp((year - a[0]) / (b[0] - a[0]), 0, 1);
  ['sky', 'sea', 'sun'].forEach((k, j) => out[k].copy(a[j + 1]).lerp(b[j + 1], t));
  if (night) {
    out.sky.lerp(NIGHT, 0.86);
    out.sea.lerp(NIGHT, 0.74);
    out.sun.lerp(new THREE.Color('#9fb0ff'), 0.6);
  }
  return out;
}

export function lights(scene, shadows) {
  const sky = new THREE.HemisphereLight('#ffffff', '#8a7aa8', 1.5);
  const sun = new THREE.DirectionalLight('#fff2dc', 2.6);
  sun.castShadow = shadows;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 60 });
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.04;
  const lamp = new THREE.PointLight('#ffb45a', 0, 22, 1.4);
  scene.add(sky, sun, sun.target, lamp);
  return { sky, sun, lamp };
}
export function aim(l, p, night) {
  l.sun.target.position.copy(p);
  l.sun.position.set(p.x + 9, p.y + 19, p.z + 13);
  l.lamp.position.set(p.x, p.y + 3.4, p.z + 3);
  l.lamp.intensity = night ? 70 : 0;
  l.sky.intensity = night ? 0.75 : 1.5;
  l.sun.intensity = night ? 1.1 : 2.6;
}

/* The state itself: real elevation, cut out along its border */
const LUSH = ['KL', 'GA', 'AS', 'ML', 'MN', 'MZ', 'TR', 'NL', 'AR', 'SK', 'AN', 'LD', 'WB', 'DN'];
const DRY = ['RJ', 'GJ', 'DD'];
const PLAIN = ['UP', 'BR', 'PB', 'HR', 'DL', 'CH', 'UT', 'HP', 'JK', 'LA', 'IN'];
const ramp = (code) => {
  const low = LUSH.includes(code) ? ['#8ecb86', '#4f9f68'] : DRY.includes(code) ? ['#f0cf93', '#d9a05f'] : PLAIN.includes(code) ? ['#c8d68a', '#8fb56a'] : ['#dcc98a', '#b79a5c'];
  return [[0, low[0]], [350, low[1]], [1300, '#a9895c'], [2800, '#94786c'], [4200, '#b9b0bd'], [5200, '#ffffff'], [9000, '#ffffff']].map(([h, c]) => [h, new THREE.Color(c)]);
};

export async function makeLand(code, map, top, url) {
  const pad = Math.max(map.b[2], map.b[3]) * 0.02;
  const [x0, y0, w, h] = [map.b[0] - pad, map.b[1] - pad, map.b[2] + 2 * pad, map.b[3] + 2 * pad];
  const k = SPAN / Math.max(w, h);
  const [W, H] = [w * k, h * k];
  const img = new Image();
  img.src = url;
  await img.decode();
  const [nx, ny] = [img.width, img.height];
  const cv = document.createElement('canvas');
  cv.width = nx;
  cv.height = ny;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  cx.drawImage(img, 0, 0);
  const px = cx.getImageData(0, 0, nx, ny).data;
  const raw = new Float32Array(nx * ny);
  for (let i = 0; i < raw.length; i++) raw[i] = (px[i * 4] / 255) ** 2;
  // Height maps are 8-bit, so soften the steps between levels.
  const e = new Float32Array(raw.length);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    let s = 0;
    let n = 0;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const q = (j + b) * nx + i + a;
      if (j + b >= 0 && j + b < ny && i + a >= 0 && i + a < nx) { s += raw[q]; n++; }
    }
    e[j * nx + i] = s / n;
  }
  const tall = 1.2 + 9 * Math.sqrt(top / 7000);
  const at = (x, z) => {
    const u = THREE.MathUtils.clamp(((x + W / 2) / W) * (nx - 1), 0, nx - 1.001);
    const v = THREE.MathUtils.clamp(((z + H / 2) / H) * (ny - 1), 0, ny - 1.001);
    const [i, j] = [Math.floor(u), Math.floor(v)];
    const [a, b] = [u - i, v - j];
    const q = j * nx + i;
    return ((e[q] * (1 - a) + e[q + 1] * a) * (1 - b) + (e[q + nx] * (1 - a) + e[q + nx + 1] * a) * b) * tall;
  };
  const fromMap = (mx, my) => [(mx - x0) * k - W / 2, (my - y0) * k - H / 2];
  const place = (lat, lon) => fromMap(...toMap(lat, lon));

  const geo = new THREE.PlaneGeometry(W, H, nx - 1, ny - 1).rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const col = new Float32Array(pos.count * 3);
  const stops = ramp(code);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    pos.setY(i, e[i] * tall);
    const m = e[i] * top;
    const s = stops.findIndex((q) => q[0] >= m) || 1;
    c.copy(stops[s - 1][1]).lerp(stops[s][1], (m - stops[s - 1][0]) / (stops[s][0] - stops[s - 1][0]));
    c.toArray(col, i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();

  const draw = (size, margin, paintIt) => {
    const t = document.createElement('canvas');
    const f = size / (Math.max(w, h) * (1 + margin * 2));
    t.width = Math.ceil(w * f + 2 * margin * Math.max(w, h) * f);
    t.height = Math.ceil(h * f + 2 * margin * Math.max(w, h) * f);
    const g = t.getContext('2d');
    g.setTransform(f, 0, 0, f, (margin * Math.max(w, h) - x0) * f, (margin * Math.max(w, h) - y0) * f);
    paintIt(g, new Path2D(map.d), 1 / f, t);
    const tex = new THREE.CanvasTexture(t);
    tex.anisotropy = 4;
    return tex;
  };
  const mask = draw(1400, 0, (g, p, u, t) => {
    g.save();
    g.resetTransform();
    g.fillStyle = '#000';
    g.fillRect(0, 0, t.width, t.height);
    g.restore();
    g.fillStyle = g.strokeStyle = '#fff';
    g.lineWidth = u * 4;
    g.fill(p);
    g.stroke(p);
  });
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, alphaMap: mask, alphaTest: 0.5 });
  mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = position.y;');
    // Contour lines, like a survey map.
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      float q = vH / 0.55; float d = abs(fract(q - 0.5) - 0.5) / max(fwidth(q), 0.0001);
      diffuseColor.rgb *= 1.0 - 0.2 * (1.0 - smoothstep(0.6, 1.6, d)) * step(0.3, vH) * (1.0 - smoothstep(0.3, 1.0, fwidth(q)));`,
    );
  };
  const group = new THREE.Group();
  const ground = new THREE.Mesh(geo, mat);
  ground.receiveShadow = true;
  group.add(ground);

  // A wall of earth under the border.
  const deep = -3;
  const verts = [];
  const tint = [];
  const soil = [new THREE.Color('#8a5a44'), new THREE.Color('#4a2f52')];
  const parsed = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${map.d}"/></svg>`);
  for (const sub of parsed.paths[0].subPaths) {
    const pts = sub.getPoints(2).map((p) => [(p.x - x0) * k - W / 2, (p.y - y0) * k - H / 2]);
    if (pts.length < 4) continue;
    for (let i = 0; i < pts.length; i++) {
      const [a, b] = [pts[i], pts[(i + 1) % pts.length]];
      const [ha, hb] = [at(...a) + 0.02, at(...b) + 0.02];
      verts.push(a[0], ha, a[1], a[0], deep, a[1], b[0], hb, b[1], b[0], hb, b[1], a[0], deep, a[1], b[0], deep, b[1]);
      for (const s of [0, 1, 0, 0, 1, 1]) tint.push(...soil[s].toArray());
    }
  }
  const skirt = new THREE.BufferGeometry();
  skirt.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  skirt.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3));
  skirt.computeVertexNormals();
  group.add(new THREE.Mesh(skirt, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 1 })));

  // Rings of paler water round the coast.
  const m = 0.22;
  const halo = draw(900, m, (g, p) => {
    g.lineJoin = 'round';
    [30, 21, 13, 6].forEach((r) => {
      g.lineWidth = (r * 2) / k;
      g.strokeStyle = 'rgba(255,255,255,.2)';
      g.stroke(p);
    });
  });
  const big = Math.max(W, H) * m * 2;
  const rings = new THREE.Mesh(new THREE.PlaneGeometry(W + big, H + big).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false, opacity: 0.7 }));
  rings.position.y = deep + 0.03;
  group.add(rings);
  return { group, at, place, fromMap, W, H, deep, rings };
}

/* One scene on a round plinth */
const SPOTS = [[-1.75, 1.35, 0.35], [1.75, 1.5, -0.35], [0.05, 2.35, 0]];
export function makeDiorama(spec, seed) {
  const g = new THREE.Group();
  const grow = { value: 0 };
  const mat = paint(grow);
  const pen = new Pen(seed);
  BUILDINGS[spec.set](pen);
  spec.people.forEach((n, i) => {
    const [x, z] = SPOTS[i];
    if (n === 'boat') pen.tube(x * 1.25, 0.01, z, 1.3, 0.06, '#3c9bb0', 1, 18);
    if (n === 'train') for (const q of [-0.3, 0.3]) pen.box(x, 0.01, z + q, 4, 0.05, 0.06, '#6d7a94');
  });
  const r = rng(seed + 5);
  for (let i = 0; i < 9; i++) {
    const a = r() * 6.283;
    pen.ball(Math.cos(a) * 4.1, 0.04, Math.sin(a) * 4.1, 0.1 + r() * 0.13, r() > 0.5 ? '#6fa65a' : '#9b9287', 0.1);
  }
  const built = new THREE.Mesh(pen.geometry(), mat);
  built.castShadow = built.receiveShadow = true;
  // Shadows have to follow the assembly, so the depth pass uses the same trick.
  built.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  built.customDepthMaterial.onBeforeCompile = mat.onBeforeCompile;
  built.customDepthMaterial.customProgramCacheKey = () => 'grow-depth';

  const base = new Pen(2);
  base.tube(0, -0.22, 0, 4.55, 0.22, spec.ground ?? '#e3c58f', 1, 40).tube(0, -0.42, 0, 4.8, 0.2, '#f9b81c', 1, 40).tube(0, -14, 0, 3.6, 13.6, '#7a4f48', 1.25, 24);
  const plinth = new THREE.Mesh(base.geometry(), paint());
  plinth.receiveShadow = true;
  g.add(plinth, built);

  const skin = paint();
  const crowd = spec.people.map((n, i) => {
    const [x, z, turn] = SPOTS[i];
    const f = figure(n, skin);
    const beast = isBeast(n);
    const s = beast ? 0.82 : 0.98;
    const at = new THREE.Vector3(x * (beast ? 1.3 : 1), n === 'boat' ? 0.06 : 0, z - (beast ? 0.15 : 0));
    const from = at.clone().add(new THREE.Vector3(x < 0 ? -2.6 : 2.6, 0, i === 2 ? 1.2 : 0.9));
    const face = n === 'train' ? -Math.PI / 2 : beast ? turn * 2.6 : turn;
    g.add(f);
    return { f, s, at, from, face, way: Math.atan2(at.x - from.x, at.z - from.z) };
  });
  const turnTo = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;

  return {
    group: g,
    // build: 0 to 1 raises the buildings, then brings the people in.
    step(time, build) {
      grow.value = THREE.MathUtils.clamp(build / 0.72, 0, 1);
      plinth.visible = true;
      crowd.forEach((c, i) => {
        const a = THREE.MathUtils.smoothstep(build, 0.42 + i * 0.07, 0.86 + i * 0.07);
        c.f.visible = a > 0.01;
        if (!c.f.visible) return;
        c.f.position.lerpVectors(c.from, c.at, a);
        c.f.scale.setScalar(c.s * Math.min(1, a * 5));
        c.f.rotation.y = turnTo(c.way, c.face, THREE.MathUtils.smoothstep(a, 0.8, 1));
        c.f.step(time, 1 - THREE.MathUtils.smoothstep(a, 0.82, 1));
      });
    },
    crowd(show) { crowd.forEach((c) => (c.f.visible &&= show)); },
    dispose() { built.geometry.dispose(); plinth.geometry.dispose(); mat.dispose(); skin.dispose(); },
  };
}

export function clean(scene, renderer) {
  scene.traverse((o) => {
    if (o.isMesh || o.isPoints) {
      o.geometry.dispose();
      for (const m of [].concat(o.material)) {
        m.map?.dispose();
        m.alphaMap?.dispose();
        m.dispose();
      }
    }
  });
  renderer.dispose();
  renderer.forceContextLoss(); // browsers only allow a handful of these at once
}
