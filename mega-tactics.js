// mega-tactics.js — FPV в сети, фиксы, скины дрона, ЛЦУ, чувствительность и медали. Подключается самым последним.
(() => {
'use strict';
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const online = () => !!net.match;
const rarity = id => RARITIES.find(r => r.id === id);

// ======================= СКИНЫ ДРОНА И КЕЙС =======================
const DRONE_SKINS = [
  { name: 'Карбон-стандарт', rarity: 'common', frame: '#2b3136', mark: '#454e55', charge: '#55602f', hud: '#8dff9d', chance: 45 },
  { name: 'Пустынный песок', rarity: 'uncommon', frame: '#b99a62', mark: '#7d6338', charge: '#8a7446', hud: '#ffbe3d', chance: 32 },
  { name: 'Ледяной шторм', rarity: 'rare', frame: '#e8f6ff', mark: '#3f8fd0', charge: '#8ec9ee', hud: '#6fe3ff', chance: 15 },
  { name: 'Кибер-неон', rarity: 'epic', frame: '#3a1170', mark: '#ff3fc8', charge: '#8a2be2', hud: '#ff5ce1', chance: 6 },
  { name: 'Багровый дракон', rarity: 'legendary', frame: '#120608', mark: '#e0241f', charge: '#7a0d10', hud: '#ff4040', chance: 1.6 },
  { name: 'Золотой Коготь', rarity: 'mythic', frame: '#e8b830', mark: '#fff2a8', charge: '#c9951c', hud: '#ffd84a', chance: .4 }
];
const CASE_ID = 'drone_case';
if (!CASES.some(c => c.id === CASE_ID)) CASES.push({ id: CASE_ID, name: 'Контейнер БПЛА', price: 1100, desc: 'Эксклюзивные раскраски для FPV-дрона и боевого снаряжения.' });

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
const previews = [];
function preview(i) {
  if (previews[i]) return previews[i];
  const s = DRONE_SKINS[i], c = canvas(400, 200), g = c.getContext('2d');
  if (i === 5) { g.shadowColor = '#ffd84a'; g.shadowBlur = 24; }
  g.lineCap = 'round';
  for (const [x, y] of [[90, 50], [310, 50], [90, 150], [310, 150]]) {
    g.strokeStyle = s.frame; g.lineWidth = 16; g.beginPath(); g.moveTo(200, 100); g.lineTo(x, y); g.stroke();
    g.strokeStyle = s.mark; g.lineWidth = 4; g.beginPath(); g.moveTo(200, 100); g.lineTo(x, y); g.stroke();
    g.strokeStyle = '#bfe9ff99'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, 58, 20, 0, 0, 7); g.stroke();
    g.fillStyle = s.mark; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill();
  }
  g.fillStyle = s.frame; g.fillRect(166, 68, 68, 62); g.fillStyle = s.charge; g.fillRect(180, 124, 40, 34);
  g.fillStyle = s.mark; g.fillRect(172, 80, 56, 8); g.fillStyle = '#101418'; g.beginPath(); g.arc(200, 104, 14, 0, 7); g.fill();
  g.fillStyle = '#59b7ff'; g.beginPath(); g.arc(200, 104, 7, 0, 7); g.fill();
  return previews[i] = c.toDataURL();
}
function crateArt() {
  const c = canvas(320, 190), g = c.getContext('2d');
  g.fillStyle = '#24313a'; g.fillRect(36, 56, 248, 110); g.fillStyle = '#4b6170'; g.fillRect(36, 40, 248, 26);
  g.strokeStyle = '#05080a'; g.lineWidth = 4; g.strokeRect(36, 40, 248, 126);
  g.fillStyle = '#c9a13b'; for (const x of [56, 244]) g.fillRect(x, 40, 20, 126);
  g.strokeStyle = '#8dff9d'; g.lineWidth = 6;
  for (const [x, y] of [[120, 88], [200, 88], [120, 136], [200, 136]]) { g.beginPath(); g.moveTo(160, 112); g.lineTo(x, y); g.stroke(); g.beginPath(); g.arc(x, y, 14, 0, 7); g.stroke(); }
  g.fillStyle = '#8dff9d'; g.font = 'bold 18px Verdana'; g.textAlign = 'center'; g.fillText('БПЛА · 06', 160, 30);
  return c.toDataURL();
}
function droneDrop(forced) {
  let index = DRONE_SKINS.findIndex(s => s.rarity === forced);
  if (index < 0) { let n = Math.random() * 100; index = 0; for (let i = 0; i < 6; i++) { n -= DRONE_SKINS[i].chance; if (n < 0) { index = i; break; } } }
  const s = DRONE_SKINS[index], r = rarity(s.rarity);
  return { id: 'drn_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), caseId: CASE_ID, kind: 'drone', name: s.name, skin: index, weapon: 'FPV-дрон', weaponId: -1,
    rarity: r.id, rarityName: r.name, rarityColor: r.color, wear: 'Прямо с завода', statTrak: 0, created: Date.now(), sell: Math.max(35, Math.round(r.value * (.8 + Math.random() * .4))) };
}
const baseCreate = createDrop;
createDrop = (caseId, forced) => caseId === CASE_ID ? droneDrop(forced?.id || forced) : baseCreate(caseId, forced);

const image = (src, cls = 'cp-art') => { const img = make('img', cls); img.src = src; img.alt = ''; return img; };
function equipDrone(index) { profile.equippedDroneSkin = index; saveProfile(); paintDrone(); renderInventory(); uiTone(900, .1); }
const baseTrack = renderCaseTrack;
renderCaseTrack = function (winner) {
  if (activeCase.id !== CASE_ID) return baseTrack(winner);
  const track = $('caseTrack'); track.textContent = ''; track.style.transition = 'none'; track.style.transform = 'translateX(0)';
  for (let i = 0; i < 24; i++) {
    const item = i === 18 ? winner : droneDrop(), cell = make('div', 'case-cell'), label = make('span', '', item.rarityName);
    cell.style.borderColor = label.style.color = item.rarityColor;
    cell.append(label, image(preview(item.skin)), make('strong', '', item.name)); track.append(cell);
  }
  return track;
};
const contents = make('div', 'modal'); contents.id = 'droneContents'; document.body.append(contents);
function showContents() {
  contents.textContent = '';
  const panel = make('div', 'case-panel'), grid = make('div', 'l-inventory'), close = make('button', 'l-btn secondary', 'ЗАКРЫТЬ');
  close.onclick = () => contents.classList.remove('open');
  DRONE_SKINS.forEach(s => { const card = make('article', 'l-item rarity-' + s.rarity); card.append(image(preview(DRONE_SKINS.indexOf(s))), make('h4', '', s.name), make('small', '', `${rarity(s.rarity).name} · ${s.chance}%`)); grid.append(card); });
  panel.append(make('h2', '', 'Контейнер БПЛА: содержимое'), grid, close); contents.append(panel); contents.classList.add('open');
}
const baseCases = renderCases;
renderCases = function () {
  baseCases();
  const card = $('caseGrid').children[CASES.findIndex(c => c.id === CASE_ID)];
  if (!card) return;
  card.querySelector('img').src = crateArt();
  const odds = card.querySelector('.cp-odds');
  if (odds) { odds.textContent = ''; DRONE_SKINS.forEach(s => { const r = rarity(s.rarity), span = make('span', '', `${r.name} ${s.chance}%`); span.style.color = r.color; odds.append(span); }); }
  const look = [...card.querySelectorAll('button')].find(b => b.textContent === 'СОДЕРЖИМОЕ');
  if (look) look.onclick = showContents;
};
const baseInventory = renderInventory;
renderInventory = function () {
  baseInventory();
  const list = [...profile.inventory].sort((a, b) => inventoryNewest ? b.created - a.created : a.created - b.created), cards = $('inventoryGrid').children;
  list.forEach((item, i) => {
    if (item.kind !== 'drone' || !cards[i]) return;
    const card = cards[i], row = make('div', 'l-row'), used = (profile.equippedDroneSkin || 0) === item.skin;
    const equip = make('button', used ? 'l-btn secondary' : 'l-btn', used ? 'ЭКИПИРОВАНО' : 'ЭКИПИРОВАТЬ'); equip.disabled = used; equip.onclick = () => equipDrone(item.skin);
    const sell = make('button', 'l-btn secondary', `ПРОДАТЬ · ${item.sell} CR`);
    sell.onclick = () => {
      profile.credits += item.sell; profile.inventory = profile.inventory.filter(x => x.id !== item.id);
      if (used && item.skin && !profile.inventory.some(x => x.kind === 'drone' && x.skin === item.skin)) { profile.equippedDroneSkin = 0; paintDrone(); }
      saveProfile(); refreshCredits(); renderInventory();
    };
    row.append(equip, sell); card.textContent = '';
    card.append(image(preview(item.skin)), make('h4', '', `FPV-дрон | ${item.name}`), make('small', 'rarity-label', item.rarityName), row);
  });
};
// дроны не участвуют в контракте обмена оружия
const baseTradeList = tradeList;
tradeList = function () { const all = profile.inventory; profile.inventory = all.filter(i => i.kind !== 'drone'); try { baseTradeList(); } finally { profile.inventory = all; } };

// перекраска 3D-модели и интерфейса
const roles = { '15181c': 'frame', '55602f': 'charge', '7c8790': 'metal' };
function paintModel(model, index) {
  const s = DRONE_SKINS[index] || DRONE_SKINS[0];
  model.traverse(o => {
    if (!o.isMesh) return;
    if (!o.userData.role) o.userData.role = roles[o.material.color.getHexString()] || 'other';
    if (o.userData.role === 'other') return;
    o.material.color.set(o.userData.role === 'frame' ? s.frame : o.userData.role === 'charge' ? s.charge : s.mark);
    if (o.material.emissive) { o.material.emissive.set(index === 5 ? 0x4a3300 : index === 3 ? 0x1c0636 : 0x000000); }
  });
}
function paintDrone() {
  const index = profile.equippedDroneSkin || 0, hud = $('fpvHud');
  if (!window.fpv) return;
  paintModel(fpv.drone, index);
  hud.style.color = DRONE_SKINS[index]?.hud || DRONE_SKINS[0].hud;
  hud.querySelector('.frame').style.borderColor = hud.style.color;
}

// ======================= FPV В СЕТИ =======================
let roomAllow = true;
window.fpvAllowed = () => !online() || roomAllow;
const remotes = new Map();
function dropRemote(id) { const r = remotes.get(id); if (!r) return; scene.remove(r.model); r.model.traverse(o => o.material?.dispose?.()); remotes.delete(id); }
const clearRemotes = () => [...remotes.keys()].forEach(dropRemote);
on.fpv_state = m => {
  if (!online() || !byId(m.id) || !window.fpv) return;
  let r = remotes.get(m.id);
  if (!r) {
    const links = fpv.drone.userData; fpv.drone.userData = {};
    const model = fpv.drone.clone(true);
    fpv.drone.userData = links;
    model.traverse(o => { if (o.material) { o.material = o.material.clone(); o.userData = { ...o.userData }; } });
    model.visible = true; model.position.set(m.x, m.y, m.z); scene.add(model);
    paintModel(model, m.skin); remotes.set(m.id, r = { model });
  }
  Object.assign(r, { x: m.x, y: m.y, z: m.z, yaw: m.yaw, pitch: m.pitch, roll: m.roll, seen: performance.now() });
};
on.fpv_boom = m => { if (!online() || !window.fpv) return; dropRemote(m.id); fpv.netExplosion(m.x, m.y, m.z); }; // урон присылает сервер через took_damage
on.fpv_hit = m => { window.fpv?.damageDrone(m.dmg); };
window.fpvOnBoom = (x, y, z, destroyed) => { stats().destroyed += destroyed; if (online()) send({ type: 'fpv_boom', x, y, z }); };
setInterval(() => {
  const f = window.fpv?.fly;
  if (f && online()) send({ type: 'fpv_state', x: f.x, y: f.y, z: f.z, yaw: f.yaw, pitch: f.pitch, roll: f.roll, skin: profile.equippedDroneSkin || 0 });
}, 60);
// выстрелы по чужим дронам
const baseFire = fire;
fire = function (p) {
  const before = p.cd, yaw = p.yaw, pitch = p.pitch;
  baseFire(p);
  if (p !== me || !online() || p.cd === before || p.cd <= 0 || !remotes.size) return;
  const gun = p.guns?.[p.slot]; if (!gun) return;
  const o = eye(p), c = Math.cos(pitch), d = [-Math.sin(yaw) * c, Math.sin(pitch), -Math.cos(yaw) * c], range = gun.id ? wallDist(o, d) : Math.min(2.3, wallDist(o, d));
  for (const [id, r] of remotes) {
    if (byId(id)?.team === me.team) continue;
    const dx = r.x - o[0], dy = r.y - o[1], dz = r.z - o[2], along = dx * d[0] + dy * d[1] + dz * d[2];
    if (along > 0 && along < range && Math.hypot(dx - d[0] * along, dy - d[1] * along, dz - d[2] * along) < .45) { send({ type: 'fpv_hit', targetId: id, dmg: Math.max(9, Math.min(25, W[gun.id][2] / 3)) }); uiTone(1600, .05); break; }
  }
};

// переключатель в приватной комнате
const roomLabel = make('label', 'mt-room'), roomBoxInput = make('input'), roomText = make('span');
roomBoxInput.type = 'checkbox'; roomBoxInput.id = 'roomFpv'; roomBoxInput.checked = true;
roomLabel.append(roomBoxInput, roomText); $('roomBox').append(roomLabel);
const paintRoom = () => roomText.textContent = ` FPV-дроны: ${roomBoxInput.checked ? 'РАЗРЕШЕНЫ' : 'ЗАПРЕЩЕНЫ'}`;
roomBoxInput.onchange = () => { paintRoom(); send({ type: 'private_settings', mapId: +$('roomMap').value, mode: $('roomMode').value, allowFpv: roomBoxInput.checked }); };
paintRoom();
const baseLobby = on.private_lobby;
on.private_lobby = m => { baseLobby(m); roomBoxInput.checked = m.allowFpv !== false; roomBoxInput.disabled = !m.host; paintRoom(); };
const baseFound = on.match_found;
on.match_found = m => { roomAllow = m.allowFpv !== false; clearRemotes(); baseFound(m); };

// ======================= БОЙ НАСМЕРТЬ И СВЕТОВАЯ =======================
let startedMode = '', matchOver = false;
document.body.insertAdjacentHTML('beforeend', '<div id="dmEnd" class="modal"><div class="case-panel small"><h2 id="dmTitle"></h2><p id="dmText"></p><button class="l-btn" id="dmExit">В ГЛАВНОЕ МЕНЮ</button></div></div>');
$('dmExit').onclick = () => exitToMenu();
const deathmatch = () => startedMode === 'dm' && !online();
function finishDeathmatch() {
  if (matchOver) return;
  matchOver = true; phase = 'over'; down = false; window.fpv?.endFlight(false);
  const leader = actors.reduce((a, b) => b.k > a.k ? b : a, me), won = leader === me && me.k > 0, money = 200 + me.k * 20 + (won ? 300 : 0);
  profile.matches = (Number(profile.matches) || 0) + 1; if (won) profile.wins = (Number(profile.wins) || 0) + 1;
  profile.credits = (Number(profile.credits) || 0) + money;
  // season-gungame принимает записи XP только свои: заменяем поле, он защитит его снова при сохранении
  Object.defineProperty(profile, 'bpXp', { configurable: true, enumerable: true, writable: true, value: Math.min(40625, (Number(profile.bpXp) || 0) + 200) });
  saveProfile(); refreshCredits();
  $('dmTitle').textContent = won ? 'Бой насмерть: победа!' : 'Бой насмерть окончен';
  $('dmText').textContent = `Лидер: ${leader.name} (${leader.k}) · Ваши убийства: ${me.k} · Награда: ${money} CR и +200 XP`;
  $('dmEnd').classList.add('open'); document.exitPointerLock?.(); checkMedals();
}
let roundKills = 0;
const baseStart = startRound;
startRound = function () {
  startedMode = selectedMode; matchOver = false; roundKills = 0; clearRemotes(); $('dmEnd').classList.remove('open');
  baseStart();
  if (deathmatch()) timer = 300;
};
const baseEnd = endRound;
endRound = function (team, why) { if (deathmatch()) return finishDeathmatch(); baseEnd(team, why); };
const baseUpdate = update;
update = function (dt) {
  if (deathmatch() && phase === 'live' && timer <= dt) return finishDeathmatch();
  baseUpdate(dt);
};

const baseExplode = explode;
explode = function (n) {
  if (n.type !== 2) { const before = boxes.length; baseExplode(n); if (n.type === 0 && n.p === me && before > boxes.length) stats().destroyed += before - boxes.length; return; }
  const [x, y, z] = n.pos, at = { x, z, y: Math.max(0, y - 1), duck: true };
  const affected = q => {
    const dx = x - q.x, dz = z - q.z, r = Math.hypot(dx, dz);
    return q.alive && r <= 14 && (-Math.sin(q.yaw) * dx - Math.cos(q.yaw) * dz) / (r || 1) > .35 && sees(at, q);
  };
  const state = actors.map(q => ({ q, blind: q.blind || 0, hit: affected(q) })), mine = state.find(s => s.q === me);
  const sound = snd; if (!mine.hit) snd = (f, dur, ...rest) => { if (!(f === 4000 && dur === 3)) sound(f, dur, ...rest); };
  try { baseExplode(n); } finally { snd = sound; }
  for (const s of state) s.q.blind = s.hit ? 3 : s.blind;
  if (!mine.hit && me.blind <= 0) { me.blind = 0; $('flash').style.opacity = 0; }
};

// ======================= ЛЦУ, СНЕГ, ЧУВСТВИТЕЛЬНОСТЬ, КАСАНИЯ =======================
let laserOn = false;
const laserGeo = new THREE.BufferGeometry(); laserGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
const laser = new THREE.Line(laserGeo, new THREE.LineBasicMaterial({ color: 0x35ff5a, transparent: true, opacity: .65 }));
const dot = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 8), new THREE.MeshBasicMaterial({ color: 0x9dffad }));
laser.frustumCulled = false; laser.visible = dot.visible = false; scene.add(laser, dot);
const muzzle = new THREE.Vector3();
function updateLaser() {
  const gun = me.guns?.[me.slot];
  laser.visible = dot.visible = laserOn && phase !== 'menu' && me.alive && me.slot < 3 && !!gun?.id && !window.fpv?.fly && !zoom;
  if (!laser.visible) return;
  const o = eye(me), c = Math.cos(me.pitch), d = [-Math.sin(me.yaw) * c, Math.sin(me.pitch), -Math.cos(me.yaw) * c];
  let t = Math.min(80, wallDist(o, d));
  for (const q of actors) if (q !== me && q.alive) t = Math.min(t, slab(o, d, [q.x - .35, q.y, q.z - .35], [q.x + .35, q.y + (q.duck ? 1.4 : 1.85), q.z + .35]));
  muzzle.set(.16, -.14, -.6).applyQuaternion(cam.quaternion).add(cam.position);
  const p = laserGeo.attributes.position.array;
  p[0] = muzzle.x; p[1] = muzzle.y; p[2] = muzzle.z; p[3] = o[0] + d[0] * t; p[4] = o[1] + d[1] * t; p[5] = o[2] + d[2] * t;
  laserGeo.attributes.position.needsUpdate = true; dot.position.set(p[3], p[4], p[5]); dot.scale.setScalar(Math.max(.6, t / 14));
}
addEventListener('keydown', e => { if (e.code === 'KeyL' && !e.repeat && phase !== 'menu' && !window.fpv?.fly) { laserOn = !laserOn; say(laserOn ? 'ЛЦУ включён' : 'ЛЦУ выключен', 1.2); } });

