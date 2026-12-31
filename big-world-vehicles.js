// big-world-vehicles.js — карты вдвое шире, «Город» и военная техника. Подключается самым последним.
(() => {
'use strict';
const std = o => new THREE.MeshStandardMaterial(o);
const online = () => typeof net !== 'undefined' && !!net.match;
const M4 = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), SC = new THREE.Vector3();

// ======================= КАРТА 6 «ГОРОД» =======================
const CITY = 6;
MAPS.push({ n: 'Город', sky: 0x8fb6e0, wall: 0xffffff, ground: 0xffffff, g: MAPS[0].g });
LAYOUTS.push({ b: [[3,9,5,4],[3,17,5,4],[20,9,5,4],[19,18,5,4]], c: [[9,7],[10,15],[5,6],[2,14],[10,21],[18,7],[26,15],[18,22]] });
PLATS.push([]);
INFO.push('Городские проспекты, дворы и эстакада над центральной улицей.');
THEMES.push({ top: '#4a78b8', low: '#d5e2ee', fog: 0xb9c6d2, near: 55, far: 170, sun: 0xfff1da, si: 1, hs: 0xd5e6ff, hg: 0x4a4a48, hi: .65, wall: 0xb9b4ac, ground: 0x8f918f, trim: 0x55606a, metal: 0, rough: 1, exp: 1.1 });
{ const c = document.createElement('canvas'); c.width = 16; c.height = 256; const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 0, 256); l.addColorStop(.1, '#4a78b8'); l.addColorStop(.62, '#d5e2ee'); g.fillStyle = l; g.fillRect(0, 0, 16, 256); skies.push(new THREE.CanvasTexture(c)); }

const U = { asphalt: std({ color: 0x2b2e32, roughness: .95 }), paint: std({ color: 0xe8e8e0, roughness: .8 }), concrete: std({ color: 0x9a9b98, roughness: .95 }),
  sand: std({ color: 0xa8945f, roughness: 1 }), wood: std({ color: 0x8a5f32, roughness: .9 }), pole: std({ color: 0x252b30, metalness: .7 }), dark: std({ color: 0x14171a, roughness: .9 }),
  glass: std({ color: 0x27333d, metalness: .7, roughness: .15 }), lit: std({ color: 0xffe2a0, emissive: 0xd89a40 }), red: std({ color: 0xff3b30, emissive: 0xaa1008 }), green: std({ color: 0x35d06a, emissive: 0x0c7a30 }),
  facade: [0xb5a999, 0x8e9aa6, 0xa9786a, 0xc4bfae].map(color => std({ color, roughness: .85 })), car: [0x8d2f2f, 0x2f4f7d, 0x6d7276, 0x3e5a44].map(color => std({ color, roughness: .5, metalness: .5 })) };
