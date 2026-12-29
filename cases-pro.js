// cases-pro.js — редкости, скины, кейсы, превью и осмотр на стенде. Подключается самым последним.
(() => {
'use strict';
const R6 = [
  { id: 'common', name: 'ОБЫЧНЫЙ', color: '#9aa8b2', weight: 50, value: 80 },
  { id: 'uncommon', name: 'НЕОБЫЧНЫЙ', color: '#4b9cff', weight: 30, value: 170 },
  { id: 'rare', name: 'РЕДКИЙ', color: '#a855f7', weight: 14, value: 380 },
  { id: 'epic', name: 'ЭПИЧЕСКИЙ', color: '#ec4899', weight: 5, value: 850 },
  { id: 'legendary', name: 'ЛЕГЕНДАРНЫЙ', color: '#ef4444', weight: .9, value: 2100 },
  { id: 'mythic', name: 'МИФИЧЕСКИЙ', color: '#fbbf24', weight: .1, value: 5500 }
];
RARITIES.length = 0; RARITIES.push(...R6);
const rarityById = id => R6.find(r => r.id === id);
const OLD = { blue: 'common', purple: 'uncommon', pink: 'rare', red: 'epic', gold: 'legendary' };

SKINS.length = 5;
SKINS.push(['Ледяной крио', '#cfefff', '#2a7fc4', .6, .22], ['Багровый дракон', '#5a0a10', '#ff5a36', .5, .3], ['Токсичный яд', '#10200c', '#8dff2e', .3, .4],
  ['Дамасская сталь', '#6f767d', '#d7dde2', .95, .25], ['Соляная плазма', '#fdf3ff', '#ff6ad5', .55, .2], ['Киберпанк', '#160b33', '#ffe600', .5, .3], ['Звёздная бездна', '#070a24', '#8a6bff', .75, .18]);

// узор скина в квадрате 1024×1024: один и тот же для 3D-текстуры и превью
function paint(g, n) {
  const [, a, b] = SKINS[n] || SKINS[0];
  let seed = 97 + n * 131; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const poly = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); };
  const curve = (c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); let x = r() * 1024, y = r() * 1024; g.moveTo(x, y); for (let i = 0; i < 4; i++) { g.bezierCurveTo(x + r() * 200 - 100, y + r() * 200 - 100, x + r() * 260 - 130, y + r() * 260 - 130, x += r() * 320 - 160, y += r() * 200 - 100); } g.stroke(); };
  g.fillStyle = a; g.fillRect(0, 0, 1024, 1024); g.fillStyle = b;
  if (n === 0) for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { if ((x + y) % 2) g.fillRect(x * 32, y * 32, 30, 14); else g.fillRect(x * 32, y * 32, 14, 30); }
  else if (n === 1) { for (let i = -6; i < 12; i++) poly([[i * 160, 0], [i * 160 + 60, 0], [i * 160 + 460, 1024], [i * 160 + 400, 1024]], i % 2 ? b : '#14181c'); }
  else if (n === 2) { for (let i = 0; i < 900; i++) { g.fillStyle = i % 3 ? b : '#a8761a'; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 4 + r() * 16, 2 + r() * 6, r() * 3, 0, 7); g.fill(); } }
  else if (n === 3) { for (let i = 0; i < 240; i++) { g.fillStyle = [b, '#8f8a5a', '#4a3f26'][i % 3]; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 30 + r() * 90, 16 + r() * 46, r() * 3, 0, 7); g.fill(); } }
  else if (n === 4) { const l = g.createLinearGradient(0, 0, 1024, 1024); l.addColorStop(0, a); l.addColorStop(.5, '#d046c8'); l.addColorStop(1, b); g.fillStyle = l; g.fillRect(0, 0, 1024, 1024); }
  else if (n === 5) { for (let i = 0; i < 170; i++) { const x = r() * 1024, y = r() * 1024, s = 30 + r() * 110; poly([[x, y - s], [x + s * .3, y], [x, y + s * .5], [x - s * .35, y]], i % 3 ? b + 'aa' : '#ffffffaa'); } }
  else if (n === 6) { for (let y = 0; y < 1060; y += 56) for (let x = 0; x < 1060; x += 64) { g.strokeStyle = r() > .55 ? b : '#2a0306'; g.lineWidth = 9; g.beginPath(); g.arc(x + (y / 56 % 2) * 32, y, 34, 0, Math.PI); g.stroke(); } for (let i = 0; i < 16; i++) curve('#ffb13a', 12); }
  else if (n === 7) { for (let i = 0; i < 60; i++) { const x = r() * 1024, y = r() * 1024, s = 12 + r() * 60; g.fillStyle = b; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.fillRect(x - s * .15, y, s * .3, s * (1.5 + r() * 3)); } }
  else if (n === 8) { for (let i = 0; i < 130; i++) curve(i % 2 ? b : '#3c4248', 3 + r() * 9); }
  else if (n === 9) { for (let i = 0; i < 110; i++) { const x = r() * 1024, y = r() * 1024, s = 30 + r() * 100, q = g.createRadialGradient(x, y, 0, x, y, s); q.addColorStop(0, i % 3 ? b : '#59d8ff'); q.addColorStop(1, '#ffffff00'); g.fillStyle = q; g.fillRect(x - s, y - s, s * 2, s * 2); } }
  else if (n === 10) { g.lineWidth = 9; for (let i = 0; i < 90; i++) { let x = r() * 1024, y = r() * 1024; g.strokeStyle = i % 3 ? '#00e5ff' : b; g.beginPath(); g.moveTo(x, y); g.lineTo(x += r() * 180, y); g.lineTo(x += 60, y += 60); g.lineTo(x + r() * 140, y); g.stroke(); g.fillStyle = g.strokeStyle; g.fillRect(x - 9, y - 9, 18, 18); } }
  else { for (let i = 0; i < 14; i++) { const x = r() * 1024, y = r() * 1024, q = g.createRadialGradient(x, y, 0, x, y, 260); q.addColorStop(0, i % 2 ? '#8a6bffaa' : '#1fb6ff88'); q.addColorStop(1, '#00000000'); g.fillStyle = q; g.fillRect(0, 0, 1024, 1024); } g.fillStyle = '#fff'; for (let i = 0; i < 700; i++) g.fillRect(r() * 1024, r() * 1024, 2 + r() * 5, 2 + r() * 5); }
  for (let i = 0; i < 500; i++) { g.fillStyle = i % 2 ? '#ffffff26' : '#00000033'; g.fillRect(r() * 1024, r() * 1024, 6 + r() * 40, 1.5); }
}
const newCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