// снег: копия облака, где снежинки внутри зданий убраны под землю
let snowSource = null, snowCopy = null;
function updateSnow() {
  if (!snowSource) {
    snowSource = scene.children.find(o => o.isPoints && o.geometry.attributes.position.count === 900);
    if (!snowSource) return;
    snowCopy = new THREE.Points(snowSource.geometry.clone(), snowSource.material.clone()); snowCopy.frustumCulled = false; scene.add(snowCopy);
    snowSource.material.visible = false;
  }
  snowCopy.visible = snowSource.visible;
  if (!snowCopy.visible) return;
  snowCopy.position.copy(snowSource.position);
  const from = snowSource.geometry.attributes.position.array, to = snowCopy.geometry.attributes.position.array;
  for (let i = 0; i < from.length; i += 3) {
    const x = from[i] + snowSource.position.x, y = from[i + 1], z = from[i + 2] + snowSource.position.z;
    to[i] = from[i]; to[i + 2] = from[i + 2]; to[i + 1] = y < 5.5 && MAP[z / S | 0]?.[x / S | 0] === 'h' ? -100 : y;
  }
  snowCopy.geometry.attributes.position.needsUpdate = true;
}

let sens = 1;
try { const v = parseFloat(localStorage.getItem('saltSens')); if (v >= .3 && v <= 2.5) sens = v; } catch (e) {}
let beforeYaw = 0, beforePitch = 0;
// игра поворачивает камеру как раньше, а мы масштабируем получившийся поворот
for (const type of ['mousemove', 'touchmove']) {
  addEventListener(type, () => { beforeYaw = me.yaw; beforePitch = me.pitch; }, { capture: true, passive: true });
  addEventListener(type, () => {
    if (phase === 'menu' || sens === 1) return;
    me.yaw = beforeYaw + (me.yaw - beforeYaw) * sens;
    me.pitch = Math.max(-1.5, Math.min(1.5, beforePitch + (me.pitch - beforePitch) * sens));
  }, { passive: true });
}
const panel = document.querySelector('#pausePanel .panel'), sensLabel = make('label');
sensLabel.innerHTML = 'Чувствительность прицела <input id="sensRange" type="range" min="0.3" max="2.5" step="0.05"> <span></span>';
panel.insertBefore(sensLabel, panel.querySelector('.row'));
const slider = sensLabel.querySelector('input'); slider.value = sens; sensLabel.querySelector('span').textContent = sens.toFixed(2);
slider.oninput = () => { sens = +slider.value; sensLabel.querySelector('span').textContent = sens.toFixed(2); try { localStorage.setItem('saltSens', String(sens)); } catch (e) {} };
addEventListener('touchstart', e => {
  if (!window.fpv?.fly || !e.target.closest?.('#tFire')) return;
  e.preventDefault(); e.stopImmediatePropagation(); fpv.detonate();
}, { capture: true, passive: false });

