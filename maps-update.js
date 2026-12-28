// maps-update.js — карты 3–5, случайный выбор карты и гранаты в руке. Подключается последним.
(() => {
'use strict';
const std = o => new THREE.MeshStandardMaterial(o);
const EXTRA = [
 { name: 'Пустыня', info: 'Песчаник, арки, колодец и пальмы. Длинные открытые линии.', pv: ['#d9b877', '#8a5f34'],
   map: { sky: 0xbfe0ff, wall: 0xffffff, ground: 0xffffff },
   theme: { top: '#3d86d6', low: '#f3e2bd', fog: 0xe8d3a6, near: 55, far: 180, sun: 0xffe3ad, si: 1.25, hs: 0xfff0d0, hg: 0xb08550, hi: .55, wall: 0xf0cf94, ground: 0xf2d39a, trim: 0x9c6b3c, metal: 0, rough: 1, exp: 1.2 },
   b: [[3,9,5,4],[12,12,5,4],[21,9,5,4],[5,18,6,4],[19,18,5,4]], c: [[10,6],[18,6],[14,7],[9,16],[19,15],[2,15],[26,15],[13,20],[16,22],[10,10],[18,10]] },
 { name: 'Лес', info: 'Бревенчатые дома, ели, тенты и поваленные стволы.', pv: ['#3f6b32', '#5a3b20'],
   map: { sky: 0x9fc7d8, wall: 0xffffff, ground: 0xffffff },
   theme: { top: '#3f7fb0', low: '#c3d9cf', fog: 0x9cb8a8, near: 35, far: 130, sun: 0xfff0c8, si: 1, hs: 0xcfe8ff, hg: 0x2f4a24, hi: .65, wall: 0xd9a976, ground: 0xc8e0a8, trim: 0x4a2f1a, metal: 0, rough: 1, exp: 1.2 },
   b: [[4,8,5,4],[13,9,5,4],[20,15,5,4],[5,17,5,4]], c: [[11,6],[17,6],[2,14],[14,16],[11,21],[21,10],[24,21]] },
 { name: 'Зимняя', info: 'Арктические ангары, сугробы, лёд и прожекторы.', pv: ['#e4eef5', '#4d6f8c'],
   map: { sky: 0xc5d8e8, wall: 0xffffff, ground: 0xffffff },
   theme: { top: '#4a6d96', low: '#dce9f2', fog: 0xccdbe7, near: 30, far: 125, sun: 0xe4efff, si: .85, hs: 0xdceaff, hg: 0x8fa3b8, hi: .7, wall: 0xa9c0d3, ground: 0xf4f9ff, trim: 0x35495c, metal: .05, rough: .8, exp: 1.05 },
   b: [[3,10,6,5],[12,8,5,4],[20,10,6,5],[11,17,7,4]], c: [[10,6],[18,6],[6,19],[22,19],[10,13],[18,13],[5,23],[23,23]] }
];
EXTRA.forEach(e => {
  MAPS.push({ n: e.name, ...e.map, g: MAPS[0].g }); LAYOUTS.push({ b: e.b, c: e.c }); PLATS.push([]); INFO.push(e.info); THEMES.push(e.theme);
  const c = document.createElement('canvas'); c.width = 16; c.height = 256;
  const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 0, 256); l.addColorStop(.1, e.theme.top); l.addColorStop(.62, e.theme.low); g.fillStyle = l; g.fillRect(0, 0, 16, 256);
  skies.push(new THREE.CanvasTexture(c));
});

// свои текстуры: трава, снег, брёвна
function canvasTex(base, speck, repeat, logs) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3500; i++) { g.fillStyle = speck[i % speck.length]; g.fillRect(Math.random() * 256, Math.random() * 256, 2, logs ? 1 : 2 + Math.random() * 4); }
  if (logs) for (let y = 0; y < 256; y += 32) { g.fillStyle = '#0007'; g.fillRect(0, y, 256, 5); g.fillStyle = '#fff3'; g.fillRect(0, y + 10, 256, 4); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); return t;
}
const oldGround = groundM.map, oldWall = wallM.map, oldBump = wallM.bumpMap, oldRough = wallM.roughnessMap;
const grass = canvasTex('#5d8a3c', ['#3f6b2a', '#7fae52', '#8a7a45'], 24), snowTex = canvasTex('#eef5fb', ['#ffffff', '#d2e0ec'], 20), logTex = canvasTex('#9a6b42', ['#6d472a', '#b98a5c'], 1, true);
const M = {
  stone: std({ color: 0xc69a62, roughness: .95 }), clay: std({ color: 0xa65f38, roughness: 1 }), water: std({ color: 0x2e7f99, metalness: .7, roughness: .1 }),
  dry: std({ color: 0x7a5a38, roughness: 1 }), palm: std({ color: 0x5f8a32, roughness: .9, side: THREE.DoubleSide }),
  bark: std({ color: 0x5a3a22, roughness: 1 }), fir: std({ color: 0x1f4a2a, roughness: 1 }), tent: std({ color: 0x4f5d34, roughness: 1, side: THREE.DoubleSide }),
  snow: std({ color: 0xf5faff, roughness: .85 }), ice: std({ color: 0x9fd4f0, metalness: .3, roughness: .08, transparent: true, opacity: .82 }),
  pole: std({ color: 0x2b3640, metalness: .7, roughness: .4 }), lamp: std({ color: 0xfff4cf, emissive: 0xffd880 })
};
const put = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; world.add(o); return o; };
function instanced(geo, m, list) {
  const inst = new THREE.InstancedMesh(geo, m, list.length), o = new THREE.Object3D();
  list.forEach(([x, y, z, s], i) => { o.position.set(x, y, z); o.scale.setScalar(s); o.updateMatrix(); inst.setMatrixAt(i, o.matrix); });
  inst.castShadow = true; inst.frustumCulled = false; world.add(inst);
}
function firs(list) { // [x, z, масштаб]
  instanced(new THREE.CylinderGeometry(.22, .34, 2.4, 8), M.bark, list.map(([x, z, s]) => [x, 1.2 * s, z, s]));
  [[2.1, 2.4, 2.8], [1.65, 2.1, 4], [1.15, 1.9, 5.2]].forEach(([r, h, y]) => instanced(new THREE.ConeGeometry(r, h, 10), M.fir, list.map(([x, z, s]) => [x, y * s, z, s])));
}
const collide = (x, z, rx, h, rz = rx) => boxes.push({ a: [x - rx, 0, z - rz], b: [x + rx, h, z + rz] });

