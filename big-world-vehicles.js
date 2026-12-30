// big-world-vehicles.js — карты вдвое шире, «Ужгород» и военная техника. Подключается самым последним.
(() => {
'use strict';
const std = o => new THREE.MeshStandardMaterial(o);
const online = () => typeof net !== 'undefined' && !!net.match;
const M4 = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), SC = new THREE.Vector3();

// ======================= КАРТА 6 «УЖГОРОД» =======================
const UZH = 6;
MAPS.push({ n: 'Ужгород', sky: 0xbfe0ff, wall: 0xffffff, ground: 0xffffff, g: MAPS[0].g });
LAYOUTS.push({ b: [[3,9,5,4],[3,17,5,4],[20,9,5,4],[19,18,5,4]], c: [[9,7],[10,15],[5,6],[2,14],[10,21],[18,7],[26,15],[18,22]] });
PLATS.push([]);
INFO.push('Река Уж и каменный мост: слева Старый город и площадь, справа замок.');
THEMES.push({ top: '#3f86d8', low: '#d9ecf7', fog: 0xc8dce6, near: 55, far: 170, sun: 0xfff0d0, si: 1.1, hs: 0xdcefff, hg: 0x5d6b3c, hi: .65, wall: 0xf2e4c8, ground: 0xcfc6ae, trim: 0x8a5a3c, metal: 0, rough: 1, exp: 1.15 });
{ const c = document.createElement('canvas'); c.width = 16; c.height = 256; const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 0, 256); l.addColorStop(.1, '#3f86d8'); l.addColorStop(.62, '#d9ecf7'); g.fillStyle = l; g.fillRect(0, 0, 16, 256); skies.push(new THREE.CanvasTexture(c)); }

const U = { stone: std({ color: 0xa69c8c, roughness: .95 }), water: std({ color: 0x2b6f8f, metalness: .7, roughness: .12 }), foam: std({ color: 0x9fd0e0, roughness: .4 }),
  bark: std({ color: 0x5a3f28, roughness: 1 }), linden: std({ color: 0x4f8a38, roughness: .95 }), pole: std({ color: 0x22282e, metalness: .7 }),
  lamp: std({ color: 0xfff1c4, emissive: 0xffd070 }), roof: std({ color: 0xa8432c, roughness: .8 }),
  facade: [0xe9b15a, 0xc96f58, 0x7fae9a, 0xd8c56a].map(color => std({ color, roughness: .85 })), umbrella: std({ color: 0xc23b3b, roughness: .7, side: THREE.DoubleSide }) };
