import * as THREE from 'three';
import { GLTFLoader } from './lib/loaders/GLTFLoader.js';
import { RGBELoader } from './lib/loaders/RGBELoader.js';
import { COMPANY, NORMS, CLAUSES, TYPES, ZONES, OPENING, HOTSPOTS, PERSONAS, DOCS, FINDINGS, STRENGTHS } from './data.js';
import { QUIZ } from './quiz.js';

/* ============ utilidades ============ */
const $ = (s, r) => (r || document).querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const HS = Object.fromEntries(HOTSPOTS.map(h => [h.id, h]));
const PE = Object.fromEntries(PERSONAS.map(p => [p.id, p]));
const DO = Object.fromEntries(DOCS.map(d => [d.id, d]));
const srcName = id => (HS[id] && HS[id].name) || (PE[id] && (PE[id].name + ' · ' + PE[id].role)) || (DO[id] && DO[id].title) || id;
const srcIcon = id => HS[id] ? '📍' : PE[id] ? '🗣️' : '📄';
const KEY = 'ahxr_state_v1', CKEY = 'ahxr_cfg_v1';

/* ============ configuración y estado ============ */
const MOBILE = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
let cfg = Object.assign({ key: '', model: 'gemini-3.6-flash', markers: true, tts: false, quality: MOBILE ? 'media' : 'alta' }, JSON.parse(localStorage.getItem(CKEY) || '{}'));
const saveCfg = () => localStorage.setItem(CKEY, JSON.stringify(cfg));
const fresh = () => ({ started: false, closed: false, scope: 'integrada', opening: null, viewed: {}, answers: {}, findings: [], pending: [], chats: {}, elapsed: 0, pos: [0, -11], yaw: Math.PI, seq: 1, ai: '' });
let S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || 'null') || {});
const save = () => localStorage.setItem(KEY, JSON.stringify(S));

/* ============ escena ============ */
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.xr.enabled = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.9;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const QUAL = { alta: { dpr: 2, shadow: 2048, aniso: 8 }, media: { dpr: 1.5, shadow: 1024, aniso: 4 }, baja: { dpr: 1, shadow: 0, aniso: 2 } };
const Q = () => QUAL[cfg.quality] || QUAL.media;
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, Q().dpr));
renderer.shadowMap.enabled = Q().shadow > 0;
const scene = new THREE.Scene();
const SKY = new THREE.Color(0xbcd3ea);
scene.background = SKY;
scene.fog = new THREE.Fog(0xc9d8e8, 45, 120);
const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 250);
const rig = new THREE.Group();
rig.add(camera); scene.add(rig);
camera.position.y = 1.65;
scene.add(new THREE.HemisphereLight(0xdfe9ff, 0x7a7466, 0.85));
const sun = new THREE.DirectionalLight(0xfff0d8, 2.6); sun.position.set(18, 34, 10); sun.target.position.set(0, 0, 4); scene.add(sun, sun.target);
function setupShadows() {
  const s = Q().shadow; sun.castShadow = s > 0; renderer.shadowMap.enabled = s > 0;
  if (s > 0) { sun.shadow.mapSize.set(s, s); sun.shadow.camera.left = -34; sun.shadow.camera.right = 34; sun.shadow.camera.top = 34; sun.shadow.camera.bottom = -34; sun.shadow.camera.near = 5; sun.shadow.camera.far = 90; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
  scene.traverse(o => { if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => m.needsUpdate = true); } });
}
// luces cálidas de interior (sin sombra: baratas)
[[-14, 3.6, -8], [0, 3.6, -8], [14, 3.6, -8], [-10, 4.2, 6], [2, 4.2, 6], [14, 4.2, 6]].forEach(p => { const l = new THREE.PointLight(0xffe9c8, 38, 18, 1.5); l.position.set(...p); scene.add(l); });

/* ---- carga de recursos con progreso ---- */
const manager = new THREE.LoadingManager();
manager.onProgress = (u, i, n) => { const c = $('#loadchip'); if (c) c.textContent = 'Cargando entorno… ' + Math.round(i / n * 100) + '%'; };
manager.onLoad = () => { const c = $('#loadchip'); if (c) { c.textContent = '✔ Entorno listo'; setTimeout(() => c.remove(), 1800); } };
const texLoader = new THREE.TextureLoader(manager), gltfLoader = new GLTFLoader(manager);
const texCache = {}, pbrCache = {}, modelCache = {};
function loadTex(url, srgb) {
  const k = url; if (texCache[k]) return texCache[k];
  const t = texLoader.load(url); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = Q().aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return (texCache[k] = t);
}
// material PBR a partir de assets/tex/<n>_diff|nor|rough.jpg
function pbr(name, tint, o) {
  o = o || {}; const k = name + '|' + (tint || 0xffffff) + JSON.stringify(o); if (pbrCache[k]) return pbrCache[k];
  const m = new THREE.MeshStandardMaterial({ color: tint || 0xffffff, map: loadTex('assets/tex/' + name + '_diff.jpg', true), normalMap: loadTex('assets/tex/' + name + '_nor.jpg'), roughnessMap: loadTex('assets/tex/' + name + '_rough.jpg'), metalness: o.metal || 0, roughness: 1, envMapIntensity: 1.0 });
  return (pbrCache[k] = m);
}
// escala UV para que la textura tenga tamaño real (metros por repetición)
function scaleUV(g, su, sv) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); uv.needsUpdate = true; }
function boxUV(g, w, h, d, tile) { const uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const n = f * 4 + i; uv.setXY(n, uv.getX(n) * dims[f][0] / tile, uv.getY(n) * dims[f][1] / tile); } uv.needsUpdate = true; }
function hdrSky() {
  new RGBELoader(manager).load('assets/sky.hdr', tx => {
    tx.mapping = THREE.EquirectangularReflectionMapping; const pm = new THREE.PMREMGenerator(renderer); const env = pm.fromEquirectangular(tx).texture; pm.dispose();
    scene.environment = env; skyTex = tx; if (!renderer.xr.isPresenting || xrMode !== 'immersive-ar') scene.background = tx; scene.fog.color.set(0xd6e0ec);
  });
}
let skyTex = null;
// modelos glTF (Poly Haven, CC0) con caché y clonación
function place(id, x, z, o) {
  o = o || {};
  const finish = src => {
    const inner = src.clone(true); inner.updateWorldMatrix(true, true);
    const bb = new THREE.Box3().setFromObject(inner), c = bb.getCenter(new THREE.Vector3());
    if (!o.raw) inner.position.set(-c.x, -bb.min.y, -c.z);          // centrar en planta y apoyar en el piso
    const m = new THREE.Group(); m.add(inner);
    m.position.set(x, o.y || 0, z); m.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); if (o.s) m.scale.setScalar(o.s);
    inner.traverse(n => {
      if (n.isMesh) {
        n.castShadow = true; n.receiveShadow = true;
        const ms = (Array.isArray(n.material) ? n.material : [n.material]).map(q => { const k = q.clone(); k.envMapIntensity = 1.0; if (o.tint != null) k.color.multiply(new THREE.Color(o.tint)); return k; });
        n.material = Array.isArray(n.material) ? ms : ms[0];
      }
    });
    (o.parent || world).add(m);
    if (o.solid) { m.updateWorldMatrix(true, true); const b = new THREE.Box3().setFromObject(m); colliders.push({ x0: b.min.x, x1: b.max.x, z0: b.min.z, z1: b.max.z }); }
    if (o.emissive) inner.traverse(n => { if (n.isMesh) { const nm = (n.name + ' ' + (n.material.name || '')).toLowerCase(); if (/glass|bulb|light|lamp/.test(nm)) { n.material.emissive = new THREE.Color(0xfff1c8); n.material.emissiveIntensity = 1.8; } } });
    return m;
  };
  if (!modelCache[id]) modelCache[id] = new Promise(res => gltfLoader.load('assets/models/' + id + '/' + id + '.gltf', g => res(g.scene), undefined, () => res(new THREE.Group())));
  modelCache[id].then(finish);
}

const matCache = {};
const mat = (c, o) => { const k = c + JSON.stringify(o || {}); return matCache[k] || (matCache[k] = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.72, metalness: 0.04, envMapIntensity: 1.0 }, o || {}))); };
const world = new THREE.Group(); scene.add(world);
const envGroup = new THREE.Group(); world.add(envGroup);    // suelos y cielo: se ocultan en RA
const colliders = [];
const interactables = [];
const markers = [];
const personaObjs = [];

function box(parent, size, pos, color, o) {
  o = o || {};
  const g = new THREE.BoxGeometry(size[0], size[1], size[2]);
  if (o.tex) boxUV(g, size[0], size[1], size[2], o.tile || 2);
  const m = new THREE.Mesh(g, o.m || (o.tex ? pbr(o.tex, color, o.pb) : mat(color, o.mo)));
  m.position.set(pos[0], pos[1] + size[1] / 2, pos[2]);
  if (o.ry) m.rotation.y = o.ry;
  m.castShadow = o.nocast ? false : true; m.receiveShadow = true;
  parent.add(m);
  if (o.solid) colliders.push({ x0: pos[0] - size[0] / 2, x1: pos[0] + size[0] / 2, z0: pos[2] - size[2] / 2, z1: pos[2] + size[2] / 2 });
  return m;
}
function cyl(parent, r, h, pos, color, seg, o) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg || 20), mat(color, o));
  m.position.set(pos[0], pos[1] + h / 2, pos[2]); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
const WALLH = 5;
function wall(x1, z1, x2, z2, color, h, solid) {
  h = h || WALLH; const t = 0.3;
  const w = Math.abs(x2 - x1) + (x1 === x2 ? t : 0), d = Math.abs(z2 - z1) + (z1 === z2 ? t : 0);
  box(world, [w, h, d], [(x1 + x2) / 2, 0, (z1 + z2) / 2], color || 0xffffff, { solid: solid !== false, tex: 'plastered_wall_04', tile: 2.5 });
}
function lintel(x1, z1, x2, z2, color) { // dintel sobre una puerta
  const t = 0.3, w = Math.abs(x2 - x1) + (x1 === x2 ? t : 0), d = Math.abs(z2 - z1) + (z1 === z2 ? t : 0);
  box(world, [w, WALLH - 2.6, d], [(x1 + x2) / 2, 2.6, (z1 + z2) / 2], color || 0xffffff, { tex: 'plastered_wall_04', tile: 2.5 });
}function gridTexture(base, line, n) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 128, 128); g.strokeStyle = line; g.lineWidth = 3; g.strokeRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(n[0], n[1]); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function floor(x0, z0, x1, z1, material, tile) {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); if (tile) scaleUV(g, (x1 - x0) / tile, (z1 - z0) / tile);
  const m = new THREE.Mesh(g, material);
  m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, 0.01, (z0 + z1) / 2); m.receiveShadow = true; envGroup.add(m); return m;
}function label(text, sub, w) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const g = c.getContext('2d'); g.fillStyle = 'rgba(21,13,38,.88)'; g.strokeStyle = '#ff3bd4'; g.lineWidth = 4;
  g.beginPath(); g.roundRect(4, 4, 504, 120, 22); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.font = 'bold 44px system-ui'; g.textAlign = 'center'; g.fillText(text, 256, 56);
  g.fillStyle = '#c9b8ff'; g.font = '30px system-ui'; g.fillText(sub, 256, 98);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  s.scale.set(w || 1.9, (w || 1.9) / 4, 1); s.renderOrder = 10; return s;
}