const put = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; world.add(o); return o; };
const deco = (mat, w, h, d, x, y, z) => put(new THREE.BoxGeometry(w, h, d), mat, x, y, z);
function block(mat, x0, y0, z0, x1, y1, z1) {
  deco(mat, x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const b = { a: [x0, y0, z0], b: [x1, y1, z1] }; boxes.push(b); addToBuckets(b);
}
// укрытие: 0 бетон, 1 мешки, 2 ящики, 3 разбитое авто; turn — вдоль оси Z
function cover(type, x, z, turn, n = 0) {
  const box = (mat, w, y0, y1, d, off = 0) => { const hx = (turn ? d : w) / 2, hz = (turn ? w : d) / 2, cx = x + (turn ? 0 : off), cz = z + (turn ? off : 0); block(mat, cx - hx, y0, cz - hz, cx + hx, y1, cz + hz); };
  if (type === 0) { box(U.concrete, 2.8, 0, 1.25, .8); box(U.paint, 2.82, .85, 1, .82); }
  else if (type === 1) { box(U.sand, 2.8, 0, .4, 1); box(U.sand, 2.5, .4, .8, .85); box(U.sand, 2.1, .8, 1.15, .7); }
  else if (type === 2) { box(U.wood, 1.4, 0, 1.4, 1.4, -.72); box(U.wood, 1.3, 0, 1.3, 1.3, .7); box(U.wood, 1, 1.4, 2.3, 1, -.6); }
  else {
    const paint = U.car[n % 4];
    box(paint, 4.2, .35, 1.05, 1.9); box(U.glass, 2.1, 1.05, 1.6, 1.75, .3); box(paint, 1.9, 1.6, 1.72, 1.8, .3);
    for (const off of [-1.35, 1.35]) box(U.dark, .75, 0, .7, 2, off);
  }
}
let dressed = false;
function dressCity(k) {
  dressed = true;
  const X = 43.5 * k, far = 84 * k;
  const flat = (mat, w, d, x, z, y = .025) => deco(mat, w, .02, d, x, y, z);
  flat(U.asphalt, 14 * k, far, X, far / 2);
  for (const z of [15, 45, 72]) flat(U.asphalt, far, 7 * k, far / 2, z * k, .02);
  for (let z = 4; z < far; z += 5) flat(U.paint, .2, 2.6, X, z, .045);
  for (const z of [15, 45, 72]) {
    for (let x = 4; x < far; x += 5) if (Math.abs(x - X) > 8 * k) flat(U.paint, 2.6, .18, x, z * k, .045);
    for (const s of [-1, 1]) for (let x = X - 6 * k; x <= X + 6 * k; x += 1.4) flat(U.paint, .7, 3, x, z * k + s * (3.5 * k + 2), .05);
  }
  // многоэтажки: три этажа и крыша, каждая стена и плита — отдельный разрушаемый блок
  LAYOUTS[CITY].b.forEach(([c, r, w, h], n) => {
    const cell = S * k, x0 = c * cell, x1 = (c + w) * cell, z0 = r * cell, z1 = (r + h) * cell;
    // убираем прежние второй этаж, крышу и окна: вместо них строим этажи заново
    const within = (x, z) => x > x0 - .7 && x < x1 + .7 && z > z0 - .7 && z < z1 + .7;
    for (let i = boxes.length - 1; i >= 0; i--) {
      const b = boxes[i];
      if (b.a[1] < 3.35 || !within((b.a[0] + b.b[0]) / 2, (b.a[2] + b.b[2]) / 2)) continue;
      boxes.splice(i, 1); removeFromBuckets(b);
      if (b.glass && b.mesh) { b.mesh.visible = false; const g = glass.indexOf(b); if (g >= 0) glass.splice(g, 1); }
    }
    const matrix = new THREE.Matrix4(), position = new THREE.Vector3(), turn = new THREE.Quaternion(), size = new THREE.Vector3();
    for (const o of world.children) {
      if (!o.isInstancedMesh) continue;
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, matrix); matrix.decompose(position, turn, size);
        if (size.x && position.y > 3.5 && within(position.x, position.z)) { o.setMatrixAt(i, matrix.makeScale(0, 0, 0)); o.instanceMatrix.needsUpdate = true; }
      }
    }
    const walls = [], floors = [], steps = [];
    const solid = (list, ax, ay, az, bx, by, bz) => { list.push([ax, ay, az, bx, by, bz]); const b = { a: [ax, ay, az], b: [bx, by, bz] }; boxes.push(b); addToBuckets(b); };
    const levels = [3.4, 6.6, 9.8]; // второй и третий этажи, крыша
    // лестницы: 1→2 уже есть вдоль северной стены; 2→3 вдоль южной; 3→крыша снова вдоль северной
    const flight = (from, row) => {
      for (let s = 0; s < 10; s++) { const x = x0 + cell + s * cell * .2; solid(steps, x, from, row * cell + .4, x + cell * .2, from + .32 * (s + 1), (row + 1) * cell - .1); }
    };
    flight(3.4, r + h - 1); flight(6.6, r);
    for (const [level, holeRow] of [[6.6, r + h - 1], [9.8, r]]) {
      for (let row = r; row < r + h; row++) for (let col = c; col < c + w; col++) {
        if (row === holeRow && (col === c + 1 || col === c + 2)) continue;
        solid(floors, col * cell, level - .2, row * cell, (col + 1) * cell, level, (row + 1) * cell);
      }
    }
    // сегмент наружной стены: два простенка, подоконник и перемычка; проём открыт для стрельбы
    const segment = (alongX, start, line, level, parapet) => {
      const part = (t0, t1, y0, y1) => alongX ? solid(walls, start + t0, level + y0, line - .18, start + t1, level + y1, line + .18) : solid(walls, line - .18, level + y0, start + t0, line + .18, level + y1, start + t1);
      if (parapet) { part(0, cell / 2, 0, 1); part(cell / 2, cell, 0, 1); return; }
      const pier = cell * .22;
      part(0, pier, 0, 3); part(cell - pier, cell, 0, 3); part(pier, cell - pier, 0, 1); part(pier, cell - pier, 2.4, 3);
    };
    for (const level of levels) {
      const roof = level === 9.8;
      for (let col = c; col < c + w; col++) for (const line of [z0, z1]) segment(true, col * cell, line, level, roof);
      for (let row = r; row < r + h; row++) for (const line of [x0, x1]) segment(false, row * cell, line, level, roof);
    }
    for (const [list, material] of [[walls, U.facade[n]], [floors, U.concrete], [steps, U.wood]]) {
      const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), material, list.length);
      list.forEach(([ax, ay, az, bx, by, bz], i) => mesh.setMatrixAt(i, matrix.makeScale(bx - ax, by - ay, bz - az).setPosition((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2)));
      mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; world.add(mesh);
    }
    const front = (x0 + x1) / 2 < X ? 1 : -1, wx = front > 0 ? x1 : x0, mz = (z0 + z1) / 2;
    deco(U.dark, .16, 2.5, 2, wx + front * .15, 1.25, mz); deco(U.concrete, 1.4, .18, 3, wx + front * .6, 2.75, mz);
    const cv2 = document.createElement('canvas'); cv2.width = 256; cv2.height = 64; const g = cv2.getContext('2d');
    g.fillStyle = ['#1d6b45', '#213f73', '#8a2d28', '#6a4a12'][n]; g.fillRect(0, 0, 256, 64); g.fillStyle = '#fff'; g.font = 'bold 36px Verdana'; g.textAlign = 'center'; g.fillText(['АПТЕКА', 'ОФИС', 'МАРКЕТ', 'КАФЕ'][n], 128, 45);
    const sign = put(new THREE.PlaneGeometry(5, 1.25), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv2) }), wx + front * .2, 3.7, mz); sign.rotation.y = front * Math.PI / 2;
    // двор: скамейки и фонари
    for (const dz of [-4, 4]) {
      const bx = wx + front * 3;
      block(U.wood, bx - .35, 0, mz + dz - 1, bx + .35, .5, mz + dz + 1); deco(U.wood, .12, .6, 2, bx - front * .35, .8, mz + dz);
      deco(U.pole, .14, 4.4, .14, bx, 2.2, mz + dz * 1.6); deco(U.lit, .5, .18, .5, bx, 4.45, mz + dz * 1.6);
    }
  });
  // надземный переход: низ 3.7 м, под ним проходят БТР и FPV-дрон
  const Z = 43.5 * k, half = 6.5 * k, H = 4;
  block(U.concrete, X - half, 3.7, Z - 2, X + half, H, Z + 2);
  for (const z of [Z - 2, Z + 1.8]) block(U.pole, X - half, H, z, X + half, H + .9, z + .2);
  for (let i = 0; i < 12; i++) for (const s of [-1, 1]) {
    const a = X + s * (half + (12 - i) * .8), b = a - s * .8;
    block(U.concrete, Math.min(a, b), 0, Z - 2, Math.max(a, b), H * (i + 1) / 12, Z + 2);
  }
  // светофоры, остановки, блокпосты и припаркованные машины
  for (const z of [15, 72]) for (const s of [-1, 1]) {
    const x = X + s * 7.6 * k, zz = z * k + s * 4 * k;
    deco(U.pole, .16, 4, .16, x, 2, zz); deco(U.dark, .4, 1, .4, x, 4.3, zz); deco(U.red, .2, .2, .44, x, 4.55, zz); deco(U.green, .2, .2, .44, x, 4.05, zz);
  }
  for (const [s, z] of [[-1, 30], [1, 58]]) {
    const x = X + s * 8 * k;
    block(U.glass, x + s - .1, 0, z * k - 2.5, x + s + .1, 2.4, z * k + 2.5); deco(U.pole, 2.4, .15, 5.4, x, 2.6, z * k);
  }
  [[-3.5, 25], [3.5, 33], [-3.5, 56], [3.5, 65]].forEach(([dx, z], n) => cover(3, X + dx * k, z * k, true, n));
  for (const [dx, z] of [[-4, 37], [4, 51]]) { cover(0, X + dx * k, z * k, false); cover(1, X - dx * k * .2, (z + (z < 45 ? -4 : 4)) * k, false); }
}
const baseDecorate = decorate;
decorate = function (i, api) { return i === CITY ? undefined : baseDecorate(i, api); };