function roofStairs(i, { solid, add }) {
  for (const n of [0, 2]) {
    const [c, r, w] = LAYOUTS[i].b[n], x0 = c * S + .5, z1 = r * S - .2;
    for (let k = 0; k < 20; k++) { boxes.push({ a: [x0 + k * .6, 0, z1 - 2.4], b: [x0 + k * .6 + .6, .33 * (k + 1), z1] }); add(woodM, .58, .14, 2.4, x0 + k * .6 + .3, .33 * (k + 1) - .07, z1 - 1.2); }
    solid(woodM, x0 + 12, 6.4, z1 - 2.4, (c + w) * S, 6.6, z1);
  }
}

const PROPS = {
  3({ solid }) { // пустыня
    for (const [x, z, w, d] of [[30, 30, 4, 1], [54, 45, 1, 4], [33, 66, 4, 1], [57, 66, 1, 4], [9, 45, 3, 1], [78, 45, 3, 1]]) solid(M.clay, x, 0, z, x + w, 1.1, z + d);
    for (const [x, z] of [[28.5, 46.5], [57, 30]]) { // арки
      for (const dx of [0, 4.4]) solid(M.stone, x + dx, 0, z, x + dx + .9, 3.2, z + 1);
      const a = put(new THREE.TorusGeometry(2.2, .45, 8, 20, Math.PI), M.stone, x + 2.65, 3.2, z + .5); a.castShadow = true;
    }
    put(new THREE.CylinderGeometry(1.5, 1.6, 1, 20, 1, true), M.stone, 43.5, .5, 57).material.side = THREE.DoubleSide;
    put(new THREE.TorusGeometry(1.5, .18, 8, 24), M.stone, 43.5, 1, 57).rotation.x = Math.PI / 2;
    put(new THREE.CircleGeometry(1.45, 24), M.water, 43.5, .55, 57).rotation.x = -Math.PI / 2;
    for (const dx of [-1.4, 1.4]) put(new THREE.CylinderGeometry(.09, .09, 2.6, 8), M.dry, 43.5 + dx, 1.3, 57);
    put(new THREE.ConeGeometry(2, .9, 4), M.clay, 43.5, 3, 57).rotation.y = Math.PI / 4; collide(43.5, 57, 1.5, 1);
    for (const [x, z] of [[27, 21], [60, 21], [7.5, 63], [79.5, 63], [33, 78], [54, 78]]) {
      put(new THREE.CylinderGeometry(.18, .3, 5, 8), M.dry, x, 2.5, z); collide(x, z, .3, 5);
      for (let k = 0; k < 7; k++) { const h = new THREE.Group(); h.position.set(x, 5, z); h.rotation.y = k * .9; const leaf = new THREE.Mesh(new THREE.ConeGeometry(.35, 2.6, 4), M.palm); leaf.position.x = 1.15; leaf.rotation.z = -1.85; leaf.scale.z = .15; h.add(leaf); world.add(h); }
    }
  },
  4() { // лес
    const inner = [[7.5,19.5],[30,21],[57,21],[79.5,19.5],[7.5,42],[33,40.5],[57,40.5],[73.5,33],[40.5,64.5],[52.5,70.5],[79.5,70.5],[25.5,76.5],[61.5,76.5]];
    firs(inner.map(([x, z], i) => [x, z, .95 + (i % 3) * .2])); inner.forEach(([x, z]) => collide(x, z, .35, 4));
    for (const [x, z, along] of [[30, 48, true], [54, 57, false], [15, 72, true], [66, 72, true]]) {
      const log = put(new THREE.CylinderGeometry(.5, .55, 5, 12), M.bark, x, .5, z); log.rotation[along ? 'z' : 'x'] = Math.PI / 2;
      collide(x, z, along ? 2.5 : .5, .95, along ? .5 : 2.5);
    }
    for (const [x, z] of [[33, 18], [54, 18], [43.5, 69]]) { // тенты
      for (const dx of [-2, 2]) for (const dz of [-1.5, 1.5]) put(new THREE.CylinderGeometry(.07, .07, 2.6, 6), M.bark, x + dx, 1.3, z + dz);
      for (const s of [-1, 1]) { const p = put(new THREE.PlaneGeometry(4.6, 2), M.tent, x, 3.05, z + s * .85); p.rotation.x = -Math.PI / 2 + s * .5; }
    }
  },
  5({ solid }) { // зима
    for (const [x, z, r] of [[30,30,1.5],[57,33,1.8],[9,51,1.6],[78,54,1.7],[33,75,1.4],[55,75,1.5],[43.5,42,1.2]]) {
      const d = put(new THREE.SphereGeometry(r, 16, 10, 0, 6.3, 0, Math.PI / 2), M.snow, x, 0, z); d.scale.y = .65; collide(x, z, r * .6, r * .5);
    }
    for (const [x, z] of [[28.5,45],[57,48],[40.5,61.5],[10.5,66],[75,66]]) {
      solid(M.ice, x, 0, z, x + 2.2, 1.5, z + 1.6);
      put(new THREE.OctahedronGeometry(.8), M.ice, x + 1, 2, z + .8).scale.y = 1.5;
    }
    for (const [x, z] of [[27,21],[60,21],[30,60],[57,60]]) {
      put(new THREE.CylinderGeometry(.1, .14, 6, 8), M.pole, x, 3, z); put(new THREE.BoxGeometry(1, .45, .5), M.lamp, x, 6.1, z); collide(x, z, .2, 6);
    }
    for (const [x, z, col] of [[13, 9, 0xffd9a0], [74, 9, 0x8fc4ff]]) { const l = new THREE.PointLight(col, 1.4, 28); l.position.set(x, 7, z); world.add(l); }
  }
};