/* ---- construcción del edificio ---- */
function buildWorld() {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), pbr('gravel_floor', 0xb5aa98)); scaleUV(ground.geometry, 300 / 4, 300 / 4);
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; envGroup.add(ground);
  floor(-20, -14, -8, -2, pbr('plank_flooring_02', 0xc9c2b8), 2.5);
  floor(-8, -14, 8, -2, pbr('brushed_concrete', 0xa0a4ab), 3);
  floor(8, -14, 20, -2, pbr('brushed_concrete', 0x8e939c), 3);
  floor(-20, -2, 20, 14, pbr('concrete_floor_worn_001', 0x8f949c), 3);
  floor(8, 14, 20, 26, pbr('gravel_floor', 0xc8c4b4), 2.5);
  // franjas de circulación amarillas (pintura de piso)
  const yl = mat(0xe8b800, { roughness: 0.55 });
  [[-20, 0.2, 20, 0.45], [-20, 11.9, 20, 12.15]].forEach(r => floor(r[0], r[1], r[2], r[3], yl).position.y = 0.014);
  // perímetro y particiones (con dinteles sobre las puertas)
  const W = 0xd9d5cb, I = 0xcfcbc1;
  wall(-20, -14, -1.5, -14, W); wall(1.5, -14, 20, -14, W); lintel(-1.5, -14, 1.5, -14, W);
  wall(-20, 14, 12.5, 14, W); wall(15.5, 14, 20, 14, W); lintel(12.5, 14, 15.5, 14, W);
  wall(-20, -14, -20, 14, W); wall(20, -14, 20, 14, W);
  wall(-8, -14, -8, -9, I); wall(-8, -7, -8, -2, I); lintel(-8, -9, -8, -7, I);
  wall(-20, -2, -15, -2, I); wall(-13, -2, -8, -2, I); lintel(-15, -2, -13, -2, I);
  wall(8, -14, 8, -9, I); wall(8, -7, 8, -2, I); lintel(8, -9, 8, -7, I);
  wall(8, -2, 13, -2, I); wall(15, -2, 20, -2, I); lintel(13, -2, 15, -2, I);
  // zócalo oscuro en la planta
  [[-20, 14, -20, -2.2], [20, 14, 20, -2.2]].forEach(() => {});
  // cerca del patio (malla/lámina)
  wall(8, 14, 8, 26, 0xe8eaee, 1.8); wall(20, 14, 20, 26, 0xe8eaee, 1.8); wall(8, 26, 20, 26, 0xe8eaee, 1.8);
  // techo con tragaluces
  const roofM = pbr('corrugated_iron_03', 0xdfe3e8, { metal: 0.6 });
  const roof = (x0, z0, x1, z1) => { const g = new THREE.BoxGeometry(x1 - x0, 0.25, z1 - z0); boxUV(g, x1 - x0, 0.25, z1 - z0, 3); const m = new THREE.Mesh(g, roofM); m.position.set((x0 + x1) / 2, WALLH + 0.12, (z0 + z1) / 2); m.castShadow = m.receiveShadow = true; envGroup.add(m); };
  roof(-20.3, -14.3, -7.7, -1.7); roof(-7.7, -14.3, 7.7, -1.7); roof(7.7, -14.3, 20.3, -1.7);
  [[-20.3, -13.5], [-11.5, -3.5], [-1.5, 6.5], [8.5, 15.5], [17.5, 20.3]].forEach(s => roof(s[0], -1.7, s[1], 14.3));
  // cerchas (vigas) bajo el techo de la planta
  [-14, -4, 6, 16].forEach(x => box(envGroup, [0.25, 0.35, 16], [x, WALLH - 0.35, 6], 0x3a4048, { tex: 'metal_plate', tile: 2, pb: { metal: 0.8 } }));
  // columnas de la planta
  for (const x of [-14, -2, 10, 18]) box(world, [0.5, WALLH, 0.5], [x, 0, 7.5], 0x8a919c, { solid: true, tex: 'metal_plate', tile: 1.5 });
  // portón y rótulo de ingreso
  const sign = label('INGRESO', COMPANY.name, 3.2); sign.position.set(0, 4.1, -14.4); world.add(sign);
  const zl = [['Oficinas', 'Gerencia · HSEQ', -14, 3.9, -2.3], ['Recepción', 'Cartelera', 0, 3.9, -2.3], ['Bodega', 'Químicos', 14, 3.9, -2.3]];
  zl.forEach(z => { const s = label(z[0], z[1], 2.4); s.position.set(z[2], z[3], z[4]); world.add(s); });
  // oficina: mobiliario real
  place('metal_office_desk', -15, -7.6, { ry: Math.PI, solid: true }); place('metal_office_desk', -11, -12.8, { solid: true });
  place('worn_metal_rack', -19.4, -12, { ry: Math.PI / 2, s: 1.3, solid: true }); place('drawer_cabinet', -19.6, -4.6, { ry: Math.PI / 2, solid: true });
  // bodega: estanterias metalicas (modelo en cm -> escala 0.1) y estibas
  [10.6, 11.8, 14.6, 15.8, 17.0].forEach(x => place('steel_frame_shelves_01', x, -13.5, { s: 0.1, solid: true }));
  place('wooden_crate_01', 10.4, -3.5, { s: 1.6, solid: true }); place('wooden_crate_01', 11.8, -3.5, { s: 1.6, solid: true }); place('wooden_crate_01', 11.0, -3.5, { y: 0.56, ry: 0.3, s: 1.6 });
  place('plastic_crate_01', 18.4, -3.4, { s: 1.8, solid: true }); place('plastic_crate_01', 18.4, -3.4, { y: 0.47, s: 1.8, ry: 0.4 }); place('hand_truck', 15.5, -3.6, { ry: 2.8, solid: true });
  // planta: bancos, taladro, tablero, carros
  place('metal_office_desk', -9.8, 9, { ry: Math.PI, solid: true }); place('metal_office_desk', -8, 9, { ry: Math.PI, solid: true });
  place('drill_press_01', -19.0, 3.4, { ry: Math.PI / 2, s: 2.0, solid: true });
  place('utility_box_01', -19.6, 7.2, { ry: Math.PI / 2, solid: true });
  place('industrial_storage_cart', 7.5, 11.5, { ry: 0.4, solid: true });
  place('tool_cart', 12, 8, { solid: true });
  place('propane_tank', -18.8, 8.5, { s: 1.5, solid: true });
  place('hand_truck', 18.6, 11, { ry: 0.3, solid: true });
  place('WetFloorSign_01', 3.5, -9, { ry: 0.5, s: 1.3 });
  // lamparas colgantes emisivas
  [[-14, 1], [-5, 1], [4, 1], [13, 1], [-14, 10], [-5, 10], [4, 10], [13, 10]].forEach(p => place('hanging_industrial_lamp', p[0], p[1], { raw: true, y: WALLH - 0.02, s: 1.1, emissive: true }));
}
/* ---- props por hotspot ---- */
const MET = (tint, metal) => ({ tex: 'metal_plate', tile: 1.2, pb: { metal: metal == null ? 0.3 : metal } });
const PROPS = {
  cartelera(g) { box(g, [3.2, 1.9, 0.12], [0, 0.7, 0], 0x4a3a7a, { solid: true, tex: 'plastered_wall_04', tile: 2 }); box(g, [1.2, 1.3, 0.04], [-0.8, 0.95, 0.08], 0xf4f1e8, { nocast: true }); box(g, [1.2, 1.3, 0.04], [0.8, 0.95, 0.08], 0xf4f1e8, { nocast: true }); cyl(g, 0.06, 0.7, [-1.4, 0, 0], 0x333844, 12, { metalness: 0.8, roughness: 0.4 }); cyl(g, 0.06, 0.7, [1.4, 0, 0], 0x333844, 12, { metalness: 0.8, roughness: 0.4 }); },
  archivo(g) { place('drawer_cabinet', 0, 0, { parent: g, solid: true }); place('clipboard', 0, 0, { parent: g, y: 1.88, s: 1 }); },
  botiquin(g) { place('medical_box', -0.15, 0, { parent: g, y: 1.35, rz: Math.PI / 2 }); },
  derrame(g) {
    const s = new THREE.Mesh(new THREE.CircleGeometry(0.95, 32), mat(0x0d0c12, { roughness: 0.05, metalness: 0.4, transparent: true, opacity: 0.93 })); s.rotation.x = -Math.PI / 2; s.position.y = 0.025; s.receiveShadow = true; g.add(s);
    [[1.3, 0.3], [1.95, -0.25], [1.7, 0.95]].forEach((p, i) => place('Barrel_01', p[0], p[1], { parent: g, ry: i * 1.7, solid: true }));
    place('metal_jerrycan', -1.2, -0.4, { parent: g, ry: 0.6, s: 1.3 }); place('small_oil_can_01', 0.6, 0.9, { parent: g, ry: 1, s: 1.4 }); place('industrial_pastic_container', -1.5, 0.7, { parent: g, s: 1.0, ry: 0.3 }); },
  sds(g) { [-1.0, 0.1].forEach(z => place('worn_metal_rack', 0, z, { parent: g, ry: Math.PI / 2, s: 1.35, solid: true }));
    [[-0.9, -0.55], [-0.9, 0.5], [-0.9, 1.1]].forEach((p, i) => place('metal_jerrycan_green', p[0], p[1], { parent: g, ry: 1.5 + i, s: 1.4 }));
    place('industrial_pastic_container', -1.0, -1.3, { parent: g, s: 1.1 }); place('spray_paint_bottles', 0, 0, { parent: g, y: 0.9, s: 1.6 }); place('clipboard', -0.4, 1.8, { parent: g, y: 0.9 }); place('hand_truck', -1.3, 1.8, { parent: g, ry: 0.4 }); },
  prensa(g) {
    place('drill_press_01', 0, 0, { parent: g, s: 2.1, ry: Math.PI, solid: true });
    place('utility_box_01', 1.4, -0.2, { parent: g, solid: true, ry: Math.PI });
    box(g, [0.04, 1.1, 0.7], [-1.5, 0, 0.2], 0xf2c300, Object.assign({ ry: 0.2 }, MET())).rotation.z = 0.12;   // guarda desmontada, apoyada
    box(g, [0.5, 0.02, 0.35], [-0.9, 0.9, 0.7], 0xffe27a, { nocast: true });
  },
  soldadura(g) { place('industrial_storage_cart', 0, 0, { parent: g, solid: true, ry: Math.PI });
    place('portable_welding_cart', 1.5, 0.4, { parent: g, ry: -0.5, s: 1.25, solid: true }); [0, 0.45].forEach(x => place('propane_tank', -1.4 + x, 0.3, { parent: g, s: 1.5 }));
    box(g, [2.4, 1.9, 0.05], [0, 0, -0.9], 0xe8731a, { mo: { transparent: true, opacity: 0.55 }, nocast: true }); },
  procedimiento(g) { place('metal_office_desk', 0, 0, { parent: g, solid: true, ry: Math.PI }); place('clipboard', 0.2, 0.2, { parent: g, y: 0.8, s: 1.3, ry: 0.4 }); place('wall_clock', 0, -0.9, { parent: g, y: 2.4, rx: Math.PI / 2 }); box(g, [0.55, 0.75, 0.02], [0, 1.0, -0.95], 0xf0e7b8, { nocast: true }); },
  pintura(g) {
    box(g, [3.0, 2.6, 0.06], [0, 0, -1.0], 0xe9edf2, Object.assign({ solid: true }, MET(0, 0.2))); box(g, [0.06, 2.6, 2.0], [-1.5, 0, 0], 0xe9edf2, Object.assign({ solid: true }, MET(0, 0.2))); box(g, [0.06, 2.6, 2.0], [1.5, 0, 0], 0xe9edf2, Object.assign({ solid: true }, MET(0, 0.2)));
    box(g, [3.0, 0.06, 2.0], [0, 2.6, 0], 0xe9edf2, MET(0, 0.2));
    place('modular_airduct_rectangular_01', 0, -0.4, { parent: g, y: 2.75, s: 0.35, ry: 0 });
    place('old_military_compressor', 2.8, 0.2, { parent: g, solid: true, s: 1.4, ry: -Math.PI / 2 });
    [[-2.2, 0.9], [-2.2, 0.2], [-1.9, 1.4]].forEach((p, i) => place('industrial_pastic_container', p[0], p[1], { parent: g, tint: [0xc0392b, 0x3a7bd5, 0xf2c300][i], s: 1.0 }));
    place('spray_paint_bottles', -2.3, -0.6, { parent: g, s: 1.8 }); place('Barrel_01', 2.4, 1.5, { parent: g, ry: 1, tint: 0x8aa0b8 }); },
  lavaojos(g) { cyl(g, 0.045, 2.3, [0, 0, 0], 0x2e9b5c, 14, { metalness: 0.7, roughness: 0.3 }); box(g, [0.4, 0.05, 0.4], [0, 1.0, 0.22], 0xf2c300, { mo: { metalness: 0.5, roughness: 0.4 } }); cyl(g, 0.2, 0.05, [0, 2.3, 0], 0xd9dde6, 20, { metalness: 0.9, roughness: 0.25 }); box(g, [0.5, 0.5, 0.03], [0.5, 1.5, 0], 0x2e9b5c, { nocast: true }); },
  extintor(g) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, WALLH, 24), mat(0x9aa2ad, { roughness: 0.8 })); col.position.y = WALLH / 2; col.castShadow = col.receiveShadow = true; g.add(col); colliders.push({ x0: g.position.x - 0.3, x1: g.position.x + 0.3, z0: g.position.z - 0.3, z1: g.position.z + 0.3 });
    // extintor con forma real (torneado)
    const pts = [[0, 0], [0.095, 0], [0.105, 0.03], [0.108, 0.1], [0.108, 0.42], [0.1, 0.5], [0.06, 0.55], [0.035, 0.58], [0, 0.58]].map(p => new THREE.Vector2(p[0], p[1]));
    const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), mat(0xc4161c, { roughness: 0.3, metalness: 0.45 })); body.position.set(0.02, 0.9, 0.38); body.castShadow = true; g.add(body);
    box(g, [0.04, 0.03, 0.14], [0.02, 1.5, 0.38], 0x222222); cyl(g, 0.012, 0.28, [0.1, 1.0, 0.36], 0x111111, 8); box(g, [0.1, 0.07, 0.003], [0.02, 1.2, 0.49], 0xf5f5f5, { nocast: true });
    [[0.0, 1.55], [1.15, 1.55], [-1.15, 1.55]].forEach((p, i) => place('wooden_crate_01', p[0], p[1], { parent: g, ry: i * 0.25, s: 1.6, solid: true }));
    place('wooden_crate_01', 0.0, 1.55, { parent: g, y: 0.56, ry: 0.4, s: 1.6 }); place('plastic_crate_01', 0.6, 2.5, { parent: g, s: 1.8, solid: true }); place('plastic_crate_01', 0.6, 2.5, { parent: g, y: 0.47, s: 1.8, ry: 0.5 }); },
  pnc(g) { [[-0.6, 0], [0.0, 0], [0.6, 0], [-0.3, 0.45], [0.3, 0.45]].forEach((p, i) => { place('plastic_crate_02', p[0] * 1.3, p[1] * 0.7, { parent: g, s: 1.9, solid: i < 3, ry: i % 2 ? 0.08 : -0.06 }); place('plastic_crate_02', p[0] * 1.3, p[1] * 0.7, { parent: g, s: 1.9, y: 0.47, ry: 0.1 * i }); });
    place('clipboard', 0, 1.0, { parent: g, s: 1.4, y: 0.0 }); },
  calibre(g) { place('metal_office_desk', 0, 0, { parent: g, solid: true, s: 0.9 }); place('metal_toolbox', -0.4, 0.1, { parent: g, y: 0.72, s: 0.9, ry: 0.5 }); place('clipboard', 0.45, 0.05, { parent: g, y: 0.72, s: 1.3, ry: -0.3 }); box(g, [0.32, 0.012, 0.07], [0.05, 0.72, 0.05], 0xdfe6ee, { mo: { metalness: 0.95, roughness: 0.18 }, nocast: true }); },
  salida(g) { box(g, [0.16, 2.5, 1.5], [0, 0, 0], 0xd9dde6, { tex: 'metal_plate', tile: 1.5, pb: { metal: 0.4 } }); box(g, [0.05, 0.4, 0.8], [0.1, 2.6, 0], 0x1faa59, { mo: { emissive: 0x0b6b35 } }); box(g, [0.05, 0.12, 1.3], [0.1, 1.15, 0], 0x888888, { mo: { metalness: 0.9, roughness: 0.3 } }); },
  residuos(g) { [[-1.5, 0x2e9b5c], [0, 0x2a2d36], [1.5, 0x9aa2b0]].forEach(p => { place('industrial_pastic_container', p[0], 0, { parent: g, tint: p[1], s: 2.2, solid: true }); });
    place('compost_bags', 0, 1.2, { parent: g, s: 1.1, ry: 0.2 }); place('trashbag', -2.6, 0.6, { parent: g, ry: 0.5, s: 1.2 }); place('trashbag', 2.7, 0.4, { parent: g, ry: 2, s: 1.2 });
    [[-0.5, 0.2, 0.0], [0.4, -0.15, 0.1]].forEach(p => place('small_oil_can_01', p[0], p[1], { parent: g, y: 0.9, ry: p[2] * 10, s: 1.5 })); place('Barrel_01', 2.1, 1.3, { parent: g, tint: 0x6a7280, ry: 2 });
    const s = new THREE.Mesh(new THREE.CircleGeometry(0.8, 24), mat(0x0d0c12, { roughness: 0.06, metalness: 0.3 })); s.rotation.x = -Math.PI / 2; s.position.set(0.3, 0.03, 1.4); g.add(s); },
  reciclaje(g) { box(g, [3.8, 0.08, 1.6], [0, 2.3, 0], 0x7b8494, { tex: 'corrugated_iron_03', tile: 2, pb: { metal: 0.5 } });
    [[-1.4, 0xf2f2f2], [-0.45, 0x2a2d36], [0.45, 0x2e9b5c], [1.4, 0x3a7bd5]].forEach(p => place('industrial_pastic_container', p[0], 0, { parent: g, tint: p[1], s: 1.5, solid: true }));
    cyl(g, 0.05, 2.3, [-1.8, 0, -0.7], 0x555b66, 10, { metalness: 0.8, roughness: 0.4 }); cyl(g, 0.05, 2.3, [1.8, 0, -0.7], 0x555b66, 10, { metalness: 0.8, roughness: 0.4 }); }
};