// плашка в лобби и список комнаты
const thumbsBefore = buildLobbyMaps;
function cityThumb() {
  const c = document.createElement('canvas'); c.width = c.height = 116; const g = c.getContext('2d');
  g.fillStyle = '#777a7c'; g.fillRect(0, 0, 116, 116); g.fillStyle = '#2b2e32'; g.fillRect(49, 0, 18, 116); for (const y of [16, 55, 91]) g.fillRect(0, y, 116, 10);
  g.fillStyle = '#e8e8e0'; for (let y = 4; y < 116; y += 10) g.fillRect(57, y, 2, 5);
  g.fillStyle = '#b5a999'; for (const [x, y, w, h] of LAYOUTS[CITY].b) g.fillRect(x * 4, y * 4, w * 4, h * 4);
  g.font = 'bold 18px Verdana'; g.fillStyle = '#ff9d00'; g.fillText('A', 16, 22); g.fillStyle = '#00d2ff'; g.fillText('B', 88, 22); return c.toDataURL();
}
buildLobbyMaps = function () {
  thumbsBefore();
  $('lobbyMaps').insertAdjacentHTML('beforeend', `<figure><img src="${cityThumb()}" alt="">Город</figure>`);
  $('chosenMapName').textContent = 'Локация: Случайная из 7 карт';
};
buildLobbyMaps();
if ($('roomMap')) { const o = $('roomMap').querySelector('option[value="6"]'); if (o) o.textContent = 'Город'; else $('roomMap').add(new Option('Город', String(CITY))); }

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
  if (bigId === CITY) dressCity(2);
  buildNav();
  addCover();
  buildNav();
}
// укрытия на открытых местах: берём только достижимые точки с запасом для прохода; расстановка одинакова у всех
function addCover() {
  const points = [...spawns[0], ...spawns[1]], marks = Object.values(sites).flat(), placed = [];
  const nodes = [...NAV.values()].filter(n => n.y < .1).map(n => ({ n, near: marks.some(([x, z]) => { const d = Math.hypot(n.x - x, n.z - z); return d > 6 && d < 20; }), order: (n.c * 73 + n.r * 151) % 97 }))
    .sort((a, b) => b.near - a.near || a.order - b.order);
  for (const { n, near } of nodes) {
    if (placed.length >= 40) break;
    if (points.some(([x, z]) => Math.hypot(n.x - x, n.z - z) < 24) || marks.some(([x, z]) => Math.hypot(n.x - x, n.z - z) < 4)) continue;
    if (placed.some(([x, z]) => Math.hypot(n.x - x, n.z - z) < (near ? 9 : 14)) || obstacle(n.x, n.z, 0, 4, 3)) continue;
    cover(placed.length % 4, n.x, n.z, (n.c + n.r) % 2 === 0, placed.length); placed.push([n.x, n.z]);
  }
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
  dressed = false; bigId = i;
  baseLoad(i); big = false;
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
// парковка в 14–22 м от центра команды в сторону центра карты, не ближе 10 м к любой точке появления
function parkingSpot(cx, cz, ahead, side, r) {
  const points = [...spawns[0], ...spawns[1]];
  const ok = (x, z) => points.every(([px, pz]) => Math.hypot(x - px, z - pz) >= 10 + r)
    && !obstacle(x, z, 0, r + .6, 3) && !vehicles.some(v => Math.hypot(v.x - x, v.z - z) < 6)
    && [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => !obstacle(x + a * 4, z + b * 4, 0, r, 3)).length >= 2;
  for (const [min, max] of [[14, 22], [10, 45]]) for (const turn of [0, .35, -.35, .7, -.7, 1.1, -1.1, 1.6, -1.6, 2.3, -2.3, Math.PI]) for (let d = min; d <= max; d += 2) {
    const a = ahead + side + turn, x = cx - Math.sin(a) * d, z = cz - Math.cos(a) * d;
    if (ok(x, z)) return [x, z];
  }
  return null;
}
const MSG = 'В Гонке вооружений техника и дроны отключены';
let cfg = { big: true, veh: true }, firstRound = false, offBig = true, jobs = [], botDrone = null, droneAt = 0, nitro = 0, nitroCd = 0, smokeCd = 0, netT = 0;
try { offBig = localStorage.getItem('saltBigMap') !== '0'; } catch (e) {}
const gg = () => selectedMode === 'gungame';
const busy = v => v.bot || v.drv || v.pas || driving === v;
function spawnVehicles() {
  removeVehicles();
  if (!big || gg() || selectedMode === 'aim' || (online() && !cfg.veh)) return;
  for (const team of [0, 1]) {
    if (!spawns[team].length) continue;
    const cx = spawns[team].reduce((a, s) => a + s[0], 0) / spawns[team].length, cz = spawns[team].reduce((a, s) => a + s[1], 0) / spawns[team].length;
    const ahead = Math.atan2(cx - MAP[0].length * S / 2, cz - MAP.length * S / 2);
    for (const type of ['jeep', 'btr']) {
      const v = buildVehicle(type, team), spot = parkingSpot(cx, cz, ahead, type === 'jeep' ? .4 : -.4, radius(v));
      if (!spot) continue;
      Object.assign(v, { id: team * 2 + (type === 'btr' ? 1 : 0), smoke2: 0, x: spot[0], z: spot[1], y: 0, yaw: ahead, speed: 0, hp: type === 'jeep' ? 80 : 150, dead: false, smoke: 0, aimYaw: ahead, aimPitch: 0 });
      v.model.position.set(v.x, 0, v.z); v.model.rotation.y = v.yaw; scene.add(v.model); vehicles.push(v); setSolid(v, true);
    }
  }
}
const chunkGeo = new THREE.BoxGeometry(1, 1, 1), chunkMat = std({ color: 0x1b1b1b, roughness: .8, metalness: .5 });
function hurtVehicle(v, amount) {
  if (v.dead) return;
  if (online()) return void send({ type: 'veh_hit', i: v.id, dmg: amount });
  v.hp -= amount;
  if (v.hp <= 0) boom(v);
}
function boom(v) {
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
  for (const q of actors) { const d = Math.hypot(q.x - v.x, q.z - v.z); if (!online() && q !== me && q.alive && d < 5) damage(q, 120 * (1 - d / 6), me, { name: 'Взрыв техники' }, false); }
  if (driven) damage(me, 60, null, { name: 'Взрыв техники' }, false);
}
const near = () => me.alive && !driving ? vehicles.find(v => !v.dead && v.team === me.team && Math.hypot(v.x - me.x, v.z - me.z) < radius(v) + 2.6 && Math.abs(v.y - me.y) < 2) : null;
function enter(v, seat) {
  if (window.fpv?.fly) return;
  if (!seat) {
    if (online()) return void send({ type: 'veh_seat', i: v.id, on: true });
    seat = v.bot ? 'pas' : 'drv';
  }
  driving = v; me.seat = seat; if (seat === 'drv') v.speed = 0; setSolid(v, false); down = false; zoom = 0; me.yaw = v.yaw; me.pitch = -.08; baseFov = cam.fov;
  if (v.turret) { v.aimYaw = v.yaw; v.aimPitch = 0; }
  if (seat === 'pas') return;
  document.body.classList.add('bw-drive');
  ensureAudio();
  if (AC) { const gain = AC.createGain(), filter = AC.createBiquadFilter(), osc = AC.createOscillator(); gain.gain.value = .09; filter.type = 'lowpass'; filter.frequency.value = 420; osc.type = 'sawtooth'; osc.connect(filter); filter.connect(gain); gain.connect(AC.destination); osc.start(); engine = { osc, gain }; }
}
function leave(silent) {
  const v = driving; if (!v) return;
  if (v.turret) v.turret.visible = true;
  cam.fov = baseFov; cam.updateProjectionMatrix();
  driving = null; firing = false; if (online()) send({ type: 'veh_seat', i: v.id, on: false }); document.body.classList.remove('bw-drive');
  if (engine) { engine.osc.stop(); engine.gain.disconnect(); engine = null; }
  // выходим с той стороны, где свободно
  const side = radius(v) + 1;
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const x = v.x + (Math.cos(v.yaw) * dx - Math.sin(v.yaw) * dz) * side, z = v.z - (Math.sin(v.yaw) * dx + Math.cos(v.yaw) * dz) * side;
    if (!obstacle(x, z, v.y, .4, 1.8)) { me.x = x; me.z = z; break; }
  }
  me.y = v.y; me.vy = 0; if (me.seat === 'drv') v.speed = 0;
  if (!v.dead && !busy(v)) setSolid(v, true);
  if (!silent) snd(300, .1, .2);
}
const tracers = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(.05, .05, 1), new THREE.MeshBasicMaterial({ color: 0xffc44d })); m.visible = false; scene.add(m); return { m, life: 0 }; });
let tracerNext = 0;
function rayVehicle(o, d, v) { return slab(o, d, [v.x - radius(v), v.y, v.z - radius(v)], [v.x + radius(v), v.y + heightOf(v), v.z + radius(v)]); }
let camView = 3, baseFov = 0;
const lookDir = () => { const c = Math.cos(me.pitch); return [-Math.sin(me.yaw) * c, Math.sin(me.pitch), -Math.cos(me.yaw) * c]; };
const barrelPivot = (v, yaw) => [v.x - Math.sin(v.yaw) * .5 - Math.sin(yaw) * .55, v.y + 2.57, v.z - Math.cos(v.yaw) * .5 - Math.cos(yaw) * .55];
// ближайшее попадание по лучу: стены, враги, вражеская техника
function trace(v, o, d, max) {
  let best = Math.min(max, wallDist(o, d)), hit = null, target = null;
  for (const q of actors) if (q.alive && q.team !== v.team) { const t = slab(o, d, [q.x - .5, q.y, q.z - .5], [q.x + .5, q.y + 1.9, q.z + .5]); if (t < best) { best = t; hit = q; } }
  for (const other of vehicles) if (other !== v && !other.dead && other.team !== v.team) { const t = rayVehicle(o, d, other); if (t < best) { best = t; target = other; hit = null; } }
  return { best, hit, target };
}
// точка под перекрестием: луч из камеры, начиная уже за своей машиной
function aimPoint(v) {
  const d = lookDir(), skip = Math.max(0, (v.x - cam.position.x) * d[0] + (v.y + 2.5 - cam.position.y) * d[1] + (v.z - cam.position.z) * d[2]);
  const o = [cam.position.x + d[0] * skip, cam.position.y + d[1] * skip, cam.position.z + d[2] * skip], { best } = trace(v, o, d, 150);
  return o.map((x, i) => x + d[i] * best);
}
function aimTurret(v, dt) {
  const t = aimPoint(v), p = barrelPivot(v, v.aimYaw), dx = t[0] - p[0], dy = t[1] - p[1], dz = t[2] - p[2], k = 1 - Math.exp(-14 * dt);
  const turn = Math.atan2(-dx, -dz) - v.aimYaw;
  v.aimYaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * k;
  v.aimPitch += (Math.max(-.3, Math.min(.7, Math.atan2(dy, Math.hypot(dx, dz)))) - v.aimPitch) * k;
}
function machineGun(v, by = me, at = null) {
  const c = Math.cos(v.aimPitch), p = barrelPivot(v, v.aimYaw), o = [p[0] - Math.sin(v.aimYaw) * c * 1.82, p[1] + Math.sin(v.aimPitch) * 1.82, p[2] - Math.cos(v.aimYaw) * c * 1.82];
  const aim = at || aimPoint(v), delta = aim.map((x, i) => x - o[i]), len = Math.hypot(...delta) || 1, dir = delta.map(x => x / len);
  const { best, hit, target } = trace(v, o, dir, len + .3);
  const end = o.map((x, i) => x + dir[i] * best), tr = tracers[tracerNext++ % tracers.length];
  tr.m.position.set((o[0] + end[0]) / 2, (o[1] + end[1]) / 2, (o[2] + end[2]) / 2); tr.m.lookAt(...end); tr.m.scale.z = best; tr.m.visible = true; tr.life = .05;
  if (hit) { damage(hit, by === me ? 28 : 9, by, { name: 'Пулемёт БТР', reward: 300 }, false); particle(...end, 0xaa1111, 4); }
  else if (target) hurtVehicle(target, 2);
  else particle(...end, 0xbbb3a0, 3, 2, .3, .05);
  if (by === me) hitDrone(o, dir, best, 10);
  snd(95, .12, .28, 1, { x: v.x, z: v.z });
}
function drive(dt) {
  const v = driving, jeep = v.type === 'jeep';
  const gas = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) + (typeof joy !== 'undefined' ? joy.y : 0), steer = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + (typeof joy !== 'undefined' ? joy.x : 0);
  const max = (jeep ? 19 : 12) * (nitro > 0 ? 1.7 : 1);
  if (nitro > 0) particle(v.x + Math.sin(v.yaw) * 2, v.y + .5, v.z + Math.cos(v.yaw) * 2, 0xffb020, 3, 5, .25, .05);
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
  if (v.turret) aimTurret(v, dt);
  gunTimer -= dt;
  if (firing && v.type === 'btr' && gunTimer <= 0) { gunTimer = .13; machineGun(v); if (online()) send({ type: 'veh_shot', i: v.id, at: aimPoint(v) }); }
  if (engine) engine.osc.frequency.value = (jeep ? 70 : 45) + Math.abs(v.speed) * (jeep ? 7 : 5);
}

