// fpv-destruction.js — разрушаемые укрытия и боевой FPV-дрон. Подключается самым последним.
(() => {
'use strict';
const online = () => typeof net !== 'undefined' && !!net.match;
// в сети дрон разрешает mega-tactics.js (настройка комнаты); без него он остаётся офлайновым
const allowed = () => window.fpvAllowed ? window.fpvAllowed() : !online();
let netBoom = false; // разрушения в сети только от взрывов дрона: их получают все игроки
const std = o => new THREE.MeshStandardMaterial(o);
const rnd = (a, b) => a + Math.random() * (b - a);
const M4 = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), SC = new THREE.Vector3(), EU = new THREE.Euler();

// ======================= РАЗРУШЕНИЕ =======================
const broken = { boxes: [], instances: [], meshes: [] };
let navTimer = 0;
const fallback = { wood: std({ color: 0x9a6a39, roughness: .8 }), metal: std({ color: 0x6d7a82, metalness: .8, roughness: .4 }), stone: std({ color: 0xa9a39a, roughness: 1 }) };
const chunkGeo = new THREE.DodecahedronGeometry(.5, 0);
const plankGeo = new THREE.BoxGeometry(1, 1, 1);
const sheetGeo = new THREE.BoxGeometry(1, 1, 1, 4, 1, 1); // гнутый лист
{ const p = sheetGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + p.getX(i) * p.getX(i) * 3.2 - .2); sheetGeo.computeVertexNormals(); }

const POOL = 260, pools = new Map();
const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
function poolFor(kind, material) {
  const key = kind + material.uuid;
  let pool = pools.get(key);
  if (!pool) {
    const mesh = new THREE.InstancedMesh(kind === 'metal' ? sheetGeo : kind === 'wood' ? plankGeo : chunkGeo, material, POOL);
    for (let i = 0; i < POOL; i++) mesh.setMatrixAt(i, hidden);
    mesh.frustumCulled = false; mesh.castShadow = true; scene.add(mesh);
    pool = { mesh, items: new Array(POOL).fill(null), next: 0, dirty: true }; pools.set(key, pool);
  }
  return pool;
}
function floorUnder(x, y, z) {
  let floor = 0;
  for (let i = 0; i < boxes.length; i++) { const b = boxes[i]; if (x > b.a[0] && x < b.b[0] && z > b.a[2] && z < b.b[2] && b.b[1] <= y + .2 && b.b[1] > floor) floor = b.b[1]; }
  return floor;
}
function spawnDebris(box, origin, material) {
  const kind = box.wood ? 'wood' : box.metal ? 'metal' : 'stone', pool = poolFor(kind, material || fallback[kind]);
  const count = 12 + Math.random() * 9 | 0;
  for (let n = 0; n < count; n++) {
    const x = rnd(box.a[0], box.b[0]), y = rnd(box.a[1], box.b[1]), z = rnd(box.a[2], box.b[2]);
    const dx = x - origin.x, dy = y - origin.y, dz = z - origin.z, d = Math.max(.6, Math.hypot(dx, dy, dz)), power = rnd(7, 15) / (1 + d * .22);
    const size = kind === 'wood' ? [rnd(.5, 1.1), rnd(.06, .12), rnd(.1, .22)] : kind === 'metal' ? [rnd(.35, .8), rnd(.03, .05), rnd(.25, .6)] : [rnd(.15, .55), rnd(.12, .4), rnd(.15, .5)];
    pool.items[pool.next] = { x, y, z, vx: dx / d * power + rnd(-2, 2), vy: Math.abs(dy / d) * power * .5 + rnd(3, 9), vz: dz / d * power + rnd(-2, 2),
      ax: rnd(0, 6), ay: rnd(0, 6), az: rnd(0, 6), rx: rnd(-11, 11), ry: rnd(-11, 11), rz: rnd(-11, 11), size, life: 12, floor: 0, still: false, check: 0 };
    pool.next = (pool.next + 1) % POOL;
  }
}
function updateDebris(dt) {
  for (const pool of pools.values()) {
    let moved = pool.dirty; pool.dirty = false;
    for (let i = 0; i < POOL; i++) {
      const o = pool.items[i]; if (!o) continue;
      o.life -= dt;
      if (o.life <= 0) { pool.items[i] = null; pool.mesh.setMatrixAt(i, hidden); moved = true; continue; }
      if (!o.still) {
        o.vy -= 18 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.ax += o.rx * dt; o.ay += o.ry * dt; o.az += o.rz * dt;
        const edge = MAP.length * S - 3.1; // обломки не вылетают за стены карты
        if (o.x < 3.1 || o.x > edge) { o.x = Math.max(3.1, Math.min(edge, o.x)); o.vx *= -.4; }
        if (o.z < 3.1 || o.z > edge) { o.z = Math.max(3.1, Math.min(edge, o.z)); o.vz *= -.4; }
        if (--o.check < 0) { o.check = 6; o.floor = floorUnder(o.x, o.y, o.z); }
        const bottom = o.floor + o.size[1] * .5;
        if (o.y <= bottom) {
          o.y = bottom; o.vy = Math.abs(o.vy) * .32; o.vx *= .68; o.vz *= .68; o.rx *= .5; o.ry *= .6; o.rz *= .5;
          if (o.vy < 1.1 && o.vx * o.vx + o.vz * o.vz < .3) { o.still = true; o.ax = 0; o.az = 0; }
        }
      } else if (o.life > 1) continue;
      const fade = Math.min(1, o.life);
      M4.compose(P.set(o.x, o.y, o.z), Q.setFromEuler(EU.set(o.ax, o.ay, o.az)), SC.set(o.size[0] * fade, o.size[1] * fade, o.size[2] * fade));
      pool.mesh.setMatrixAt(i, M4); moved = true;
    }
    if (moved) pool.mesh.instanceMatrix.needsUpdate = true;
  }
}
function clearDebris() { for (const pool of pools.values()) { pool.items.fill(null); for (let i = 0; i < POOL; i++) pool.mesh.setMatrixAt(i, hidden); pool.mesh.instanceMatrix.needsUpdate = true; } }

