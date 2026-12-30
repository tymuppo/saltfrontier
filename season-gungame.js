// season-gungame.js — «Гонка вооружений» и боевой пропуск на 50 уровней. Подключается после cases-pro.js.
(() => {
'use strict';
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

// ======================= ОПЫТ И ПРОПУСК =======================
const MAX_LEVEL = 50;
const xpForLevel = lvl => 200 + (lvl - 1) * 25;
const MAX_XP = Array.from({ length: MAX_LEVEL }, (_, i) => xpForLevel(i + 1)).reduce((a, b) => a + b, 0);
function progress(xp) {
  let level = 0, rest = Math.max(0, Math.min(MAX_XP, xp));
  while (level < MAX_LEVEL && rest >= xpForLevel(level + 1)) { rest -= xpForLevel(level + 1); level++; }
  return { level, rest, need: level < MAX_LEVEL ? xpForLevel(level + 1) : 0 };
}

// Старый обработчик cases-pro тоже пишет в profile.bpXp и ограничивает его 6000.
// Поэтому поле принимает только записи этого модуля: двойного начисления и обрезания нет.
let writing = false;
function guard() {
  const target = profile, current = Object.getOwnPropertyDescriptor(target, 'bpXp');
  if (!Array.isArray(target.bp50Claimed)) target.bp50Claimed = [];
  if (current && current.get) return;
  let value = Number(target.bpXp) || 0;
  Object.defineProperty(target, 'bpXp', { enumerable: true, configurable: true, get: () => value, set: v => { if (writing) value = v; } });
}
function setXp(value) { writing = true; profile.bpXp = value; writing = false; }
function gainXp(amount) {
  guard();
  setXp(Math.min(MAX_XP, profile.bpXp + amount));
  saveProfile();
  renderPass();
}

const CASE_BY_LEVEL = lvl => lvl <= 10 ? 'salt' : lvl <= 20 ? 'amber' : lvl <= 30 ? 'azure' : lvl <= 40 ? 'smuggle' : 'elite';
const SPECIAL = {
  15: { weaponId: 5, skin: 10, rarity: 'epic', name: 'Импульс Сезона' },
  35: { weaponId: 2, skin: 2, rarity: 'legendary', name: 'Королевский Янтарь' },
  50: { weaponId: 0, skin: 16, rarity: 'mythic', name: 'Властелин Рубежа' }
};
const CR_LEVELS = Array.from({ length: MAX_LEVEL }, (_, i) => i + 1).filter(n => n % 2 && !SPECIAL[n]);
function reward(level) {
  if (SPECIAL[level]) return { type: 'skin', ...SPECIAL[level] };
  if (level % 2) return { type: 'cr', amount: Math.round((300 + 2200 * CR_LEVELS.indexOf(level) / (CR_LEVELS.length - 1)) / 50) * 50 };
  return { type: 'case', caseId: CASE_BY_LEVEL(level) };
}
const caseData = id => CASES.find(c => c.id === id);
// арт кейса берём с уже нарисованной карточки cases-pro
const caseImage = id => document.querySelectorAll('#caseGrid img.cp-case')[CASES.findIndex(c => c.id === id)]?.src || '';

const style = make('style');
style.textContent = `
.cp-pass{display:none!important}
.sg-pass{margin-bottom:18px;min-width:0;background:linear-gradient(135deg,#141a2e,#0a1319 60%,#231433)!important;border:1px solid #6c4bd0!important}
.sg-head{display:flex;gap:16px;align-items:center;flex-wrap:wrap}
.sg-badge{width:86px;height:86px;flex:none;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;border:3px solid #00d2ff;box-shadow:0 0 18px #00d2ff,inset 0 0 18px #00d2ff66;font:900 32px Arial;color:#fff}
.sg-badge small{font-size:9px;letter-spacing:2px;color:#8ae6ff}
.sg-info{flex:1;min-width:200px}.sg-info h3{margin:0 0 8px}
.sg-bar{height:16px;background:#05090d;border:1px solid #42506a;overflow:hidden}.sg-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ff9d00,#ff4fd8,#00d2ff);transition:width .8s ease}
.sg-text{font-size:12px;color:#b9c9d6;margin-top:6px}
.sg-strip{display:flex;gap:8px;overflow-x:auto;padding:12px 2px 6px;scroll-behavior:smooth;touch-action:pan-x}
.sg-card{flex:0 0 138px;min-height:176px;display:flex;flex-direction:column;justify-content:space-between;align-items:center;text-align:center;gap:6px;padding:8px;background:#0a1319;border:1px solid #334650;font-size:11px;opacity:.62}
.sg-card.reached{opacity:1;border-color:#ff9d00}.sg-card.current{opacity:1;box-shadow:0 0 16px #00d2ff;border-color:#00d2ff}
.sg-card img{width:100%;height:62px;object-fit:contain}.sg-card .sg-money{font:900 22px Arial;color:#ffc15c;margin:14px 0}
.sg-card.rarity-epic{border:2px solid #ec4899;opacity:1}.sg-card.rarity-legendary{border:2px solid #ef4444;opacity:1;box-shadow:0 0 14px #ef444477}
.sg-card.rarity-mythic{border:2px solid #fbbf24;opacity:1;animation:sgGold 1.6s ease-in-out infinite alternate}
@keyframes sgGold{from{box-shadow:0 0 6px #fbbf2455}to{box-shadow:0 0 26px #fbbf24}}
.sg-card button{width:100%;padding:7px;font-size:10px}
#ggHud{display:none;position:fixed;left:50%;top:76px;transform:translateX(-50%);z-index:9;pointer-events:none;background:#08161ad9;border-bottom:3px solid #ff9d00;padding:6px 14px;font-size:13px;font-weight:bold;white-space:nowrap;text-align:center}
#ggEnd{display:none;position:fixed;inset:0;z-index:25;align-items:center;justify-content:center;background:#02070bcc}#ggEnd div{background:#101c24;border-top:4px solid #fbbf24;padding:24px 32px;text-align:center;max-width:90vw}
@media(max-width:900px),(max-height:500px){#ggHud{top:54px;font-size:10px;padding:4px 8px}.sg-badge{width:64px;height:64px;font-size:24px}}`;
document.head.append(style);

const panel = make('section', 'l-card sg-pass'), head = make('div', 'sg-head'), badge = make('div', 'sg-badge'), info = make('div', 'sg-info');
const badgeNumber = make('span'), bar = make('div', 'sg-bar'), fill = make('i'), text = make('div', 'sg-text'), note = make('div', 'sg-text'), strip = make('div', 'sg-strip');
const claimAllButton = make('button', 'l-btn', 'ЗАБРАТЬ ВСЕ ДОСТУПНЫЕ');
badge.append(badgeNumber, make('small', '', 'УРОВЕНЬ'));
bar.append(fill);
info.append(make('h3', '', 'БОЕВОЙ ПРОПУСК · СЕЗОН 01 (50 УРОВНЕЙ)'), bar, text, note);
head.append(badge, info, claimAllButton);
panel.append(head, strip);
$('casesPage').prepend(panel);

const available = () => Array.from({ length: progress(profile.bpXp).level }, (_, i) => i + 1).filter(n => !profile.bp50Claimed.includes(n));
function skinItem(level, data) {
  const r = rarityById(data.rarity);
  return { id: 'bp50_' + level, caseId: 'pass', name: data.name, skin: data.skin, weapon: W[data.weaponId][0], weaponId: data.weaponId, rarity: r.id, rarityName: r.name, rarityColor: r.color,
    wear: 'Прямо с завода', statTrak: 0, created: Date.now(), sell: r.value };
}
function claim(level) {
  guard();
  if (!available().includes(level)) return;
  const data = reward(level);
  if (data.type === 'case') {
    if (caseBusy) { note.textContent = 'Дождитесь, пока откроется предыдущий кейс.'; return; }
    const price = Number(caseData(data.caseId).price);
    profile.credits = (Number(profile.credits) || 0) + price; // цена тут же списывается открытием
    profile.bp50Claimed.push(level);
    openCase(data.caseId);
    if (!caseBusy) { profile.credits -= price; profile.bp50Claimed.pop(); }
  } else {
    profile.bp50Claimed.push(level);
    if (data.type === 'cr') profile.credits = (Number(profile.credits) || 0) + data.amount;
    else profile.inventory.unshift(skinItem(level, data));
  }
  saveProfile(); refreshCredits(); renderInventory(); renderPass(); uiTone(900, .2);
}
// всё сразу: кейсы открываются без анимации, предметы попадают в инвентарь
function claimAll() {
  guard();
  let money = 0, items = 0, cases = 0;
  for (const level of available()) {
    const data = reward(level);
    profile.bp50Claimed.push(level);
    if (data.type === 'cr') money += data.amount;
    else if (data.type === 'skin') { profile.inventory.unshift(skinItem(level, data)); items++; }
    else { profile.inventory.unshift(createDrop(data.caseId)); cases++; items++; }
  }
  profile.credits = (Number(profile.credits) || 0) + money;
  if (cases) setXp(Math.min(MAX_XP, profile.bpXp + 150 * cases));
  saveProfile(); refreshCredits(); renderInventory(); renderPass(); uiTone(1100, .3);
  note.textContent = `Получено: ${money} CR, предметов: ${items}` + (cases ? `, открыто кейсов: ${cases}` : '');
}
claimAllButton.onclick = claimAll;

function renderPass() {
  guard();
  if ($('lobby').style.display === 'none') return; // во время матча ленту не перестраиваем
  const state = progress(profile.bpXp), open = available(), scroll = strip.scrollLeft;
  badgeNumber.textContent = state.level;
  fill.style.width = (state.need ? state.rest / state.need * 100 : 100) + '%';
  text.textContent = state.need ? `${state.rest} / ${state.need} XP до уровня ${state.level + 1} · всего ${profile.bpXp} XP` : `Пропуск пройден · ${profile.bpXp} XP`;
  claimAllButton.hidden = open.length < 2;
  strip.textContent = '';
  for (let n = 1; n <= MAX_LEVEL; n++) {
    const data = reward(n), done = profile.bp50Claimed.includes(n), ready = open.includes(n);
    const card = make('div', 'sg-card' + (n <= state.level ? ' reached' : '') + (n === Math.min(MAX_LEVEL, state.level + 1) ? ' current' : '') + (data.type === 'skin' ? ' rarity-' + data.rarity : ''));
    card.append(make('b', '', 'Уровень ' + n));
    if (data.type === 'cr') card.append(make('div', 'sg-money', `${data.amount} CR`));
    else {
      const img = make('img');
      img.src = data.type === 'case' ? caseImage(data.caseId) : weaponPreviewDataURL(data.weaponId, data.skin);
      img.alt = data.type === 'case' ? caseData(data.caseId).name : data.name;
      card.append(img, make('span', '', data.type === 'case' ? `Бесплатно: ${img.alt}` : `${W[data.weaponId][0]} | ${data.name}`));
    }
    const b = make('button', ready ? 'l-btn' : 'l-btn secondary', done ? '✓ Получено' : ready ? 'ЗАБРАТЬ' : 'Закрыто');
    b.disabled = !ready; b.onclick = () => claim(n);
    card.append(b); strip.append(card);
  }
  strip.scrollLeft = scroll;
}
function scrollToCurrent() {
  const card = strip.children[Math.min(MAX_LEVEL - 1, progress(profile.bpXp).level)];
  if (card) strip.scrollTo({ left: card.offsetLeft - strip.offsetLeft - strip.clientWidth / 2 + card.clientWidth / 2, behavior: 'smooth' });
}
document.querySelector('[data-page="casesPage"]').addEventListener('click', () => { renderPass(); requestAnimationFrame(scrollToCurrent); });

// задания: +200 XP за каждую новую полученную награду
const seen = new Set();
const questKeys = () => (profile.daily?.claimed || []).map(k => profile.daily.date + '|' + k);
const seedQuests = () => questKeys().forEach(k => seen.add(k));
guard(); seedQuests();
const baseSave = saveProfile;
saveProfile = function () {
  guard();
  let gained = 0;
  for (const k of questKeys()) if (!seen.has(k)) { seen.add(k); gained += 200; }
  if (gained) setXp(Math.min(MAX_XP, profile.bpXp + gained));
  baseSave();
  if (gained) renderPass();
};
const baseApply = applyProfile;
applyProfile = function (data) { baseApply(data); guard(); seedQuests(); renderPass(); };
const baseOpen = openCase;
openCase = function (id) { const busy = caseBusy; baseOpen(id); if (!busy && caseBusy) gainXp(150); };

// ======================= ГОНКА ВООРУЖЕНИЙ =======================
const LADDER = [1, 2, 3, 4, 5, 6, 0];
const gg = { active: false, ending: false, tier: new Map(), alive: new Map() };
const online = () => typeof net !== 'undefined' && !!net.match;
// прежние правила быстрых возрождений проверяют selectedMode === 'dm'
function asDeathmatch(fn) {
  if (!gg.active) return fn();
  const mode = selectedMode; selectedMode = 'dm';
  try { return fn(); } finally { selectedMode = mode; }
}
function equip(p) {
  const id = LADDER[gg.tier.get(p) || 0], slot = W[id][11];
  p.guns = {}; give(p, id); p.reload = 0; p.spray = 0;
  if (p === me) { me.nades = []; select(slot); }
}

const modeCard = make('article', 'l-card'); modeCard.dataset.modeCard = 'gungame';
const modeButton = make('button', 'secondary', 'ВЫБРАТЬ'); modeButton.dataset.mode = 'gungame';
modeCard.append(make('span', 'l-pill', 'АРКАДНЫЙ РЕЖИМ'), make('h3', '', 'Гонка вооружений'), make('p', '', 'Прокачивай оружие за каждое убийство от пистолета до финального керамбита!'), modeButton);
document.querySelector('[data-mode-card="dm"]').parentElement.append(modeCard);
modeButton.onclick = () => { selectedMode = 'gungame'; };
// после любого выбора режима подсвечиваем нужную карточку
document.addEventListener('click', e => {
  if (!e.target.closest('[data-mode]')) return;
  document.querySelectorAll('[data-mode-card]').forEach(card => {
    const chosen = card.dataset.modeCard === selectedMode;
    card.classList.toggle('selected', chosen);
    card.querySelector('[data-mode]')?.classList.toggle('secondary', !chosen);
  });
});

document.body.insertAdjacentHTML('beforeend', '<div id="ggHud"></div><div id="ggEnd"><div><h2 id="ggTitle"></h2><p id="ggReward"></p><button class="l-btn" id="ggExit">В ГЛАВНОЕ МЕНЮ</button></div></div>');
function reset() { gg.active = gg.ending = false; gg.tier.clear(); gg.alive.clear(); $('ggHud').style.display = 'none'; $('ggEnd').style.display = 'none'; }
$('ggExit').onclick = () => exitToMenu();

function finish(winner) {
  gg.ending = true;
  const won = winner.team === me.team;
  let money = won ? (winner === me ? 900 : 500) : 150;
  phase = 'over'; down = false;
  profile.matches = (Number(profile.matches) || 0) + 1;
  profile.credits = (Number(profile.credits) || 0) + money;
  if (won) { profile.wins = (Number(profile.wins) || 0) + 1; guard(); setXp(Math.min(MAX_XP, profile.bpXp + 300)); if (typeof quest === 'function') quest('wins'); }
  saveProfile(); refreshCredits();
  $('ggTitle').textContent = winner === me ? 'Победа! Вы прошли всю лестницу' : `${won ? 'Победа команды' : 'Поражение'}: ${winner.name} первым взял финал`;
  $('ggReward').textContent = `+${money} CR` + (won ? ' · +300 XP пропуска' : '');
  $('ggEnd').style.display = 'flex';
  document.exitPointerLock?.();
  uiTone(won ? 1200 : 300, .5);
}

const baseStart = startRound;
startRound = function () {
  gg.active = selectedMode === 'gungame' && !online();
  if (!gg.active) return baseStart();
  gg.ending = false; gg.tier.clear(); gg.alive.clear();
  asDeathmatch(baseStart);
  phase = 'live'; timer = 1e9; carrier = null; closeShop();
  for (const p of actors) { gg.tier.set(p, 0); gg.alive.set(p, p.alive); equip(p); }
  say('Гонка вооружений: каждое убийство — новое оружие', 4);
};
const baseUpdate = update;
update = function (dt) {
  if (!gg.active) return baseUpdate(dt);
  asDeathmatch(() => baseUpdate(dt));
  if (gg.ending) return;
  timer = 1e9; carrier = null;
  for (const d of droppedGuns.splice(0)) scene.remove(d.mesh); // чужое оружие в гонке не подбирается
  for (const p of actors) {
    const revived = p.alive && !gg.alive.get(p);
    gg.alive.set(p, p.alive);
    if (!p.alive) continue;
    const id = LADDER[gg.tier.get(p) || 0], slot = W[id][11], gun = p.guns?.[slot];
    if (revived || !gun || gun.id !== id) equip(p);
    else { gun.res = W[id][4] * 4; if (p.slot !== slot) { if (p === me) select(slot); else p.slot = slot; } }
  }
};
const baseDamage = damage;
damage = function (q, dmg, by, how, head) {
  const alive = q.alive;
  asDeathmatch(() => baseDamage(q, dmg, by, how, head));
  if (!alive || q.alive) return;
  const enemyKill = by && by !== q && by.team !== q.team;
  if (by === me && enemyKill) gainXp(50);
  if (!gg.active || gg.ending) return;
  q.respawnAt = T + 2.5; gg.alive.set(q, false);
  if (!enemyKill) return;
  const tier = gg.tier.get(by) || 0;
  if (tier === LADDER.length - 1) return finish(by);
  gg.tier.set(by, tier + 1);
  if (by.alive) equip(by);
  if (by === me) { say(`Новое оружие: ${W[LADDER[tier + 1]][0]}`, 1.5); uiTone(700, .12); setTimeout(() => uiTone(1100, .18), 110); }
};
const baseEnd = endRound;
endRound = function (team, why) {
  if (gg.active) return; // гонку завершает только убийство на последней ступени
  const was = phase;
  baseEnd(team, why);
  if (was !== 'over' && phase === 'over' && selectedMode === 'bomb' && score[0] > score[1]) gainXp(250);
};
const baseNade = throwNade;
throwNade = function (p, type) { if (!gg.active) baseNade(p, type); };
// на финальной ступени боты бегут к противнику вплотную
const baseBot = bot;
bot = function (p, dt) {
  if (!gg.active || (gg.tier.get(p) || 0) !== LADDER.length - 1) return baseBot(p, dt);
  if (p.blind > 0) return;
  let enemy = null, best = 1e9;
  for (const q of actors) if (q.alive && q.team !== p.team) { const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < best) { best = d; enemy = q; } }
  if (!enemy) return;
  p.think -= dt;
  if (p.think < 0) { p.think = .5; p.path = route(p, enemy.x, enemy.z); }
  const next = best < 4 ? [enemy.x, enemy.z] : p.path[0] || [enemy.x, enemy.z];
  const dx = next[0] - p.x, dz = next[1] - p.z, d = Math.hypot(dx, dz);
  if (d < .4 && p.path.length) p.path.shift();
  p.yaw = Math.atan2(-dx, -dz); p.pitch = 0; p.moving = best > 1.4;
  if (p.moving && d > .01) move(p, dx / d * 4.6 * dt, dz / d * 4.6 * dt, dt); else move(p, 0, 0, dt);
  if (best < 2.2 && sees(p, enemy)) fire(p);
};
// магазин в гонке закрыт
addEventListener('keydown', e => { if (gg.active && phase !== 'menu' && e.code === 'KeyB') { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
const baseDraw = draw;
draw = function () {
  baseDraw();
  if (!gg.active || phase === 'menu') return;
  const mine = gg.tier.get(me) || 0;
  let leader = me, top = mine;
  for (const p of actors) if ((gg.tier.get(p) || 0) > top) { top = gg.tier.get(p); leader = p; }
  $('ggHud').style.display = 'block';
  $('ggHud').textContent = `УРОВЕНЬ ОРУЖИЯ: ${mine + 1} / 7 (${W[LADDER[mine]][0]}) · ЛИДЕР: ${leader.name} (${top + 1}/7)`;
  $('top').textContent = 'ГОНКА ВООРУЖЕНИЙ';
};
const baseExit = exitToMenu;
exitToMenu = function () { reset(); baseExit(); renderPass(); };
$('toMenu').onclick = () => exitToMenu();

renderPass();
})();