for (const k of Object.keys(skinCache)) delete skinCache[k];
skinMat = function (weaponId) {
  const chosen = weaponId != null && equippedByWeapon[weaponId] != null ? equippedByWeapon[weaponId] : skin;
  const n = SKINS[chosen] ? chosen : 0, [, , , metalness, roughness] = SKINS[n];
  if (!skinCache[n]) {
    const c = newCanvas(1024, 1024); paint(c.getContext('2d'), n);
    const map = new THREE.CanvasTexture(c); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(3, 3);
    skinCache[n] = [map, map];
  }
  const [map, bump] = skinCache[n];
  return new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: .003, metalness: Math.min(.7, metalness), roughness: Math.max(.25, roughness), emissive: n === 2 ? 0x332200 : 0 });
};

// силуэты в поле 200×100, ствол смотрит вправо: s — скин, d — сталь, w — дерево, k — отверстие-кольцо
const P = (m, str) => ({ m, pts: str.split(' ').map(p => p.split(',').map(Number)) });
const C = (m, x, y, r, inner = 0) => ({ m, circle: [x, y, r, inner] });
const SHAPES = [
  [C('d', 38, 72, 15, 8), P('d', '46,62 58,52 92,44 100,56 66,70 54,82'), P('s', '90,43 118,34 146,36 170,50 186,82 160,62 140,54 112,54 99,58'), P('d', '118,36 146,39 168,52 144,45 118,43')],
  [P('s', '48,30 160,30 160,45 154,48 48,48'), P('d', '52,48 146,48 144,56 98,56 94,64 76,64'), P('d', '52,48 80,48 68,90 42,88'), P('d', '46,30 40,22 52,26'), P('d', '150,30 154,24 158,30'), P('d', '160,34 170,34 170,42 160,42')],
  [P('s', '36,24 178,24 184,38 178,48 36,48'), P('d', '42,48 166,48 162,58 100,58 96,68 72,68'), P('d', '42,48 76,48 64,94 32,91'), P('d', '34,26 24,16 42,20'), P('d', '54,24 60,18 66,24'), P('d', '170,24 176,17 180,24'), P('s', '110,48 150,48 148,54 112,54')],
  [P('s', '54,36 138,36 138,56 54,56'), P('d', '138,40 188,40 188,52 138,52'), P('d', '14,38 54,40 54,45 20,45 20,68 14,68'), P('d', '20,62 56,52 56,56 22,68'), P('d', '66,56 84,56 76,84 60,82'), P('s', '96,56 112,56 116,96 100,96'), C('d', 92, 24, 11, 6), P('d', '84,33 100,33 100,36 84,36')],
  [P('w', '8,46 56,38 60,56 40,58 14,74 8,72'), P('s', '56,36 108,36 108,58 56,58'), P('d', '108,38 194,38 194,45 108,45'), P('d', '108,49 176,49 176,55 108,55'), P('w', '122,47 162,47 160,62 124,62'), P('d', '74,58 88,58 90,70 78,70'), P('d', '112,32 186,33 186,35 112,35')],
  [P('w', '6,42 56,40 56,56 42,56 10,70 6,68'), P('s', '56,38 122,38 122,56 56,56'), P('d', '64,32 108,32 116,38 62,38'), P('w', '122,40 156,42 156,56 122,56'), P('d', '122,34 156,35 156,40 122,40'), P('d', '156,42 186,43 186,49 156,49'), P('d', '186,40 198,40 198,52 186,52'), P('d', '170,43 172,30 177,30 178,43'), P('d', '66,56 82,56 74,84 60,82'), P('d', '94,56 112,56 118,74 132,92 116,97 102,80')],
  [P('s', '6,44 40,40 58,46 122,46 150,50 150,58 96,62 70,60 54,84 40,82 46,64 8,72'), P('d', '150,49 190,50 190,56 150,56'), P('d', '184,46 199,46 199,60 184,60'), P('d', '60,26 72,22 78,28 118,28 128,20 138,20 138,40 128,40 118,35 78,35 72,40 60,36'), P('d', '78,35 84,35 84,46 78,46'), P('d', '108,35 114,35 114,46 108,46'), P('d', '98,62 116,62 114,76 100,76'), P('d', '136,58 141,58 124,86 119,84'), P('d', '144,58 149,58 136,88 131,86')]
];
function trace(g, s) {
  g.beginPath();
  if (s.circle) { const [x, y, r, inner] = s.circle; g.arc(x, y, r, 0, 7); if (inner) g.arc(x, y, inner, 0, 7, true); }
  else { s.pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); }
}
const previews = new Map(), patterns = new Map();
const patternCanvas = n => { if (!patterns.has(n)) { const c = newCanvas(512, 512), g = c.getContext('2d'); g.scale(.5, .5); paint(g, n); patterns.set(n, c); } return patterns.get(n); };
function weaponPreviewDataURL(weaponId, skinIndex) {
  const id = SHAPES[weaponId] ? weaponId : 1, n = SKINS[skinIndex] ? skinIndex : 0, key = id + '_' + n;
  if (previews.has(key)) return previews.get(key);
  const c = newCanvas(400, 200), g = c.getContext('2d'), tex = patternCanvas(n);
  g.scale(2, 2); g.shadowColor = '#000a'; g.shadowBlur = 8; g.shadowOffsetY = 5;
  for (const s of SHAPES[id]) {
    trace(g, s); g.fillStyle = s.m === 'w' ? '#8a4f22' : '#2b343b'; g.fill(); g.shadowColor = 'transparent';
    if (s.m === 's') { g.save(); trace(g, s); g.clip(); g.drawImage(tex, 0, 0, 200, 200); g.restore(); }
    g.save(); trace(g, s); g.clip(); const l = g.createLinearGradient(0, 18, 40, 80); l.addColorStop(0, '#ffffff66'); l.addColorStop(.35, '#ffffff00'); l.addColorStop(.55, '#ffffff38'); l.addColorStop(1, '#00000066'); g.fillStyle = l; g.fillRect(0, 0, 200, 100); g.restore();
    trace(g, s); g.strokeStyle = '#05080a'; g.lineWidth = 1; g.stroke();
  }
  const url = c.toDataURL(); previews.set(key, url); return url;
}