// пятна копоти
const sootCanvas = document.createElement('canvas'); sootCanvas.width = sootCanvas.height = 128;
{ const g = sootCanvas.getContext('2d'), q = g.createRadialGradient(64, 64, 4, 64, 64, 62); q.addColorStop(0, '#000e'); q.addColorStop(.6, '#0008'); q.addColorStop(1, '#0000'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }
const sootMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sootCanvas), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
const soot = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), sootMat); m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); return m; });
let sootNext = 0;

// внешняя граница — крайние клетки карты и очень длинные блоки
function protectedBox(b) {
  const edge = MAP.length * S - S;
  return b.b[1] <= .15 || b.b[0] - b.a[0] > 25 || b.b[2] - b.a[2] > 25 || (b.a[0] + b.b[0]) / 2 < S || (b.a[2] + b.b[2]) / 2 < S || (b.a[0] + b.b[0]) / 2 > edge || (b.a[2] + b.b[2]) / 2 > edge;
}
const inside = (box, x, y, z, sx, sy, sz) =>
  x >= box.a[0] - .2 && x <= box.b[0] + .2 && y >= box.a[1] - .2 && y <= box.b[1] + .25 && z >= box.a[2] - .2 && z <= box.b[2] + .2 &&
  sx <= box.b[0] - box.a[0] + .45 && sy <= box.b[1] - box.a[1] + .45 && sz <= box.b[2] - box.a[2] + .45;
