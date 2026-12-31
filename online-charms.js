// online-charms.js — рулетка матча, коллекционные брелоки, радар и карта. Подключать после big-world-vehicles.js.
(() => {
'use strict';
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const cvs = (w, h) => { const c = el('canvas'); c.width = w; c.height = h; return c; };
const MAP_NAMES = ['Солеварня', 'Промзона', 'Карьер', 'Пустыня', 'Лес', 'Зимняя', 'Город'];

document.head.append(el('style', '', `
#ocRoll,#ocMap,#ocBox{position:fixed;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:#02070bee;color:#eef;z-index:60;transition:opacity .35s}
#ocMap{z-index:30;background:#02070bbb}#ocRoll.open,#ocMap.open,#ocBox.open{display:flex}
.oc-strip{width:min(640px,94vw);overflow:hidden;position:relative;border:1px solid #527080;background:#0a1319}
.oc-strip:after{content:'';position:absolute;left:50%;top:0;bottom:0;width:3px;background:#ff9d00}
.oc-track{display:flex}.oc-card{flex:0 0 140px;height:130px;box-sizing:border-box;padding:6px;border:1px solid #334650;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-weight:bold;font-size:12px}
.oc-card img{width:90px;height:90px}.oc-art{width:100%;max-height:120px;object-fit:contain}
#ocMap canvas{width:min(94vw,80vh);height:min(94vw,80vh);border:2px solid #2fbf8f;opacity:.93}#tMap{left:14px;top:220px;right:auto;bottom:auto}`));

// ======================= 1. РУЛЕТКА МАТЧА =======================
const roll = el('div'); roll.id = 'ocRoll'; document.body.append(roll);
const MODES = [['1v1', '⚔ Дуэль 1×1'], ['2v2', '👥 Бой 2×2'], ['casual', '💣 Закладка бомбы 5×5'], ['dm', '☠ Бой насмерть'], ['gungame', '🔫 Гонка вооружений']];
let timers = [];
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
function stopRoll() { timers.forEach(clearTimeout); timers = []; roll.classList.remove('open'); }
function strip(count, win, make) {
  const box = el('div', 'oc-strip'), track = el('div', 'oc-track');
  for (let i = 0; i < 30; i++) track.append(make(i === 25 ? win : (i * 5 + 3) % count));
  box.append(track); roll.append(box);
  return { box, track, last: 0 };
}
function showRoll(m, done) {
  stopRoll(); roll.textContent = ''; roll.style.opacity = 1; roll.classList.add('open'); document.exitPointerLock?.();
  roll.append(el('h2', '', 'МАТЧ НАЙДЕН · ОПРЕДЕЛЕНИЕ ЛОКАЦИИ И РЕЖИМА'));
  const thumbs = [...document.querySelectorAll('#lobbyMaps img')].map(i => i.src);
  const strips = [
    strip(7, m.mapId, i => { const c = el('div', 'oc-card'), img = el('img'); if (thumbs[i]) img.src = thumbs[i]; c.append(img, el('span', '', MAP_NAMES[i])); return c; }),
    strip(MODES.length, Math.max(0, MODES.findIndex(x => x[0] === m.mode)), i => el('div', 'oc-card', MODES[i][1]))
  ];
  const start = performance.now();
  const tick = () => {
    if (!roll.classList.contains('open')) return;
    strips.forEach((s, n) => {
      const t = Math.min(1, (performance.now() - start) / (n ? 2700 : 2200)), x = (25 * 140 + 70) * (1 - (1 - t) ** 3);
      s.track.style.transform = `translateX(${s.box.clientWidth / 2 - Math.max(70, x)}px)`;
      const step = x / 140 | 0; if (step !== s.last) { s.last = step; uiTone(n ? 700 : 1000, .03); }
    });
    if (performance.now() - start < 2750) requestAnimationFrame(tick);
  };
  tick();
  later(() => roll.style.opacity = 0, 3150);
  later(() => { stopRoll(); done(); }, 3500);
}
const baseFound = on.match_found;
on.match_found = m => {
  if (m.isPrivate === true) return baseFound(m);
  showRoll(m, () => baseFound(m));
};
const baseOver = on.match_over;
on.match_over = m => { stopRoll(); baseOver?.(m); };

// ======================= 2. БРЕЛОКИ =======================
const CASE = 'charm_case';
const CHARM_ITEMS = [null,
  ['Соляной кристалл', 'common', 45, '#dff6ff'], ['Золотая пуля', 'uncommon', 32, '#f2bd2c'], ['Череп разведчика', 'rare', 15, '#e8e2cf'],
  ['Тактическая мини-граната', 'epic', 6, '#566b37'], ['Неоновый дрон', 'legendary', 1.6, '#ff2fd0'], ['Мифическая Корона Рубежа', 'mythic', .4, '#ffd23a']
].map(a => a && { name: a[0], rarity: a[1], chance: a[2], color: a[3] });
const CHARM_MAP = typeof CHARMS === 'object' && CHARMS ? CHARMS : (window.CHARMS = {});
const OFFSET = Array.isArray(CHARM_MAP) ? CHARM_MAP.length - 1 : Object.keys(CHARM_MAP).length;
CHARM_ITEMS.slice(1).forEach((c, idx) => { CHARM_MAP[OFFSET + idx + 1] = c.name; });
const rarity = id => RARITIES.find(r => r.id === id);
const art = [];
function preview(i) {
  if (art[i]) return art[i];
  const c = cvs(240, 160), g = c.getContext('2d'), col = CHARM_ITEMS[i].color;
  const shape = (pts, fill) => { g.fillStyle = fill; g.beginPath(); pts.split(' ').forEach((p, n) => g[n ? 'lineTo' : 'moveTo'](...p.split(',').map(Number))); g.closePath(); g.fill(); g.stroke(); };
  const dot = (x, y, r, fill) => { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); };
  g.strokeStyle = '#05080a'; g.lineWidth = 3;
  for (let y = 8; y < 46; y += 12) dot(120, y, 6, '#8d989f');
  g.shadowColor = col; g.shadowBlur = 18;
  if (i === 1) { shape('120,46 152,82 138,142 102,142 88,82', col); shape('120,46 134,86 120,142 104,86', '#8fd4f2'); shape('90,100 68,122 98,142', '#bfeaff'); }
  if (i === 2) { shape('104,84 112,58 120,46 128,58 136,84', '#c46a32'); shape('104,84 136,84 136,138 104,138', col); shape('100,138 140,138 140,150 100,150', '#b8860b'); }
  if (i === 3) { dot(120, 88, 42, col); shape('98,112 142,112 136,144 104,144', col); dot(104, 88, 11, '#111'); dot(136, 88, 11, '#111'); shape('120,100 112,116 128,116', '#111'); for (const x of [110, 120, 130]) shape(`${x},128 ${x},144`, col); }
  if (i === 4) { dot(120, 104, 40, col); shape('105,48 135,48 135,68 105,68', '#8d989f'); shape('133,48 160,60 166,108 154,108 148,66 133,62', '#b9c2c8'); dot(98, 52, 11, '#f2bd2c'); for (const y of [90, 106, 122]) shape(`84,${y} 156,${y}`, col); }
  if (i === 5) { for (const [x, y] of [[66, 66], [174, 66], [66, 136], [174, 136]]) { shape(`120,100 ${x},${y} ${x + 4},${y + 4}`, '#3a1170'); dot(x, y, 20, '#1fe0ff55'); dot(x, y, 5, col); } shape('100,84 140,84 148,116 92,116', col); dot(120, 100, 9, '#1fe0ff'); }
  if (i === 6) { shape('70,134 62,62 94,96 120,48 146,96 178,62 170,134', col); shape('70,134 170,134 170,150 70,150', '#b8860b'); for (const [x, y] of [[62, 62], [120, 48], [178, 62]]) dot(x, y, 8, '#fff2a8'); dot(120, 116, 11, '#e0241f'); dot(92, 120, 7, '#2f7bff'); dot(148, 120, 7, '#2f7bff'); }
  return art[i] = c.toDataURL();
}
function charmModel(i) {
  const g = new THREE.Group(), col = CHARM_ITEMS[i].color;
  const mat = (color, glow = 0) => new THREE.MeshStandardMaterial({ color, metalness: .5, roughness: .3, emissive: color, emissiveIntensity: glow });
  const add = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
  const main = mat(col, i === 5 ? .7 : i === 6 ? .35 : .08), black = mat('#111111'), steel = mat('#9aa4ab');
  const ball = (r, m, x, y, z) => add(new THREE.SphereGeometry(r, 12, 10), m, x, y, z);
  const cyl = (a, b, h, m, x, y, z) => add(new THREE.CylinderGeometry(a, b, h, 14), m, x, y, z);
  for (let n = 0; n < 3; n++) add(new THREE.TorusGeometry(.006, .0018, 6, 12), steel, 0, -.009 * n).rotation.y = n * 1.57;
  if (i === 1) add(new THREE.OctahedronGeometry(.02), main, 0, -.047).scale.y = 1.7;
  if (i === 2) { cyl(.01, .01, .032, main, 0, -.052); cyl(0, .01, .018, mat('#c46a32'), 0, -.027); }
  if (i === 3) { ball(.019, main, 0, -.042); add(new THREE.BoxGeometry(.022, .012, .02), main, 0, -.061); for (const x of [-.007, .007]) ball(.0055, black, x, -.042, .016); }
  if (i === 4) { ball(.019, main, 0, -.05); cyl(.008, .008, .012, steel, 0, -.028); add(new THREE.BoxGeometry(.006, .03, .006), steel, .017, -.042); add(new THREE.TorusGeometry(.007, .0015, 6, 10), mat('#f2bd2c'), -.012, -.028); }
  if (i === 5) { add(new THREE.BoxGeometry(.022, .01, .022), main, 0, -.045); for (const x of [-.022, .022]) for (const z of [-.022, .022]) add(new THREE.TorusGeometry(.011, .0018, 6, 14), mat('#1fe0ff', .9), x, -.045, z).rotation.x = 1.57; }
  if (i === 6) { cyl(.022, .022, .012, main, 0, -.056); for (let n = 0; n < 6; n++) { const a = n * 1.047, x = Math.cos(a) * .019, z = Math.sin(a) * .019; cyl(0, .006, .022, main, x, -.039, z); ball(.0035, mat('#e0241f', .5), x, -.027, z); } }
  return g;
}
let hung = null;
const baseView = viewModel;
viewModel = function () {
  if (hung) { hung.parent?.remove(hung); hung.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); hung = null; }
  const id = profile.charm, i = id - OFFSET;
  if (!CHARM_ITEMS[i]) return baseView.apply(this, arguments);
  profile.charm = 0;
  try { baseView.apply(this, arguments); } finally { profile.charm = id; }
  vm.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(vm);
  hung = charmModel(i);
  if (!box.isEmpty()) hung.position.copy(vm.worldToLocal(box.getCenter(new THREE.Vector3())));
  hung.position.x -= .06; hung.scale.setScalar(1.4); vm.add(hung);
};
function drop() {
  let n = Math.random() * 100, i = 1;
  while (i < 6 && (n -= CHARM_ITEMS[i].chance) >= 0) i++;
  const c = CHARM_ITEMS[i], r = rarity(c.rarity);
  return { id: 'chm_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), caseId: CASE, kind: 'charm', charm: i, name: c.name, skin: 0, weapon: 'Брелок', weaponId: -1,
    rarity: r.id, rarityName: r.name, rarityColor: r.color, wear: 'Коллекционный', statTrak: 0, created: Date.now(), sell: Math.max(35, Math.round(r.value * (.8 + Math.random() * .4))) };
}
if (!CASES.some(c => c.id === CASE)) CASES.push({ id: CASE, name: 'Капсула Брелоков', price: 600, desc: 'Шесть коллекционных брелоков на оружие.' });
const baseDrop = createDrop;
createDrop = (caseId, forced) => caseId === CASE ? drop() : baseDrop(caseId, forced);
const picture = i => { const img = el('img', 'oc-art'); img.src = preview(i); img.alt = CHARM_ITEMS[i].name; return img; };
const baseTrack = renderCaseTrack;
renderCaseTrack = function (winner) {
  if (activeCase.id !== CASE) return baseTrack(winner);
  const track = $('caseTrack'); track.textContent = ''; track.style.transition = 'none'; track.style.transform = 'translateX(0)';
  for (let n = 0; n < 24; n++) {
    const item = n === 18 ? winner : drop(), cell = el('div', 'case-cell'), label = el('span', '', item.rarityName);
    cell.style.borderColor = label.style.color = item.rarityColor; cell.append(label, picture(item.charm), el('strong', '', item.name)); track.append(cell);
  }
  return track;
};
const win = el('div'); win.id = 'ocBox'; document.body.append(win);
function showContents() {
  win.textContent = '';
  const panel = el('div', 'cp-panel'), grid = el('div', 'l-inventory'), close = el('button', 'l-btn secondary', 'ЗАКРЫТЬ');
  close.onclick = () => win.classList.remove('open');
  CHARM_ITEMS.forEach((c, i) => { if (!c) return; const card = el('article', 'l-item rarity-' + c.rarity); card.append(picture(i), el('h4', '', c.name), el('small', '', `${rarity(c.rarity).name} · ${c.chance}%`)); grid.append(card); });
  panel.append(el('h2', '', 'Капсула Брелоков: содержимое'), close, grid); win.append(panel); win.classList.add('open');
}
const baseCases = renderCases;
renderCases = function () {
  baseCases();
  const card = $('caseGrid').children[CASES.findIndex(c => c.id === CASE)];
  if (!card) return;
  card.querySelector('img').src = preview(6);
  const odds = card.querySelector('.cp-odds');
  if (odds) { odds.textContent = ''; CHARM_ITEMS.slice(1).forEach(c => { const s = el('span', '', `${rarity(c.rarity).name} ${c.chance}%`); s.style.color = rarity(c.rarity).color; odds.append(s); }); }
  const look = [...card.querySelectorAll('button')].find(b => b.textContent === 'СОДЕРЖИМОЕ');
  if (look) look.onclick = showContents;
};
const baseInventory = renderInventory;
renderInventory = function () {
  baseInventory();
  const list = [...profile.inventory].sort((a, b) => inventoryNewest ? b.created - a.created : a.created - b.created), cards = $('inventoryGrid').children;
  list.forEach((item, n) => {
    if (item.kind !== 'charm' || !cards[n] || !CHARM_ITEMS[item.charm]) return;
    const card = cards[n], row = el('div', 'l-row'), used = profile.charm === OFFSET + item.charm;
    const wear = el('button', used ? 'l-btn secondary' : 'l-btn', used ? 'НАДЕТ' : 'НАДЕТЬ НА ОРУЖИЕ'); wear.disabled = used;
    wear.onclick = () => { profile.charm = OFFSET + item.charm; saveProfile(); renderInventory(); viewModel(); previewWeaponSkin(); uiTone(900, .1); };
    const sell = el('button', 'l-btn secondary', `ПРОДАТЬ за ${item.sell} CR`);
    sell.onclick = () => {
      profile.credits += item.sell; profile.inventory = profile.inventory.filter(x => x.id !== item.id);
      if (used && !profile.inventory.some(x => x.kind === 'charm' && x.charm === item.charm)) { profile.charm = 0; viewModel(); }
      saveProfile(); refreshCredits(); renderInventory();
    };
    row.append(wear, sell); card.textContent = '';
    card.append(picture(item.charm), el('h4', '', `Брелок | ${item.name}`), el('small', 'rarity-label', item.rarityName), row);
  });
};
const baseTrade = tradeList;
tradeList = function () { const all = profile.inventory; profile.inventory = all.filter(i => i.kind !== 'charm'); try { baseTrade(); } finally { profile.inventory = all; } };