// ======================= ПЕРЕХВАТЫ =======================
document.head.insertAdjacentHTML('beforeend', `<style>#bwHint{display:none;position:fixed;left:50%;top:66%;transform:translateX(-50%);z-index:11;pointer-events:none;background:#08161add;border-bottom:3px solid #ff9d00;color:#eef;padding:8px 16px;font-weight:bold;white-space:nowrap}
body.bw-drive #gun,body.bw-drive #pickHint{visibility:hidden}#tVeh{right:308px;bottom:76px;display:none}#tView{right:308px;bottom:142px;display:none}#tFire2{right:392px;bottom:76px;display:none}
#bwSight{display:none;position:fixed;left:50%;top:50%;width:28px;height:28px;transform:translate(-50%,-50%);z-index:10;pointer-events:none;background:linear-gradient(#7f7,#7f7) center/2px 100% no-repeat,linear-gradient(#7f7,#7f7) center/100% 2px no-repeat}
#bwSight.on{display:block}#bwSight.optic{display:block;width:60vmin;height:60vmin;border:2px solid #7f7;border-radius:50%;box-shadow:0 0 0 100vmax #000a;background:linear-gradient(#7f7,#7f7) center/1px 70% no-repeat,linear-gradient(#7f7,#7f7) center/70% 1px no-repeat,repeating-linear-gradient(90deg,#7f7 0 1px,transparent 1px 5vmin) center/50% 10px no-repeat}</style>`);
document.body.insertAdjacentHTML('beforeend', '<div id="bwHint"></div><div id="bwSight"></div>');
const toggleView = () => { if (driving) camView = camView === 3 ? 1 : 3; };
const HELD = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'KeyC', 'ControlLeft', 'KeyE', 'ShiftLeft', 'ShiftRight'];
const baseUpdate = update;
update = function (dt) {
  const was = phase;
  if (!driving) baseUpdate(dt);
  else {
    const saved = {}; for (const code of HELD) { saved[code] = keys[code]; delete keys[code]; }
    let jx = 0, jy = 0; if (typeof joy !== 'undefined') { jx = joy.x; jy = joy.y; joy.x = joy.y = 0; }
    if (me.seat === 'drv' || driving.type !== 'jeep') down = false;
    try { baseUpdate(dt); } finally { for (const code of HELD) if (saved[code]) keys[code] = saved[code]; if (typeof joy !== 'undefined') { joy.x = jx; joy.y = jy; } }
    if (driving) {
      if (!me.alive || phase === 'over') leave(true);
      else if (me.seat === 'pas') { const v = driving; me.x = v.x; me.z = v.z; me.y = v.y + (v.type === 'jeep' ? .55 : .9); me.vx = me.vy = me.vz = 0; }
      else if (phase === 'live') drive(dt);
    }
  }
  // на большой карте раунду с бомбой нужно больше времени
  if (was === 'freeze' && phase === 'live' && big && selectedMode === 'bomb' && !online()) timer = 180;
  nitro -= dt; nitroCd -= dt; smokeCd -= dt;
  for (const v of vehicles) if (v.smoke2 > 0 && !v.dead) { v.smoke2 -= dt; for (let k = 0; k < 3; k++) { const a = Math.random() * 7; particle(v.x + Math.cos(a) * 3.5, v.y + .5 + Math.random() * 2.5, v.z + Math.sin(a) * 3.5, 0xc4c8cc, 3, .6, 1.6, .7); } }
  if (online() && driving && me.seat === 'drv' && (netT -= dt) <= 0) { const v = driving; netT = .07; send({ type: 'veh_state', i: v.id, x: v.x, y: v.y, z: v.z, yaw: v.yaw, speed: v.speed, aimYaw: v.aimYaw, aimPitch: v.aimPitch }); }
  if (!online() && phase === 'live') { botCrews(dt); botDrones(dt); }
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
    if (v.turret) { v.turret.rotation.y = v.aimYaw - v.yaw; v.barrel.rotation.x = v.aimPitch; }
  }
  for (const j of jobs) if (j.in && j.q.mesh) j.q.mesh.visible = false;
  const v = driving && me.seat === 'drv' ? driving : null, close = phase !== 'menu' && !window.fpv?.fly && !driving ? near() : null, hint = $('bwHint');
  if (v) {
    const jeep = v.type === 'jeep', fx = -Math.sin(v.yaw), fz = -Math.cos(v.yaw), rx = Math.cos(v.yaw), rz = -Math.sin(v.yaw);
    if (camView === 1) {
      if (jeep) cam.position.set(v.x - rx * .45 - fx * .2, v.y + 2.12, v.z - rz * .45 - fz * .2);
      else { const p = barrelPivot(v, v.aimYaw); cam.position.set(p[0], v.y + 3, p[2]); }
    } else {
      const d = lookDir(), sx = Math.cos(me.yaw), sz = -Math.sin(me.yaw), side = jeep ? 1.2 : 1.8;
      const o = [v.x + sx * side, v.y + (jeep ? 3.4 : 4.2), v.z + sz * side], back = d.map(x => -x);
      const room = Math.max(2.5, Math.min(jeep ? 7 : 9.5, wallDist(o, back) - .4));
      cam.position.set(o[0] + back[0] * room, Math.max(.5, o[1] + back[1] * room), o[2] + back[2] * room);
    }
    if (v.turret) v.turret.visible = camView !== 1;
    const fov = camView === 1 && !jeep ? 48 : baseFov;
    if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    cam.rotation.set(me.pitch, me.yaw, 0); vm.visible = false;
  }
  $('bwSight').className = v ? (camView === 1 && v.type === 'btr' ? 'optic' : 'on') : '';
  for (const b of [viewButton, fireButton]) if (b) b.style.display = v && (b === viewButton || v.type === 'btr') ? 'block' : 'none';
  if (driving && !v) { hint.style.top = '84%'; hint.textContent = 'Пассажир · [E] выйти'; }
  hint.style.display = driving || close ? 'block' : 'none';
  if (v) { hint.style.top = '84%'; hint.textContent = `${v.type === 'jeep' ? 'Джип' : 'БТР'} · прочность ${Math.ceil(v.hp)} · ${Math.round(Math.abs(v.speed) * 3.6)} км/ч · [C] вид · [E] выйти${v.type === 'btr' ? ' · ЛКМ огонь · [G] дым' : ' · [Shift] нитро'}`; }
  else if (close) { hint.style.top = '66%'; hint.textContent = '[E] СЕСТЬ В ТРАНСПОРТ'; }
  if (touchButton) touchButton.style.display = driving || close ? 'block' : 'none';
};
function useVehicle() { if (driving) { leave(false); return true; } const v = near(); if (v && !buying && !pauseOpen && phase !== 'menu') { enter(v); return true; } return false; }
addEventListener('keydown', e => {
  if (phase === 'menu') return;
  if (e.code === 'KeyE') { if (e.repeat ? driving : useVehicle()) { e.preventDefault(); e.stopImmediatePropagation(); delete keys.KeyE; } }
  else if (e.code === 'KeyC' && driving) { if (!e.repeat) toggleView(); e.preventDefault(); e.stopImmediatePropagation(); }
  else if (driving && me.seat === 'drv' && /^Shift/.test(e.code) && driving.type === 'jeep') { if (nitroCd <= 0) { nitro = 2; nitroCd = 8; } }
  else if (driving && me.seat === 'drv' && e.code === 'KeyG' && driving.type === 'btr') { e.preventDefault(); e.stopImmediatePropagation(); if (smokeCd <= 0) { smokeCd = 15; driving.smoke2 = 6; if (online()) send({ type: 'veh_smoke', i: driving.id }); } }
  else if (driving && (me.seat === 'drv' || driving.type !== 'jeep') && /^(Digit\d|KeyR|KeyB|KeyF|KeyG|KeyL|KeyT)$/.test(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);
addEventListener('mousedown', e => { if (!driving || (me.seat === 'pas' && driving.type === 'jeep') || pauseOpen || document.pointerLockElement !== cv) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.button === 0) firing = true; }, true);
addEventListener('mouseup', () => { firing = false; }, true);
let touchButton = null, viewButton = null, fireButton = null;
if ($('mobileHud')) {
  touchButton = document.createElement('button'); touchButton.className = 'tb'; touchButton.id = 'tVeh'; touchButton.textContent = 'АВТО';
  touchButton.addEventListener('touchstart', e => { e.preventDefault(); useVehicle(); }, { passive: false }); $('mobileHud').append(touchButton);
  const make = (id, text, start, end) => {
    const b = document.createElement('button'); b.className = 'tb'; b.id = id; b.textContent = text;
    b.addEventListener('touchstart', e => { e.preventDefault(); start(); }, { passive: false });
    for (const type of ['touchend', 'touchcancel']) b.addEventListener(type, () => end?.());
    $('mobileHud').append(b); return b;
  };
  viewButton = make('tView', 'ВИД', toggleView);
  make('tSkill', 'СПЕЦ', () => { for (const code of ['ShiftLeft', 'KeyG']) dispatchEvent(new KeyboardEvent('keydown', { code })); }).style.cssText = 'right:392px;bottom:142px';
  fireButton = make('tFire2', 'ОГОНЬ', () => { firing = true; }, () => { firing = false; });
}
const previousAllowed = window.fpvAllowed;
window.fpvAllowed = () => !driving && !gg() && (previousAllowed ? previousAllowed() : !online());
const previousBoom = window.fpvOnBoom;
window.fpvOnBoom = (x, y, z, destroyed) => { previousBoom?.(x, y, z, destroyed); for (const v of vehicles) if (v.team !== me.team && Math.hypot(v.x - x, v.z - z) < radius(v) + 3) hurtVehicle(v, 120); };
const baseExplode = explode;
explode = function (n) {
  const [x, , z] = n.pos; baseExplode(n);
  if (n.type === 0) for (const v of vehicles) { const d = Math.max(0, Math.hypot(v.x - x, v.z - z) - radius(v)); if (d < 4) hurtVehicle(v, 100 * (1 - d / 6)); }
};
const baseSay = say;
say = (t, d) => baseSay(gg() && /FPV/.test(t) ? MSG : t, d);
addEventListener('keydown', e => { if (e.code === 'KeyV' && gg() && phase !== 'menu') say(MSG, 2); }, true);
$('tFpv')?.addEventListener('touchstart', () => { if (gg()) say(MSG, 2); });
const baseDamage = damage;
damage = function (q, dmg, by, how, head) {
  const j = jobs.find(j => j.q === q && j.in);
  if (j) return hurtVehicle(j.v, dmg * (j.v.type === 'jeep' ? .12 : .03));
  if (q === me && driving) { hurtVehicle(driving, dmg * (driving.type === 'jeep' ? .12 : .03)); return; } // броня принимает попадания на себя
  baseDamage(q, dmg, by, how, head);
};
const baseFire = fire;
fire = function (p) {
  const cd = p.cd, yaw = p.yaw, pitch = p.pitch;
  baseFire(p);
  const gun = p.guns?.[p.slot];
  if (!gun?.id || p.cd === cd || p.cd <= 0 || (online() && p !== me)) return;
  if (p === me) { const o = eye(p), c = Math.cos(pitch), d = [-Math.sin(yaw) * c, Math.sin(pitch), -Math.cos(yaw) * c]; hitDrone(o, d, wallDist(o, d), W[gun.id][2] / 3); }
  const o = eye(p), c = Math.cos(pitch), d = [-Math.sin(yaw) * c, Math.sin(pitch), -Math.cos(yaw) * c], wall = wallDist(o, d);
  for (const v of vehicles) if (!v.dead && v !== (p === me && driving) && v.team !== p.team && rayVehicle(o, d, v) < wall) { hurtVehicle(v, W[gun.id][2] * .03); particle(...o.map((a, i) => a + d[i] * rayVehicle(o, d, v)), 0xffcc44, 4, 4, .25, .04); break; }
};
const baseStart = startRound;
startRound = function () {
  removeVehicles(); resetBots();
  const want = selectedMode !== 'aim' && (online() ? cfg.big : offBig);
  if (want !== big || bigId !== mapId) { loadMap(mapId); if (want) { big = true; scaleWorld(); } }
  baseStart();
  if (!want && mapId === CITY && !dressed) { dressCity(1); buildNav(); }
  if (big) spawnVehicles();
  if (online() && firstRound && cfg.money) { me.money = cfg.money; if (buying) shop(); }
  firstRound = false; droneAt = 25 + Math.random() * 10;
  if (!online()) for (const team of [0, 1]) {
    const bots = actors.filter(q => q.bot && q.team === team), list = vehicles.filter(v => v.team === team);
    list.slice(0, Math.min(bots.length, 1 + (Math.random() < .5))).forEach((v, n) => jobs.push({ q: bots[n], v, x: bots[n].x, y: bots[n].y, z: bots[n].z, in: false, path: null, t: 0, gun: 0 }));
  }
};
const baseExit = exitToMenu;
exitToMenu = function () { removeVehicles(); resetBots(); cfg = { big: true, veh: true }; big = false; bigId = -1; baseExit(); $('bwHint').style.display = 'none'; $('bwSight').className = ''; };
$('toMenu').onclick = () => exitToMenu();

// ======================= БОТЫ: ТЕХНИКА =======================
function route(from, to, r, h) {
  let start = null, best = 1e9;
  for (const n of NAV.values()) { const d = Math.hypot(n.x - from.x, n.z - from.z) + Math.abs(n.y - from.y) * 4; if (d < best) { best = d; start = n; } }
  if (!start) return [];
  const prev = new Map([[start, null]]), queue = [start]; let end = start; best = 1e9;
  for (let i = 0; i < queue.length; i++) {
    const n = queue[i], d = Math.hypot(n.x - to.x, n.z - to.z);
    if (d < best) { best = d; end = n; if (d < 2) break; }
    for (const m of n.to) if (!prev.has(m) && (!r || !obstacle(m.x, m.z, m.y, r, h))) { prev.set(m, n); queue.push(m); }
  }
  const path = []; for (let n = end; n; n = prev.get(n)) path.unshift(n);
  return path;
}
const hidden = q => vehicles.some(v => v.smoke2 > 0 && Math.hypot(v.x - q.x, v.z - q.z) < 5);
const enemyOf = q => actors.filter(e => e.alive && e.team !== q.team && !hidden(e)).sort((a, b) => Math.hypot(a.x - q.x, a.z - q.z) - Math.hypot(b.x - q.x, b.z - q.z));
function botCrews(dt) {
  for (const j of jobs) {
    const { q, v } = j;
    if (!q.alive || v.dead || (!j.in && v === driving)) { if (v.bot === q) { v.bot = null; v.speed = 0; if (!v.dead && !busy(v)) setSolid(v, true); } if (q.mesh && q.alive) q.mesh.visible = true; j.done = true; continue; }
    j.t -= dt; q.cd = Math.max(q.cd, .5);
    if (!j.in) {
      if (!j.path || j.t <= 0) { j.path = route(j, v); j.t = 3; }
      const n = j.path[0] || v, dx = n.x - j.x, dz = n.z - j.z, d = Math.hypot(dx, dz) || 1, f = { x: j.x, y: j.y, z: j.z, vy: 0 };
      if (d < .8) j.path.shift();
      move(f, dx / d * 5 * dt, dz / d * 5 * dt, dt); Object.assign(j, { x: f.x, y: f.y, z: f.z });
      Object.assign(q, { x: f.x, y: f.y, z: f.z, yaw: Math.atan2(-dx, -dz) });
      if (Math.hypot(v.x - q.x, v.z - q.z) < radius(v) + 1.8) { j.in = true; v.bot = q; setSolid(v, false); j.path = null; }
      continue;
    }
    if (!j.path || j.t <= 0 || !j.path.length) {
      const marks = [...Object.values(sites).flat().map(([x, z]) => ({ x, z })), { x: MAP[0].length * S / 2, z: MAP.length * S / 2 }];
      if (!j.goal || Math.hypot(j.goal.x - v.x, j.goal.z - v.z) < 7) j.goal = marks[Math.random() * marks.length | 0];
      j.path = route(v, j.goal, radius(v) * .65, heightOf(v)); j.t = 4;
    }
    const n = j.path[0];
    if (n) {
      const dx = n.x - v.x, dz = n.z - v.z, turn = Math.atan2(-dx, -dz) - v.yaw, a = Math.atan2(Math.sin(turn), Math.cos(turn));
      v.yaw += Math.max(-2 * dt, Math.min(2 * dt, a)); v.speed = Math.abs(a) > 1 ? 2 : v.type === 'jeep' ? 9 : 6;
      const nx = v.x - Math.sin(v.yaw) * v.speed * dt, nz = v.z - Math.cos(v.yaw) * v.speed * dt;
      if (!obstacle(nx, nz, v.y, radius(v) * .6, heightOf(v))) { v.x = nx; v.z = nz; } else { v.x += Math.sign(dx) * 2 * dt; v.z += Math.sign(dz) * 2 * dt; }
      v.y += (groundAt(v.x, v.z, v.y) - v.y) * Math.min(1, dt * 14);
      if (Math.hypot(dx, dz) < 1.6) j.path.shift();
    } else v.speed = 0;
    Object.assign(q, { x: v.x, y: v.y, z: v.z });
    if (v.turret) {
      const e = enemyOf(q).find(e => Math.hypot(e.x - v.x, e.z - v.z) < 45 && sees(q, e));
      v.aimYaw = e ? Math.atan2(v.x - e.x, v.z - e.z) : v.yaw; v.aimPitch = 0;
      if (e && (j.gun -= dt) <= 0) { j.gun = .3; machineGun(v, q, [e.x + (Math.random() - .5) * 1.6, e.y + 1.1, e.z + (Math.random() - .5) * 1.6]); }
    }
  }
  jobs = jobs.filter(j => !j.done);
}
// ======================= БОТЫ: FPV-ДРОНЫ =======================
function resetBots() {
  for (const j of jobs) if (j.q.mesh) j.q.mesh.visible = true;
  jobs = []; dropDrone();
}
function dropDrone() { if (!botDrone) return; scene.remove(botDrone.m); botDrone.osc?.stop(); botDrone = null; }
function botDrones(dt) {
  if (gg() || selectedMode === 'aim' || !big || !window.fpv) return;
  if (!botDrone) {
    if ((droneAt -= dt) > 0) return;
    droneAt = 25 + Math.random() * 10;
    const list = actors.filter(q => q.bot && q.alive && q.team !== me.team && !jobs.some(j => j.q === q)), q = list[Math.random() * list.length | 0];
    if (!q) return;
    const links = fpv.drone.userData; fpv.drone.userData = {}; const m = fpv.drone.clone(true); fpv.drone.userData = links;
    const led = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff2020 })); led.position.y = .18; m.add(led); m.visible = true; scene.add(m);
    botDrone = { q, m, led, x: q.x, y: q.y + 2.5, z: q.z, hp: 25, life: 18, hold: [q.x, q.z] };
    ensureAudio();
    if (AC) { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sawtooth'; o.frequency.value = 190; g.gain.value = 0; o.connect(g); g.connect(AC.destination); o.start(); botDrone.osc = o; botDrone.gain = g; }
    say('Внимание: вражеский FPV-дрон!', 2);
  }
  const d = botDrone, e = enemyOf(d.q)[0];
  d.life -= dt;
  if (d.q.alive) { [d.q.x, d.q.z] = d.hold; d.q.cd = Math.max(d.q.cd, .5); }
  if (!e || d.life <= 0) return dropDrone();
  const to = [e.x - d.x, e.y + 1.1 - d.y, e.z - d.z], len = Math.hypot(...to) || 1, dir = to.map(a => a / len);
  if (len > 4 && wallDist([d.x, d.y, d.z], dir) < Math.min(len, 4)) d.y += 7 * dt;
  else { d.x += dir[0] * 10 * dt; d.y += dir[1] * 10 * dt; d.z += dir[2] * 10 * dt; }
  d.m.position.set(d.x, d.y, d.z); d.m.rotation.y = Math.atan2(-to[0], -to[2]); d.led.visible = performance.now() % 400 < 200;
  if (d.gain) d.gain.gain.value = .12 * Math.max(0, 1 - Math.hypot(me.x - d.x, me.z - d.z) / 35);
  if (len < 1.5) {
    window.destroyAt?.(d.x, d.y, d.z, 2.5); particle(d.x, d.y, d.z, 0xffaa22, 40, 12, .7, .18); snd(55, 1.2, .8, 1, { x: d.x, z: d.z });
    for (const v of vehicles) if (v.team !== d.q.team && Math.hypot(v.x - d.x, v.z - d.z) < radius(v) + 3) hurtVehicle(v, 90);
    for (const t of actors) { const r = Math.hypot(t.x - d.x, t.z - d.z); if (t.alive && t.team !== d.q.team && r < 4) damage(t, 100 * (1 - r / 6), d.q, { name: 'FPV-дрон' }, false); }
    dropDrone();
  }
}
function hitDrone(o, d, max, dmg) {
  const b = botDrone; if (!b) return;
  const x = b.x - o[0], y = b.y - o[1], z = b.z - o[2], t = x * d[0] + y * d[1] + z * d[2];
  if (t > 0 && t < max && Math.hypot(x - d[0] * t, y - d[1] * t, z - d[2] * t) < .55 && (b.hp -= dmg) <= 0) { particle(b.x, b.y, b.z, 0xffaa22, 20, 8, .5, .1); say('Дрон сбит!', 1.5); dropDrone(); }
}