const baseDecorate = decorate;
decorate = function (i, api) {
  if (i < 3) return baseDecorate(i, api);
  roofStairs(i, api); PROPS[i](api);
};

let snow = null;
const flakes = new THREE.BufferGeometry(), flakePos = new Float32Array(900 * 3);
for (let i = 0; i < 900; i++) flakePos.set([Math.random() * 40 - 20, Math.random() * 14, Math.random() * 40 - 20], i * 3);
flakes.setAttribute('position', new THREE.BufferAttribute(flakePos, 3));
snow = new THREE.Points(flakes, new THREE.PointsMaterial({ color: 0xffffff, size: .09, transparent: true, opacity: .9, depthWrite: false }));
snow.frustumCulled = false; snow.visible = false; scene.add(snow);

const baseLoad = loadMap;
loadMap = function (i) {
  groundM.map = i === 4 ? grass : i === 5 ? snowTex : oldGround;
  wallM.map = wallM.bumpMap = wallM.roughnessMap = i === 4 ? logTex : oldWall;
  if (i !== 4) { wallM.bumpMap = oldBump; wallM.roughnessMap = oldRough; }
  groundM.needsUpdate = wallM.needsUpdate = true;
  baseLoad(i);
  snow.visible = i === 5;
  const ring = (r, k) => [43 + Math.cos(k) * r, 43 + Math.sin(k) * r];
  if (i === 3) for (let k = 0; k < 26; k++) { const [x, z] = ring(62 + k % 3 * 6, k * .242); const d = put(new THREE.SphereGeometry(12, 14, 8, 0, 6.3, 0, Math.PI / 2), M.stone, x, -1, z); d.scale.y = .35 + k % 4 * .08; }
  if (i === 4) { const list = []; for (let k = 0; k < 150; k++) { const [x, z] = ring(50 + k % 4 * 5, k * .1676); if (x < -1 || x > 88 || z < -1 || z > 88) list.push([x, z, 1 + k % 5 * .18]); } firs(list); }
  if (i === 5) {
    for (let k = 0; k < 30; k++) { const [x, z] = ring(60 + k % 3 * 7, k * .21); put(new THREE.ConeGeometry(8 + k % 3 * 3, 10 + k % 4 * 4, 6), k % 2 ? M.snow : M.ice, x, 4, z); }
    for (const [c, r, w, h] of LAYOUTS[5].b) mesh(w * S + .3, .18, h * S + .3, M.snow, (c + w / 2) * S, 6.7, (r + h / 2) * S, world);
  }
};