function buildHotspots() {
  HOTSPOTS.forEach(h => {
    const g = new THREE.Group(); g.position.set(h.pos[0], 0, h.pos[1]);
    if (h.id === 'h_botiquin' || h.id === 'h_salida') g.rotation.y = 0;
    if (h.id === 'h_sds') g.rotation.y = 0;
    (PROPS[h.shape] || (() => {}))(g);
    world.add(g);
    const hit = new THREE.Mesh(new THREE.SphereGeometry(1.5, 8, 8), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(h.pos[0], 1.1, h.pos[1]); hit.userData = { type: 'hs', id: h.id }; world.add(hit); interactables.push(hit);
    const mk = new THREE.Mesh(new THREE.OctahedronGeometry(0.17), new THREE.MeshBasicMaterial({ color: h.kind === 'archive' ? 0xf2c300 : 0x35e1ff }));
    mk.position.set(h.pos[0], 2.55, h.pos[1]); mk.userData = { base: 2.55, ph: Math.random() * 6 }; world.add(mk); markers.push(mk);
  });
}

const OUTFIT = { p_gerente: { top: 0x2a3550, pants: 0x1d2230, hair: 0x2b2220, hat: 0, vest: 0 }, p_sst: { top: 0x7a3d6d, pants: 0x2a2a35, hair: 0x3a2418, hat: 0, vest: 0 }, p_operario: { top: 0x3c4a5c, pants: 0x30363f, hair: 0x1c1512, hat: 0xf2c300, vest: 0xff7a1a }, p_almacen: { top: 0x36695a, pants: 0x2b3038, hair: 0x30201a, hat: 0, vest: 0xe9e04a }, p_calidad: { top: 0xdfe4ec, pants: 0x2a303c, hair: 0x241a14, hat: 0xffffff, vest: 0 } };
function buildPersona(p) {
  const g = new THREE.Group(); g.position.set(p.pos[0], 0, p.pos[1]);
  const o = OUTFIT[p.id], m = (c, r) => mat(c, { roughness: r == null ? 0.85 : r, metalness: 0 });
  const add = (geo, mt, x, y, z, rx, rz) => { const k = new THREE.Mesh(geo, mt); k.position.set(x, y, z); if (rx) k.rotation.x = rx; if (rz) k.rotation.z = rz; k.castShadow = true; k.receiveShadow = true; g.add(k); return k; };
  [-0.1, 0.1].forEach(x => { add(new THREE.CapsuleGeometry(0.085, 0.72, 4, 10), m(o.pants), x, 0.5, 0); add(new THREE.BoxGeometry(0.12, 0.08, 0.27), m(0x16110e, 0.5), x, 0.04, 0.05); });
  const torso = add(new THREE.CapsuleGeometry(0.19, 0.42, 6, 14), m(o.top), 0, 1.2, 0); torso.scale.set(1, 1, 0.68);
  if (o.vest) { const v = add(new THREE.CylinderGeometry(0.215, 0.2, 0.45, 18, 1, true), new THREE.MeshStandardMaterial({ color: o.vest, roughness: 0.6, side: THREE.DoubleSide }), 0, 1.22, 0); v.scale.set(1, 1, 0.7); add(new THREE.BoxGeometry(0.43, 0.035, 0.3), new THREE.MeshStandardMaterial({ color: 0xdfe6ea, roughness: 0.3, metalness: 0.5 }), 0, 1.2, 0).scale.set(1, 1, 0.8); }
  [-1, 1].forEach(s => { add(new THREE.CapsuleGeometry(0.058, 0.5, 4, 8), m(o.top), 0.27 * s, 1.22, 0.02, 0, 0.1 * s); add(new THREE.SphereGeometry(0.055, 10, 8), m(p.skin, 0.6), 0.31 * s, 0.9, 0.04); });
  add(new THREE.CylinderGeometry(0.06, 0.07, 0.1, 12), m(p.skin, 0.6), 0, 1.55, 0);
  const head = add(new THREE.SphereGeometry(0.115, 24, 18), m(p.skin, 0.55), 0, 1.7, 0); head.scale.set(0.92, 1.12, 0.98);
  [-0.04, 0.04].forEach(x => { add(new THREE.SphereGeometry(0.012, 8, 6), m(0x111111, 0.3), x, 1.715, 0.105); add(new THREE.BoxGeometry(0.035, 0.007, 0.01), m(o.hair), x, 1.74, 0.108); });
  add(new THREE.ConeGeometry(0.014, 0.03, 8), m(p.skin, 0.6), 0, 1.69, 0.112, Math.PI / 2);
  if (o.hat) { const h = add(new THREE.SphereGeometry(0.13, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: o.hat, roughness: 0.35 }), 0, 1.74, 0); add(new THREE.CylinderGeometry(0.15, 0.15, 0.012, 20), new THREE.MeshStandardMaterial({ color: o.hat, roughness: 0.35 }), 0, 1.745, 0.01); }
  else { const hr = add(new THREE.SphereGeometry(0.12, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), m(o.hair, 0.9), 0, 1.72, -0.01); hr.scale.set(0.98, 1.08, 1.05); }
  const lb = label(p.name, p.role, 1.5); lb.position.y = 2.1; g.add(lb);
  const hit = new THREE.Mesh(new THREE.SphereGeometry(1.0, 8, 8), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(p.pos[0], 1.0, p.pos[1]); hit.userData = { type: 'p', id: p.id }; world.add(hit); interactables.push(hit);
  world.add(g); colliders.push({ x0: p.pos[0] - 0.3, x1: p.pos[0] + 0.3, z0: p.pos[1] - 0.3, z1: p.pos[1] + 0.3 });
  const body = torso;
  personaObjs.push({ g, p, body });
  // ¿hay un avatar realista en assets/people/<id>.glb? (opcional: sustituye al maniquí)
  gltfLoader.load('assets/people/' + p.id + '.glb', gl => { g.children.slice().forEach(c => { if (c !== lb) g.remove(c); }); const av = gl.scene; av.traverse(n => { if (n.isMesh) { n.castShadow = true; } }); g.add(av); personaObjs.find(q => q.p === p).body = av; }, undefined, () => {});
}
buildWorld(); buildHotspots(); PERSONAS.forEach(buildPersona); setupShadows(); hdrSky();

/* ============ UI auxiliar ============ */
const root = $('#root');
let toastT;
function toast(msg, ms) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms || 2400); }
function closePanel() { root.innerHTML = ''; stopSpeech(); }
function openPanel(html, o) {
  o = o || {};
  root.innerHTML = '<div class="' + (o.splash ? 'splash' : 'scrim' + (o.center ? ' center' : '')) + '"><div class="panel' + (o.wide ? ' wide' : '') + '">' + html + '</div></div>';
  const sc = root.firstElementChild;
  if (!o.splash && !o.modal) sc.addEventListener('pointerdown', e => { if (e.target === sc) closePanel(); });
  sc.addEventListener('beforexrselect', e => e.preventDefault());
  return sc;
}
const xBtn = '<button class="x" data-close>✕</button>';
function wireClose(sc) { sc.querySelectorAll('[data-close]').forEach(b => b.onclick = closePanel); }
const tagClass = t => t === 'NC mayor' ? 'mayor' : t === 'NC menor' ? 'menor' : t === 'Observación' ? 'obs' : t === 'Oportunidad de mejora' ? 'om' : 'fort';
function fmtTime(s) { s = Math.floor(s); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
function mark(id) { if (!S.viewed[id]) { S.viewed[id] = 1; save(); } }

/* ============ Gemini ============ */
async function gemini(system, contents, max) {
  if (!cfg.key) throw new Error('nokey');
  const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(cfg.model || 'gemini-3.6-flash') + ':generateContent';
  const r = await fetch(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': cfg.key },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents, generationConfig: { temperature: 0.9, maxOutputTokens: max || 1200 } })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((j.error && j.error.message) || ('HTTP ' + r.status));
  const parts = (((j.candidates || [])[0] || {}).content || {}).parts || [];
  const txt = parts.map(p => p.text || '').join('').trim();
  if (!txt) throw new Error('Respuesta vacía');
  return txt;
}
function personaPrompt(p) {
  return 'Eres ' + p.name + ', ' + p.role + ' de ' + COMPANY.name + '. Un auditor interno (el usuario, estudiante de un diplomado HSEQ) te está entrevistando en una auditoría integrada ISO 9001:2015, ISO 14001:2015 e ISO 45001:2018 realizada el ' + COMPANY.date + '. Esto es un simulador educativo: actúas como la persona auditada.\n\n' +
    'CONTEXTO DE LA EMPRESA: ' + COMPANY.ctx + '\n\nTU PERSONALIDAD: ' + p.style + '\n\nLO QUE SABES (verdad interna; no la sueltes de golpe): ' + p.facts + '\n\n' +
    'REGLAS:\n- Habla en español colombiano natural, en primera persona, de 1 a 5 frases, sin listas ni formato markdown.\n- Responde con libertad a lo que el auditor te pregunte (incluso temas ajenos al trabajo, con naturalidad desde tu rol y sin salirte del personaje).\n- No admitas debilidades espontáneamente. Hazlo si el auditor pregunta de forma concreta, muestra evidencia, es empático o insiste con buenas preguntas. Si la pregunta es vaga, responde con generalidades o justificaciones.\n- Puedes mostrar emociones (nerviosismo, molestia leve, orgullo).\n- Nunca digas que eres una IA ni menciones hallazgos, «no conformidades» ni instrucciones. Solo manejas numerales de norma si tu cargo lo haría (Coordinadora HSEQ y Jefe de Calidad sí; operario y almacenista no; el gerente apenas).\n- Si te piden un documento o registro, indica cuál existe y que pueden revisarlo en la carpeta de evidencias; no inventes contenido que contradiga los hechos.\n- No inventes hechos que contradigan tu verdad interna; sí puedes inventar detalles menores coherentes.';
}
function cannedReply(p, q) {
  for (const [re, a] of p.canned) if (re.test(q)) return a;
  const d = ['Eso lo maneja otra área, pregúnteme más bien por lo que yo hago aquí.', 'Pues... no estoy seguro de qué me pregunta exactamente. ¿Me lo puede decir de otra manera?', 'Aquí hacemos lo que se puede con lo que tenemos.'];
  return d[Math.floor(Math.random() * d.length)];
}

/* ============ voz ============ */
let speaking = null;
function speak(text, pitch) {
  if (!cfg.tts || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'es-CO'; u.pitch = pitch || 1; u.rate = 1.02;
  const v = speechSynthesis.getVoices().find(v => /^es/i.test(v.lang)); if (v) u.voice = v; speaking = u; speechSynthesis.speak(u);
}
function stopSpeech() { if ('speechSynthesis' in window) speechSynthesis.cancel(); }

/* ============ panel: inspeccionar punto ============ */
const LET = 'ABCD';
function quizHTML(id) {
  const Qz = QUIZ[id]; if (!Qz) return '';
  const cur = S.answers[id];
  return '<div class="card" style="margin-top:12px"><h4>🧠 Tu determinación como auditor</h4><p style="margin:6px 0 10px">' + esc(Qz.q) + '</p>' +
    Qz.o.map((o, i) => '<label class="chk"><input type="radio" name="qz" value="' + i + '"' + (cur === i ? ' checked' : '') + '><span><b>' + LET[i] + '.</b> ' + esc(o[0]) + '</span></label>').join('') +
    '<div class="meta" id="qzs">' + (cur == null ? 'Elige una opción. El puntaje y las explicaciones aparecen al cerrar la auditoría.' : '✔ Respuesta guardada: ' + LET[cur] + ' (puedes cambiarla hasta cerrar la auditoría)') + '</div></div>';
}
function wireQuiz(sc, id) {
  sc.querySelectorAll('input[name=qz]').forEach(r => r.onchange = () => { S.answers[id] = +r.value; save(); updFC(); $('#qzs', sc).textContent = '✔ Respuesta guardada: ' + LET[+r.value] + ' (puedes cambiarla hasta cerrar la auditoría)'; });
}
function openHotspot(id) {
  const h = HS[id]; if (!h) return;
  mark(id);
  if (h.kind === 'archive') { openDocs(); return; }
  const sc = openPanel('<div class="ph"><div><h3>' + esc(h.name) + '</h3><div class="sub">📍 ' + esc(zoneName(h.pos[0], h.pos[1])) + ' · Observación directa</div></div>' + xBtn + '</div>' +
    '<div class="pb"><p>' + esc(h.obs) + '</p>' + quizHTML(id) + '</div>' +
    '<div class="pf"><button class="btn pri" data-close>Seguir recorriendo</button></div>', { wide: true });
  wireClose(sc); wireQuiz(sc, id);
}
function openDocs() {
  const sc = openPanel('<div class="ph"><div><h3>📁 Carpeta de evidencias</h3><div class="sub">Documentos y registros entregados por la empresa</div></div>' + xBtn + '</div><div class="pb">' +
    DOCS.map(d => '<div class="card"><div class="row" style="justify-content:space-between;align-items:center"><h4>' + d.icon + ' ' + esc(d.title) + (S.viewed[d.id] ? ' <span class="tag ok">revisado</span>' : '') + (S.answers[d.id] != null ? ' <span class="tag">respondido</span>' : '') + '</h4><button class="btn sm" data-d="' + d.id + '">Abrir</button></div></div>').join('') + '</div>');
  wireClose(sc); sc.querySelectorAll('[data-d]').forEach(b => b.onclick = () => openDoc(b.dataset.d));
}
function openDoc(id) {
  const d = DO[id]; mark(id);
  const sc = openPanel('<div class="ph"><div><h3>' + d.icon + ' ' + esc(d.title) + '</h3><div class="sub">📄 Documento del sistema de gestión</div></div>' + xBtn + '</div><div class="pb"><div class="docbody">' + d.html + '</div>' + quizHTML(id) + '</div>' +
    '<div class="pf"><button class="btn" id="back">← Carpeta</button></div>', { wide: true });
  wireClose(sc); $('#back', sc).onclick = openDocs; wireQuiz(sc, id);
}
function openConclusion(id) {
  const p = PE[id];
  if (!S.viewed[id]) return toast('Primero entrevista a ' + p.name + ' (al menos una pregunta)');
  const sc = openPanel('<div class="ph"><div><h3>🧠 Conclusión · ' + esc(p.name) + '</h3><div class="sub">' + esc(p.role) + ' · con base en la entrevista</div></div>' + xBtn + '</div><div class="pb">' + quizHTML(id) + '</div>' +
    '<div class="pf"><button class="btn" id="back">← Volver a la entrevista</button></div>', { wide: true });
  wireClose(sc); $('#back', sc).onclick = () => openChat(id); wireQuiz(sc, id);
}

function zoneName(x, z) { const k = zoneAt(x, z); return ZONES[k] ? ZONES[k].name : 'Exterior'; }
function zoneAt(x, z) { for (const k in ZONES) { const r = ZONES[k].rect; if (x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3]) return k; } return null; }

/* ============ panel: entrevista (chat con IA) ============ */
function openChat(id) {
  const p = PE[id]; S.chats[id] = S.chats[id] || [];
  const hist = S.chats[id];
  const sc = openPanel('<div class="ph"><div><h3>🗣️ ' + esc(p.name) + '</h3><div class="sub">' + esc(p.role) + (cfg.key ? ' · responde con IA (' + esc(cfg.model) + ')' : ' · modo sin IA (configura tu clave Gemini en ⚙)') + '</div></div><div class="row"><button class="btn sm" id="tts">' + (cfg.tts ? '🔊' : '🔇') + '</button>' + xBtn + '</div></div>' +
    '<div class="pb"><div class="chat" id="chat"></div><div class="sq" id="sq"></div></div>' +
    '<div class="pf"><div class="cin"><input id="q" placeholder="Pregunta al auditado…" autocomplete="off"><button class="btn" id="mic" hidden>🎤</button><button class="btn pri" id="send">Enviar</button></div><button class="btn" id="reg">🧠 Mi conclusión</button></div>', { wide: true });
  wireClose(sc);
  const chat = $('#chat', sc), q = $('#q', sc);
  const add = (r, t) => { const m = document.createElement('div'); m.className = 'msg ' + r; m.textContent = t; chat.appendChild(m); chat.parentElement.scrollTop = 1e6; return m; };
  add('s', 'Entrevista con ' + p.name + ' · ' + p.role);
  if (!hist.length) hist.push({ r: 'model', t: p.greeting });
  hist.forEach(m => add(m.r === 'user' ? 'u' : 'm', m.t));
  const sugg = ['¿Cuál es su rol y cómo contribuye al sistema de gestión?', '¿Conoce la política y los objetivos HSEQ?', '¿Qué hace si ocurre una emergencia?', '¿Puede mostrarme el último registro de su proceso?', '¿Qué dificultades tiene para cumplir los procedimientos?'];
  $('#sq', sc).innerHTML = sugg.map(s => '<button>' + esc(s) + '</button>').join('');
  $('#sq', sc).querySelectorAll('button').forEach(b => b.onclick = () => { q.value = b.textContent; send(); });
  $('#tts', sc).onclick = e => { cfg.tts = !cfg.tts; saveCfg(); e.target.textContent = cfg.tts ? '🔊' : '🔇'; if (!cfg.tts) stopSpeech(); };
  $('#reg', sc).onclick = () => openConclusion(id);
  let busy = false;
  async function send() {
    const text = q.value.trim(); if (!text || busy) return; busy = true; q.value = '';
    hist.push({ r: 'user', t: text }); add('u', text); mark(id); save();
    const ty = add('m', '…'); ty.classList.add('typing');
    let ans;
    try {
      const turns = hist.slice(-16).map(m => ({ role: m.r === 'user' ? 'user' : 'model', parts: [{ text: m.t }] }));
      while (turns.length && turns[0].role !== 'user') turns.shift();
      ans = await gemini(personaPrompt(p), turns, 1200);
    } catch (e) {
      if (e.message === 'nokey') ans = cannedReply(p, text) + '\n\n(Modo básico: configura tu clave de Gemini en ⚙ Ajustes para que responda con libertad.)';
      else ans = 'No pude conectar con la IA (' + e.message + '). ' + cannedReply(p, text);
    }
    ty.classList.remove('typing'); ty.textContent = ans;
    hist.push({ r: 'model', t: ans.replace(/\n\n\(Modo básico.*$/s, '') }); save(); speak(ans.split('\n\n(')[0], p.pitch); busy = false; chat.parentElement.scrollTop = 1e6;
  }
  $('#send', sc).onclick = send; q.onkeydown = e => { if (e.key === 'Enter') send(); };
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR) { const mic = $('#mic', sc); mic.hidden = false; mic.onclick = () => { const r = new SR(); r.lang = 'es-CO'; r.onresult = ev => { q.value = ev.results[0][0].transcript; send(); }; r.onerror = () => toast('No se pudo usar el micrófono'); try { r.start(); toast('Escuchando…'); } catch (e) {} }; }
  setTimeout(() => q.focus(), 80);
}

/* ============ panel: hallazgos (respuestas) ============ */
const QIDS = () => Object.keys(QUIZ);
const answered = () => QIDS().filter(i => S.answers[i] != null).length;
function updFC() { $('#fCount').textContent = answered(); }
function openFindings() {
  const groups = [['📍 Inspecciones', HOTSPOTS.filter(h => QUIZ[h.id]).map(h => h.id)], ['📄 Documentos', DOCS.map(d => d.id)], ['🗣️ Entrevistas', PERSONAS.map(p => p.id)]];
  let html = '<p class="meta">Cada inspección tiene una pregunta A-D: elige el hallazgo (o la fortaleza) que mejor describe la evidencia. Verás el puntaje y el porqué al cerrar la auditoría.</p>';
  if (S.pending.length) html += '<div class="card"><h4>🥽 Marcados en VR/RA para responder</h4>' + S.pending.map(id => '<div class="row" style="justify-content:space-between;align-items:center;margin-top:6px"><span>' + srcIcon(id) + ' ' + esc(srcName(id)) + '</span><button class="btn sm" data-o="' + id + '">Responder</button></div>').join('') + '</div>';
  groups.forEach(g => {
    html += '<h4 style="margin:14px 0 6px">' + g[0] + '</h4>' + g[1].map(id => {
      const a = S.answers[id], seen = S.viewed[id];
      const st = a != null ? '<span class="tag ok">respondida ' + LET[a] + '</span>' : seen ? '<span class="tag menor">pendiente</span>' : '<span class="tag">sin inspeccionar</span>';
      return '<div class="card"><div class="row" style="justify-content:space-between;align-items:center"><span>' + srcIcon(id) + ' ' + esc(srcName(id)) + ' ' + st + '</span>' + (seen ? '<button class="btn sm" data-o="' + id + '">' + (a != null ? 'Revisar' : 'Responder') + '</button>' : '') + '</div></div>';
    }).join('');
  });
  const sc = openPanel('<div class="ph"><div><h3>📝 Mis hallazgos</h3><div class="sub">' + answered() + ' de ' + QIDS().length + ' respondidos</div></div>' + xBtn + '</div><div class="pb">' + html + '</div>', { wide: true });
  wireClose(sc);
  sc.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const id = b.dataset.o; S.pending = S.pending.filter(p => p !== id); save(); if (HS[id]) openHotspot(id); else if (DO[id]) openDoc(id); else openConclusion(id); });
}