// ======================= 3. РАДАР И КАРТА =======================
const full = el('div'); full.id = 'ocMap';
const title = el('h2'), big = cvs(900, 900); full.append(title, big, el('b', '', '[M] ЗАКРЫТЬ КАРТУ')); document.body.append(full);
let initial = [], netBomb = null;
const spotted = new Map();
function paintMap(g, size, named) {
  const world = MAP.length * S, k = size / world;
  const rect = b => [b.a[0] * k, b.a[2] * k, Math.max(1, (b.b[0] - b.a[0]) * k), Math.max(1, (b.b[2] - b.a[2]) * k)];
  const text = (t, x, z, color = '#eef', px = size / 45) => { g.fillStyle = color; g.font = `bold ${Math.max(8, px)}px Verdana`; g.textAlign = 'center'; g.fillText(t, x * k, z * k); };
  const dot = (x, z, r, color) => { g.fillStyle = color; g.beginPath(); g.arc(x * k, z * k, r, 0, 7); g.fill(); };
  g.clearRect(0, 0, size, size); g.fillStyle = '#06241d'; g.fillRect(0, 0, size, size);
  MAP.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === 'h' || ch === 'w' || ch === '~') { g.fillStyle = ch === 'h' ? '#14382f' : '#155a86'; g.fillRect(c * S * k, r * S * k, S * k + 1, S * k + 1); } }));
  const now = new Set(boxes);
  for (const b of boxes) if (b.b[1] > .3) { g.fillStyle = b.a[1] > 1 ? '#8a6a3a99' : b.b[1] > 2.4 ? '#a9c4bb' : '#5f8578'; g.fillRect(...rect(b)); }
  g.strokeStyle = '#ff8a3d'; g.lineWidth = 1;
  for (const b of initial) if (!now.has(b) && !b.glass) g.strokeRect(...rect(b));
  g.strokeStyle = '#2fbf8f44';
  for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(i * size / 4, 0); g.lineTo(i * size / 4, size); g.moveTo(0, i * size / 4); g.lineTo(size, i * size / 4); g.stroke(); }
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) text('ABCD'[c] + (r + 1), (c + .13) * world / 4, (r + .12) * world / 4, '#2fbf8f99', size / 55);
  for (const [name, list] of Object.entries(sites)) {
    if (!list.length) continue;
    const x = list.reduce((a, p) => a + p[0], 0) / list.length, z = list.reduce((a, p) => a + p[1], 0) / list.length;
    dot(x, z, size / 18, '#ff9d0044'); text(name, x, z + world / 90, name === 'A' ? '#ffb020' : '#00d2ff', size / 18);
    if (named) text('Площадка ' + (name === 'A' ? 'А' : 'Б'), x, z + world / 16);
  }
  if (named) {
    spawns.forEach((list, t) => { if (list.length) text(t ? 'База Лазури' : 'База Янтаря', list.reduce((a, p) => a + p[0], 0) / list.length, list.reduce((a, p) => a + p[1], 0) / list.length, t ? '#4bd0ff' : '#ffc04d'); });
    text('Центр', world / 2, world / 2);
  }
  const arrow = (q, color) => {
    g.save(); g.translate(q.x * k, q.z * k); g.rotate(Math.atan2(-Math.cos(q.yaw), -Math.sin(q.yaw))); const a = Math.max(5, size / 60);
    g.fillStyle = color; g.beginPath(); g.moveTo(a, 0); g.lineTo(-a * .7, a * .65); g.lineTo(-a * .3, 0); g.lineTo(-a * .7, -a * .65); g.fill(); g.restore();
  };
  if (me.alive) {
    const a = Math.atan2(-Math.cos(me.yaw), -Math.sin(me.yaw));
    g.fillStyle = '#ffffff22'; g.beginPath(); g.moveTo(me.x * k, me.z * k); g.arc(me.x * k, me.z * k, size / 6, a - .65, a + .65); g.fill();
    arrow(me, '#ffffff');
  }
  const free = selectedMode === 'dm' || selectedMode === 'gungame';
  for (const q of actors) if (q !== me && q.alive && q.team === me.team && !(free && !net.match)) { arrow(q, '#4dff88'); if (named) text(q.name || '', q.x, q.z - world / 70, '#b8ffd0'); }
  const time = performance.now();
  for (const [q, s] of spotted) if (q.alive && time - s.t < 2000) dot(s.x, s.z, Math.max(3, size / 90), '#ff3b30');
  const drone = window.fpv?.drone;
  if (drone) for (const o of scene.children) if (o !== drone && o.visible && o.type === drone.type && o.children.length >= drone.children.length && o.children.length <= drone.children.length + 1 && drone.children.length > 4) { dot(o.position.x, o.position.z, Math.max(3, size / 100), '#ff3b30'); text('FPV', o.position.x, o.position.z - world / 60, '#ff7a70'); }
  const b = typeof bomb !== 'undefined' && bomb && bomb.planted !== false && bomb.active !== false && Number.isFinite(bomb.x) ? bomb : netBomb;
  if (b && time % 600 < 350) { dot(b.x, b.z, Math.max(4, size / 60), '#ff2020'); text('💣', b.x, b.z + world / 100); }
}
function toggleMap(open = !full.classList.contains('open')) {
  full.classList.toggle('open', open && phase !== 'menu');
  title.textContent = 'ТАКТИЧЕСКАЯ КАРТА · ' + (MAP_NAMES[mapId] || '');
}
full.onclick = () => toggleMap(false);
addEventListener('keydown', e => { if (e.code === 'KeyM' && !e.repeat && phase !== 'menu') { e.preventDefault(); toggleMap(); } }, true);
if ($('mobileHud')) {
  const b = el('button', 'tb', 'КАРТА'); b.id = 'tMap';
  b.addEventListener('touchstart', e => { e.preventDefault(); toggleMap(); }, { passive: false }); $('mobileHud').append(b);
}
const baseBomb = on.bomb_planted;
on.bomb_planted = m => { netBomb = { x: m.x, z: m.z }; baseBomb?.(m); };
let scan = 0;
const baseDraw = draw;
draw = function () {
  baseDraw();
  if (phase === 'menu') return;
  const time = performance.now();
  if (time - scan > 200) {
    scan = time;
    const mates = actors.filter(q => q.alive && (q === me || q.team === me.team));
    for (const q of actors) if (q !== me && q.alive && q.team !== me.team && mates.some(m => Math.hypot(m.x - q.x, m.z - q.z) < 45 && sees(m, q))) spotted.set(q, { x: q.x, z: q.z, t: time });
  }
  const radar = $('radar');
  if (radar) paintMap(radar.getContext('2d'), Math.min(radar.width, radar.height), false);
  if (full.classList.contains('open')) paintMap(big.getContext('2d'), big.width, true);
};
const baseStart = startRound;
startRound = function () { netBomb = null; spotted.clear(); baseStart(); initial = [...boxes]; };
const baseExit = exitToMenu;
exitToMenu = function () { stopRoll(); toggleMap(false); baseExit(); };
$('toMenu').onclick = () => exitToMenu();
// ======================= ТУРЕЛЬ, МИНЫ И САЛЮТ =======================
{
const offlineOnly = () => !net.match && selectedMode !== 'gungame' && selectedMode !== 'aim';
let turretStock = 0, mineStock = 0, turret = null;
const mines = [], bursts = [];
const std = o => new THREE.MeshStandardMaterial(o);
const metal = std({ color: 0x4a555c, metalness: .8, roughness: .35 }), olive = std({ color: 0x55602f, roughness: .7 }), red = new THREE.MeshBasicMaterial({ color: 0xff2020 });
const beamMat = new THREE.LineBasicMaterial({ color: 0xff2020, transparent: true, opacity: .75 });
const beam = (a, b) => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a), new THREE.Vector3(...b)]), beamMat); l.frustumCulled = false; return l; };
const part = (parent, geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };
const enemies = () => actors.filter(q => q.alive && q.team !== me.team);
const sight = (from, q) => { const v = [q.x - from[0], q.y + 1.1 - from[1], q.z - from[2]], d = Math.hypot(...v); return d && wallDist(from, v.map(x => x / d)) >= d - .4 ? d : 0; };
function removeTurret() { if (!turret) return; scene.remove(turret.group, turret.laser); turret.group.traverse(o => o.geometry?.dispose()); turret.laser.geometry.dispose(); turret = null; }
function removeMine(m) { scene.remove(m.group, m.laser); m.group.traverse(o => o.geometry?.dispose()); m.laser.geometry.dispose(); mines.splice(mines.indexOf(m), 1); }
function clearGear() { removeTurret(); [...mines].forEach(removeMine); for (const b of bursts.splice(0)) { scene.remove(b.points); b.points.geometry.dispose(); b.points.material.dispose(); } }