// ======================= СТАТИСТИКА И МЕДАЛИ =======================
function stats() {
  if (!profile.stats) profile.stats = { kills: 0, deaths: 0, heads: 0, sniper: 0, drone: 0, destroyed: 0, knife: 0, first: 0 };
  return profile.stats;
}
const MEDALS = [
  ['first', 'Первая кровь', 'Первое убийство в раунде', 1, () => stats().first],
  ['sniper', 'Снайпер', '25 убийств из «Иглы»', 25, () => stats().sniper],
  ['drone', 'Оператор БПЛА', '10 убийств дроном', 10, () => stats().drone],
  ['destroy', 'Разрушитель', 'Разрушить 100 объектов', 100, () => stats().destroyed],
  ['knife', 'Мастер клинка', '10 убийств клинком', 10, () => stats().knife],
  ['veteran', 'Ветеран', '500 убийств', 500, () => stats().kills],
  ['collector', 'Коллекционер', '30 предметов в инвентаре', 30, () => profile.inventory.length],
  ['legend', 'Легенда Сезона', '50 уровень пропуска', 40625, () => Number(profile.bpXp) || 0]
];
function checkMedals() {
  if (!Array.isArray(profile.medals)) profile.medals = [];
  const fresh = MEDALS.filter(m => !profile.medals.includes(m[0]) && m[4]() >= m[3]);
  if (!fresh.length) return;
  for (const m of fresh) { profile.medals.push(m[0]); profile.credits = (Number(profile.credits) || 0) + 250; }
  saveProfile(); refreshCredits();
  if (phase !== 'menu') say(`Медаль «${fresh[0][1]}»: +${fresh.length * 250} CR`, 3);
}
const statsCard = make('div', 'l-card mt-stats'); $('profilePage').append(statsCard);
function renderStats() {
  checkMedals();
  const s = stats();
  statsCard.textContent = '';
  statsCard.append(make('span', 'l-kicker', 'БОЕВАЯ СТАТИСТИКА И МЕДАЛИ'),
    make('h3', '', `У/С (K/D): ${(s.kills / Math.max(1, s.deaths)).toFixed(2)} · Хедшоты: ${s.kills ? Math.round(s.heads / s.kills * 100) : 0}% · Убийства: ${s.kills} · Смерти: ${s.deaths}`));
  const grid = make('div', 'mt-medals');
  for (const [id, name, text, need, value] of MEDALS) {
    const got = profile.medals.includes(id), card = make('div', 'mt-medal' + (got ? ' got' : '')), bar = make('progress');
    bar.max = need; bar.value = Math.min(need, value());
    card.append(make('b', '', (got ? '🏅 ' : '') + name), make('small', '', text), bar, make('small', '', got ? 'Получено · +250 CR' : `${Math.min(need, value())} / ${need}`)); grid.append(card);
  }
  statsCard.append(grid);
}
document.querySelector('[data-page="profilePage"]').addEventListener('click', renderStats);
const baseDamage = damage;
damage = function (q, dmg, by, how, head) {
  const alive = q.alive;
  baseDamage(q, dmg, by, how, head);
  if (!alive || q.alive) return;
  const s = stats(), enemy = by && by !== q && by.team !== q.team;
  if (enemy) roundKills++;
  if (q === me) { s.deaths++; saveProfile(); }
  if (by !== me || !enemy) return;
  s.kills++; if (head) s.heads++; if (roundKills === 1) s.first++;
  if (how.name === 'Игла') s.sniper++; if (how.name === 'FPV-дрон') s.drone++; if (how.name === 'Клинок') s.knife++;
  saveProfile(); checkMedals();
};