/* ============ panel: ir a zona ============ */
function openMap() {
  const sc = openPanel('<div class="ph"><div><h3>🗺️ Ir a una zona</h3><div class="sub">Teletransporte rápido dentro de la planta</div></div>' + xBtn + '</div><div class="pb">' +
    Object.keys(ZONES).map(k => '<div class="card"><div class="row" style="justify-content:space-between;align-items:center"><div><h4>' + esc(ZONES[k].name) + '</h4><div class="meta">' + PERSONAS.filter(p => p.zone === k).map(p => '🗣️ ' + esc(p.name)).join(' · ') + '</div></div><button class="btn sm" data-z="' + k + '">Ir</button></div></div>').join('') + '</div>');
  wireClose(sc);
  sc.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { const z = ZONES[b.dataset.z].spawn; teleport(z[0], z[1], z[2]); closePanel(); });
}
function teleport(x, z, yaw) { rig.position.set(x, 0, z); yawV = yaw; pitchV = 0; applyLook(); }

/* ============ panel: ajustes ============ */
let deferredInstall = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; });
function openSettings() {
  const sc = openPanel('<div class="ph"><div><h3>⚙️ Ajustes</h3><div class="sub">Auditado con IA (Gemini) y opciones</div></div>' + xBtn + '</div><div class="pb">' +
    '<label>Clave de API de Gemini</label><input id="k" type="password" value="' + esc(cfg.key) + '" placeholder="AIza…" autocomplete="off">' +
    '<div class="meta">Se guarda solo en este dispositivo (localStorage) y se envía únicamente a Google al conversar con el auditado. Consíguela gratis en Google AI Studio.</div>' +
    '<label>Modelo</label><input id="m" list="ml" value="' + esc(cfg.model) + '"><datalist id="ml"><option value="gemini-3.6-flash"><option value="gemini-3.1-flash-lite"><option value="gemini-flash-latest"><option value="gemini-2.5-flash"></datalist>' +
    '<label>Calidad gráfica</label><select id="ql"><option value="alta"' + (cfg.quality === 'alta' ? ' selected' : '') + '>Alta (PC): sombras y reflejos máximos</option><option value="media"' + (cfg.quality === 'media' ? ' selected' : '') + '>Media (celular recomendado)</option><option value="baja"' + (cfg.quality === 'baja' ? ' selected' : '') + '>Baja: sin sombras, más fluido</option></select>' +
    '<label class="chk"><input type="checkbox" id="mk"' + (cfg.markers ? ' checked' : '') + '><span>Mostrar rombos guía sobre los puntos inspeccionables</span></label>' +
    '<label class="chk"><input type="checkbox" id="tt"' + (cfg.tts ? ' checked' : '') + '><span>El auditado responde también con voz</span></label>' +
    '<div class="row" style="margin-top:10px"><button class="btn" id="test">Probar conexión</button>' + (deferredInstall ? '<button class="btn" id="inst">⬇ Instalar la app</button>' : '') + '<button class="btn bad" id="reset">Reiniciar auditoría</button></div><div id="tr" class="meta" style="margin-top:8px"></div></div>' +
    '<div class="pf"><button class="btn pri" id="sv">Guardar</button></div>');
  wireClose(sc);
  const read = () => { cfg.key = $('#k', sc).value.trim(); cfg.model = $('#m', sc).value.trim() || 'gemini-3.6-flash'; cfg.markers = $('#mk', sc).checked; cfg.tts = $('#tt', sc).checked; cfg.quality = $('#ql', sc).value; saveCfg(); applyMarkers(); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, Q().dpr)); setupShadows(); resize(); };
  $('#sv', sc).onclick = () => { read(); closePanel(); toast('Ajustes guardados'); };
  $('#test', sc).onclick = async () => { read(); $('#tr', sc).textContent = 'Probando…'; try { const r = await gemini('Responde con una sola palabra.', [{ role: 'user', parts: [{ text: 'Di: listo' }] }], 60); $('#tr', sc).textContent = '✅ Conexión correcta: ' + r; } catch (e) { $('#tr', sc).textContent = '❌ ' + (e.message === 'nokey' ? 'Falta la clave.' : e.message); } };
  const ib = $('#inst', sc); if (ib) ib.onclick = async () => { deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; };
  $('#reset', sc).onclick = () => { if (confirm('Se borrará el progreso de esta auditoría (la clave y los ajustes se conservan). ¿Continuar?')) { S = fresh(); save(); location.reload(); } };
}
function applyMarkers() { markers.forEach(m => m.visible = !!cfg.markers); }