const put = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; world.add(o); return o; };
function uzhgorod({ solid, add }) {
  // река между колоннами 13–15, перила-набережные и закрытые торцы
  put(new THREE.PlaneGeometry(8.6, 51), U.water, 43.5, .04, 43.5).rotation.x = -Math.PI / 2;
  for (let z = 21; z < 68; z += 4) add(U.foam, 2.6, .02, .12, 41.5 + (z % 3), .07, z);
  for (const x of [38.7, 48]) solid(U.stone, x, 0, 18, x + .3, .7, 69);
  for (const z of [18, 68.7]) solid(U.stone, 39, 0, z, 48, .7, z + .3);
  // высокий мост: по нему ездят, под ним пролетает дрон
  solid(U.stone, 39, 2.4, 39, 48, 2.72, 48);
  for (let k = 0; k < 8; k++) { const h = .34 * (k + 1); solid(U.stone, 35.8 + k * .4, 0, 39, 36.2 + k * .4, h, 48); solid(U.stone, 50.8 - k * .4, 0, 39, 51.2 - k * .4, h, 48); }
  for (const z of [39, 47.75]) solid(U.stone, 39, 2.72, z, 48, 3.5, z + .25);
  for (const x of [41.8, 45]) solid(U.stone, x, 0, 42.5, x + .4, 2.4, 44.5);
  // липовая набережная и фонари
  for (let z = 21; z <= 66; z += 7.5) for (const x of [36.6, 50.4]) {
    if (z > 37 && z < 50) continue;
    put(new THREE.CylinderGeometry(.14, .2, 2.4, 8), U.bark, x, 1.2, z); boxes.push({ a: [x - .2, 0, z - .2], b: [x + .2, 2.4, z + .2], metal: true });
    for (const [dx, y, r] of [[0, 3.2, 1.05], [.5, 2.7, .7], [-.5, 2.8, .7]]) put(new THREE.SphereGeometry(r, 10, 8), U.linden, x + dx, y, z);
    put(new THREE.CylinderGeometry(.05, .07, 3, 8), U.pole, x, 1.5, z + 3.4); put(new THREE.SphereGeometry(.18, 10, 8), U.lamp, x, 3.1, z + 3.4);
  }
  // Старый город: цветные пояса, черепичные крыши, уличное кафе
  LAYOUTS[UZH].b.slice(0, 2).forEach(([c, r, w, h], n) => {
    const x = (c + w / 2) * S, z = (r + h / 2) * S;
    for (const y of [3.35, 6.45]) for (const side of [-1, 1]) add(U.facade[(n * 2 + (y > 4)) % 4], w * S + .5, .4, .2, x, y, z + side * (h * S / 2 + .15));
    const roof = new THREE.ConeGeometry(1, 2.4, 4); roof.rotateY(Math.PI / 4); roof.scale(w * S * .72, 1, h * S * .72); put(roof, U.roof, x, 7.8, z);
  });
  for (const [x, z] of [[26, 27], [29, 33], [24, 45], [29, 57], [12, 45]]) {
    put(new THREE.CylinderGeometry(.04, .04, 2.2, 6), U.pole, x, 1.1, z); put(new THREE.ConeGeometry(.9, .5, 10), U.umbrella, x, 2.3, z);
    solid(U.facade[1], x - .45, 0, z - .45, x + .45, .85, z + .45);
  }
  // замок: бастионы с проломами, башни с зубцами и внутренний двор
  for (const [z0, z1] of [[18, 27], [33, 39], [48, 54], [60, 69]]) { solid(U.stone, 54, 0, z0, 55.2, 3.8, z1); for (let z = z0 + .3; z < z1 - .6; z += 1.5) add(U.stone, 1.3, .6, .7, 54.6, 4.1, z + .3); }
  for (const [x0, x1] of [[57, 63], [69, 78]]) solid(U.stone, x0, 0, 17, x1, 3.8, 18.2);
  for (const [x, z] of [[54.6, 17.6], [54.6, 69], [81, 17.6], [81, 69]]) {
    put(new THREE.CylinderGeometry(2, 2.3, 7, 14), U.stone, x, 3.5, z); put(new THREE.ConeGeometry(2.5, 2.6, 14), U.roof, x, 8.3, z);
    boxes.push({ a: [x - 1.5, 0, z - 1.5], b: [x + 1.5, 7, z + 1.5] });
  }
}
const baseDecorate = decorate;
decorate = function (i, api) { return i === UZH ? uzhgorod(api) : baseDecorate(i, api); };

// плашка в лобби и список комнаты
const thumbsBefore = buildLobbyMaps;
function uzhThumb() {
  const c = document.createElement('canvas'); c.width = c.height = 116; const g = c.getContext('2d');
  g.fillStyle = '#8d9a6a'; g.fillRect(0, 0, 116, 116); g.fillStyle = '#2b7fa8'; g.fillRect(52, 22, 12, 72); g.fillStyle = '#d8cdb8'; g.fillRect(44, 52, 28, 12);
  g.fillStyle = '#c96f58'; for (const [x, y, w, h] of LAYOUTS[UZH].b) g.fillRect(x * 4, y * 4, w * 4, h * 4);
  g.font = 'bold 18px Verdana'; g.fillStyle = '#ff9d00'; g.fillText('A', 16, 22); g.fillStyle = '#00d2ff'; g.fillText('B', 88, 22); return c.toDataURL();
}
buildLobbyMaps = function () {
  thumbsBefore();
  $('lobbyMaps').insertAdjacentHTML('beforeend', `<figure><img src="${uzhThumb()}" alt="">Ужгород</figure>`);
  $('chosenMapName').textContent = 'Локация: Случайная из 7 карт';
};
buildLobbyMaps();
if ($('roomMap') && !$('roomMap').querySelector('option[value="6"]')) $('roomMap').add(new Option('Ужгород', String(UZH)));