function visualParts() {
  const parts = [];
  world.traverse(obj => {
    if (obj.isInstancedMesh) {
      for (let i = 0; i < obj.count; i++) { obj.getMatrixAt(i, M4); M4.decompose(P, Q, SC); if (SC.x) parts.push({ obj, i, x: P.x, y: P.y, z: P.z, sx: SC.x, sy: SC.y, sz: SC.z }); }
    } else if (obj.isMesh && obj.visible) {
      if (!obj.geometry.boundingBox) obj.geometry.computeBoundingBox();
      obj.geometry.boundingBox.getSize(SC); obj.getWorldPosition(P);
      parts.push({ obj, i: -1, x: P.x, y: P.y, z: P.z, sx: SC.x * obj.scale.x, sy: SC.y * obj.scale.y, sz: SC.z * obj.scale.z });
    }
  });
  return parts;
}
function destroyAt(x, y, z, radius = 4.5) {
  if (online() && !netBoom) return 0;
  const origin = { x, y, z }, targets = [];
  for (let i = boxes.length - 1; i >= 0; i--) {
    const b = boxes[i];
    const dx = Math.max(b.a[0] - x, 0, x - b.b[0]), dy = Math.max(b.a[1] - y, 0, y - b.b[1]), dz = Math.max(b.a[2] - z, 0, z - b.b[2]);
    if (Math.hypot(dx, dy, dz) > radius) continue;
    if (b.glass) { if (b.mesh.visible) { b.mesh.visible = false; b.a[1] = b.b[1] = -10; } continue; } // стекло вернёт игра в новом раунде
    if (!protectedBox(b)) { targets.push(b); boxes.splice(i, 1); }
  }
  if (targets.length) {
    const gone = new Set(targets);
    for (const [key, list] of buckets) buckets.set(key, list.filter(b => !gone.has(b)));
    const parts = visualParts(), used = new Set(), dirty = new Set();
    for (const box of targets) {
      let material = null, best = 0;
      for (const part of parts) {
        if (used.has(part) || !inside(box, part.x, part.y, part.z, part.sx, part.sy, part.sz)) continue;
        used.add(part);
        const volume = part.sx * part.sy * part.sz;
        if (volume > best) { best = volume; material = part.obj.material; }
        if (part.i < 0) { part.obj.visible = false; broken.meshes.push(part.obj); }
        else { const matrix = new THREE.Matrix4(); part.obj.getMatrixAt(part.i, matrix); broken.instances.push({ obj: part.obj, i: part.i, matrix }); part.obj.setMatrixAt(part.i, hidden); dirty.add(part.obj); }
      }
      if (box.m) { box.m.visible = false; broken.meshes.push(box.m); material = material || box.m.material; }
      broken.boxes.push(box);
      spawnDebris(box, origin, material);
    }
    for (const obj of dirty) obj.instanceMatrix.needsUpdate = true;
    clearTimeout(navTimer); navTimer = setTimeout(buildNav, 80); // боты учитывают проломы
  }
  const mark = soot[sootNext++ % soot.length];
  mark.position.set(x, floorUnder(x, y, z) + .03, z); mark.scale.setScalar(radius * 1.2); mark.visible = true;
  return targets.length;
}
function forgetBroken() { broken.boxes.length = broken.instances.length = broken.meshes.length = 0; clearTimeout(navTimer); clearDebris(); soot.forEach(m => m.visible = false); }
function restoreWorld() {
  const had = broken.boxes.length;
  for (const b of broken.boxes) {
    boxes.push(b);
    for (let c = (b.a[0] - .35) / S | 0; c <= ((b.b[0] + .35) / S | 0); c++) for (let r = (b.a[2] - .35) / S | 0; r <= ((b.b[2] + .35) / S | 0); r++) { const k = c * 100 + r; (buckets.get(k) || buckets.set(k, []).get(k)).push(b); }
  }
  for (const it of broken.instances) { it.obj.setMatrixAt(it.i, it.matrix); it.obj.instanceMatrix.needsUpdate = true; }
  for (const m of broken.meshes) m.visible = true;
  forgetBroken();
  if (had) buildNav();
}

// ======================= FPV-ДРОН =======================
const freeMode = () => selectedMode === 'dm' || selectedMode === 'gungame';
let fly = null, owned = false, readyAt = 0;

