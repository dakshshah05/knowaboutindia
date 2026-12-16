import * as THREE from 'three';
import { aim, clean, lights, makeDiorama, makeLand, mood, SPAN } from './stage.js';
import { Pen, rng } from './pen.js';

// The scroll flight over one state. `to(p, year)` sets where we are: p is the era number plus
// how far through it we have scrolled. The first TRAVEL of each era is the flight to it.
export const TRAVEL = 0.4;
const { clamp, lerp, smoothstep } = THREE.MathUtils;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export async function createFlight(canvas, { code, map, top, terrain, scenes, pins, night, small, calm }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = !small;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const m = { sky: new THREE.Color(), sea: new THREE.Color(), sun: new THREE.Color() };
  scene.background = m.sky;
  scene.fog = new THREE.Fog(m.sky, 120, 330);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.3, 600);
  const lit = lights(scene, !small);

  const land = await makeLand(code, map, top, terrain);
  scene.add(land.group);
  const sea = new THREE.Mesh(new THREE.CircleGeometry(420, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff' }));
  sea.position.y = land.deep;
  sea.material.color = m.sea;
  scene.add(sea);

  // Scenes that share a city are nudged apart so their plinths never touch.
  const spots = scenes.map((s) => land.place(s.lat, s.lon));
  for (let pass = 0; pass < 60; pass++) {
    for (let a = 0; a < spots.length; a++) for (let b = a + 1; b < spots.length; b++) {
      const dx = spots[b][0] - spots[a][0] || 0.01 * (b - a);
      const dz = spots[b][1] - spots[a][1] || 0.013 * ((b % 3) - 1);
      const d = Math.hypot(dx, dz);
      if (d < 12.5) {
        const f = (12.5 - d) / 2 / d;
        spots[a][0] -= dx * f;
        spots[a][1] -= dz * f;
        spots[b][0] += dx * f;
        spots[b][1] += dz * f;
      }
    }
  }
  const focus = spots.map(([x, z]) => {
    let y = land.at(x, z);
    for (let a = 0; a < 6.28; a += 0.52) y = Math.max(y, land.at(x + Math.cos(a) * 4.6, z + Math.sin(a) * 4.6));
    return new THREE.Vector3(x, y + 0.5, z);
  });
  const N = scenes.length;
  const sets = new Array(N);
  const build = (i) => {
    if (sets[i] || i < 0 || i >= N) return;
    sets[i] = makeDiorama(scenes[i], code.charCodeAt(0) * 31 + code.charCodeAt(1) + i * 17);
    sets[i].group.position.copy(focus[i]);
    scene.add(sets[i].group);
  };

  // Clouds sit on the way between scenes, so every climb goes through them.
  const r = rng(code.charCodeAt(0) + code.charCodeAt(1));
  const puff = new Pen(4);
  puff.ball(0, 0, 0, 2.2, '#fff', 1.2, 1.5).ball(1.9, -0.2, 0.3, 1.5, '#fff', 0.9, 1.2).ball(-2, -0.2, -0.2, 1.6, '#fff', 0.9, 1.2).ball(0.5, 0.8, -0.3, 1.4, '#fff', 0.9);
  const cloudMat = new THREE.MeshStandardMaterial({ color: '#ffffff', flatShading: true, transparent: true, opacity: 0.93, roughness: 1 });
  const clouds = new THREE.InstancedMesh(puff.geometry(), cloudMat, N * 4 + 14);
  const seats = [];
  for (let i = 0; i < clouds.count; i++) {
    const leg = Math.floor(i / 4);
    const q = new THREE.Vector3();
    if (leg < N) {
      const a = leg ? focus[leg - 1] : new THREE.Vector3(0, 20, 60);
      q.lerpVectors(a, focus[leg], 0.3 + r() * 0.45);
      q.x += (r() - 0.5) * 22;
      q.z += 9 + (r() - 0.5) * 16;
      q.y = 17 + r() * 12;
    } else {
      const a = r() * 6.28;
      q.set(Math.cos(a) * (55 + r() * 35), 12 + r() * 12, Math.sin(a) * (50 + r() * 30));
    }
    seats.push([q, 0.6 + r() * 0.9, r() * 6]);
  }
  scene.add(clouds);

  // One light for every dated place in the archive, switched on in its own year.
  const gem = new THREE.OctahedronGeometry(0.25);
  const pinMesh = new THREE.InstancedMesh(gem, new THREE.MeshBasicMaterial({ color: '#ffffff' }), Math.max(1, pins.length));
  const pinAt = pins.map((p) => {
    const [x, z] = land.place(p.at[1], p.at[0]);
    return [x, land.at(x, z) + 0.45, z, p.y];
  });
  const gold = new THREE.Color('#ffd23f');
  const hot = new THREE.Color('#ff3f86');
  scene.add(pinMesh);
  // The route flown so far.
  const DOTS = 16;
  const route = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.17, 1), new THREE.MeshBasicMaterial({ color: '#d81b5a' }), Math.max(1, (N - 1) * DOTS));
  scene.add(route);

  const M = new THREE.Matrix4();
  const V = new THREE.Vector3();
  const S = new THREE.Vector3();
  const Q = new THREE.Quaternion();
  let pinYear = null;
  function setPins(year) {
    if (year === pinYear) return;
    pinYear = year;
    pinAt.forEach(([x, y, z, born], i) => {
      const s = born > year ? 0 : year - born < 12 ? 1.7 : 0.8;
      pinMesh.setMatrixAt(i, M.compose(V.set(x, y + (s > 1 ? 0.5 : 0), z), Q.identity(), S.setScalar(s)));
      pinMesh.setColorAt(i, s > 1 ? hot : gold);
    });
    pinMesh.instanceMatrix.needsUpdate = true;
    if (pinMesh.instanceColor) pinMesh.instanceColor.needsUpdate = true;
  }

  /* Camera */
  let reach = 1;
  const wide = { eye: new THREE.Vector3(), look: new THREE.Vector3() };
  const overview = (t, turn) => {
    const d = SPAN * lerp(2.05, 1.7, t) * reach;
    const tilt = lerp(1.35, 0.78, t);
    wide.look.set(small ? 0 : -7, 0, small ? -8 : -17); // leaves room for the title above
    wide.eye.set(Math.sin(turn) * Math.cos(tilt) * d, Math.sin(tilt) * d, Math.cos(turn) * Math.cos(tilt) * d);
    return wide;
  };
  const near = { eye: new THREE.Vector3(), look: new THREE.Vector3() };
  const dwell = (i, t) => {
    const f = focus[i];
    const side = i % 2 ? -1 : 1;
    const a = side * lerp(-0.62, 0.5, t);
    const d = lerp(15.5, 11.2, smoothstep(t, 0, 0.75)) * reach;
    near.look.set(f.x, f.y + 1.5, f.z - 0.3);
    near.eye.set(f.x + Math.sin(a) * d, f.y + lerp(6.4, 3.1, t) * Math.sqrt(reach), f.z + Math.cos(a) * d);
    return near;
  };
  const eye = new THREE.Vector3();
  const look = new THREE.Vector3();
  const from = { eye: new THREE.Vector3(), look: new THREE.Vector3() };
  function fly(p, time) {
    const i = Math.floor(clamp(p, 0, N - 0.0001));
    const f = p - i;
    let up = 0;
    if (p <= 0) {
      const o = overview(1 + p, -0.5 - p * 0.5 + Math.sin(time * 0.12) * 0.06);
      eye.copy(o.eye);
      look.copy(o.look);
    } else if (p >= N) {
      const t = ease(clamp((p - N) / 0.8, 0, 1));
      const a = dwell(N - 1, 1);
      from.eye.copy(a.eye);
      from.look.copy(a.look);
      const o = overview(1, 0.2 + time * 0.03 * t);
      eye.lerpVectors(from.eye, o.eye, t);
      look.lerpVectors(from.look, o.look, t);
    } else if (f < TRAVEL) {
      const t = f / TRAVEL;
      const a = i ? dwell(i - 1, 1) : overview(1, -0.5);
      from.eye.copy(a.eye);
      from.look.copy(a.look);
      const b = dwell(i, 0);
      const e = ease(t);
      const far = from.look.distanceTo(b.look);
      up = i ? Math.sin(Math.PI * e) * (15 + far * 0.42) * Math.sqrt(reach) : 0;
      eye.lerpVectors(from.eye, b.eye, e);
      // Look ahead to the next scene before leaving the ground behind.
      look.lerpVectors(from.look, b.look, ease(clamp(t * 1.25, 0, 1)));
      eye.y += up;
      eye.z += up * 0.35;
      camera.fov = 36 + Math.sin(Math.PI * t) * (i ? 13 : 6);
    } else {
      const a = dwell(i, (f - TRAVEL) / (1 - TRAVEL));
      eye.copy(a.eye);
      look.copy(a.look);
      eye.y += Math.sin(time * 0.7) * 0.06;
    }
    if (f >= TRAVEL || p <= 0 || p >= N) camera.fov = 36;
    camera.position.copy(eye);
    camera.up.set(0, 1, 0);
    camera.lookAt(look);
    if (up) camera.rotateZ(Math.sin((f / TRAVEL) * Math.PI) * 0.07 * Math.sign(focus[i].x - focus[Math.max(0, i - 1)].x || 1));
    camera.updateProjectionMatrix();
    return { i, f };
  }

  let goal = -1;
  let p = -1;
  let year = scenes[0].year;
  let shown = year;
  let dark = night;
  let alive = true;
  let running = false;
  let last = 0;
  const clock = new THREE.Timer();
  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    if (small && now - last < 24) return; // about 40 frames a second is plenty on a phone
    last = now;
    clock.update(now);
    const dt = Math.min(0.05, clock.getDelta());
    const time = calm ? 3 : clock.getElapsed();
    // A far jump (the wheel, or a link) cuts closer first, so it never crawls through every era.
    if (Math.abs(goal - p) > 1.6) p = goal - Math.sign(goal - p) * 1.2;
    p += (goal - p) * (1 - Math.exp(-dt * 9));
    shown += (year - shown) * (1 - Math.exp(-dt * 4));
    const { i, f } = fly(p, time);
    mood(shown, dark, m);
    if (p < 0 && !dark) m.sea.lerp(m.sky, 0.6 * -p); // a paler sea behind the opening title
    scene.fog.color = m.sky;
    scene.fog.near = 120 + eye.y * 1.3; // seen from high up, the land stays clear
    scene.fog.far = 330 + eye.y * 1.3;
    lit.sun.color.copy(m.sun);
    aim(lit, p >= N ? V.set(0, 0, 0) : focus[i], dark);
    build(i);
    build(i + 1);
    for (let k = 0; k < N; k++) {
      const s = sets[k];
      if (!s) continue;
      const b = k < i ? 1 : k > i ? 0 : p < 0 ? 0 : smoothstep(f, TRAVEL * 0.4, TRAVEL + 0.07);
      // Low down, a neighbour standing between the camera and the scene ducks out of the way.
      const apart = eye.distanceTo(focus[k]);
      let duck = k === i || p >= N ? 0 : 1 - smoothstep(eye.y - focus[k].y, 12, 22);
      if (k === i - 1) duck *= smoothstep(f, TRAVEL * 0.45, TRAVEL * 0.9);
      const size = lerp(1, smoothstep(apart, eye.distanceTo(focus[i]) - 1, eye.distanceTo(focus[i]) + 3), duck);
      s.group.scale.setScalar(Math.max(0.001, size));
      s.group.visible = size > 0.02 && (b > 0 || k === i);
      if (!s.group.visible) continue;
      const close = Math.abs(k - i) <= 1 && p < N + 0.4;
      if (close || s.last !== b) s.step(time, b);
      if (!close) s.crowd(false);
      s.last = close ? null : b;
    }
    setPins(Math.round(year));
    seats.forEach(([q, s, o], n) => clouds.setMatrixAt(n, M.compose(V.set(q.x + Math.sin(time * 0.1 + o) * 2.5, q.y, q.z), Q.identity(), S.setScalar(s * smoothstep(q.distanceTo(eye), 4, 11) * (1 - 0.7 * clamp((p - N) / 0.6, 0, 1))))));
    clouds.instanceMatrix.needsUpdate = true;
    const high = smoothstep(eye.y - focus[i].y, 8, 18);
    for (let n = 0; n < (N - 1) * DOTS; n++) {
      const leg = Math.floor(n / DOTS);
      const t = (n % DOTS) / (DOTS - 1);
      const on = p > leg + 1 + t * TRAVEL ? 1 : 0;
      const gap = 5.6 / focus[leg].distanceTo(focus[leg + 1]); // stop at the edge of each plinth
      V.lerpVectors(focus[leg], focus[leg + 1], gap + t * (1 - gap * 2));
      V.y = Math.max(land.at(V.x, V.z) + 0.6, V.y) + Math.sin(Math.PI * t) * 2.4;
      route.setMatrixAt(n, M.compose(V, Q.identity(), S.setScalar(on * smoothstep(V.distanceTo(eye), 16, 30) * high)));
    }
    route.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
  }

  // Build the rest while nothing else is happening, for the closing view.
  let next = 1;
  const idle = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 120));
  const later = () => {
    if (!alive || next >= N) return;
    build(next++);
    idle(later);
  };
  build(0);
  idle(later);

  return {
    to(q, y, jump) { goal = q; year = y; if (jump) { p = q; shown = y; } },
    night(v) { dark = v; },
    size(w, h, shift) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.75));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const free = (w - shift.left - shift.right) / h;
      reach = clamp(1.12 / free, 1, 2);
      camera.setViewOffset(w, h, (shift.right - shift.left) / 2, shift.bottom / 2, w, h);
    },
    run(v) {
      if (v === running || !alive) return;
      running = v;
      if (v) requestAnimationFrame(frame);
    },
    dispose() { alive = running = false; clean(scene, renderer); },
    get at() { return p; },
  };
}