// 42 скина: по шесть редкостей на каждое из семи оружий
const NAMES = [
  ['Учебный', 'Речная галька', 'Полярный коготь', 'Кислотный укус', 'Алый серп', 'Звёздный жнец'],
  ['Пыльный след', 'Солевой налёт', 'Иней', 'Яд кобры', 'Неоновый шок', 'Плазменный приговор'],
  ['Чёрный протокол', 'Старая гравировка', 'Дамаск', 'Розовая плазма', 'Золотой рубеж', 'Коронный дракон'],
  ['Городской шум', 'Полевой камуфляж', 'Лазурный разряд', 'Токсин', 'Киберрой', 'Туманность'],
  ['Сухой песок', 'Лесная засада', 'Мороз', 'Ржавый закат', 'Пасть дракона', 'Сверхновая'],
  ['Песчаный патруль', 'Карбоновый след', 'Северное сияние', 'Ночной город', 'Красный дракон', 'Бездна'],
  ['Дальний дозор', 'Снежный наст', 'Клинок льда', 'Плазменный луч', 'Золотая буря', 'Соляной шторм']
];
const INDEX = [[0, 3, 5, 7, 6, 11], [3, 0, 5, 7, 1, 9], [0, 8, 8, 9, 2, 6], [0, 3, 4, 7, 10, 11], [3, 3, 5, 4, 6, 9], [3, 0, 4, 10, 6, 11], [3, 8, 5, 9, 2, 9]];
const ALL_SKINS = NAMES.flatMap((row, w) => row.map((name, r) => ({ name, weaponId: w, skin: INDEX[w][r], rarity: R6[r].id })));
const caseIndex = id => Math.max(0, CASES.findIndex(c => c.id === id));
const contents = id => ALL_SKINS.filter(s => (s.weaponId + R6.findIndex(r => r.id === s.rarity) + caseIndex(id)) % 4 !== 0);
const roll = () => { const n = Math.random() * 100; let sum = 0; for (const r of R6) { sum += r.weight; if (n < sum) return r; } return R6[0]; };
const pick = (caseId, rarity) => { const pool = contents(caseId).filter(s => s.rarity === rarity.id); return pool[Math.random() * pool.length | 0]; };
const WEARS = ['Прямо с завода', 'Немного поношенное', 'После полевых', 'Поношенное', 'Закалённое в боях'];