function buildDrone() {
  const g = new THREE.Group(), carbon = std({ color: 0x15181c, metalness: .5, roughness: .45 }), steel = std({ color: 0x7c8790, metalness: .85, roughness: .3 });
  const olive = std({ color: 0x55602f, roughness: .7 }), prop = std({ color: 0xbfe9ff, transparent: true, opacity: .45 });
  const add = (geo, mat, x, y, z, parent = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
  for (const angle of [Math.PI / 4, -Math.PI / 4]) add(new THREE.BoxGeometry(.62, .025, .05), carbon, 0, 0, 0).rotation.y = angle;
  add(new THREE.BoxGeometry(.14, .07, .24), carbon, 0, .03, 0); add(new THREE.BoxGeometry(.11, .045, .17), steel, 0, .085, .01);
  g.userData.props = [];
  for (const [x, z] of [[-.22, -.22], [.22, -.22], [-.22, .22], [.22, .22]]) {
    add(new THREE.CylinderGeometry(.033, .038, .06, 12), steel, x, .035, z);
    const rotor = new THREE.Group(); rotor.position.set(x, .075, z); g.add(rotor); g.userData.props.push(rotor);
    add(new THREE.BoxGeometry(.25, .006, .028), prop, 0, 0, 0, rotor); add(new THREE.CylinderGeometry(.012, .012, .016, 8), carbon, 0, 0, 0, rotor);
    add(new THREE.TorusGeometry(.135, .006, 6, 28), carbon, x, .07, z).rotation.x = Math.PI / 2;
  }
  add(new THREE.BoxGeometry(.075, .06, .06), carbon, 0, .02, -.14);
  add(new THREE.CylinderGeometry(.022, .026, .035, 16), std({ color: 0x3f8fe0, metalness: .9, roughness: .05 }), 0, .02, -.18).rotation.x = Math.PI / 2;
  const charge = add(new THREE.CylinderGeometry(.045, .045, .2, 14), olive, 0, -.075, 0); charge.rotation.x = Math.PI / 2;
  add(new THREE.ConeGeometry(.045, .075, 14), steel, 0, -.075, -.137).rotation.x = -Math.PI / 2;
  for (const z of [-.05, .05]) add(new THREE.TorusGeometry(.049, .006, 6, 18), steel, 0, -.075, z);
  add(new THREE.CylinderGeometry(.004, .004, .14, 6), carbon, .04, .15, .09).rotation.x = -.4;
  g.userData.led = add(new THREE.SphereGeometry(.016, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff1a1a }), 0, .12, .09);
  g.visible = false; scene.add(g); return g;
}
const drone = buildDrone();
const remote = new THREE.Group(); // пульт в руках бойца
{ const body = std({ color: 0x1b2024, roughness: .6 });
  remote.add(new THREE.Mesh(new THREE.BoxGeometry(.34, .2, .07), body));
  for (const x of [-.09, .09]) { const stick = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .07, 8), body); stick.position.set(x, .12, 0); remote.add(stick); }
  remote.position.set(0, 1.12, -.52); remote.visible = false; me.mesh.add(remote); }

document.head.insertAdjacentHTML('beforeend', `<style>
#fpvHud{display:none;position:fixed;inset:0;z-index:12;pointer-events:none;color:#c9ffd9;font:bold 14px monospace;text-shadow:0 0 4px #000;background:radial-gradient(ellipse,transparent 55%,#000b 100%)}
#fpvHud canvas{position:absolute;inset:0;width:100%;height:100%;opacity:.07;image-rendering:pixelated}
#fpvHud .frame{position:absolute;left:50%;top:50%;width:min(46vmin,320px);height:min(30vmin,210px);transform:translate(-50%,-50%);border:2px solid #c9ffd966;clip-path:polygon(0 0,22% 0,22% 8px,78% 8px,78% 0,100% 0,100% 100%,78% 100%,78% calc(100% - 8px),22% calc(100% - 8px),22% 100%,0 100%)}
#fpvHud .cross{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:28px}
#fpvStats{position:absolute;left:6%;top:42%;white-space:pre;line-height:1.7}#fpvHint{position:absolute;bottom:9%;width:100%;text-align:center}
body.fpv-on #crosshair-container,body.fpv-on #gun,body.fpv-on #pickHint{visibility:hidden}
#buyDrone{display:block;margin:10px 0 0;width:100%}#tFpv{right:308px;bottom:10px}</style>`);
document.body.insertAdjacentHTML('beforeend', '<div id="fpvHud"><canvas width="128" height="72"></canvas><div class="frame"></div><div class="cross">+</div><div id="fpvStats"></div><div id="fpvHint">[ЛКМ] ПОДРЫВ · [V] ВЫХОД · SPACE/C — высота</div></div>');
const noiseCtx = $('fpvHud').querySelector('canvas').getContext('2d'), noiseData = noiseCtx.createImageData(128, 72);
let glitchUntil = 0, noiseFrame = 0;
function drawNoise() {
  const d = noiseData.data;
  for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
  noiseCtx.putImageData(noiseData, 0, 0);
}

let buzz = null;
function startBuzz() {
  ensureAudio(); if (!AC) return;
  const gain = AC.createGain(), filter = AC.createBiquadFilter(), a = AC.createOscillator(), b = AC.createOscillator();
  gain.gain.value = .07; filter.type = 'lowpass'; filter.frequency.value = 1400; a.type = 'sawtooth'; b.type = 'square';
  a.connect(filter); b.connect(filter); filter.connect(gain); gain.connect(AC.destination); a.start(); b.start();
  buzz = { a, b, gain };
}
function stopBuzz() { if (!buzz) return; buzz.a.stop(); buzz.b.stop(); buzz.gain.disconnect(); buzz = null; }