// случайная карта в оффлайне и плашка в лобби (приватные комнаты выбирают карту сами)
function miniMap(i) {
  const c = document.createElement('canvas'); c.width = c.height = 116; const g = c.getContext('2d');
  const colors = [['#dcc690', '#8a6f45'], ['#2c3a46', '#8095a8'], ['#a9532f', '#5a2c1c'], ...EXTRA.map(e => e.pv)][i];
  g.fillStyle = colors[0]; g.fillRect(0, 0, 116, 116); g.fillStyle = colors[1];
  for (const [x, y, w, h] of LAYOUTS[i].b) g.fillRect(x * 4, y * 4, w * 4, h * 4);
  g.font = 'bold 18px Verdana'; g.fillStyle = '#ff9d00'; g.fillText('A', 16, 22); g.fillStyle = '#00a8d8'; g.fillText('B', 88, 22);
  return c.toDataURL();
}
document.head.insertAdjacentHTML('beforeend', '<style>#lobbyMaps{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(78px,1fr));gap:8px}#lobbyMaps figure{margin:0;font-size:10px;text-align:center}#lobbyMaps img{width:100%;border:1px solid #527080;display:block;margin-bottom:4px}</style>');
const thumbs = MAPS.map((m, i) => `<figure><img src="${miniMap(i)}" alt="">${m.n}</figure>`).join('');
buildLobbyMaps = function () {
  $('lobbyMaps').innerHTML = thumbs;
  $('chosenMapName').textContent = 'Локация: Случайная из 6 карт';
  $('chosenMapDesc').textContent = 'Карта выбирается при старте матча. В комнате с друзьями её выбирает создатель.';
};
buildLobbyMaps();
document.addEventListener('click', e => {
  if (!e.target.closest('#launchMatch') || selectedMode === 'aim') return;
  mapId = Math.floor(Math.random() * MAPS.length); loadMap(mapId);
}, true);