rarityForRoll = roll;
chooseSkin = (caseId, rarity) => { const s = pick(caseId, rarity); return [s.name, s.skin, s.weaponId]; };
createDrop = function (caseId, forcedRarity) {
  const rarity = forcedRarity ? rarityById(forcedRarity.id || forcedRarity) || roll() : roll(), s = pick(caseId, rarity);
  return { id: 'drop_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8), name: s.name, skin: s.skin, weapon: W[s.weaponId][0], weaponId: s.weaponId,
    rarity: rarity.id, rarityName: rarity.name, rarityColor: rarity.color, wear: WEARS[Math.random() * WEARS.length | 0], statTrak: Math.random() < .12 ? 1 + (Math.random() * 80 | 0) : 0,
    created: Date.now(), sell: Math.max(35, Math.round(rarity.value * (.8 + Math.random() * .4))) };
};
// предметы из прежней системы переводятся в новые редкости
function migrate() {
  for (const item of profile.inventory) if (OLD[item.rarity]) { const r = rarityById(OLD[item.rarity]); item.rarity = r.id; item.rarityName = r.name; item.rarityColor = r.color; }
}

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const button = (text, cls, action) => { const b = el('button', cls, text); b.onclick = action; return b; };
const image = (weaponId, skinIndex, action) => { const i = el('img', 'cp-art'); i.src = weaponPreviewDataURL(weaponId, skinIndex); i.alt = W[weaponId]?.[0] || ''; if (action) i.onclick = action; return i; };