const baseDraw = draw;
draw = function () {
  baseDraw();
  updateLaser(); updateSnow();
  const now = performance.now();
  for (const [id, r] of remotes) {
    if (now - r.seen > 500) { dropRemote(id); continue; }
    r.model.position.x += (r.x - r.model.position.x) * .35; r.model.position.y += (r.y - r.model.position.y) * .35; r.model.position.z += (r.z - r.model.position.z) * .35;
    r.model.rotation.set(r.pitch * .3, r.yaw, r.roll, 'YXZ');
    r.model.children.forEach(o => { if (!o.isMesh) o.rotation.y = now * .06; });
  }
};
const baseApply = applyProfile;
applyProfile = function (data) { baseApply(data); paintDrone(); renderStats(); };
const baseExit = exitToMenu;
exitToMenu = function () { baseExit(); clearRemotes(); roomAllow = true; laserOn = false; startedMode = ''; $('dmEnd').classList.remove('open'); renderStats(); };
$('toMenu').onclick = () => exitToMenu();

const style = make('style');
style.textContent = `.mt-room{display:block;margin-top:10px;font-size:13px}.mt-stats{margin-top:14px}.mt-medals{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px}
.mt-medal{display:flex;flex-direction:column;gap:4px;padding:8px;background:#0a1319;border:1px solid #334650;font-size:12px;opacity:.75}.mt-medal.got{opacity:1;border-color:#fbbf24;box-shadow:0 0 12px #fbbf2455}.mt-medal progress{width:100%;accent-color:#ff9d00}
#droneContents .l-item{color:#eef;min-height:150px}#dmEnd{color:#eef}`;
document.head.append(style);
paintDrone(); renderCases(); renderInventory(); renderStats();
})();