// ======================= МАСШТАБ ×2 ПО ГОРИЗОНТАЛИ =======================
let big = false, bigId = -1;
function scaleWorld() {
  for (const b of boxes) {
    if (b.metal && b.b[0] - b.a[0] < 1.2) { const cx = (b.a[0] + b.b[0]) / 2, cz = (b.a[2] + b.b[2]) / 2; b.a[0] += cx; b.b[0] += cx; b.a[2] += cz; b.b[2] += cz; }
    else { b.a[0] *= 2; b.b[0] *= 2; b.a[2] *= 2; b.b[2] *= 2; }
  }
  for (const o of world.children) {
    if (o.isInstancedMesh) {
      const unit = o.geometry.parameters?.width === 1;
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, M4); M4.decompose(P, Q, SC); P.x *= 2; P.z *= 2;
        if (unit && (SC.x > .2 || SC.z > .2)) { SC.x *= 2; SC.z *= 2; }
        o.setMatrixAt(i, M4.compose(P, Q, SC));
      }
      o.instanceMatrix.needsUpdate = true; continue;
    }
    o.position.x *= 2; o.position.z *= 2;
    if (o.isLight) { o.distance *= 2; continue; }
    if (!o.isMesh) continue;
    o.geometry.computeBoundingBox(); o.geometry.boundingBox.getSize(P);
    const flat = Math.abs(o.rotation.x + Math.PI / 2) < .01;
    if (/Box|Plane/.test(o.geometry.type) ? P.x >= 1.5 : Math.max(P.x, P.z) >= 7) { o.scale.x *= 2; if (flat) o.scale.y *= 2; else o.scale.z *= 2; }
  }
  // сетка вдвое подробнее при той же S: вся логика MAP[z / S][x / S] остаётся верной
  MAP = MAP.flatMap(row => { const wide = [...row].map(ch => ch + ch).join(''); return [wide, wide]; });
  for (const team of spawns) for (const s of team) { s[0] *= 2; s[1] *= 2; }
  for (const key in sites) sites[key].splice(0, sites[key].length, ...sites[key].flatMap(([x, z]) => [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]].map(([dx, dz]) => [x * 2 + dx, z * 2 + dz])));
  buckets.clear();
  for (const b of boxes) addToBuckets(b);
  const ground = groundM.map;
  if (ground) { ground.userData = ground.userData || {}; ground.userData.base = ground.userData.base || ground.repeat.clone(); ground.repeat.copy(ground.userData.base).multiplyScalar(2); ground.needsUpdate = true; }
  textureScale(2);
  scene.fog.near *= 1.8; scene.fog.far *= 1.8; cam.far = 600; cam.updateProjectionMatrix();
  sun.position.set(40, 110, 50); sun.target.position.set(87, 0, 87); Object.assign(sun.shadow.camera, { left: -125, right: 125, top: 125, bottom: -125, far: 320 }); sun.shadow.camera.updateProjectionMatrix();
  buildNav();
}
function textureScale(x) { if (wallM.map) { wallM.map.repeat.x = x; wallM.map.needsUpdate = true; } }
function bucketKeys(b, fn) { for (let c = (b.a[0] - .35) / S | 0; c <= ((b.b[0] + .35) / S | 0); c++) for (let r = (b.a[2] - .35) / S | 0; r <= ((b.b[2] + .35) / S | 0); r++) fn(c * 100 + r); }
function addToBuckets(b) { bucketKeys(b, k => (buckets.get(k) || buckets.set(k, []).get(k)).push(b)); }
function removeFromBuckets(b) { bucketKeys(b, k => { const list = buckets.get(k), i = list ? list.indexOf(b) : -1; if (i >= 0) list.splice(i, 1); }); }

// навигация начинается с настоящей точки появления, а не с фиксированной клетки
buildNav = function () {
  NAV.clear();
  const queue = [], f = { x: 0, y: 0, z: 0, vy: 0 };
  const node = (c, r, y) => { const key = c + ',' + r + ',' + Math.round(y * 2); let n = NAV.get(key); if (!n) { n = { c, r, y, x: c * S + 1.5, z: r * S + 1.5, to: [] }; NAV.set(key, n); queue.push(n); } return n; };
  if (!spawns[0].length) return;
  node(spawns[0][0][0] / S | 0, spawns[0][0][1] / S | 0, 0);
  for (let i = 0; i < queue.length && i < 9000; i++) {
    const n = queue[i];
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const tx = n.x + a * S, tz = n.z + b * S; f.x = n.x; f.z = n.z; f.y = n.y; f.vy = 0;
      for (let s = 0; s < 45; s++) { const dx = tx - f.x, dz = tz - f.z; if (Math.abs(dx) + Math.abs(dz) < .15) break; move(f, Math.max(-.12, Math.min(.12, dx)), Math.max(-.12, Math.min(.12, dz)), .035); }
      if (Math.abs(f.x - tx) + Math.abs(f.z - tz) > .2) continue;
      for (let s = 0; s < 30 && f.vy <= 0 && (s < 2 || f.y > 0); s++) move(f, 0, 0, .035);
      n.to.push(node(n.c + a, n.r + b, f.y));
    }
  }
};
const baseLoad = loadMap;
loadMap = function (i) {
  removeVehicles(); textureScale(1);
  if (groundM.map?.userData?.base) groundM.map.repeat.copy(groundM.map.userData.base);
  cam.far = 200; cam.updateProjectionMatrix();
  baseLoad(i); big = false; bigId = i;
};