const droneFree = (x, y, z) => y > .15 && y < 30 && x > 3.2 && z > 3.2 && x < MAP.length * S - 3.2 && z < MAP.length * S - 3.2 &&
  !boxes.some(b => x + .2 > b.a[0] && x - .2 < b.b[0] && y + .15 > b.a[1] && y - .15 < b.b[1] && z + .2 > b.a[2] && z - .2 < b.b[2]);

function launch() {
  if (!allowed() && me.alive && phase === 'live') return say('В этой комнате FPV-дроны запрещены', 2);
  if (fly || !me.alive || phase !== 'live' || buying || pauseOpen || selectedMode === 'aim') return;
  if (freeMode()) { if (T < readyAt) return say(`Дрон перезаряжается: ${Math.ceil(readyAt - T)} с`, 1.5); }
  else if (!owned) return say('Купите FPV-дрон в меню закупки (B)', 2);
  const o = eye(me), dx = -Math.sin(me.yaw), dz = -Math.cos(me.yaw);
  let start = [o[0] + dx * 1.1, o[1] + .25, o[2] + dz * 1.1];
  if (!droneFree(...start)) start = [o[0], o[1] + .6, o[2]];
  if (!droneFree(...start)) return say('Здесь не взлететь: отойдите от стены', 2);
  owned = false; readyAt = T + 20;
  fly = { x: start[0], y: start[1], z: start[2], vx: 0, vy: 0, vz: 0, yaw: me.yaw, pitch: 0, roll: 0, lookYaw: me.yaw, lookPitch: me.pitch, battery: 15, hp: 25, age: 0, think: .5 };
  down = false; zoom = 0; document.body.classList.add('fpv-on'); $('fpvHud').style.display = 'block';
  drone.visible = true; remote.visible = true; scene.add(me.mesh); startBuzz();
}
function endFlight(glitch) {
  if (!fly) return;
  me.yaw = fly.lookYaw; me.pitch = fly.lookPitch; fly = null;
  drone.visible = false; remote.visible = false; scene.remove(me.mesh); stopBuzz(); down = false;
  readyAt = Math.max(readyAt, T + 20);
  document.body.classList.remove('fpv-on');
  if (glitch) { glitchUntil = performance.now() + 700; $('fpvStats').textContent = 'СИГНАЛ ПОТЕРЯН'; } else $('fpvHud').style.display = 'none';
}
function detonate() {
  if (!fly) return;
  const x = fly.x, y = fly.y, z = fly.z;
  endFlight(false);
  for (const q of actors) {
    if (!q.alive || q.team === me.team) continue;
    const dx = q.x - x, dy = q.y + 1 - y, dz = q.z - z, d = Math.hypot(dx, dy, dz);
    if (d < 5 && (d < 1 || wallDist([x, y, z], [dx / d, dy / d, dz / d]) >= d - .4)) damage(q, 150 * (1 - d / 6.5), me, { name: 'FPV-дрон', reward: 300 }, false);
  }
  netBoom = true; const destroyed = destroyAt(x, y, z, 4.5); netBoom = false;
  window.fpvOnBoom?.(x, y, z, destroyed);
  particle(x, y, z, 0xffaa22, 45, 14, .7, .18); particle(x, y, z, 0x444444, 25, 6, 1.4, .3);
  snd(55, 1.4, .8, 1, { x, z });
}
function damageDrone(amount) {
  if (!fly) return;
  fly.hp -= amount; glitchUntil = performance.now() + 180;
  particle(fly.x, fly.y, fly.z, 0xffdd66, 6, 3, .3, .04);
  if (fly.hp <= 0) { particle(fly.x, fly.y, fly.z, 0xff7722, 25, 8, .6, .1); snd(120, .5, .5, 1, { x: fly.x, z: fly.z }); endFlight(true); say('Дрон сбит', 2); }
}
// противники замечают дрон и стреляют по нему
function enemyFire() {
  for (const p of actors) {
    if (!fly) return;
    if (p === me || !p.bot || !p.alive || p.team === me.team || p.blind > 0) continue;
    const o = eye(p), dx = fly.x - o[0], dy = fly.y - o[1], dz = fly.z - o[2], d = Math.hypot(dx, dy, dz), gun = p.guns?.[p.slot];
    if (d > 32 || !gun || !gun.id || wallDist(o, [dx / d, dy / d, dz / d]) < d || Math.random() > .45) continue;
    p.yaw = Math.atan2(-dx, -dz); p.pitch = Math.atan2(dy, Math.hypot(dx, dz));
    const before = p.cd; fire(p);
    if (p.cd !== before && Math.random() < .55 / (1 + d / 25)) damageDrone(10);
  }
}
function fpvStep(dt) {
  const f = fly;
  // мышь и свайпы по-прежнему меняют me.yaw/pitch: переносим поворот на дрон
  f.yaw += me.yaw - f.lookYaw; f.pitch = Math.max(-1.3, Math.min(1.3, f.pitch + me.pitch - f.lookPitch)); me.yaw = f.lookYaw; me.pitch = f.lookPitch;
  const forward = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) + (typeof joy !== 'undefined' ? joy.y : 0);
  const side = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + (typeof joy !== 'undefined' ? joy.x : 0);
  const lift = (keys.Space ? 1 : 0) - (keys.KeyC || keys.ControlLeft ? 1 : 0);
  const sy = Math.sin(f.yaw), cy = Math.cos(f.yaw), cp = Math.cos(f.pitch), speed = 11, k = 1 - Math.exp(-4 * dt);
  f.vx += ((-sy * cp * forward + cy * side) * speed - f.vx) * k;
  f.vy += ((Math.sin(f.pitch) * forward + lift * .7) * speed - f.vy) * k;
  f.vz += ((-cy * cp * forward - sy * side) * speed - f.vz) * k;
  f.roll += (-side * .22 - f.roll) * k;
  f.age += dt; f.battery -= dt;
  if (f.battery <= 0) return detonate();
  const steps = Math.ceil(Math.hypot(f.vx, f.vy, f.vz) * dt / .15) || 1;
  for (let i = 0; i < steps; i++) {
    const nx = f.x + f.vx * dt / steps, ny = f.y + f.vy * dt / steps, nz = f.z + f.vz * dt / steps;
    if (!droneFree(nx, ny, nz)) { if (f.age > .5) return detonate(); f.vx = f.vy = f.vz = 0; break; }
    f.x = nx; f.y = ny; f.z = nz;
    for (const q of actors) if (q.alive && q.team !== me.team && Math.hypot(q.x - f.x, q.z - f.z) < .6 && f.y > q.y && f.y < q.y + 2) return detonate();
  }
  f.think -= dt; if (f.think <= 0) { f.think = .35; enemyFire(); }
}