function caseArt(i) {
  const [main, dark, light] = [['#c9d4da', '#56666f', '#ffffff'], ['#d9871c', '#5a3005', '#ffd27a'], ['#1f8fb5', '#082f45', '#8ae6ff'], ['#59623a', '#1d210f', '#d4c25a']][i % 4];
  const c = newCanvas(320, 190), g = c.getContext('2d');
  const quad = (pts, fill) => { g.beginPath(); pts.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = '#05080a'; g.lineWidth = 3; g.stroke(); };
  const l = g.createLinearGradient(0, 40, 0, 180); l.addColorStop(0, main); l.addColorStop(1, dark);
  quad([[40, 70], [68, 34], [286, 34], [262, 70]], light); quad([[262, 70], [286, 34], [286, 132], [262, 172]], dark); quad([[40, 70], [262, 70], [262, 172], [40, 172]], l);
  g.fillStyle = dark; g.fillRect(42, 94, 218, 9);
  for (const x of [56, 228]) { g.fillStyle = '#1a2026'; g.fillRect(x, 70, 18, 102); g.fillStyle = light; for (const y of [80, 120, 160]) { g.beginPath(); g.arc(x + 9, y, 4, 0, 7); g.fill(); } }
  for (const x of [98, 188]) { g.fillStyle = '#c9a13b'; g.fillRect(x, 86, 26, 30); g.fillStyle = '#2a2108'; g.beginPath(); g.arc(x + 13, 98, 5, 0, 7); g.fill(); g.fillRect(x + 11, 100, 4, 10); }
  g.strokeStyle = light; g.lineWidth = 2; g.strokeRect(90, 124, 132, 36); g.fillStyle = light; g.font = 'bold 17px Verdana'; g.textAlign = 'center'; g.fillText(['СОЛЬ · 01', 'ЯНТАРЬ · 02', 'ЛАЗУРЬ · 03', 'КОНТРА · 04'][i % 4], 156, 148);
  g.globalAlpha = .5; for (let x = 100; x < 250; x += 16) { g.beginPath(); g.moveTo(x, 60); g.lineTo(x + 14, 44); g.stroke(); }
  return c.toDataURL();
}