/* ============ inicio: reunión de apertura ============ */
function openStart() {
  const sc = openPanel('<div class="pb"><h1 class="big">AUDITOR <b>HSEQ</b> XR</h1><div class="meta" style="margin-bottom:10px">Simulador de auditoría interna · Diplomado en Gerencia Integral de Sistemas de Gestión HSEQ · Unidad 1</div>' +
    '<div class="card"><h4>' + esc(COMPANY.name) + '</h4><div class="meta">' + esc(COMPANY.ctx) + '</div></div>' +
    '<p>Eres el <b>auditor interno</b>. Recorre las instalaciones, entrevista al personal (el auditado responde con IA), revisa los documentos y registra tus hallazgos citando el numeral de la norma. Al cerrar, el simulador compara tu informe con las evidencias reales.</p>' +
    '<label>Reunión de apertura — marca lo que SÍ corresponde tratar</label><div id="op">' + OPENING.map((o, i) => '<label class="chk"><input type="checkbox" data-i="' + i + '"><span>' + esc(o.t) + '</span></label>').join('') + '</div></div>' +
    '<div class="pf"><button class="btn" id="cfg">⚙️ Clave Gemini</button><button class="btn pri" id="go">Iniciar recorrido ▶</button></div>', { splash: true });
  $('#cfg', sc).onclick = () => { const back = openStart; openSettings(); const x = root.querySelector('[data-close]'); const sv = $('#sv'); const prev = closePanel; $('#sv').onclick = () => { cfg.key = $('#k').value.trim(); cfg.model = $('#m').value.trim() || 'gemini-3.6-flash'; cfg.markers = $('#mk').checked; cfg.tts = $('#tt').checked; saveCfg(); toast('Ajustes guardados'); back(); }; if (x) x.onclick = back; };
  $('#go', sc).onclick = () => {
    let c = 0, w = 0; sc.querySelectorAll('[data-i]').forEach(b => { const o = OPENING[+b.dataset.i]; if (b.checked) { o.ok ? c++ : w++; } });
    S.opening = clamp(c * 2 - w * 3, 0, 10); S.started = true; S.t0 = Date.now(); save(); closePanel(); startAudit();
    toast('Apertura: ' + c + ' de 6 puntos correctos' + (w ? ' · ' + w + ' inadecuados' : ''), 3500);
  };
}
function startAudit() { $('#hud').hidden = false; $('#reticle').hidden = false; $('#hint').hidden = false; updFC(); setTimeout(() => { $('#hint').hidden = true; }, 14000); applyMarkers(); }

