import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { aim, clean, lights, makeLand, mood } from './stage.js';

const PACE = 3.4; // seconds between two stops of a flight

function sign(text, size = 44) {
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  const font = `700 ${size}px "Anek Latin Variable", sans-serif`;
  g.font = font;
  c.width = Math.ceil(g.measureText(text).width) + 24;
  c.height = size * 1.5;
  g.font = font;
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.lineWidth = 9;
  g.strokeStyle = 'rgb(26 20 88 / 0.85)';
  g.strokeText(text, 12, c.height / 2);
  g.fillStyle = '#fff';
  g.fillText(text, 12, c.height / 2);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true }));
  s.scale.set((c.width / c.height) * 2.5, 2.5, 1);
  s.center.set(0.5, 0);
  return s;
}

// All of India in relief, with its rivers, and a camera that can follow a list of places.
export async function createCountry(canvas, { map, top, terrain, rivers, peaks, night, calm, onStop }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const m = { sky: new THREE.Color(), sea: new THREE.Color(), sun: new THREE.Color() };
  scene.background = m.sky;
  scene.fog = new THREE.Fog(m.sky, 130, 420);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 700);
  const lit = lights(scene, false);
  const land = await makeLand('IN', map, top, terrain);
  scene.add(land.group);
  const sea = new THREE.Mesh(new THREE.CircleGeometry(420, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial());
  sea.material.color = m.sea;
  sea.position.y = land.deep;
  scene.add(sea);

  const blue = new THREE.MeshBasicMaterial({ color: '#2f8cff' });
  for (const line of rivers) {
    const pts = line.map(([x, y]) => land.fromMap(x, y)).map(([x, z]) => new THREE.Vector3(x, land.at(x, z) + 0.08, z));
    if (pts.length < 2) continue;
    const curve = new THREE.CatmullRomCurve3(pts);
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, Math.min(400, pts.length * 3), 0.11, 4), blue));
  }
  const signs = [];
  for (const [name, lat, lon] of peaks) {
    const [x, z] = land.place(lat, lon);
    const s = sign(name);
    s.position.set(x, land.at(x, z) + 1.4, z);
    scene.add(s);
    signs.push([s, s.scale.x, s.scale.y]);
  }
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.7), new THREE.MeshBasicMaterial({ color: '#ff3d7f' }));
  gem.visible = false;
  scene.add(gem);

  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping: true, enablePan: false, enableZoom: false, autoRotate: !calm, autoRotateSpeed: 0.6, maxPolarAngle: 1.45, minPolarAngle: 0.15 });
  controls.addEventListener('start', () => (controls.autoRotate = false));
  const HOME = new THREE.Vector3(8, 108, 112);
  let home = HOME.length();
  camera.position.copy(HOME);

  let trip = null;
  let alive = true;
  let running = false;
  let dark = night;
  let before = 0;
  const ahead = new THREE.Vector3();
  const seat = new THREE.Vector3();
  const eye = new THREE.Vector3();
  const overview = () => {
    trip = null;
    gem.visible = false;
    controls.enabled = true;
    controls.target.set(0, 0, 0);
    camera.position.copy(HOME).setLength(home);
    onStop(null);
  };
  const frame = (now) => {
    if (!running) return;
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (before || now)) / 1000);
    before = now;
    mood(1975, dark, m);
    lit.sun.color.copy(m.sun);
    aim(lit, new THREE.Vector3(0, 0, 0), dark);
    lit.lamp.intensity = 0; // that light belongs to the small models
    if (trip) {
      trip.t = calm ? trip.goal : Math.min(trip.goal, trip.t + dt / (PACE * trip.last));
      const at = trip.curve.getPoint(trip.t);
      const tan = trip.curve.getTangent(trip.t).setY(0).normalize();
      seat.copy(at).addScaledVector(tan, -13).setY(at.y + 11);
      ahead.copy(at).addScaledVector(tan, 5);
      const k = calm || trip.fresh > 1.6 ? 0.09 : 0.03;
      trip.fresh += dt;
      camera.position.lerp(seat, calm ? 1 : k);
      eye.lerp(ahead, calm ? 1 : k * 1.4);
      camera.lookAt(eye);
      gem.position.set(at.x, at.y + 1.3 + Math.sin(now / 250) * 0.2, at.z);
      gem.rotation.y = now / 400;
      const i = Math.round(trip.t * trip.last);
      if (i !== trip.i) onStop((trip.i = i));
    } else controls.update();
    // Names shrink as the camera comes near, so none of them fills the screen.
    for (const [s, w, h] of signs) {
      const k = Math.min(1, camera.position.distanceTo(s.position) / 75);
      s.scale.set(w * k, h * k, 1);
    }
    renderer.render(scene, camera);
  };
  return {
    size(w, h) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      home = HOME.length() * Math.max(1, 1.05 / camera.aspect);
      if (!trip) camera.position.setLength(home);
      camera.updateProjectionMatrix();
    },
    // Follow a list of [lat, lon]. Null goes back to the whole country.
    fly(stops) {
      if (!stops) return overview();
      const pts = stops.map(([lat, lon]) => {
        const [x, z] = land.place(lat, lon);
        return new THREE.Vector3(x, land.at(x, z) + 0.4, z);
      });
      eye.copy(controls.target);
      controls.enabled = false;
      gem.visible = true;
      trip = { curve: new THREE.CatmullRomCurve3(pts), t: 0, goal: calm ? 0 : 1, last: pts.length - 1, i: -1, fresh: 0 };
    },
    jump(i) { if (trip) { trip.t = i / trip.last; trip.goal = calm ? trip.t : 1; } },
    zoom(f) {
      if (trip) return;
      camera.position.setLength(THREE.MathUtils.clamp(camera.position.length() * f, home * 0.35, home * 1.3));
    },
    turn(a) {
      if (trip) return;
      controls.autoRotate = false;
      camera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), a);
    },
    night(v) { dark = v; },
    run(v) { if (v !== running && alive) { running = v; before = 0; if (v) requestAnimationFrame(frame); } },
    dispose() { alive = running = false; controls.dispose(); clean(scene, renderer); },
  };
}