// окна: содержимое кейса и карточка осмотра
const windowEl = el('div'); windowEl.id = 'cpContents';
const card = el('aside'); card.id = 'cpInspect';
document.body.append(windowEl, card);
let spin = 0, stand = null;
function disposeStand() { if (stand) stand.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.(); }); stand = null; }
function standModel(weaponId, skinIndex) {
  const group = new THREE.Group(), id = SHAPES[weaponId] ? weaponId : 1, meta = SKINS[skinIndex] || SKINS[0];
  const texture = new THREE.CanvasTexture(patternCanvas(SKINS[skinIndex] ? skinIndex : 0)); texture.wrapS = texture.wrapT = THREE.RepeatWrapping; texture.repeat.set(1 / 200, 1 / 200);
  const mats = { s: new THREE.MeshStandardMaterial({ map: texture, metalness: Math.min(.6, meta[3]), roughness: Math.max(.25, meta[4]) }),
    d: new THREE.MeshStandardMaterial({ color: 0x3a454d, metalness: .7, roughness: .3 }), w: new THREE.MeshStandardMaterial({ color: 0x9a5a28, roughness: .55 }) };
  for (const s of SHAPES[id]) {
    let shape;
    if (s.circle) { const [x, y, r, inner] = s.circle; shape = new THREE.Shape(); shape.absarc(x - 100, 50 - y, r, 0, Math.PI * 2, false); if (inner) { const hole = new THREE.Path(); hole.absarc(x - 100, 50 - y, inner, 0, Math.PI * 2, true); shape.holes.push(hole); } }
    else shape = new THREE.Shape(s.pts.map(([x, y]) => new THREE.Vector2(x - 100, 50 - y)));
    const depth = s.m === 's' ? 11 : 8;
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 1.5, bevelSize: 1, bevelSegments: 2 }); geo.translate(0, 0, -depth / 2);
    group.add(new THREE.Mesh(geo, mats[s.m]));
  }
  group.scale.setScalar(.0085); return group;
}
const ahead = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3();
// модель держится перед камерой лобби: слева от карточки, а на вертикальном экране выше неё
function animateStand() {
  if (!stand) return;
  const portrait = innerHeight > innerWidth;
  ahead.set(0, 0, -1).applyQuaternion(cam.quaternion); side.set(1, 0, 0).applyQuaternion(cam.quaternion); up.set(0, 1, 0).applyQuaternion(cam.quaternion);
  stand.position.copy(cam.position).addScaledVector(ahead, 1.7).addScaledVector(side, portrait ? 0 : -.55).addScaledVector(up, portrait ? .4 : 0).sub(previewRoot.position);
  stand.scale.setScalar(portrait ? .0048 : .0075);
  stand.quaternion.copy(cam.quaternion); stand.rotateY(Math.sin(performance.now() / 900) * .5);
  spin = requestAnimationFrame(animateStand);
}
function inspect(item) {
  const r = rarityById(item.rarity) || R6[0];
  cancelAnimationFrame(spin); previewGun.traverse(o => o.geometry?.dispose()); disposeStand(); previewGun.clear(); previewGun.position.set(0, 0, 0); previewGun.rotation.set(0, 0, 0);
  stand = standModel(item.weaponId, item.skin); previewGun.add(stand); animateStand(); document.body.classList.add('cp-on');
  $('lobby').classList.add('cp-inspecting'); windowEl.classList.remove('open');
  card.textContent = ''; card.className = 'open rarity-' + r.id;
  card.append(el('small', '', r.name), el('h2', '', `${W[item.weaponId][0]} | ${item.name}`), image(item.weaponId, item.skin),
    el('p', '', `Покрытие: ${SKINS[item.skin]?.[0] || '—'}`), el('p', '', `Износ: ${item.wear || 'определится при выпадении'}`),
    el('p', '', item.sell ? `Цена продажи: ${item.sell} CR` : `Ориентировочная цена: ${r.value} CR`), el('p', '', item.statTrak ? `Счётчик: ${item.statTrak}` : `Характеристики: урон ${W[item.weaponId][2]}, магазин ${W[item.weaponId][4] || '—'}`),
    button('ЗАКРЫТЬ ОСМОТР', 'l-btn', closeInspect));
}
function closeInspect() {
  if (!card.classList.contains('open')) return;
  cancelAnimationFrame(spin); disposeStand(); previewGun.clear(); buildPreviewGun(); previewWeaponSkin();
  card.classList.remove('open'); $('lobby').classList.remove('cp-inspecting'); document.body.classList.remove('cp-on');
  if (windowEl.dataset.back === '1') windowEl.classList.add('open');
}
function showContents(c) {
  windowEl.textContent = ''; windowEl.dataset.back = '1';
  const panel = el('div', 'cp-panel'), grid = el('div', 'l-inventory');
  panel.append(el('h2', '', `${c.name}: содержимое`), button('ЗАКРЫТЬ', 'l-btn secondary', () => { windowEl.classList.remove('open'); windowEl.dataset.back = ''; }), grid);
  for (const s of contents(c.id).sort((a, b) => R6.findIndex(r => r.id === b.rarity) - R6.findIndex(r => r.id === a.rarity))) {
    const r = rarityById(s.rarity), box = el('article', 'l-item rarity-' + r.id), view = () => inspect(s);
    box.append(image(s.weaponId, s.skin, view), el('h4', '', `${W[s.weaponId][0]} | ${s.name}`), el('small', '', `${r.name} · выпадение редкости ${r.weight}%`), button('ОСМОТРЕТЬ', 'l-btn secondary', view));
    grid.append(box);
  }
  windowEl.append(panel); windowEl.classList.add('open');
}