/* ============ puntaje, cierre e informe ============ */
function quizEval() {
  const rows = QIDS().map(id => {
    const Qz = QUIZ[id], a = S.answers[id], opt = a != null ? Qz.o[a] : null;
    const ci = Qz.o.findIndex(o => o[1] === 10);
    return { id, Qz, a, pts: opt ? opt[1] : 0, ci, status: a == null ? 'sin' : opt[1] === 10 ? 'ok' : opt[1] === 5 ? 'part' : 'bad' };
  });
  const max = rows.length * 10 + 10, total = rows.reduce((s, r) => s + r.pts, 0) + (S.opening || 0);
  return { rows, total, max, pct: Math.round(total / max * 100), ok: rows.filter(r => r.status === 'ok').length, part: rows.filter(r => r.status === 'part').length, bad: rows.filter(r => r.status === 'bad').length, sin: rows.filter(r => r.status === 'sin').length };
}
function rating(p) { return p >= 85 ? 'Auditor líder' : p >= 70 ? 'Auditor interno competente' : p >= 50 ? 'En formación' : 'Repite la práctica'; }
function closeAudit() {
  const sin = QIDS().length - answered();
  if (!confirm('¿Cerrar la auditoría y ver tu puntaje?' + (sin ? '\n\nTe faltan ' + sin + ' evidencias sin responder (valen 0 puntos).' : '') + '\nYa no podrás cambiar tus respuestas.')) return;
  S.closed = true; save(); showReport();
}
const STX = { ok: ['ok', '✓ Correcta · 10'], part: ['menor', '◐ Parcial · 5'], bad: ['no', '✕ Incorrecta · 0'], sin: ['no', '— Sin responder · 0'] };
function showReport() {
  const r = quizEval();
  const grp = (title, ids) => '<h4 style="margin:16px 0 6px">' + title + '</h4>' + r.rows.filter(x => ids.includes(x.id)).map(x => {
    const mine = x.a != null ? x.Qz.o[x.a] : null, cor = x.Qz.o[x.ci], st = STX[x.status];
    return '<details class="card ' + (x.status === 'ok' ? 'hit' : x.status === 'part' ? 'part' : 'miss') + '"' + (x.status === 'ok' ? '' : ' open') + '><summary style="cursor:pointer"><b>' + srcIcon(x.id) + ' ' + esc(srcName(x.id)) + '</b> <span class="tag ' + st[0] + '">' + st[1] + '</span></summary>' +
      '<p class="meta" style="margin:8px 0 4px">' + esc(x.Qz.q) + '</p>' +
      (mine ? '<div><b>Tu respuesta (' + LET[x.a] + '):</b> ' + esc(mine[0]) + (x.status !== 'ok' && mine[2] ? '<div class="meta">↳ ' + esc(mine[2]) + '</div>' : '') + '</div>' : '<div class="meta">No respondiste esta evidencia.</div>') +
      (x.status !== 'ok' ? '<div style="margin-top:6px"><b>Mejor respuesta (' + LET[x.ci] + '):</b> ' + esc(cor[0]) + '</div>' : '') +
      '<div class="ai" style="margin-top:8px"><b>¿Por qué?</b> ' + esc(x.Qz.exp) + '</div></details>';
  }).join('');
  const html = '<div class="ph"><div><h3>🏁 Reunión de cierre · Resultados</h3><div class="sub">' + esc(COMPANY.name) + ' · ' + esc(COMPANY.date) + ' · tiempo ' + fmtTime(S.elapsed) + '</div></div></div><div class="pb">' +
    '<div class="score"><div class="ring" style="--p:' + r.pct + '"><span>' + r.pct + '%</span></div><div><b style="font-size:18px">' + rating(r.pct) + '</b><div class="meta">' + r.total + ' de ' + r.max + ' puntos · apertura ' + (S.opening || 0) + '/10</div>' +
    '<div style="margin-top:6px"><span class="tag ok">' + r.ok + ' correctas</span><span class="tag menor">' + r.part + ' parciales</span><span class="tag no">' + r.bad + ' incorrectas</span><span class="tag">' + r.sin + ' sin responder</span></div></div></div>' +
    '<p class="meta">Cada evidencia vale 10 puntos (correcta), 5 (parcial) o 0. Abajo ves el porqué de cada respuesta, según los numerales de ISO 9001, 14001 y 45001.</p>' +
    grp('📍 Inspecciones en planta', HOTSPOTS.map(h => h.id)) + grp('📄 Documentos', DOCS.map(d => d.id)) + grp('🗣️ Entrevistas', PERSONAS.map(p => p.id)) +
    '<div id="aiBox">' + (S.ai ? '<div class="ai">' + esc(S.ai) + '</div>' : '') + '</div></div>' +
    '<div class="pf"><button class="btn" id="coach">🤖 Retroalimentación de la IA</button><button class="btn" id="dl">⬇ Descargar informe</button><button class="btn" id="rv">Revisar el recorrido</button><button class="btn pri" id="again">Nueva auditoría</button></div>';
  const sc = openPanel(html, { wide: true, modal: true, center: true });
  $('#again', sc).onclick = () => { S = fresh(); save(); location.reload(); };
  $('#rv', sc).onclick = closePanel;
  $('#dl', sc).onclick = () => downloadReport(r);
  $('#coach', sc).onclick = async () => {
    const b = $('#aiBox', sc); b.innerHTML = '<div class="ai">Analizando tu desempeño…</div>';
    const sys = 'Eres un auditor líder y docente del diplomado HSEQ. Evalúa el desempeño de un estudiante en un simulador de auditoría integrada (ISO 9001, 14001, 45001) a partir de sus respuestas. Sé constructivo y concreto, en español, máximo 220 palabras: 1) fortalezas, 2) tres brechas principales (qué clasificó o numeró mal y por qué importa), 3) un consejo para su próxima auditoría. Usa solo los datos entregados.';
    const data = 'Puntaje: ' + r.pct + '% (' + r.ok + ' correctas, ' + r.part + ' parciales, ' + r.bad + ' incorrectas, ' + r.sin + ' sin responder). Apertura: ' + (S.opening || 0) + '/10.\n' +
      r.rows.filter(x => x.status !== 'ok').map(x => '- ' + srcName(x.id) + ' [' + x.status + ']: eligió «' + (x.a != null ? x.Qz.o[x.a][0] : 'nada') + '»; lo mejor era «' + x.Qz.o[x.ci][0] + '»').join('\n');
    try { S.ai = await gemini(sys, [{ role: 'user', parts: [{ text: data }] }], 1400); save(); b.innerHTML = '<div class="ai">' + esc(S.ai) + '</div>'; }
    catch (e) { b.innerHTML = '<div class="ai">' + (e.message === 'nokey' ? 'Configura tu clave de Gemini en ⚙ Ajustes para recibir retroalimentación personalizada.' : 'No se pudo generar: ' + esc(e.message)) + '</div>'; }
  };
}
function downloadReport(r) {
  const row = x => { const mine = x.a != null ? x.Qz.o[x.a] : null; return '<tr><td>' + esc(srcName(x.id)) + '</td><td>' + esc(STX[x.status][1]) + '</td><td>' + (mine ? LET[x.a] + '. ' + esc(mine[0]) : '—') + '</td><td>' + LET[x.ci] + '. ' + esc(x.Qz.o[x.ci][0]) + '</td><td>' + esc(x.Qz.exp) + '</td></tr>'; };
  const h = '<!DOCTYPE html><html lang="es"><meta charset="utf-8"><title>Resultados de auditoría HSEQ</title><style>body{font:14px/1.5 system-ui;max-width:980px;margin:24px auto;padding:0 16px;color:#1b1030}h1{color:#6d2dc9}table{border-collapse:collapse;width:100%}td,th{border:1px solid #bbb;padding:6px;text-align:left;vertical-align:top;font-size:13px}th{background:#eee}</style><h1>Resultados de auditoría interna HSEQ</h1><p><b>Organización:</b> ' + esc(COMPANY.name) + '<br><b>Fecha:</b> ' + esc(COMPANY.date) + '<br><b>Puntaje:</b> ' + r.total + '/' + r.max + ' (' + r.pct + '%) — ' + rating(r.pct) + '<br><b>Apertura:</b> ' + (S.opening || 0) + '/10</p><table><tr><th>Evidencia</th><th>Resultado</th><th>Tu respuesta</th><th>Mejor respuesta</th><th>¿Por qué?</th></tr>' + r.rows.map(row).join('') + '</table>' + (S.ai ? '<h2>Retroalimentación</h2><p>' + esc(S.ai).replace(/\n/g, '<br>') + '</p>' : '') + '</html>';
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([h], { type: 'text/html' })); a.download = 'Resultados_Auditoria_HSEQ.html'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}