// гранаты в руке
const G = {
  green: std({ color: 0x46602c, metalness: .35, roughness: .55 }), grey: std({ color: 0x7d868c, metalness: .6, roughness: .4 }), white: std({ color: 0xe4e8ea, metalness: .3, roughness: .45 }),
  blue: std({ color: 0x1f6fd0, roughness: .5 }), yellow: std({ color: 0xf2c414, roughness: .5 }), steel: std({ color: 0x333b41, metalness: .85, roughness: .3 }),
  glass: std({ color: 0x8fd6b0, metalness: .4, roughness: .05, transparent: true, opacity: .42, depthWrite: false }), fuel: std({ color: 0xc8641a, roughness: .25 }),
  cloth: std({ color: 0xd8cbb0, roughness: 1 }), flame: new THREE.MeshBasicMaterial({ color: 0xffa21a, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false }),
  glove: std({ color: 0x22282c, roughness: .9 }), skin: std({ color: 0xc8926c, roughness: .75 }), amber: std({ color: 0xb4761f, roughness: .95 }), azure: std({ color: 0x1f6c88, roughness: .95 })
};
const UP = new THREE.Vector3(0, 1, 0);
let flame = null;
function buildGrenade(root, type) {
  const g = new THREE.Group(); g.position.set(.2, -.2, -.48); g.rotation.set(.1, -.25, .18); root.add(g);
  const add = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
  const cyl_ = (r, h, m, y, r2 = r) => add(new THREE.CylinderGeometry(r, r2, h, 22), m, 0, y);
  const ring = (r, t, m, y) => { const o = add(new THREE.TorusGeometry(r, t, 8, 24), m, 0, y); o.rotation.x = Math.PI / 2; return o; };
  const fuseTop = y => { cyl_(.022, .035, G.steel, y); add(new THREE.BoxGeometry(.018, .012, .05), G.steel, .016, y + .022); add(new THREE.BoxGeometry(.012, .11, .018), G.steel, .06, y - .045).rotation.z = .25; add(new THREE.TorusGeometry(.022, .004, 8, 20), G.yellow, -.035, y + .015); };
  if (type === 0) {
    add(new THREE.SphereGeometry(.056, 20, 16), G.green).scale.y = 1.2;
    for (const y of [-.038, -.013, .013, .038]) ring(Math.sqrt(.056 * .056 - (y / 1.2) ** 2) + .002, .004, G.green, y);
    for (let k = 0; k < 8; k++) { const o = add(new THREE.TorusGeometry(.057, .0035, 6, 30), G.green); o.rotation.y = k * Math.PI / 8; o.scale.y = 1.2; }
    fuseTop(.077);
  } else if (type === 1) {
    cyl_(.047, .14, G.grey, 0); cyl_(.0485, .028, G.blue, .022); ring(.046, .005, G.steel, .07); ring(.046, .005, G.steel, -.07); fuseTop(.09);
  } else if (type === 2) {
    cyl_(.042, .135, G.white, 0); cyl_(.0435, .014, G.yellow, .034); cyl_(.0435, .014, G.yellow, -.034);
    for (let k = 0; k < 8; k++) for (const y of [-.012, .012]) add(new THREE.SphereGeometry(.008, 8, 6), G.steel, Math.cos(k * .785) * .039, y, Math.sin(k * .785) * .039);
    cyl_(.048, .016, G.steel, .074); cyl_(.048, .016, G.steel, -.074); fuseTop(.094);
  } else {
    cyl_(.044, .12, G.glass, 0); cyl_(.038, .085, G.fuel, -.015); cyl_(.018, .04, G.glass, .08, .044); cyl_(.018, .04, G.glass, .12);
    ring(.019, .004, G.glass, .14); cyl_(.012, .035, G.cloth, .152);
    const tail = add(new THREE.BoxGeometry(.012, .08, .022), G.cloth, .026, .115); tail.rotation.z = .45;
    flame = add(new THREE.ConeGeometry(.022, .075, 10), G.flame, 0, .205); add(new THREE.SphereGeometry(.018, 10, 8), G.flame, 0, .175);
  }
  // правая кисть: ладонь, четыре пальца вокруг корпуса и предплечье
  const bone = (a, b, r, m) => { const d = b.clone().sub(a), o = add(new THREE.CylinderGeometry(r * .9, r, d.length(), 9), m); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(UP, d.normalize()); add(new THREE.SphereGeometry(r * .9, 8, 6), m, b.x, b.y, b.z); };
  const v = (x, y, z) => new THREE.Vector3(x, y, z);
  add(new THREE.SphereGeometry(.04, 14, 10), G.glove, .052, -.045, .02).scale.set(.7, 1.15, 1.1);
  for (let k = 0; k < 4; k++) { const y = -.005 - k * .022; bone(v(.056, y, .005), v(.022, y, -.052), .012, G.glove); bone(v(.022, y, -.052), v(-.028, y, -.042), .01, G.skin); }
  bone(v(.04, -.035, .045), v(.005, -.02, .062), .015, G.glove); bone(v(.005, -.02, .062), v(-.032, -.005, .044), .011, G.skin);
  bone(v(.06, -.075, .04), v(.09, -.13, .13), .033, G.glove); bone(v(.09, -.13, .13), v(.17, -.26, .4), .058, me.team ? G.azure : G.amber);
}
const baseView = viewModel;
viewModel = function () {
  baseView(); flame = null;
  const root = vm.children[0];
  if (me.slot !== 4 || !root || !me.nades?.length) return;
  root.traverse(o => { if (o !== root) o.geometry?.dispose(); }); root.clear(); mag = null;
  buildGrenade(root, me.nades[me.ni] ?? me.nades[0]);
};

let then = performance.now();
const baseDraw = draw;
draw = function () {
  baseDraw();
  const now = performance.now(), dt = Math.min(.05, (now - then) / 1000); then = now;
  if (flame) flame.scale.set(1 + Math.random() * .25, .8 + Math.random() * .6, 1);
  if (!snow.visible) return;
  snow.position.set(cam.position.x, 0, cam.position.z);
  for (let i = 1; i < flakePos.length; i += 3) { flakePos[i] -= dt * 1.6; if (flakePos[i] < 0) flakePos[i] += 14; }
  flakes.attributes.position.needsUpdate = true;
};
})();
