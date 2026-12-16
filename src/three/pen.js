import * as THREE from 'three';

// Collects simple solids into one mesh with vertex colours, so a whole building is one
// draw call. Every solid remembers its own foot, which lets the shader put the building
// together piece by piece, from the ground up, as you scroll.

const cache = new Map();
const unit = (key, make) => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
};
const onFloor = (g, dy = 0.5) => g.translate(0, dy, 0);

const solids = {
  box: () => onFloor(new THREE.BoxGeometry(1, 1, 1)),
  ball: () => new THREE.IcosahedronGeometry(1, 1),
  // Half-round and pointed openings, 1 wide and 1 tall, facing +z.
  round: () => shape((s) => { s.moveTo(-0.5, 0); s.lineTo(-0.5, 0.6); s.absellipse(0, 0.6, 0.5, 0.4, Math.PI, 0, true); s.lineTo(0.5, 0); }),
  point: () => shape((s) => { s.moveTo(-0.5, 0); s.lineTo(-0.5, 0.55); s.quadraticCurveTo(-0.45, 0.82, 0, 1); s.quadraticCurveTo(0.45, 0.82, 0.5, 0.55); s.lineTo(0.5, 0); }),
  roof: () => {
    const g = new THREE.CylinderGeometry(1, 1, 1, 3, 1).rotateX(Math.PI / 2).rotateZ(Math.PI);
    g.computeBoundingBox();
    const b = g.boundingBox;
    g.translate(0, -b.min.y, 0).scale(1 / (b.max.x - b.min.x), 1 / (b.max.y - b.min.y), 1);
    return g;
  },
};
function shape(draw) {
  const s = new THREE.Shape();
  draw(s);
  return new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false, curveSegments: 5 });
}