/* ============ controles ============ */
let yawV = S.yaw, pitchV = 0;
const keys = {};
let joy = { x: 0, y: 0 };
const ptrs = new Map();
let gyroOn = false;
function applyLook() { if (!renderer.xr.isPresenting) { rig.rotation.y = yawV; if (!gyroOn) camera.rotation.set(pitchV, 0, 0); } }
rig.position.set(S.pos[0], 0, S.pos[1]); applyLook();
addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test((e.target.tagName || ''))) return; keys[e.code] = true; if (e.code === 'KeyE' || e.code === 'Enter') interactAim(); if (e.code === 'Escape') closePanel(); });
addEventListener('keyup', e => { keys[e.code] = false; });
const lookK = {};
document.querySelectorAll('#lookpad button').forEach(b => { const k = b.dataset.l; b.addEventListener('pointerdown', e => { lookK[k] = true; e.preventDefault(); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => b.addEventListener(t, () => { lookK[k] = false; })); });
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointerdown', e => {
  if (!S.started || root.firstChild) return;
  canvas.setPointerCapture(e.pointerId);
  const touch = e.pointerType === 'touch';
  const isJoy = touch && e.clientX < innerWidth * 0.32 && e.clientY > innerHeight * 0.6;
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), joy: isJoy, moved: false });
  if (isJoy) { const j = $('#joy'); j.hidden = false; j.style.left = e.clientX + 'px'; j.style.top = e.clientY + 'px'; $('#knob').style.transform = ''; }
});
canvas.addEventListener('pointermove', e => {
  const p = ptrs.get(e.pointerId); if (!p) return;
  const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  if (Math.hypot(e.clientX - p.sx, e.clientY - p.sy) > 6) p.moved = true;
  if (p.joy) { const mx = e.clientX - p.sx, my = e.clientY - p.sy, L = Math.min(Math.hypot(mx, my), 50), a = Math.atan2(my, mx); joy.x = Math.cos(a) * L / 50; joy.y = Math.sin(a) * L / 50; $('#knob').style.transform = 'translate(' + Math.cos(a) * L + 'px,' + Math.sin(a) * L + 'px)'; }
  else if (!renderer.xr.isPresenting) { const k = e.pointerType === 'touch' ? 0.0062 : 0.0045; yawV -= dx * k; pitchV = clamp(pitchV - dy * k, -1.55, 1.55); applyLook(); }
});
const endPtr = e => {
  const p = ptrs.get(e.pointerId); if (!p) return; ptrs.delete(e.pointerId);
  if (p.joy) { joy.x = joy.y = 0; $('#joy').hidden = true; }
  else if (!p.moved && performance.now() - p.t < 450) tapAt(e.clientX, e.clientY);
};
canvas.addEventListener('pointerup', endPtr); canvas.addEventListener('pointercancel', endPtr);

const ray = new THREE.Raycaster();
function pick(origin, dir, maxD) { ray.set(origin, dir); ray.far = maxD || 60; const hits = ray.intersectObjects(interactables, false); return hits[0] || null; }
function tapAt(x, y) {
  if (!S.started || S.closed) return;
  const v = new THREE.Vector2(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1);
  ray.setFromCamera(v, camera); ray.far = 60;
  const h = ray.intersectObjects(interactables, false)[0]; if (h) activate(h.object.userData, h.distance);
}
const playerPos = () => { const v = new THREE.Vector3(); camera.getWorldPosition(v); return v; };
let aimed = null;
function updateAim() {
  if (renderer.xr.isPresenting) return;
  const o = playerPos(), d = new THREE.Vector3(); camera.getWorldDirection(d);
  const h = pick(o, d, 9); const btn = $('#aimBtn'), ret = $('#reticle');
  if (h && !root.firstChild && !S.closed) {
    aimed = h.object.userData; const near = h.distance < 7;
    btn.hidden = false; btn.textContent = (aimed.type === 'p' ? '🗣️ Entrevistar a ' + PE[aimed.id].name : aimed.id === 'h_archivo' ? '📁 Abrir el archivo' : '🔍 Inspeccionar: ' + HS[aimed.id].name) + (near ? '' : ' (acércate)'); ret.classList.add('on');
  } else { aimed = null; btn.hidden = true; ret.classList.remove('on'); }
}
function interactAim() { if (aimed && !root.firstChild) activate(aimed, 0); }
$('#aimBtn').addEventListener('click', interactAim);
$('#aimBtn').addEventListener('beforexrselect', e => e.preventDefault());
function activate(u, dist) {
  if (S.closed) return toast('La auditoría ya está cerrada');
  if (dist > 8) return toast('Acércate más para inspeccionar');
  if (u.type === 'p') { mark(u.id); openChat(u.id); } else openHotspot(u.id);
}

/* movimiento y colisiones */
function blocked(x, z) { const r = 0.35; for (const c of colliders) if (x > c.x0 - r && x < c.x1 + r && z > c.z0 - r && z < c.z1 + r) return true; return false; }
function move(dt) {
  if (root.firstChild && !renderer.xr.isPresenting) return;
  let fx = 0, fz = 0;
  if (keys.KeyW || keys.ArrowUp) fz += 1; if (keys.KeyS || keys.ArrowDown) fz -= 1;
  if (keys.KeyD) fx += 1; if (keys.KeyA) fx -= 1;
  if (keys.PageUp) { pitchV = clamp(pitchV + 1.4 * dt, -1.55, 1.55); applyLook(); } if (keys.PageDown) { pitchV = clamp(pitchV - 1.4 * dt, -1.55, 1.55); applyLook(); }
  if (keys.ArrowLeft && !renderer.xr.isPresenting) { yawV += 1.8 * dt; applyLook(); } if (keys.ArrowRight && !renderer.xr.isPresenting) { yawV -= 1.8 * dt; applyLook(); }
  if (!renderer.xr.isPresenting) { if (lookK.left) yawV += 1.8 * dt; if (lookK.right) yawV -= 1.8 * dt; if (lookK.up) pitchV = clamp(pitchV + 1.4 * dt, -1.55, 1.55); if (lookK.down) pitchV = clamp(pitchV - 1.4 * dt, -1.55, 1.55); if (lookK.left || lookK.right || lookK.up || lookK.down) applyLook(); }
  fz += -joy.y; fx += joy.x;
  if (renderer.xr.isPresenting) { const s = renderer.xr.getSession(); if (s) for (const src of s.inputSources) { const a = src.gamepad && src.gamepad.axes; if (a && a.length >= 4) { if (Math.abs(a[2]) > 0.15) fx += a[2]; if (Math.abs(a[3]) > 0.15) fz += -a[3]; } } }
  const L = Math.hypot(fx, fz); if (L < 0.05) return; if (L > 1) { fx /= L; fz /= L; }
  const sp = (keys.ShiftLeft || keys.ShiftRight ? 5.4 : 3.1) * dt;
  const d = new THREE.Vector3(); camera.getWorldDirection(d); d.y = 0; if (d.lengthSq() < 1e-4) d.set(-Math.sin(yawV), 0, -Math.cos(yawV)); d.normalize();
  const rt = new THREE.Vector3(-d.z, 0, d.x);
  const dx = (d.x * fz + rt.x * fx) * sp, dz = (d.z * fz + rt.z * fx) * sp;
  const cp = playerPos(); const off = new THREE.Vector3(cp.x - rig.position.x, 0, cp.z - rig.position.z);
  let nx = rig.position.x, nz = rig.position.z;
  if (!blocked(cp.x + dx, cp.z)) nx += dx; if (!blocked(cp.x, cp.z + dz)) nz += dz;
  rig.position.x = clamp(nx, -24, 24); rig.position.z = clamp(nz, -16, 30);
}