function placeTurret() {
  if (!turretStock || !me.alive || phase !== 'live') return;
  const x = me.x - Math.sin(me.yaw) * 1.3, z = me.z - Math.cos(me.yaw) * 1.3, chest = [me.x, me.y + 1, me.z];
  if (wallDist(chest, [-Math.sin(me.yaw), 0, -Math.cos(me.yaw)]) < 1.6) return say('Здесь мало места для турели', 1.5);
  removeTurret(); turretStock--;
  const group = new THREE.Group(), head = new THREE.Group();
  for (let i = 0; i < 3; i++) { const leg = part(group, new THREE.CylinderGeometry(.035, .045, .95, 8), metal, Math.sin(i * 2.09) * .25, .4, Math.cos(i * 2.09) * .25); leg.rotation.set(-Math.cos(i * 2.09) * .55, 0, Math.sin(i * 2.09) * .55); }
  head.position.y = .9; group.add(head);
  part(head, new THREE.BoxGeometry(.36, .26, .46), olive, 0, 0, 0); part(head, new THREE.BoxGeometry(.18, .2, .26), metal, .27, -.02, .05);
  for (const px of [-.06, .06]) part(head, new THREE.CylinderGeometry(.028, .028, .6, 10), metal, px, .02, -.5).rotation.x = Math.PI / 2;
  part(head, new THREE.SphereGeometry(.035, 8, 8), red, 0, .16, -.2);
  group.position.set(x, me.y, z); head.rotation.y = me.yaw;
  const laser = beam([x, me.y + .9, z], [x, me.y + .9, z]); scene.add(group, laser);
  turret = { group, head, laser, x, y: me.y, z, facing: me.yaw, hp: 80, shot: 0, threat: .5 };
  uiTone(700, .15);
}
function hurtTurret(amount) {
  if (!turret) return;
  turret.hp -= amount; particle(turret.x, turret.y + 1, turret.z, 0xffcc44, 4, 4, .25, .05);
  if (turret.hp <= 0) { particle(turret.x, turret.y + .9, turret.z, 0xff7a1a, 30, 9, .7, .14); snd(80, .6, .5, 1, turret); removeTurret(); say('Турель уничтожена', 1.5); }
}
function placeMine() {
  if (!mineStock || !me.alive || phase !== 'live') return;
  if (mines.length >= 3) return say('Не больше трёх растяжек', 1.5);
  mineStock--;
  // луч идёт вправо от бойца, поперёк прохода
  const dir = [Math.cos(me.yaw), 0, -Math.sin(me.yaw)], y = me.y + .35, len = Math.max(.8, Math.min(5, wallDist([me.x, y, me.z], dir)));
  const group = new THREE.Group();
  part(group, new THREE.BoxGeometry(.3, .2, .16), olive, 0, .2, 0); part(group, new THREE.CylinderGeometry(.015, .015, .25, 6), metal, 0, .05, 0); part(group, new THREE.SphereGeometry(.028, 8, 8), red, .08, .32, 0);
  group.position.set(me.x, me.y, me.z); group.rotation.y = me.yaw;
  const end = [me.x + dir[0] * len, y, me.z + dir[2] * len], laser = beam([me.x, y, me.z], end); scene.add(group, laser);
  mines.push({ group, laser, x: me.x, y: me.y, z: me.z, ex: end[0], ez: end[2], arm: 1.2 });
  uiTone(500, .12);
}
function blow(m) {
  const x = (m.x + m.ex) / 2, z = (m.z + m.ez) / 2, y = m.y + .5;
  removeMine(m);
  for (const q of enemies()) { const d = Math.hypot(q.x - x, q.z - z); if (d < 4.5 && Math.abs(q.y - m.y) < 2.5) damage(q, 150 * (1 - d / 7), me, { name: 'Мина-растяжка', reward: 300 }, false); }
  window.destroyAt?.(x, y, z, 2.5);
  particle(x, y, z, 0xffaa22, 40, 12, .7, .16); particle(x, y, z, 0x333333, 20, 5, 1.2, .3); snd(55, 1.1, .8, 1, { x, z });
}

