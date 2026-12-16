import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { aim, clean, lights, makeDiorama, makeLand, mood } from './stage.js';

// A model you can turn by hand: either a landmark on its plinth, or the whole state in relief.
export async function createViewer(canvas, { mode, code, map, top, terrain, spec, pins = [], night, year = 1970, calm }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const m = { sky: new THREE.Color(), sea: new THREE.Color(), sun: new THREE.Color() };
  scene.background = m.sky;
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 700);
  const lit = lights(scene, mode === 'landmark');
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping: true, enablePan: false, enableZoom: false, autoRotate: !calm, autoRotateSpeed: 1.1, maxPolarAngle: 1.5, minPolarAngle: 0.2 });
  controls.addEventListener('start', () => (controls.autoRotate = false));
  let thing = null;
  let home = 15;
  if (mode === 'landmark') {
    thing = makeDiorama(spec, code.charCodeAt(0) * 7 + code.charCodeAt(1));
    scene.add(thing.group);
    controls.target.set(0, 1.5, 0);
    camera.position.set(5.5, 5, 13.5);
  } else {
    const land = await makeLand(code, map, top, terrain);
    scene.add(land.group);
    const sea = new THREE.Mesh(new THREE.CircleGeometry(400, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial());
    sea.material.color = m.sea;
    sea.position.y = land.deep;
    scene.add(sea);
    scene.fog = new THREE.Fog(m.sky, 170, 380);
    const gem = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.45), new THREE.MeshBasicMaterial({ color: '#ffd23f' }), Math.max(1, pins.length));
    pins.forEach((p, i) => {
      const [x, z] = land.place(p.at[1], p.at[0]);
      gem.setMatrixAt(i, new THREE.Matrix4().setPosition(x, land.at(x, z) + 0.6, z));
    });
    if (pins.length) scene.add(gem);
    home = 165;
    camera.position.set(30, 95, 130);
  }
  let alive = true;
  let running = false;
  let began = 0;
  let dark = night;
  const clock = new THREE.Timer();
  let last = 0;
  const frame = (now) => {
    if (!running) return;
    requestAnimationFrame(frame);
    began ||= now;
    clock.update(now);
    last = calm ? 3 : clock.getElapsed();
    mood(year, dark, m);
    lit.sun.color.copy(m.sun);
    aim(lit, new THREE.Vector3(0, 0, 0), dark);
    thing?.step(last, calm ? 1 : Math.min(1, (now - began) / 2600));
    controls.update();
    renderer.render(scene, camera);
  };
  return {
    size(w, h) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const d = home * Math.max(1, 1.15 / camera.aspect);
      camera.position.sub(controls.target).setLength(d).add(controls.target);
      camera.updateProjectionMatrix();
    },
    zoom(f) {
      const v = camera.position.clone().sub(controls.target);
      camera.position.copy(v.setLength(THREE.MathUtils.clamp(v.length() * f, home * 0.45, home * 1.5)).add(controls.target));
    },
    turn(a) {
      controls.autoRotate = false;
      camera.position.sub(controls.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), a).add(controls.target);
    },
    night(v) { dark = v; },
    run(v) { if (v !== running && alive) { running = v; if (v) requestAnimationFrame(frame); } },
    dispose() { alive = running = false; controls.dispose(); clean(scene, renderer); },
  };
}