/* ---- mirada 360° con el giroscopio del celular ---- */
let gyroA0 = null; const gq = new THREE.Quaternion(), gq1 = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5)), gq0 = new THREE.Quaternion(), gz = new THREE.Vector3(0, 0, 1), ge = new THREE.Euler();
function onOrient(e) {
  if (!gyroOn || renderer.xr.isPresenting || e.alpha == null) return;
  if (gyroA0 == null) gyroA0 = e.alpha;
  const o = (screen.orientation && screen.orientation.angle || window.orientation || 0) * Math.PI / 180;
  ge.set(e.beta * Math.PI / 180, (e.alpha - gyroA0) * Math.PI / 180, -e.gamma * Math.PI / 180, 'YXZ'); gq.setFromEuler(ge); gq.multiply(gq1); gq.multiply(gq0.setFromAxisAngle(gz, -o));
  rig.rotation.y = yawV; camera.quaternion.copy(gq);
}
async function toggleGyro() {
  if (gyroOn) { gyroOn = false; $('#bGyro').style.borderColor = ''; pitchV = 0; applyLook(); return toast('Giroscopio apagado: arrastra para mirar'); }
  try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) { const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') return toast('Permiso de movimiento denegado'); } } catch (e) { return toast('No se pudo activar el giroscopio'); }
  gyroOn = true; gyroA0 = null; $('#bGyro').style.borderColor = '#ff3bd4'; toast('Giroscopio activo: mueve el celular para mirar en 360°. Arrastra para girar la orientación.', 3500);
}
addEventListener('deviceorientation', onOrient);
if ('DeviceOrientationEvent' in window && MOBILE) $('#bGyro').hidden = false;
$('#bGyro').onclick = toggleGyro;

/* ============ bucle ============ */
function resize() { const w = innerWidth, h = innerHeight; if (!renderer.xr.isPresenting) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); } }
addEventListener('resize', resize); resize();
const clock = new THREE.Clock(); let acc = 0, lastZone = null, saveAcc = 0;
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.1), t = clock.elapsedTime;
  if (S.started && !S.closed) {
    acc += dt; saveAcc += dt; if (acc >= 1) { S.elapsed += acc; acc = 0; $('#timer').textContent = fmtTime(S.elapsed); }
    move(dt);
    const p = playerPos(); const z = zoneAt(p.x, p.z) || 'patio';
    if (z !== lastZone) { lastZone = z; $('#zoneChip').textContent = ZONES[z] ? ZONES[z].name : 'Exterior'; }
    if (saveAcc > 5) { saveAcc = 0; S.pos = [rig.position.x, rig.position.z]; S.yaw = yawV; save(); }
    updateAim();
  }
  markers.forEach(m => { m.rotation.y = t * 1.5; m.position.y = m.userData.base + Math.sin(t * 2 + m.userData.ph) * 0.1; });
  const cp = camera.getWorldPosition(new THREE.Vector3());
  personaObjs.forEach(o => { o.g.rotation.y = Math.atan2(cp.x - o.g.position.x, cp.z - o.g.position.z); o.body.scale.y = 1 + Math.sin(t * 1.6 + o.p.pos[0]) * 0.006; });
  if (vrPanel.visible && renderer.xr.isPresenting && performance.now() > vrPanelUntil) vrPanel.visible = false;
  renderer.render(scene, camera);
});

/* ============ XR (VR / RA) ============ */
const vrCanvas = document.createElement('canvas'); vrCanvas.width = 1024; vrCanvas.height = 640;
const vrTex = new THREE.CanvasTexture(vrCanvas); vrTex.colorSpace = THREE.SRGBColorSpace;
const vrPanel = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.0625), new THREE.MeshBasicMaterial({ map: vrTex, transparent: true, side: THREE.DoubleSide }));
vrPanel.visible = false; vrPanel.userData = { type: 'vrpanel' }; scene.add(vrPanel);
let vrPanelUntil = 0, vrCurrent = null, xrMode = null;
function wrap(g, text, x, y, w, lh) { const words = text.split(' '); let line = ''; for (const wd of words) { const t = line + wd + ' '; if (g.measureText(t).width > w && line) { g.fillText(line, x, y); line = wd + ' '; y += lh; } else line = t; } g.fillText(line, x, y); return y + lh; }
function showVRPanel(title, sub, body, foot) {
  const g = vrCanvas.getContext('2d'); g.clearRect(0, 0, 1024, 640);
  g.fillStyle = 'rgba(21,13,38,.94)'; g.strokeStyle = '#ff3bd4'; g.lineWidth = 6; g.beginPath(); g.roundRect(6, 6, 1012, 628, 34); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.font = 'bold 52px system-ui'; g.fillText(title, 40, 90);
  g.fillStyle = '#35e1ff'; g.font = '30px system-ui'; g.fillText(sub, 40, 134);
  g.fillStyle = '#efe8ff'; g.font = '34px system-ui'; wrap(g, body, 40, 200, 944, 46);
  g.fillStyle = '#ffb020'; g.font = 'bold 30px system-ui'; wrap(g, foot, 40, 580, 944, 38);
  vrTex.needsUpdate = true;
  const p = playerPos(), d = new THREE.Vector3(); camera.getWorldDirection(d); d.y = 0; d.normalize();
  vrPanel.position.set(p.x + d.x * 1.7, p.y - 0.05, p.z + d.z * 1.7); vrPanel.lookAt(p.x, p.y - 0.05, p.z); vrPanel.visible = true; vrPanelUntil = performance.now() + 25000;
}
function onXRSelect(ctrl) {
  const o = new THREE.Vector3().setFromMatrixPosition(ctrl.matrixWorld);
  const d = new THREE.Vector3(0, 0, -1).transformDirection(ctrl.matrixWorld);
  const targets = interactables.concat(vrPanel.visible ? [vrPanel] : []);
  ray.set(o, d); ray.far = 14; const h = ray.intersectObjects(targets, false)[0]; if (!h) return;
  const u = h.object.userData;
  if (u.type === 'vrpanel') { if (vrCurrent && !S.pending.includes(vrCurrent)) { S.pending.push(vrCurrent); save(); toast('Marcado para redactar'); showVRPanel('✔ Marcado', srcName(vrCurrent), 'Quedó en «Hallazgos → Marcados en VR/RA». Redáctalo al salir de VR (o en RA con la pantalla).', 'Sigue recorriendo la planta.'); } return; }
  if (!S.started || S.closed) return;
  if (xrMode === 'immersive-ar') { activate(u, h.distance); return; }
  mark(u.id); vrCurrent = u.id;
  if (u.type === 'p') { const p = PE[u.id]; showVRPanel(p.name, p.role, '«' + p.greeting + '» — Para conversar con el auditado (IA) sal del modo VR o usa la RA con pantalla: la entrevista se hace con texto o voz.', 'Disparador sobre este panel: marcar entrevista para redactar hallazgo.'); }
  else { const hs = HS[u.id]; showVRPanel(hs.name, '📍 ' + zoneName(hs.pos[0], hs.pos[1]), hs.obs, 'Dispara sobre este panel para MARCAR esta evidencia como posible hallazgo.'); }
}
async function startXR(mode) {
  try {
    const opts = mode === 'immersive-ar' ? { optionalFeatures: ['local-floor', 'dom-overlay'], domOverlay: { root: $('#app') } } : { optionalFeatures: ['local-floor', 'bounded-floor'] };
    const session = await navigator.xr.requestSession(mode, opts);
    xrMode = mode; closePanel();
    renderer.xr.setReferenceSpaceType('local-floor'); await renderer.xr.setSession(session);
    camera.position.y = 0; rig.rotation.y = yawV;
    if (mode === 'immersive-ar') { scene.background = null; scene.fog = null; envGroup.visible = false; renderer.setClearAlpha(0); }
    session.addEventListener('end', () => { xrMode = null; scene.background = skyTex || SKY; scene.fog = new THREE.Fog(0xd6e0ec, 45, 120); envGroup.visible = true; camera.position.y = 1.65; camera.rotation.set(0, 0, 0); vrPanel.visible = false; applyLook(); resize(); });
    toast(mode === 'immersive-ar' ? 'RA activa: camina físicamente; la planta se superpone a tu espacio' : 'VR activa: usa el stick para moverte y el gatillo para inspeccionar', 4000);
  } catch (e) { toast('No se pudo iniciar ' + (mode === 'immersive-ar' ? 'RA' : 'VR') + ': ' + e.message, 4500); }
}
for (let i = 0; i < 2; i++) {
  const c = renderer.xr.getController(i); rig.add(c);
  const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -3)]), new THREE.LineBasicMaterial({ color: 0xff3bd4 })); c.add(ln);
  c.addEventListener('select', () => onXRSelect(c));
}
if (navigator.xr) {
  navigator.xr.isSessionSupported('immersive-vr').then(ok => { if (ok) { $('#bVR').hidden = false; } }).catch(() => {});
  navigator.xr.isSessionSupported('immersive-ar').then(ok => { if (ok) { $('#bAR').hidden = false; } }).catch(() => {});
}
$('#bVR').onclick = () => startXR('immersive-vr'); $('#bAR').onclick = () => startXR('immersive-ar');

/* ============ HUD y arranque ============ */
$('#bDocs').onclick = openDocs; $('#bFind').onclick = openFindings; $('#bMap').onclick = openMap; $('#bSet').onclick = openSettings; $('#bEnd').onclick = closeAudit;
$('#hud').addEventListener('beforexrselect', e => e.preventDefault());
if (/Mobi|Android/i.test(navigator.userAgent)) $('#hint').textContent = 'Joystick con el pulgar izquierdo · arrastra para mirar · toca un objeto para inspeccionar';
if (S.started) { startAudit(); if (S.closed) showReport(); } else openStart();
if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('./sw.js').catch(() => {});
window.__ahxr = { S, rig, teleport, openChat, openHotspot, scene, renderer, sun };