// ----- перехват функций игры -----
const HELD = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'KeyC', 'ControlLeft', 'KeyE'];
const baseUpdate = update;
update = function (dt) {
  if (!fly) { baseUpdate(dt); updateDebris(dt); return; }
  // боец сидит на месте: на время обновления убираем его клавиши движения
  const saved = {}; for (const code of HELD) { saved[code] = keys[code]; delete keys[code]; }
  keys.KeyC = true; down = false; me.vx = 0; me.vz = 0;
  let jx = 0, jy = 0; if (typeof joy !== 'undefined') { jx = joy.x; jy = joy.y; joy.x = joy.y = 0; }
  try { baseUpdate(dt); }
  finally { delete keys.KeyC; for (const code of HELD) if (saved[code]) keys[code] = saved[code]; if (typeof joy !== 'undefined') { joy.x = jx; joy.y = jy; } }
  updateDebris(dt);
  if (!fly) return;
  if (!me.alive || phase !== 'live') return endFlight(!me.alive);
  fpvStep(dt);
};
const baseDraw = draw;
draw = function () {
  baseDraw();
  const now = performance.now();
  if (!fly) {
    if (glitchUntil) { if (now < glitchUntil && phase !== 'menu') { $('fpvHud').querySelector('canvas').style.opacity = .7; drawNoise(); } else { glitchUntil = 0; $('fpvHud').style.display = 'none'; } }
    return;
  }
  const f = fly, sy = Math.sin(f.yaw), cy = Math.cos(f.yaw), cp = Math.cos(f.pitch), speed = Math.hypot(f.vx, f.vy, f.vz);
  drone.position.set(f.x, f.y, f.z); drone.rotation.set(f.pitch * .3, f.yaw, f.roll, 'YXZ');
  drone.userData.props.forEach((p, i) => p.rotation.y = now * .06 * (i % 2 ? -1 : 1));
  drone.userData.led.visible = now % 500 < 250;
  cam.position.set(f.x - sy * cp * .24, f.y + Math.sin(f.pitch) * .24 + .03, f.z - cy * cp * .24);
  cam.rotation.set(f.pitch, f.yaw, f.roll);
  if (cam.fov !== 95) { cam.fov = 95; cam.updateProjectionMatrix(); }
  vm.visible = false; $('flash').style.opacity = me.blind > 0 ? Math.min(1, me.blind / 1.5) : 0;
  $('fpvStats').textContent = `ALT ${f.y.toFixed(1)} м\nSPD ${(speed * 3.6).toFixed(0)} км/ч\nBAT ${Math.max(0, f.battery).toFixed(1)} сек\nHP  ${Math.max(0, f.hp)}`;
  $('fpvHud').querySelector('canvas').style.opacity = now < glitchUntil ? .45 : .07;
  if (++noiseFrame % 3 === 0) drawNoise();
  if (buzz) { const pitch = 160 + speed * 17 + Math.sin(now / 40) * 6; buzz.a.frequency.value = pitch; buzz.b.frequency.value = pitch * 1.52; buzz.gain.gain.value = .05 + Math.min(.05, speed * .004); }
};
const baseExplode = explode;
explode = function (n) { const [x, y, z] = n.pos; baseExplode(n); if (n.type === 0) destroyAt(x, y, z, 4.5); };
const baseDamage = damage;
damage = function (q, dmg, by, how, head) { const alive = q.alive; baseDamage(q, dmg, by, how, head); if (q === me && alive && !me.alive) { owned = false; if (fly) endFlight(true); } };
const baseStart = startRound;
startRound = function () { endFlight(false); restoreWorld(); if (round === 0) owned = false; readyAt = 0; baseStart(); };
const baseLoad = loadMap;
loadMap = function (i) { endFlight(false); forgetBroken(); baseLoad(i); };
const baseExit = exitToMenu;
exitToMenu = function () { endFlight(false); restoreWorld(); owned = false; baseExit(); $('fpvHud').style.display = 'none'; };
$('toMenu').onclick = () => exitToMenu();

