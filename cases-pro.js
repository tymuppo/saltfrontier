cd /tmp/m6; ls /mnt/user-data/uploads | grep -i cases; cat > p5.py <<'E'
s=open('cases-pro.js',encoding='utf-8').read()
def rep(a,b):
    global s
    assert a in s,a;s=s.replace(a,b,1)
def cut(a,b,new):
    global s
    i=s.index(a);j=s.index(b,i);s=s[:i]+new+s[j:]
rep("['Контрабандный штамп', '#4a4a32', '#d8c46a', .25, .7]);","['Контрабандный штамп', '#4a4a32', '#d8c46a', .25, .7],\n  ['Властелин Рубежа', '#0b0b10', '#ffcf3d', .8, .2]);")
rep("  else { for (let i = 0; i < 14; i++)","""  else if (n === 16) { g.strokeStyle = b; for (let y = 64; y < 1024; y += 128) for (let x = 64; x < 1024; x += 128) { g.lineWidth = 9; g.beginPath(); g.moveTo(x, y - 56); g.lineTo(x + 56, y); g.lineTo(x, y + 56); g.lineTo(x - 56, y); g.closePath(); g.stroke(); poly([[x, y - 22], [x + 22, y], [x, y + 22], [x - 22, y]], (x + y) % 256 ? '#00d2ff' : '#ff9d00'); } }
  else { for (let i = 0; i < 14; i++)""")