// ======================= ТЕХНИКА =======================
const vehicles = [], wreckage = [];
let driving = null, firing = false, gunTimer = 0, engine = null;
function buildVehicle(type, team) {
  const g = new THREE.Group(), paint = std({ color: team ? 0x2e6273 : 0x8a6a2c, roughness: .7, metalness: .35 }), dark = std({ color: 0x171b1e, roughness: .9 }),
    steel = std({ color: 0x5d666c, metalness: .8, roughness: .35 }), lamp = std({ color: 0xfff4c4, emissive: 0xffdd77 }), glass = std({ color: 0x8fd0ff, metalness: .8, roughness: .1, transparent: true, opacity: .45 });
  const box = (w, h, d, m, x, y, z, parent = g) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o; };
  const wheels = [], wheel = (x, y, z, r) => {
    const w = new THREE.Group(); w.position.set(x, y, z); g.add(w); wheels.push(w);
    const tyre = new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * .7, 18), dark); tyre.rotation.z = Math.PI / 2; tyre.castShadow = true; w.add(tyre);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * .45, r * .45, r * .74, 8), steel); hub.rotation.z = Math.PI / 2; w.add(hub);
    box(r * .76, r * 1.3, r * .14, paint, 0, 0, 0, w);
  };
  const v = { type, team, model: g, wheels, turret: null, barrel: null };
  if (type === 'jeep') {
    box(1.9, .35, 3.5, paint, 0, .75, 0); box(1.85, .45, 1.1, paint, 0, 1.1, -1.15); box(1.9, .5, .18, paint, 0, 1.15, 1.66);
    for (const x of [-.86, .86]) { box(.14, .5, 1.9, paint, x, 1.15, .65); box(.09, 1.1, .09, steel, x, 1.9, -.5); box(.09, 1.1, .09, steel, x, 1.9, 1.5); box(.09, .09, 2.1, steel, x, 2.45, .5); box(.3, .22, .06, lamp, x * .72, 1.1, -1.72); }
    box(1.8, .09, .09, steel, 0, 2.45, -.5); box(1.8, .09, .09, steel, 0, 2.45, 1.5); box(1.7, .55, .05, glass, 0, 1.6, -.6);
    for (const x of [-.45, .45]) { box(.55, .15, .55, dark, x, 1, .25); box(.55, .6, .12, dark, x, 1.3, .55); }
    box(1.5, .1, .2, dark, 0, .8, -1.85); const spare = new THREE.Mesh(new THREE.TorusGeometry(.32, .14, 8, 18), dark); spare.position.set(0, 1.15, 1.9); g.add(spare);
    for (const x of [-1, 1]) for (const z of [-1.2, 1.2]) wheel(x, .48, z, .48);
  } else {
    box(2.6, .9, 5.6, paint, 0, 1.25, 0); box(2.3, .55, 4.6, paint, 0, 1.95, .2);
    const nose = box(2.5, .7, 1.3, paint, 0, 1.35, -3.05); nose.rotation.x = .38;
    for (const x of [-.75, .75]) { box(.45, .16, .1, glass, x, 2.02, -2.12); box(.32, .22, .1, lamp, x, 1.35, -3.72); box(.6, .12, .6, dark, x, 2.28, 1.5); }
    for (const x of [-1.33, 1.33]) { box(.08, .5, 1.1, dark, x, 1.35, .2); box(.3, .12, 5.2, paint, x, 1.72, 0); }
    const turret = v.turret = new THREE.Group(); turret.position.set(0, 2.25, -.5); g.add(turret);
    const dome = new THREE.Mesh(new THREE.CylinderGeometry(.62, .85, .55, 14), paint); dome.position.y = .27; turret.add(dome);
    const barrel = v.barrel = new THREE.Group(); barrel.position.set(0, .32, -.55); turret.add(barrel);
    for (const [r, len, z] of [[.075, 1.7, -.85], [.11, .5, -.25], [.095, .2, -1.72]]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10), steel); t.rotation.x = Math.PI / 2; t.position.z = z; barrel.add(t); }
    for (const x of [-1.42, 1.42]) for (const z of [-2.15, -.95, .65, 1.85]) wheel(x, .55, z, .55);
  }
  return v;
}
const radius = v => v.type === 'jeep' ? 1.45 : 1.95;
const heightOf = v => v.type === 'jeep' ? 2.2 : 2.6;
// стоящая машина — препятствие; «glass» с пустым мешем не даёт взрывам удалить его как укрытие
function setSolid(v, on) {
  if (v.box) { const i = boxes.indexOf(v.box); if (i >= 0) boxes.splice(i, 1); removeFromBuckets(v.box); v.box = null; }
  if (!on) return;
  const r = radius(v) * .85;
  v.box = { a: [v.x - r, v.y, v.z - r], b: [v.x + r, v.y + heightOf(v) * .75, v.z + r], glass: true, mesh: { visible: false } };
  boxes.push(v.box); addToBuckets(v.box);
}
function groundAt(x, z, y) {
  let top = 0;
  for (let i = 0; i < boxes.length; i++) { const b = boxes[i]; if (x > b.a[0] && x < b.b[0] && z > b.a[2] && z < b.b[2] && b.b[1] <= y + .45 && b.b[1] > top) top = b.b[1]; }
  return top;
}
function obstacle(x, z, y, r, height) {
  const edge = MAP.length * S - 3;
  if (x - r < 3 || z - r < 3 || x + r > edge || z + r > edge) return { b: [0, 99, 0], a: [0, 0, 0] };
  return boxes.find(b => x + r > b.a[0] && x - r < b.b[0] && z + r > b.a[2] && z - r < b.b[2] && b.b[1] > y + .45 && b.a[1] < y + height);
}
function freeSpot(cx, cz, r) {
  for (let ring = 2; ring < 16; ring++) for (let k = 0; k < 16; k++) {
    const a = k / 16 * Math.PI * 2, x = cx + Math.cos(a) * ring * 2.2, z = cz + Math.sin(a) * ring * 2.2;
    if (!obstacle(x, z, 0, r + .4, 3) && !vehicles.some(v => Math.hypot(v.x - x, v.z - z) < 5)) return [x, z];
  }
  return null;
}
function removeVehicles() {
  if (driving) leave(true);
  for (const v of vehicles) { setSolid(v, false); scene.remove(v.model); v.model.traverse(o => o.geometry?.dispose()); }
  vehicles.length = 0;
}
function spawnVehicles() {
  removeVehicles();
  if (!big || online() || selectedMode === 'aim') return;
  for (const team of [0, 1]) {
    if (!spawns[team].length) continue;
    const cx = spawns[team].reduce((a, s) => a + s[0], 0) / spawns[team].length, cz = spawns[team].reduce((a, s) => a + s[1], 0) / spawns[team].length;
    for (const type of ['jeep', 'btr']) {
      const v = buildVehicle(type, team), spot = freeSpot(cx, cz, radius(v));
      if (!spot) continue;
      Object.assign(v, { x: spot[0], z: spot[1], y: 0, yaw: team ? Math.PI : 0, speed: 0, hp: type === 'jeep' ? 80 : 150, dead: false, smoke: 0 });
      v.model.position.set(v.x, 0, v.z); v.model.rotation.y = v.yaw; scene.add(v.model); vehicles.push(v); setSolid(v, true);
    }
  }
}
const chunkGeo = new THREE.BoxGeometry(1, 1, 1), chunkMat = std({ color: 0x1b1b1b, roughness: .8, metalness: .5 });
function hurtVehicle(v, amount) {
  if (v.dead) return;
  v.hp -= amount;
  if (v.hp > 0) return;
  v.dead = true; v.hp = 0;
  const driven = driving === v;
  if (driven) leave(true);
  v.model.traverse(o => { if (o.material) { o.material.color?.multiplyScalar(.15); o.material.emissive?.set(0); } });
  if (v.turret) { v.turret.position.x += .5; v.turret.rotation.z = .5; }
  setSolid(v, true);
  particle(v.x, v.y + 1.4, v.z, 0xff7a1a, 60, 16, 1, .3); particle(v.x, v.y + 1.4, v.z, 0x222222, 35, 7, 2, .4); snd(45, 1.6, .9, 1, { x: v.x, z: v.z });
  window.destroyAt?.(v.x, v.y + .5, v.z, 1.5);
  for (let i = 0; i < 24; i++) {
    const m = new THREE.Mesh(chunkGeo, chunkMat); m.scale.set(.15 + Math.random() * .5, .05 + Math.random() * .2, .15 + Math.random() * .5); m.position.set(v.x, v.y + 1.5, v.z); scene.add(m);
    wreckage.push({ m, vx: (Math.random() - .5) * 16, vy: 4 + Math.random() * 9, vz: (Math.random() - .5) * 16, life: 12 });
  }
  for (const q of actors) { const d = Math.hypot(q.x - v.x, q.z - v.z); if (q !== me && q.alive && d < 5) damage(q, 120 * (1 - d / 6), me, { name: 'Взрыв техники' }, false); }
  if (driven) damage(me, 60, null, { name: 'Взрыв техники' }, false);
}
const near = () => me.alive && !driving ? vehicles.find(v => !v.dead && Math.hypot(v.x - me.x, v.z - me.z) < radius(v) + 2.6 && Math.abs(v.y - me.y) < 2) : null;
function enter(v) {
  if (window.fpv?.fly) return;
  driving = v; v.speed = 0; setSolid(v, false); down = false; zoom = 0; me.yaw = v.yaw; me.pitch = -.15;
  document.body.classList.add('bw-drive');
  ensureAudio();
  if (AC) { const gain = AC.createGain(), filter = AC.createBiquadFilter(), osc = AC.createOscillator(); gain.gain.value = .09; filter.type = 'lowpass'; filter.frequency.value = 420; osc.type = 'sawtooth'; osc.connect(filter); filter.connect(gain); gain.connect(AC.destination); osc.start(); engine = { osc, gain }; }
}
function leave(silent) {
  const v = driving; if (!v) return;
  driving = null; firing = false; document.body.classList.remove('bw-drive');
  if (engine) { engine.osc.stop(); engine.gain.disconnect(); engine = null; }
  // выходим с той стороны, где свободно
  const side = radius(v) + 1;
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const x = v.x + (Math.cos(v.yaw) * dx - Math.sin(v.yaw) * dz) * side, z = v.z - (Math.sin(v.yaw) * dx + Math.cos(v.yaw) * dz) * side;
    if (!obstacle(x, z, v.y, .4, 1.8)) { me.x = x; me.z = z; break; }
  }
  me.y = v.y; me.vy = 0; v.speed = 0;
  if (!v.dead) setSolid(v, true);
  if (!silent) snd(300, .1, .2);
}
const tracers = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(.05, .05, 1), new THREE.MeshBasicMaterial({ color: 0xffc44d })); m.visible = false; scene.add(m); return { m, life: 0 }; });
let tracerNext = 0;
function rayVehicle(o, d, v) { return slab(o, d, [v.x - radius(v), v.y, v.z - radius(v)], [v.x + radius(v), v.y + heightOf(v), v.z + radius(v)]); }
function machineGun(v) {
  const c = Math.cos(me.pitch + .12), dir = [-Math.sin(me.yaw) * c, Math.sin(me.pitch + .12), -Math.cos(me.yaw) * c];
  const o = [v.x - Math.sin(me.yaw) * 2.4, v.y + 2.57, v.z - Math.cos(me.yaw) * 2.4];
  let best = Math.min(120, wallDist(o, dir)), hit = null, target = null;
  for (const q of actors) if (q !== me && q.alive && q.team !== me.team) { const t = slab(o, dir, [q.x - .5, q.y, q.z - .5], [q.x + .5, q.y + 1.9, q.z + .5]); if (t < best) { best = t; hit = q; } }
  for (const other of vehicles) if (other !== v && !other.dead && other.team !== me.team) { const t = rayVehicle(o, dir, other); if (t < best) { best = t; target = other; hit = null; } }
  const end = o.map((x, i) => x + dir[i] * best), tr = tracers[tracerNext++ % tracers.length];
  tr.m.position.set((o[0] + end[0]) / 2, (o[1] + end[1]) / 2, (o[2] + end[2]) / 2); tr.m.lookAt(...end); tr.m.scale.z = best; tr.m.visible = true; tr.life = .05;
  if (hit) { damage(hit, 28, me, { name: 'Пулемёт БТР', reward: 300 }, false); particle(...end, 0xaa1111, 4); }
  else if (target) hurtVehicle(target, 2);
  else particle(...end, 0xbbb3a0, 3, 2, .3, .05);
  snd(95, .12, .28, 1);
}
function drive(dt) {
  const v = driving, jeep = v.type === 'jeep';
  const gas = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) + (typeof joy !== 'undefined' ? joy.y : 0), steer = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + (typeof joy !== 'undefined' ? joy.x : 0);
  const max = jeep ? 19 : 12;
  v.speed += (Math.max(-.45, Math.min(1, gas)) * max - v.speed) * (1 - Math.exp(-(gas ? (jeep ? 1.6 : 1) : 2.2) * dt));
  const turn = steer * (jeep ? 1.9 : 1.25) * Math.max(-1, Math.min(1, v.speed / 5)) * dt;
  v.yaw -= turn; me.yaw -= turn;
  const dx = -Math.sin(v.yaw), dz = -Math.cos(v.yaw), nx = v.x + dx * v.speed * dt, nz = v.z + dz * v.speed * dt, r = radius(v), reach = v.speed >= 0 ? r : -r;
  const hit = obstacle(nx + dx * reach * .7, nz + dz * reach * .7, v.y, r * .65, heightOf(v)) || obstacle(nx, nz, v.y, r * .65, heightOf(v));
  if (hit) {
    if (Math.abs(v.speed) > 7 && (hit.wood || hit.metal) && hit.b[1] - hit.a[1] <= 2.4) { window.destroyAt?.((hit.a[0] + hit.b[0]) / 2, (hit.a[1] + hit.b[1]) / 2, (hit.a[2] + hit.b[2]) / 2, .3); v.speed *= .65; }
    else v.speed *= -.25;
  } else { v.x = nx; v.z = nz; }
  v.y += (groundAt(v.x, v.z, v.y) - v.y) * Math.min(1, dt * 14);
  if (Math.abs(v.speed) > 6) for (const q of actors) if (q !== me && q.alive && q.team !== me.team && Math.hypot(q.x - v.x, q.z - v.z) < r + .3 && Math.abs(q.y - v.y) < 1.5) damage(q, 200, me, { name: 'Таран', reward: 300 }, false);
  me.x = v.x; me.z = v.z; me.y = v.y; me.vx = me.vz = me.vy = 0;
  gunTimer -= dt;
  if (firing && v.type === 'btr' && gunTimer <= 0) { gunTimer = .13; machineGun(v); }
  if (engine) engine.osc.frequency.value = (jeep ? 70 : 45) + Math.abs(v.speed) * (jeep ? 7 : 5);
}