renderCases = function () {
  const host = $('caseGrid'); host.textContent = '';
  CASES.forEach((c, i) => {
    const box = el('article', 'l-card l-case'), art = el('img', 'cp-case'), row = el('div', 'l-row');
    art.src = caseArt(i); art.alt = c.name;
    const open = button('ОТКРЫТЬ', '', () => openCase(c.id)); open.disabled = profile.credits < c.price;
    row.append(el('b', 'cp-price', c.price.toLocaleString('ru-RU') + ' CR'), open, button('СОДЕРЖИМОЕ', 'secondary', () => showContents(c)));
    box.append(art, el('h3', '', c.name), el('p', '', c.desc), row); host.append(box);
  });
};
renderInventory = function () {
  migrate(); windowEl.dataset.back = '';
  const host = $('inventoryGrid'); host.textContent = '';
  const list = [...profile.inventory].sort((a, b) => inventoryNewest ? b.created - a.created : a.created - b.created);
  $('inventoryCount').textContent = `${list.length} ПРЕДМЕТОВ`; $('profileItems').textContent = list.length;
  if (!list.length) host.append(el('div', 'l-empty', 'Инвентарь пуст. Откройте кейс.'));
  for (const item of list) {
    const box = el('article', 'l-item rarity-' + item.rarity), row = el('div', 'l-row'), view = () => inspect(item);
    const equipped = equippedByWeapon[item.weaponId] === item.skin;
    const equip = button(equipped ? 'ЭКИПИРОВАНО' : 'ЭКИПИРОВАТЬ', equipped ? 'l-btn secondary' : 'l-btn', () => { equippedByWeapon[item.weaponId] = item.skin; saveProfile(); renderInventory(); viewModel(); previewWeaponSkin(); uiTone(900, .09); });
    equip.disabled = equipped;
    const sell = button(`ПРОДАТЬ · ${item.sell} CR`, 'l-btn secondary', () => {
      profile.credits += item.sell; profile.inventory = profile.inventory.filter(x => x.id !== item.id);
      if (equippedByWeapon[item.weaponId] === item.skin && !profile.inventory.some(x => x.weaponId === item.weaponId && x.skin === item.skin)) delete equippedByWeapon[item.weaponId];
      saveProfile(); refreshCredits(); renderInventory(); renderCases(); uiTone(360, .12);
    });
    row.append(equip, button('ОСМОТРЕТЬ', 'l-btn secondary', view), sell);
    box.append(image(item.weaponId, item.skin, view), el('h4', '', `${item.weapon} | ${item.name}`), el('small', 'rarity-label', item.rarityName), el('small', '', item.wear + (item.statTrak ? ` · счётчик ${item.statTrak}` : '')), row);
    host.append(box);
  }
};
renderCaseTrack = function (winner) {
  const track = $('caseTrack'); track.textContent = ''; track.style.transition = 'none'; track.style.transform = 'translateX(0)';
  for (let i = 0; i < 24; i++) {
    const item = i === 18 ? winner : pick(activeCase.id, roll()), r = rarityById(item.rarity), cell = el('div', 'case-cell');
    cell.style.borderColor = r.color;
    const label = el('span', '', r.name); label.style.color = r.color;
    cell.append(label, image(item.weaponId, item.skin), el('strong', '', item.name)); track.append(cell);
  }
  return track;
};

const NEXT = { common: 'uncommon', uncommon: 'rare', rare: 'epic', epic: 'legendary', legendary: 'mythic' };
tradeList = function () {
  migrate(); picked = picked.filter(p => profile.inventory.includes(p));
  const host = $('tradeGrid'); host.textContent = '';
  for (const item of profile.inventory.filter(i => NEXT[i.rarity] && i.weaponId !== 0)) {
    const chosen = picked.includes(item);
    const b = button('', `l-item rarity-${item.rarity}${chosen ? ' picked' : ''}`, () => { picked = chosen ? picked.filter(x => x !== item) : [...picked, item]; tradeList(); });
    b.disabled = !chosen && (picked.length >= 5 || (picked.length > 0 && picked[0].rarity !== item.rarity));
    b.append(image(item.weaponId, item.skin), el('span', '', `${item.weapon} · ${item.name} (${item.rarityName})`)); host.append(b);
  }
  $('tradeGo').disabled = picked.length !== 5; $('tradeInfo').textContent = `Выбрано ${picked.length} из 5`;
};
trade = function () {
  if (picked.length !== 5 || !picked.every(i => profile.inventory.includes(i) && i.rarity === picked[0].rarity)) return;
  const rarity = rarityById(NEXT[picked[0].rarity]);
  let item = createDrop('salt', rarity);
  for (let k = 0; k < 50 && item.weaponId === 0; k++) item = createDrop(CASES[k % CASES.length].id, rarity);
  profile.inventory = profile.inventory.filter(i => !picked.includes(i));
  for (const i of picked) if (equippedByWeapon[i.weaponId] === i.skin && !profile.inventory.some(x => x.weaponId === i.weaponId && x.skin === i.skin)) delete equippedByWeapon[i.weaponId];
  profile.inventory.unshift(item); picked = []; saveProfile(); renderInventory();
  $('tradeGo').disabled = true; $('tradeGrid').textContent = ''; $('tradeGrid').append(el('div', 'spin', '✦')); $('tradeInfo').textContent = 'Контракт выполняется…'; uiTone(500, .3);
  setTimeout(() => {
    const got = el('div', 'l-item rarity-' + item.rarity); got.append(image(item.weaponId, item.skin), el('span', '', `Получено: ${item.weapon} · ${item.name} (${item.rarityName})`));
    $('tradeGrid').textContent = ''; $('tradeGrid').append(got); $('tradeInfo').textContent = 'Готово'; uiTone(900, .4);
  }, 1600);
};
$('tradeGo').onclick = () => trade();
const note = $('tradeModal')?.querySelector('p'); if (note) note.textContent = '5 предметов одной редкости (кроме Мифической и ножей) → 1 предмет следующей.';
const odds = $('casesPage').querySelector('.l-sub');
if (odds) { odds.textContent = 'Открывай контейнеры и собирай коллекцию. Вероятности: '; R6.forEach((r, i) => { const b = el('b', '', `${r.name} ${r.weight}%${i < 5 ? ' · ' : ''}`); b.style.color = r.color; odds.append(b); }); }
addEventListener('keydown', e => { if (e.code === 'Escape' && phase === 'menu') closeInspect(); });
document.querySelectorAll('.l-tabs button').forEach(b => b.addEventListener('click', closeInspect));