rep("CONTRA","CONTRA") if False else None
# пять коллекций по 12 скинов: по два на каждую редкость
cut("const COLLECTIONS = {","const caseKey = id =>",'''const COLLECTIONS = {
  salt: [[1,0,'Пыльный след',3],[4,0,'Сухой песок',3],[0,1,'Речная галька',3],[1,1,'Солевой налёт',12],[2,2,'Соляной кристалл',12],[5,2,'Карбоновый след',0],
    [3,3,'Белая соляная буря',12],[6,3,'Карбоновый монолит',0],[0,4,'Соляной клык',12],[4,4,'Соляной обелиск',12],[6,5,'Соляной шторм',12],[5,5,'Белое солнце',9]],
  amber: [[1,0,'Искра',13],[3,0,'Янтарная пыль',2],[2,1,'Старая гравировка',2],[5,1,'Медный жар',2],[0,2,'Тлеющий уголь',13],[4,2,'Лавовый поток',13],
    [6,3,'Ржавый закат',13],[3,3,'Огненный рой',13],[4,4,'Пасть дракона',6],[5,4,'Красный дракон',6],[2,5,'Коронный дракон',6],[0,5,'Алый серп',6]],
  azure: [[3,0,'Талый лёд',5],[5,0,'Синий лёд',5],[6,1,'Прилив',4],[4,1,'Снежный наст',14],[1,2,'Иней',14],[0,2,'Полярный коготь',5],
    [2,3,'Розовая плазма',9],[5,3,'Северное сияние',4],[0,4,'Вечная мерзлота',14],[6,4,'Плазменный луч',9],[1,5,'Плазменный приговор',9],[4,5,'Сверхновая',9]],
  smuggle: [[3,0,'Городской шум',8],[2,0,'Чёрный протокол',15],[4,1,'Теневой рынок',15],[5,1,'Контрабандный штамп',15],[2,2,'Дамаск',8],[6,2,'Двойное дно',8],
    [0,3,'Кислотный укус',7],[1,3,'Яд кобры',7],[1,4,'Неоновый шок',10],[3,4,'Киберрой',10],[5,5,'Бездна',11],[3,5,'Туманность',11]],
  elite: [[2,0,'Архивный образец',0],[4,0,'Парадный чехол',4],[1,1,'Офицерский запас',2],[5,1,'Гвардейский узор',8],[0,2,'Закатный керамбит',4],[6,2,'Ночной дозорный',11],
    [0,3,'Королевский изумруд',10],[3,3,'Полуночный маршал',9],[0,4,'Звёздный жнец',11],[2,4,'Императорский залп',11],[0,5,'Золотой коготь',2],[6,5,'Небесный приговор',9]]
};
const ODDS = { salt: [50, 30, 14, 5, .9, .1], amber: [40, 33, 18, 7, 1.7, .3], azure: [30, 35, 22, 10, 2.5, .5], smuggle: [15, 32, 30, 16, 5.8, 1.2], elite: [5, 25, 32, 24, 11, 3] };
if (!CASES.some(c => c.id === 'elite')) CASES.push({ id: 'elite', name: 'Арсенал Легенд', price: 2500, desc: 'Закрытый сейф с повышенным шансом на клинки и мифические стволы.' });
''')
rep("['#59623a', '#1d210f', '#d4c25a']][i % 4];","['#59623a', '#1d210f', '#d4c25a'], ['#2a1a3f', '#0d0716', '#ffcf3d']][i % 5];")
rep("['СОЛЬ · 01', 'ЯНТАРЬ · 02', 'ЛАЗУРЬ · 03', 'КОНТРА · 04'][i % 4]","['СОЛЬ · 01', 'ЯНТАРЬ · 02', 'ЛАЗУРЬ · 03', 'КОНТРА · 04', 'ЛЕГЕНДЫ · 05'][i % 5]")
# вращение при осмотре
rep("let spin = 0, stand = null;","let spin = 0, stand = null, yaw = 0, pitch = 0, touched = false, drag = null;")
rep("stand.quaternion.copy(cam.quaternion); stand.rotateY(Math.sin(performance.now() / 900) * .5);","stand.quaternion.copy(cam.quaternion); turn.setFromEuler(angles.set(pitch, touched ? yaw : Math.sin(performance.now() / 900) * .5, 0, 'XYZ')); stand.quaternion.multiply(turn);")
rep("function animateStand() {","""const turn = new THREE.Quaternion(), angles = new THREE.Euler();
addEventListener('pointerdown', e => {
  if (!card.classList.contains('open') || card.contains(e.target)) return;
  e.preventDefault(); e.stopPropagation();
  if (!touched) yaw = Math.sin(performance.now() / 900) * .5;
  touched = true; drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
}, true);
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  e.preventDefault(); e.stopPropagation();
  yaw += (e.clientX - drag.x) * .011; pitch += (e.clientY - drag.y) * .011; drag.x = e.clientX; drag.y = e.clientY;
}, true);
for (const type of ['pointerup', 'pointercancel']) addEventListener(type, e => { if (drag && e.pointerId === drag.id) drag = null; }, true);
function animateStand() {""")
rep("stand = standModel(item.weaponId, item.skin); previewGun.add(stand);","yaw = pitch = 0; touched = false; drag = null;\n  stand = standModel(item.weaponId, item.skin); previewGun.add(stand);")
rep("card.append(el('small', '', r.name),","card.append(el('small', '', 'Тяните модель, чтобы повернуть'), el('br'), el('small', '', r.name),")
rep("#cpInspect.open{display:block}","#cpInspect.open{display:block}body.cp-on,body.cp-on #lobby{touch-action:none;cursor:grab}body.cp-on #cpInspect{touch-action:pan-y;cursor:auto}")
# боевой пропуск
rep("window.weaponPreviewDataURL","""// ===== Боевой пропуск =====
const CR = [300, 400, 500, 600, 700, 800, 900, 1000, 1200, 1500], FREE = ['salt', 'salt', 'salt', 'amber', 'amber', 'azure', 'azure', 'smuggle', 'elite'];
const reward = level => level === 20 ? { skin: true, text: 'МИФИЧЕСКИЙ «Властелин Рубежа» (Игла)' } : level % 2 ? { cr: CR[(level - 1) / 2], text: `+${CR[(level - 1) / 2]} CR` }
  : { caseId: FREE[level / 2 - 1], text: 'Бесплатно: ' + CASES.find(c => c.id === FREE[level / 2 - 1]).name };
const pass = el('section', 'l-card cp-pass'); $('casesPage').prepend(pass);
function bp() { if (!Number.isFinite(profile.bpXp)) profile.bpXp = 0; if (!Array.isArray(profile.bpClaimed)) profile.bpClaimed = []; return profile; }
function renderPass() {
  const p = bp(), level = Math.min(20, p.bpXp / 300 | 0), old = pass.querySelector('.cp-strip'), scroll = old ? old.scrollLeft : 0;
  const bar = el('progress'); bar.max = 300; bar.value = level === 20 ? 300 : p.bpXp % 300;
  const strip = el('div', 'cp-strip');
  for (let n = 1; n <= 20; n++) {
    const data = reward(n), done = p.bpClaimed.includes(n), box = el('div', 'cp-level' + (n <= level ? ' reached' : '') + (n === 20 ? ' rarity-mythic' : ''));
    box.append(el('b', '', 'Уровень ' + n));
    if (data.skin) { const art = el('img', 'cp-art'); art.src = weaponPreviewDataURL(6, 16); art.alt = data.text; box.append(art); }
    box.append(el('span', '', data.text));
    const b = button(done ? '✓ Получено' : n <= level ? 'ЗАБРАТЬ' : `${n * 300} XP`, 'l-btn' + (n <= level && !done ? '' : ' secondary'), () => claim(n));
    b.disabled = done || n > level; box.append(b); strip.append(box);
  }
  pass.textContent = '';
  pass.append(el('h3', '', 'БОЕВОЙ ПРОПУСК · СЕЗОН 01'), el('p', '', `Уровень ${level} из 20 · ${p.bpXp} XP · убийство +50, победа +200, кейс +150, задание +150`), bar, strip);
  strip.scrollLeft = scroll;
}
function addXp(amount) { bp().bpXp = Math.min(6000, profile.bpXp + amount); saveProfile(); renderPass(); }
function claim(n) {
  const p = bp(), data = reward(n);
  if (p.bpClaimed.includes(n) || p.bpXp < n * 300) return;
  if (data.caseId) {
    if (caseBusy) return;
    const c = CASES.find(x => x.id === data.caseId); profile.credits = (Number(profile.credits) || 0) + c.price;
    p.bpClaimed.push(n); openCase(c.id); return; // цена тут же списывается обратно
  }
  p.bpClaimed.push(n);
  if (data.cr) { profile.credits = (Number(profile.credits) || 0) + data.cr; saveProfile(); refreshCredits(); }
  else {
    const m = rarityById('mythic');
    profile.inventory.unshift({ id: 'bp_season01', caseId: 'pass', name: 'Властелин Рубежа', skin: 16, weapon: W[6][0], weaponId: 6, rarity: m.id, rarityName: m.name, rarityColor: m.color, wear: WEARS[0], statTrak: 0, created: Date.now(), sell: m.value });
    saveProfile(); renderInventory();
  }
  renderPass(); uiTone(900, .2);
}
// задания засчитываются по новым полученным наградам; при входе в аккаунт старые не считаются повторно
const seen = new Set();
const claimedKeys = () => (profile.daily?.claimed || []).map(k => profile.daily.date + '|' + k);
claimedKeys().forEach(k => seen.add(k));
const saveXp = saveProfile;
saveProfile = function () {
  let gained = 0;
  for (const k of claimedKeys()) if (!seen.has(k)) { seen.add(k); gained += 150; }
  if (gained) bp().bpXp = Math.min(6000, profile.bpXp + gained);
  saveXp(); if (gained) renderPass();
};
const applyXp = applyProfile;
applyProfile = function (data) { applyXp(data); claimedKeys().forEach(k => seen.add(k)); refreshCredits(); renderPass(); };
const damageXp = damage;
damage = function (q, dmg, by, how, head) { const alive = q.alive; damageXp(q, dmg, by, how, head); if (alive && !q.alive && by === me && q !== me && by.team !== q.team) addXp(50); };
const roundXp = endRound;
endRound = function (team, why) { const was = phase; roundXp(team, why); if (was !== 'over' && phase === 'over' && score[0] > score[1]) addXp(200); };
const openXp = openCase;
openCase = function (id) { const busy = caseBusy; openXp(id); if (!busy && caseBusy) addXp(150); };
renderPass();

window.weaponPreviewDataURL = weaponPreviewDataURL;
window.ALL_SKINS = ALL_SKINS;
migrate(); renderCases(); renderInventory();
})();                         