// ======================= СЕТЬ =======================
const byVeh = i => vehicles.find(v => v.id === i);
on.veh_grant = m => { const v = byVeh(m.i); if (v && !v.dead && !driving) enter(v, m.seat); };
on.veh_seats = m => { const v = byVeh(m.i); if (!v || v.dead) return; v.drv = m.drv; v.pas = m.pas; if (!m.drv) v.speed = 0; setSolid(v, !busy(v)); };
on.veh_state = m => { const v = byVeh(m.i); if (v && !v.dead) for (const k of ['x', 'y', 'z', 'yaw', 'speed', 'aimYaw', 'aimPitch']) v[k] = m[k]; };
on.veh_hp = m => { const v = byVeh(m.i); if (v) v.hp = m.hp; };
on.veh_boom = m => { const v = byVeh(m.i); if (v && !v.dead) boom(v); };
on.veh_smoke = m => { const v = byVeh(m.i); if (v) v.smoke2 = 6; };
on.veh_shot = m => { const v = byVeh(m.i); if (!v) return; const p = barrelPivot(v, v.aimYaw), d = m.at.map((a, i) => a - p[i]), t = tracers[tracerNext++ % tracers.length]; t.m.position.set(...p.map((a, i) => a + d[i] / 2)); t.m.lookAt(...m.at); t.m.scale.z = Math.hypot(...d); t.m.visible = true; t.life = .05; snd(95, .12, .28, 1, { x: v.x, z: v.z }); };
on.respawn = m => {
  const q = m.self ? me : byId(m.id); if (!q) return;
  q.alive = true; q.hp = 100; if (q.mesh) q.mesh.visible = !m.self;
  if (m.self) { const list = spawns[q.team], [x, z] = list[Math.random() * list.length | 0]; Object.assign(q, { x, z, y: 0, vx: 0, vy: 0, vz: 0 }); }
};