const baseShop = shop;
shop = function () {
  baseShop();
  if (!allowed()) return;
  const b = document.createElement('button'); b.id = 'buyDrone';
  b.textContent = freeMode() ? 'FPV-дрон: бесплатно, клавиша V' : owned ? 'FPV-дрон куплен · клавиша V' : 'FPV-дрон (800 CR)';
  b.disabled = freeMode() || owned || me.money < 800;
  b.onclick = () => { if (owned || me.money < 800) return; me.money -= 800; owned = true; shop(); uiTone(800, .1); };
  $('buy').append(b);
};

const toggle = () => { if (fly) { endFlight(false); say('Дрон потерян', 1.5); } else launch(); };
addEventListener('keydown', e => {
  if (phase === 'menu') return;
  if (e.code === 'KeyV' && !e.repeat) { e.preventDefault(); toggle(); }
  else if (fly && /^(Digit\d|KeyR|KeyB|KeyF|KeyG|KeyT)$/.test(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);
// ЛКМ в полёте подрывает дрон и не доходит до стрельбы
addEventListener('mousedown', e => { if (!fly || pauseOpen || document.pointerLockElement !== cv) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.button === 0) detonate(); }, true);
if ($('mobileHud')) {
  const b = document.createElement('button'); b.className = 'tb'; b.id = 'tFpv'; b.textContent = 'FPV';
  b.addEventListener('touchstart', e => { e.preventDefault(); toggle(); }, { passive: false });
  $('mobileHud').append(b);
}
window.destroyAt = destroyAt;
window.fpv = { drone, get fly() { return fly; }, detonate, endFlight, damageDrone,
  netExplosion(x, y, z) { netBoom = true; destroyAt(x, y, z, 4.5); netBoom = false; particle(x, y, z, 0xffaa22, 45, 14, .7, .18); snd(55, 1.4, .8, 1, { x, z }); } };
})();