const baseShopG = shop;
shop = function () {
  baseShopG();
  if (!offlineOnly()) return;
  for (const [text, price, owned, buy] of [
    [turretStock ? 'Авто-турель куплена · клавиша T' : 'Авто-турель (1200 CR) · T', 1200, turretStock > 0, () => turretStock++],
    [`Мина-растяжка (500 CR) · H · в запасе ${mineStock}`, 500, mineStock >= 3, () => mineStock++]]) {
    const b = el('button', '', text); b.style.cssText = 'display:block;width:100%;margin-top:8px';
    b.disabled = owned || me.money < price;
    b.onclick = () => { if (me.money < price) return; me.money -= price; buy(); uiTone(800, .1); shop(); };
    $('buy').append(b);
  }
};
addEventListener('keydown', e => {
  if (phase === 'menu' || e.repeat || buying || pauseOpen || !offlineOnly()) return;
  if (e.code === 'KeyT' && turretStock) { e.preventDefault(); e.stopImmediatePropagation(); placeTurret(); } // без турели T по-прежнему рисует граффити
  else if (e.code === 'KeyH' && mineStock) { e.preventDefault(); placeMine(); }
}, true);
if ($('mobileHud')) {
 const b = el('button', 'tb', 'МИНА'); b.id = 'tMine'; b.style.cssText = 'left:14px;top:276px;right:auto;bottom:auto';
  b.addEventListener('touchstart', e => { e.preventDefault(); placeMine(); }, { passive: false }); $('mobileHud').append(b);
}