// ======================= НАСТРОЙКИ =======================
const bigText = v => `Размер карты: ${v ? 'БОЛЬШАЯ (×2)' : 'ОБЫЧНАЯ (×1)'}`;
const off = document.createElement('button'); off.id = 'offlineBigMap'; off.className = 'l-btn secondary'; off.textContent = bigText(offBig);
off.onclick = () => { offBig = !offBig; off.textContent = bigText(offBig); try { localStorage.setItem('saltBigMap', offBig ? '1' : '0'); } catch (e) {} };
$('playPage')?.append(off);
if ($('roomBox') && $('roomMode')) {
  for (const [v, t] of [['1v1', '1×1'], ['2v2', '2×2'], ['casual', '5×5'], ['dm', 'Бой насмерть'], ['gungame', 'Гонка вооружений']]) { const o = $('roomMode').querySelector(`option[value="${v}"]`); if (o) o.textContent = t; else $('roomMode').add(new Option(t, v)); }
  $('roomBox').insertAdjacentHTML('beforeend', `<div id="roomExtra"><button id="roomBigMap" class="l-btn secondary"></button> <button id="roomVeh" class="l-btn secondary"></button>
<label> Побед <select id="roomWins"><option>3</option><option>5</option><option selected>8</option></select></label> <label> Деньги <select id="roomMoney"><option>800</option><option>3000</option><option>10000</option></select></label></div>`);
  let room = { bigMap: true, veh: true, wins: 8, money: 800 };
  const paint = () => { $('roomBigMap').textContent = bigText(room.bigMap); $('roomVeh').textContent = `Транспорт: ${room.veh ? 'РАЗРЕШЁН' : 'ЗАПРЕЩЁН'}`; $('roomWins').value = room.wins; $('roomMoney').value = room.money; };
  const push = () => { paint(); send({ type: 'private_settings', ...room }); };
  $('roomBigMap').onclick = () => { room.bigMap = !room.bigMap; push(); };
  $('roomVeh').onclick = () => { room.veh = !room.veh; push(); };
  for (const [id, key] of [['roomWins', 'wins'], ['roomMoney', 'money']]) $(id).onchange = () => { room[key] = +$(id).value; push(); };
  const baseLobby = on.private_lobby;
  on.private_lobby = m => { baseLobby(m); $('roomMode').value = m.mode; room = { bigMap: m.bigMap, veh: m.veh, wins: m.wins, money: m.money }; paint(); for (const e of $('roomExtra').querySelectorAll('button,select')) e.disabled = !m.host; };
  paint();
}
const baseFound = on.match_found;
on.match_found = m => {
  cfg = { big: m.bigMap !== false, veh: m.veh !== false, money: m.money }; firstRound = true;
  if (m.mode === 'dm' || m.mode === 'gungame') selectedMode = m.mode; else if (selectedMode === 'dm' || selectedMode === 'gungame') selectedMode = 'bomb';
  baseFound(m);
};
})();