// Outlines for turned shapes: [radius, height] pairs, 0 to 1.
export const CURVES = {
  onion: [[0.82, 0], [1, 0.22], [0.97, 0.42], [0.72, 0.63], [0.3, 0.8], [0.07, 0.92], [0, 1]],
  dome: [[1, 0], [0.97, 0.26], [0.87, 0.5], [0.71, 0.71], [0.5, 0.87], [0.26, 0.97], [0, 1]],
  shikhara: [[1, 0], [0.98, 0.2], [0.9, 0.42], [0.76, 0.64], [0.56, 0.82], [0.34, 0.95], [0.3, 1], [0, 1]],
  stupa: [[1, 0], [1.02, 0.15], [0.98, 0.42], [0.85, 0.68], [0.62, 0.88], [0.3, 0.98], [0, 1]],
  bell: [[1, 0], [0.8, 0.12], [0.66, 0.4], [0.6, 0.62], [0.3, 0.85], [0, 1]],
  disc: [[0.8, 0], [1, 0.3], [1, 0.7], [0.8, 1], [0, 1]],
  vase: [[0.3, 0], [0.8, 0.2], [1, 0.5], [0.7, 0.78], [0.35, 0.88], [0.5, 1], [0, 1]],
};

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Pen {
  constructor(seed = 7) {
    this.parts = [];
    this.m = new THREE.Matrix4();
    this.rand = rng(seed);
  }

  // Draw inside a moved, turned and scaled space.
  at(x, y, z, turn, size, draw) {
    const old = this.m;
    const s = Array.isArray(size) ? size : [size, size, size];
    this.m = old.clone().multiply(
      new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, turn, 0)), new THREE.Vector3(...s)),
    );
    draw(this);
    this.m = old;
    return this;
  }

  add(geo, x, y, z, sx, sy, sz, colour, rot = [0, 0, 0]) {
    const m = this.m.clone().multiply(
      new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(sx, sy, sz)),
    );
    this.parts.push({ geo, m, colour: new THREE.Color(colour), foot: new THREE.Vector3(x, y, z).applyMatrix4(this.m) });
    return this;
  }

  box(x, y, z, w, h, d, c, rot) { return this.add(unit('box', solids.box), x, y, z, w, h, d, c, rot); }
  ball(x, y, z, r, c, ry = r, rz = r) { return this.add(unit('ball', solids.ball), x, y, z, r, ry, rz, c); }
  roof(x, y, z, w, h, d, c, rot) { return this.add(unit('roof', solids.roof), x, y, z, w, h, d, c, rot); }
  // A tube from radius r to radius r*top.
  tube(x, y, z, r, h, c, top = 1, n = 10, rot) {
    const g = unit(`tube${top.toFixed(2)}/${n}`, () => onFloor(new THREE.CylinderGeometry(top, 1, 1, n)));
    return this.add(g, x, y, z, r, h, r, c, rot);
  }
  turned(curve, x, y, z, r, h, c, n = 14, rot) {
    const g = unit(`${curve}${n}`, () => new THREE.LatheGeometry(CURVES[curve].map(([a, b]) => new THREE.Vector2(a, b)), n, n === 4 ? Math.PI / 4 : 0));
    return this.add(g, x, y, z, r, h, r, c, rot);
  }
  opening(x, y, z, w, h, c = '#2b2148', turn = 0, pointed = false) {
    return this.add(unit(pointed ? 'point' : 'round', pointed ? solids.point : solids.round), x, y, z, w, h, 1, c, [0, turn, 0]);
  }
  ring(x, y, z, r, thick, c, arc = Math.PI * 2, rot) {
    const g = unit(`ring${(thick / r).toFixed(2)}/${arc.toFixed(2)}`, () => new THREE.TorusGeometry(1, thick / r, 6, 20, arc));
    return this.add(g, x, y, z, r, r, r, c, rot);
  }
  each(n, draw) {
    for (let i = 0; i < n; i++) draw(i, i / n, i - (n - 1) / 2);
    return this;
  }

  geometry() {
    let nv = 0;
    let ni = 0;
    let top = 0.001;
    for (const p of this.parts) {
      nv += p.geo.attributes.position.count;
      ni += p.geo.index ? p.geo.index.count : p.geo.attributes.position.count;
      top = Math.max(top, p.foot.y);
    }
    const pos = new Float32Array(nv * 3);
    const nor = new Float32Array(nv * 3);
    const col = new Float32Array(nv * 3);
    const foot = new Float32Array(nv * 4);
    const idx = new Uint32Array(ni);
    const v = new THREE.Vector3();
    const nm = new THREE.Matrix3();
    let o = 0;
    let k = 0;
    for (const p of this.parts) {
      const a = p.geo.attributes.position;
      const n = p.geo.attributes.normal;
      nm.getNormalMatrix(p.m);
      const order = (p.foot.y / top) * 0.82 + this.rand() * 0.18;
      const shade = 0.94 + this.rand() * 0.12;
      for (let i = 0; i < a.count; i++) {
        const j = o + i;
        v.fromBufferAttribute(a, i).applyMatrix4(p.m).toArray(pos, j * 3);
        v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize().toArray(nor, j * 3);
        col[j * 3] = p.colour.r * shade;
        col[j * 3 + 1] = p.colour.g * shade;
        col[j * 3 + 2] = p.colour.b * shade;
        p.foot.toArray(foot, j * 4);
        foot[j * 4 + 3] = order;
      }
      if (p.geo.index) for (let i = 0; i < p.geo.index.count; i++) idx[k++] = o + p.geo.index.getX(i);
      else for (let i = 0; i < a.count; i++) idx[k++] = o + i;
      o += a.count;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('foot', new THREE.BufferAttribute(foot, 4));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    return g;
  }
}

// Painted material. `grow` runs 0 to 1 and assembles the mesh solid by solid.
export function paint(grow = { value: 1 }) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.82, metalness: 0 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uGrow = grow;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 foot;\nuniform float uGrow;')
      .replace('#include <begin_vertex>', `
        float g = clamp((uGrow - foot.w * 0.68) / 0.32, 0.0, 1.0);
        float s1 = g - 1.0;
        float pop = 1.0 + 2.4 * s1 * s1 * s1 + 1.4 * s1 * s1;
        vec3 transformed = mix(foot.xyz + vec3(0.0, (1.0 - g) * 1.6, 0.0), position, g <= 0.0 ? 0.0 : pop);`);
  };
  m.customProgramCacheKey = () => 'grow';
  return m;
}