const baseUpdateG = update;
update = function (dt) {
  baseUpdateG(dt);
  if (phase !== 'live') return;
  if (turret) {
    const t = turret, from = [t.x, t.y + .95, t.z];
    let target = null, best = 22;
    for (const q of enemies()) {
      const angle = Math.atan2(t.x - q.x, t.z - q.z), off = Math.abs(Math.atan2(Math.sin(angle - t.facing), Math.cos(angle - t.facing)));
      const d = off < 1.25 ? sight(from, q) : 0;
      if (d && d < best) { best = d; target = q; }
    }
    const want = target ? Math.atan2(t.x - target.x, t.z - target.z) : t.facing + Math.sin(T * 1.3) * 1.2;
    t.head.rotation.y += Math.atan2(Math.sin(want - t.head.rotation.y), Math.cos(want - t.head.rotation.y)) * Math.min(1, dt * 7);
    const dir = [-Math.sin(t.head.rotation.y), 0, -Math.cos(t.head.rotation.y)];
    const end = target ? [target.x, target.y + 1.1, target.z] : from.map((v, i) => v + dir[i] * Math.min(22, wallDist(from, dir)));
    const p = t.laser.geometry.attributes.position.array; p.set([...from, ...end]); t.laser.geometry.attributes.position.needsUpdate = true;
    if (target && (t.shot -= dt) <= 0) {
      t.shot = .25; snd(260, .1, .25, 1, t); particle(...from.map((v, i) => v + dir[i] * .8), 0xffcc44, 2, 2, .08, .08);
      if (Math.random() < .75) damage(target, 12, me, { name: 'Авто-турель', reward: 300 }, false);
    }
    if ((t.threat -= dt) <= 0) {
      t.threat = .6;
      for (const q of enemies()) { const d = q.bot ? sight(from, q) : 0; if (d && d < 30 && Math.random() < .25) { q.yaw = Math.atan2(q.x - t.x, q.z - t.z); hurtTurret(10); if (!turret) break; } }
    }
  }
  for (const m of [...mines]) {
    m.arm -= dt; if (m.arm > 0) continue;
    const sx = m.ex - m.x, sz = m.ez - m.z, len2 = sx * sx + sz * sz;
    if (enemies().some(q => { const s = Math.max(0, Math.min(1, ((q.x - m.x) * sx + (q.z - m.z) * sz) / len2)); return Math.abs(q.y - m.y) < 1.5 && Math.hypot(q.x - m.x - sx * s, q.z - m.z - sz * s) < .45; })) blow(m);
  }
};
const baseExplodeG = explode;
explode = function (n) { const [x, , z] = n.pos; baseExplodeG(n); if (turret && n.type === 0 && n.p !== me && Math.hypot(turret.x - x, turret.z - z) < 5) hurtTurret(80); };