const style = el('style'); style.textContent = `
.cp-art{width:100%;height:auto;max-height:100px;object-fit:contain;cursor:pointer;background:radial-gradient(ellipse,#2b414b,#0a1217)}.cp-case{width:100%;max-height:150px;object-fit:contain}.cp-price{color:#ffc15c}
.l-item.rarity-common,#cpInspect.rarity-common{border:1px solid #9aa8b2}.l-item.rarity-uncommon,#cpInspect.rarity-uncommon{border:1px solid #4b9cff;box-shadow:0 0 12px #4b9cff33}
.l-item.rarity-rare,#cpInspect.rarity-rare{border:1px solid #a855f7;box-shadow:0 0 14px #a855f755}.l-item.rarity-epic,#cpInspect.rarity-epic{border:1px solid #ec4899;box-shadow:0 0 16px #ec489966}
.l-item.rarity-legendary,#cpInspect.rarity-legendary{border:1px solid #ef4444;box-shadow:0 0 20px #ef444477}.l-item.rarity-mythic,#cpInspect.rarity-mythic{border:2px solid #fbbf24;animation:cpGold 1.6s ease-in-out infinite alternate}
@keyframes cpGold{from{box-shadow:0 0 8px #fbbf2455}to{box-shadow:0 0 30px #fbbf24cc,inset 0 0 18px #fbbf2444}}
.l-item .l-row button{padding:7px;font-size:10px}.case-cell .cp-art{height:42px;cursor:default}.case-cell strong{margin-top:2px}
#cpContents{position:fixed;inset:0;z-index:45;display:none;align-items:center;justify-content:center;background:#02070bee}#cpContents.open{display:flex}
.cp-panel{width:min(960px,96vw);max-height:90vh;overflow:auto;box-sizing:border-box;padding:20px;background:#101c24;border:1px solid #527080;color:#eef}
#cpInspect{position:fixed;right:2vw;top:50%;transform:translateY(-50%);z-index:46;display:none;width:min(320px,42vw);max-height:92vh;overflow:auto;box-sizing:border-box;padding:16px;background:#08161aee;color:#eef;font-size:13px}#cpInspect.open{display:block}#cpInspect h2{margin:6px 0;font-size:18px}
#lobby.cp-inspecting{backdrop-filter:none;background:transparent}#lobby.cp-inspecting>*{visibility:hidden}
body.cp-on #radar,body.cp-on #hint,body.cp-on #top,body.cp-on #hp,body.cp-on #gun,body.cp-on #feed,body.cp-on #lobbyPreviewHint,body.cp-on #crosshair-container{visibility:hidden}
@media(max-width:700px) and (orientation:portrait){#cpInspect{left:2vw;right:2vw;top:auto;bottom:8px;transform:none;width:auto;max-height:46vh}}`;
document.head.append(style);
window.weaponPreviewDataURL = weaponPreviewDataURL;
window.ALL_SKINS = ALL_SKINS;
migrate(); renderCases(); renderInventory();
})();