// ======================= ПЕРЕХВАТЫ =======================
document.head.insertAdjacentHTML('beforeend', `<style>#bwHint{display:none;position:fixed;left:50%;top:66%;transform:translateX(-50%);z-index:11;pointer-events:none;background:#08161add;border-bottom:3px solid #ff9d00;color:#eef;padding:8px 16px;font-weight:bold;white-space:nowrap}
body.bw-drive #gun,body.bw-drive #pickHint{visibility:hidden}#tVeh{right:308px;bottom:76px;display:none}</style>`);
document.body.insertAdjacentHTML('beforeend', '<div id="bwHint"></div>');
const HELD = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'KeyC', 'ControlLeft', 'KeyE'];
const baseUpdate = update;
update = function (dt) {
  const was = phase;
  if (!driving) baseUpdate(dt);
  else {
    const saved = {}; for (const code of HELD) { saved[code] = keys[code]; delete keys[code]; }
    let jx = 0, jy = 0; if (typeof joy !== 'undefined') { jx = joy.x; jy = joy.y; joy.x = joy.y = 0; }
    down = false;
    try { baseUpdate(dt); } finally { for (const code of HELD) if (saved[code]) keys[code] = saved[code]; if (typeof joy !== 'undefined') { joy.x = jx; joy.y = jy; } }
    if (driving) { if (!me.alive || phase === 'over') leave(true); else if (phase === 'live') drive(dt); }
  }
  // на большой карте раунду с бомбой нужно больше времени
  if (was === 'freeze' && phase === 'live' && big && selectedMode === 'bomb' && !online()) timer = 180;
  const f = window.fpv?.fly;
  if (f && vehicles.some(v => !v.dead && v.team !== me.team && Math.hypot(v.x - f.x, v.z - f.z) < radius(v) + .4 && f.y < v.y + heightOf(v) + .4)) fpv.detonate();
  for (let i = wreckage.length; i--;) {
    const w = wreckage[i]; w.life -= dt; w.vy -= 18 * dt; w.m.position.x += w.vx * dt; w.m.position.y += w.vy * dt; w.m.position.z += w.vz * dt; w.m.rotation.x += w.vy * dt;
    if (w.m.position.y < .1) { w.m.position.y = .1; w.vy = Math.abs(w.vy) * .3; w.vx *= .7; w.vz *= .7; if (w.vy < 1) w.vy = 0; }
    if (w.life <= 0) { scene.remove(w.m); wreckage.splice(i, 1); }
  }
  for (const v of vehicles) if (v.dead && (v.smoke -= dt) <= 0) { v.smoke = .28; particle(v.x + Math.random() - .5, v.y + 1.8, v.z + Math.random() - .5, Math.random() < .4 ? 0xff6a10 : 0x333333, 2, 2, 1.1, .3); }
};
const baseDraw = draw;
draw = function () {
  baseDraw();
  for (const t of tracers) if (t.m.visible && (t.life -= .016) <= 0) t.m.visible = false;
  for (const v of vehicles) {
    if (v.dead) continue;
    v.model.position.set(v.x, v.y, v.z); v.model.rotation.y = v.yaw;
    for (const w of v.wheels) w.rotation.x -= v.speed * .03;
    if (v === driving && v.turret) { v.turret.rotation.y = me.yaw - v.yaw; v.barrel.rotation.x = Math.max(-.2, Math.min(.5, me.pitch + .12)); }
  }
  const v = driving, close = phase !== 'menu' && !window.fpv?.fly ? near() : null, hint = $('bwHint');
  if (v) {
    const dist = v.type === 'jeep' ? 7 : 9.5, c = Math.cos(me.pitch), back = [Math.sin(me.yaw) * c, -Math.sin(me.pitch) + .22, Math.cos(me.yaw) * c], o = [v.x, v.y + 3, v.z];
    const len = Math.hypot(...back), dir = back.map(x => x / len), room = Math.max(2.5, Math.min(dist, wallDist(o, dir) - .4));
    P.set(o[0] + dir[0] * room, Math.max(.5, o[1] + dir[1] * room), o[2] + dir[2] * room);
    cam.position.lerp(P, .3); cam.rotation.set(me.pitch, me.yaw, 0); vm.visible = false;
  }
  hint.style.display = v || close ? 'block' : 'none';
  if (v) { hint.style.top = '84%'; hint.textContent = `${v.type === 'jeep' ? 'Джип' : 'БТР'} · прочность ${Math.ceil(v.hp)} · ${Math.round(Math.abs(v.speed) * 3.6)} км/ч · [E] выйти${v.type === 'btr' ? ' · ЛКМ огонь' : ''}`; }
  else if (close) { hint.style.top = '66%'; hint.textContent = '[E] СЕСТЬ В ТРАНСПОРТ'; }
  if (touchButton) touchButton.style.display = v || close ? 'block' : 'none';
};
function useVehicle() { if (driving) { leave(false); return true; } const v = near(); if (v && !buying && !pauseOpen && phase !== 'menu') { enter(v); return true; } return false; }
addEventListener('keydown', e => {
  if (phase === 'menu') return;
  if (e.code === 'KeyE') { if (e.repeat ? driving : useVehicle()) { e.preventDefault(); e.stopImmediatePropagation(); delete keys.KeyE; } }
  else if (driving && /^(Digit\d|KeyR|KeyB|KeyF|KeyG|KeyL|KeyT)$/.test(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);
addEventListener('mousedown', e => { if (!driving || pauseOpen || document.pointerLockElement !== cv) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.button === 0) firing = true; }, true);
addEventListener('mouseup', () => { firing = false; }, true);
let touchButton = null;
if ($('mobileHud')) {
  touchButton = document.createElement('button'); touchButton.className = 'tb'; touchButton.id = 'tVeh'; touchButton.textContent = 'АВТО';
  touchButton.addEventListener('touchstart', e => { e.preventDefault(); useVehicle(); }, { passive: false }); $('mobileHud').append(touchButton);
}
const previousAllowed = window.fpvAllowed;
window.fpvAllowed = () => !driving && (previousAllowed ? previousAllowed() : !online());
const previousBoom = window.fpvOnBoom;
window.fpvOnBoom = (x, y, z, destroyed) => { previousBoom?.(x, y, z, destroyed); for (const v of vehicles) if (v.team !== me.team && Math.hypot(v.x - x, v.z - z) < radius(v) + 3) hurtVehicle(v, 120); };
const baseExplode = explode;
explode = function (n) {
  const [x, , z] = n.pos; baseExplode(n);
  if (n.type === 0) for (const v of vehicles) { const d = Math.max(0, Math.hypot(v.x - x, v.z - z) - radius(v)); if (d < 4) hurtVehicle(v, 100 * (1 - d / 6)); }
};
const baseDamage = damage;
damage = function (q, dmg, by, how, head) {
  if (q === me && driving) { hurtVehicle(driving, dmg * (driving.type === 'jeep' ? .12 : .03)); return; } // броня принимает попадания на себя
  baseDamage(q, dmg, by, how, head);
};
const baseFire = fire;
fire = function (p) {
  const cd = p.cd, yaw = p.yaw, pitch = p.pitch;
  baseFire(p);
  const gun = p.guns?.[p.slot];
  if (!gun?.id || p.cd === cd || p.cd <= 0 || !vehicles.length) return;
  const o = eye(p), c = Math.cos(pitch), d = [-Math.sin(yaw) * c, Math.sin(pitch), -Math.cos(yaw) * c], wall = wallDist(o, d);
  for (const v of vehicles) if (!v.dead && v.team !== p.team && rayVehicle(o, d, v) < wall) { hurtVehicle(v, W[gun.id][2] * .03); particle(...o.map((a, i) => a + d[i] * rayVehicle(o, d, v)), 0xffcc44, 4, 4, .25, .04); break; }
};
const baseStart = startRound;
startRound = function () {
  removeVehicles();
  const want = selectedMode !== 'aim';
  if (want !== big || bigId !== mapId) { loadMap(mapId); if (want) { big = true; scaleWorld(); } }
  baseStart();
  if (big) spawnVehicles();
};
const baseExit = exitToMenu;
exitToMenu = function () { removeVehicles(); big = false; bigId = -1; baseExit(); $('bwHint').style.display = 'none'; };
$('toMenu').onclick = () => exitToMenu();
})();