// салют: собственные искры, потому что после конца матча обычные частицы игры замирают
let party = 0, nextShot = 0, wasOver = false, last = performance.now();
const victory = () => score[0] > score[1] || /Победа/.test($('msg').textContent) ||
  ($('ggEnd')?.style.display === 'flex' && /Победа/.test($('ggTitle').textContent)) || ($('dmEnd')?.classList.contains('open') && /победа/i.test($('dmTitle').textContent));
function launch() {
  const ahead = 24 + Math.random() * 18, side = (Math.random() - .5) * 30;
  const x = me.x - Math.sin(me.yaw) * ahead + Math.cos(me.yaw) * side, z = me.z - Math.cos(me.yaw) * ahead - Math.sin(me.yaw) * side, y = 16 + Math.random() * 14;
  const count = 120, pos = new Float32Array(count * 3), vel = [];
  for (let i = 0; i < count; i++) { pos.set([x, y, z], i * 3); const a = Math.random() * 6.283, b = Math.acos(Math.random() * 2 - 1), v = 5 + Math.random() * 5; vel.push([Math.sin(b) * Math.cos(a) * v, Math.cos(b) * v, Math.sin(b) * Math.sin(a) * v]); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const colors = [0xff4d4d, 0xffd23a, 0x4dff88, 0x3ad0ff, 0xd56bff, 0xff8a2a];
  const points = new THREE.Points(geo, new THREE.PointsMaterial({ color: colors[Math.random() * colors.length | 0], size: .5, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  points.frustumCulled = false; scene.add(points); bursts.push({ points, vel, life: 1.8 });
  snd(110 + Math.random() * 90, .5, .4, 1);
}
const baseDrawG = draw;
draw = function () {
  baseDrawG();
  const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now;
  if (phase === 'over' && !wasOver && victory()) { party = 10; nextShot = 0; }
  wasOver = phase === 'over';
  if (party > 0 && phase === 'over') { party -= dt; if ((nextShot -= dt) <= 0) { nextShot = .35 + Math.random() * .3; launch(); } }
  for (let i = bursts.length; i--;) {
    const b = bursts[i], p = b.points.geometry.attributes.position.array;
    b.life -= dt;
    b.vel.forEach((v, j) => { v[1] -= 4 * dt; p[j * 3] += v[0] * dt; p[j * 3 + 1] += v[1] * dt; p[j * 3 + 2] += v[2] * dt; v[0] *= .98; v[2] *= .98; });
    b.points.geometry.attributes.position.needsUpdate = true; b.points.material.opacity = Math.max(0, Math.min(1, b.life));
    if (b.life <= 0) { scene.remove(b.points); b.points.geometry.dispose(); b.points.material.dispose(); bursts.splice(i, 1); }
  }
};
const baseStartG = startRound;
startRound = function () { if (round === 0) turretStock = mineStock = 0; party = 0; clearGear(); baseStartG(); };
const baseExitG = exitToMenu;
exitToMenu = function () { party = 0; turretStock = mineStock = 0; clearGear(); baseExitG(); };
$('toMenu').onclick = () => exitToMenu();
}

renderCases(); renderInventory();
})();
