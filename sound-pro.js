cd /tmp/m6; cat > sound-pro.js <<'E'
// sound-pro.js — процедурный звук «Соляного рубежа». Подключается самым последним.
(() => {
'use strict';
let ctx = null, master, dry, outVerb, inVerb, white, pink, shaper, volume = .8, voices = 0;
try { const v = parseFloat(localStorage.getItem('saltVol')); if (v >= 0 && v <= 1) volume = v; } catch (e) {}
const rnd = (a, b) => a + Math.random() * (b - a);

function impulse(seconds, decay) {
  const b = ctx.createBuffer(2, ctx.sampleRate * seconds | 0, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, decay); }
  return b;
}
function noise() {
  const n = ctx.sampleRate * 3, w = ctx.createBuffer(1, n, ctx.sampleRate), p = ctx.createBuffer(1, n, ctx.sampleRate);
  const a = w.getChannelData(0), b = p.getChannelData(0); let x = 0, y = 0, z = 0;
  for (let i = 0; i < n; i++) { const s = Math.random() * 2 - 1; a[i] = s; x = .99765 * x + s * .099; y = .963 * y + s * .2965; z = .57 * z + s * 1.0527; b[i] = (x + y + z + s * .1848) * .2; }
  return [w, p];
}
function graph() {
  if (typeof AC === 'undefined' || !AC) return false;
  if (AC === ctx) return true;
  ctx = AC;
  const out = ctx.destination, comp = ctx.createDynamicsCompressor();
  master = ctx.createGain(); master.gain.value = volume; comp.threshold.value = -12; comp.ratio.value = 6;
  master.connect(comp); comp.connect(out);
  // прежние звуки игры подключаются к destination: направляем их тоже в общий регулятор
  Object.defineProperty(ctx, 'destination', { configurable: true, get: () => master });
  [white, pink] = noise();
  dry = ctx.createGain(); dry.connect(master);
  // открытое пространство: хвост и отражение с задержкой
  outVerb = ctx.createGain();
  const big = ctx.createConvolver(), bigGain = ctx.createGain(), delay = ctx.createDelay(1), fb = ctx.createGain(), dark = ctx.createBiquadFilter();
  big.buffer = impulse(2.2, 3.2); bigGain.gain.value = .35; outVerb.connect(big); big.connect(bigGain); bigGain.connect(master);
  delay.delayTime.value = .23; fb.gain.value = .26; dark.type = 'lowpass'; dark.frequency.value = 1600;
  outVerb.connect(delay); delay.connect(dark); dark.connect(fb); fb.connect(delay); dark.connect(master);
  // помещение: короткое плотное эхо
  inVerb = ctx.createGain();
  const room = ctx.createConvolver(), roomGain = ctx.createGain(); room.buffer = impulse(.45, 2); roomGain.gain.value = .55;
  inVerb.connect(room); room.connect(roomGain); roomGain.connect(master);
  shaper = new Float32Array(1024);
  for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; shaper[i] = Math.tanh(x * 3.5) / Math.tanh(3.5); }
  return true;
}

const indoor = p => p && p.y < 6 && MAP[p.z / S | 0]?.[p.x / S | 0] === 'h';

// голос: общий выход с учётом расстояния, стороны и реверберации
function voice(pos, level, wet, life) {
  if (!graph()) return null;
  if (ctx.state === 'suspended') ctx.resume();
  const d = pos && pos !== me ? Math.hypot(pos.x - me.x, pos.z - me.z) : 0;
  if (d > 90 || (voices > 36 && d > 0)) return null;
  const gain = ctx.createGain(), low = ctx.createBiquadFilter(), pan = ctx.createStereoPanner(), send = ctx.createGain();
  gain.gain.value = level / (1 + d / 11);
  low.type = 'lowpass'; low.frequency.value = d ? 700 + 17000 * Math.exp(-d / 16) : 19000;
  if (d > .5) pan.pan.value = Math.max(-.85, Math.min(.85, ((pos.x - me.x) * Math.cos(me.yaw) - (pos.z - me.z) * Math.sin(me.yaw)) / d));
  gain.connect(low); low.connect(pan); pan.connect(dry); low.connect(send);
  send.gain.value = wet * (1 + Math.min(1.6, d / 30));
  send.connect(indoor(pos || me) || indoor(me) ? inVerb : outVerb);
  voices++; setTimeout(() => { voices--; gain.disconnect(); low.disconnect(); pan.disconnect(); send.disconnect(); }, life * 1000 + 2600);
  return gain;
}
function envelope(dest, t, peak, dur, attack = .002) {
  const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + dur); g.connect(dest); return g;
}
// отфильтрованный шум
function hiss(dest, { at = 0, dur = .1, peak = 1, type = 'bandpass', f = 2000, to = f, q = 1, color = false, drive = false, attack = .002 }) {
  const t = ctx.currentTime + at, src = ctx.createBufferSource(), flt = ctx.createBiquadFilter();
  src.buffer = color ? pink : white; flt.type = type; flt.Q.value = q;
  flt.frequency.setValueAtTime(f, t); flt.frequency.exponentialRampToValueAtTime(to, t + dur);
  src.connect(flt);
  if (drive) { const w = ctx.createWaveShaper(); w.curve = shaper; flt.connect(w); w.connect(envelope(dest, t, peak, dur, attack)); }
  else flt.connect(envelope(dest, t, peak, dur, attack));
  src.start(t, Math.random() * (3 - Math.min(2.5, dur) - .1), dur + .05);
}
function tone(dest, { at = 0, f = 200, to = f, dur = .1, peak = .5, type = 'sine' }) {
  const t = ctx.currentTime + at, o = ctx.createOscillator();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
  o.connect(envelope(dest, t, peak, dur)); o.start(t); o.stop(t + dur + .02);
}
// металлический щелчок: резонансный шум и два негармоничных призвука
function clack(dest, at, f, peak = .5, ring = .07) {
  hiss(dest, { at, dur: .035, peak: peak * 1.6, f, q: 6 });
  tone(dest, { at, f: f * .73, dur: ring, peak: peak * .14, type: 'triangle' });
  tone(dest, { at, f: f * 1.41, dur: ring * .7, peak: peak * .08 });
}

//           громкость, щелчок, выхлоп: частота/длина, бас: от/до/длина, реверберация
const GUNS = [null,
  { lv: .55, crack: 3200, body: 2600, len: .13, f0: 190, f1: 60, thump: .1, wet: .2 },   // П-9
  { lv: .85, crack: 2300, body: 1700, len: .26, f0: 140, f1: 38, thump: .28, wet: .35 }, // Молот
  { lv: .5, crack: 2400, body: 1500, len: .09, f0: 160, f1: 70, thump: .07, wet: .14 },  // Шершень
  { lv: .95, crack: 1600, body: 1200, len: .38, f0: 110, f1: 32, thump: .3, wet: .45 },  // Картечь
  { lv: .75, crack: 4300, body: 2200, len: .2, f0: 150, f1: 45, thump: .15, wet: .3 },   // Вектор-К
  { lv: 1.15, crack: 3600, body: 1900, len: .65, f0: 120, f1: 26, thump: .55, wet: .95 } // Игла
];
function gunshot(id, pos) {
  const g = GUNS[id]; if (!g) return;
  const out = voice(pos, g.lv, g.wet, g.len + .5); if (!out) return;
  const k = rnd(.93, 1.07);
  hiss(out, { dur: .018, peak: 1, type: 'highpass', f: g.crack * k, attack: .0005 });
  hiss(out, { dur: g.len, peak: .9, type: 'lowpass', f: g.body * 2 * k, to: 220, color: true, drive: true });
  hiss(out, { dur: g.len * .6, peak: .45, f: g.body * k, to: g.body * .4, q: .8 });
  tone(out, { f: g.f0 * k, to: g.f1, dur: g.thump, peak: .9 });
  if (id === 1) clack(out, .045, 3400, .28, .08);
  if (id === 2) { clack(out, .07, 2100, .4, .2); tone(out, { at: .05, f: 880, to: 840, dur: .28, peak: .05, type: 'triangle' }); }
  if (id === 5) { hiss(out, { dur: .03, peak: .7, f: 6200, q: 2 }); clack(out, .055, 1800, .32, .09); clack(out, .085, 2600, .2); }
  if (id === 6) { hiss(out, { at: .05, dur: 1.6, peak: .28, type: 'lowpass', f: 700, to: 90, color: true, attack: .08 }); hiss(out, { at: .42, dur: 1.1, peak: .14, type: 'lowpass', f: 500, to: 100, color: true, attack: .1 }); }
}
function swish(pos, heavy) {
  const out = voice(pos, heavy ? .7 : .45, .08, .5); if (!out) return;
  hiss(out, { dur: heavy ? .3 : .17, peak: .9, f: heavy ? 450 : 900, to: heavy ? 2600 : 3800, q: 2.5, attack: heavy ? .12 : .06 });
  if (heavy) tone(out, { at: .05, f: 260, to: 90, dur: .16, peak: .12 });
}

const holding = (id, alive = true) => me.alive === alive && me.slot < 4 && me.guns?.[me.slot]?.id === id && phase !== 'menu';
function local(delay, id, play) { setTimeout(() => { if (holding(id)) play(); }, delay * 1000); }
function mech(level, life, build) { const out = voice(null, level, .08, life); if (out) build(out); }

function pumpOrBolt(id) {
  if (id === 4) local(.35, 4, () => mech(.7, .5, o => { hiss(o, { dur: .08, peak: .5, f: 1300, q: 2 }); clack(o, .02, 1500, .6, .09); clack(o, .19, 2100, .7, .09); hiss(o, { at: .15, dur: .06, peak: .4, f: 1900, q: 2 }); }));
  if (id === 6) local(.65, 6, () => mech(.6, .8, o => { clack(o, 0, 2500, .45); hiss(o, { at: .08, dur: .13, peak: .4, f: 1100, to: 1800, q: 3 }); clack(o, .22, 1700, .55, .1); hiss(o, { at: .3, dur: .12, peak: .4, f: 1800, to: 1100, q: 3 }); clack(o, .43, 2900, .55); }));
}
function casing(shell) {
  const soft = mapId === 4 || mapId === 5;
  const hard = indoor(me) || mapId === 1 || me.y > 6 || selectedMode === 'aim';
  const out = voice(null, (soft ? .08 : hard ? .3 : .17), hard ? .2 : .03, .6); if (!out) return;
  if (soft) { hiss(out, { dur: .05, peak: .8, type: 'lowpass', f: shell ? 900 : 1800 }); return; }
  const f = shell ? 1500 : rnd(3900, 5200);
  [[0, 1], [rnd(.08, .11), .55], [rnd(.15, .19), .3]].forEach(([at, v]) => { tone(out, { at, f, dur: .09, peak: .6 * v }); tone(out, { at, f: f * 1.52, dur: .06, peak: .3 * v }); if (!hard) hiss(out, { at, dur: .025, peak: .4 * v, f: 2200 }); });
}

// шаги и приземление
function surface(p) {
  if (selectedMode === 'aim' || indoor(p) || p.y > 6 || mapId === 1) return 'hard';
  return mapId === 5 ? 'snow' : mapId === 4 ? 'forest' : 'gravel';
}
let lastFoot = 0;
function step(p, weight = 1) {
  const out = voice(p, (p === me ? .34 : .6) * weight, surface(p) === 'hard' ? .22 : .04, .4); if (!out) return;
  const kind = surface(p), j = rnd(.85, 1.15); lastFoot ^= 1;
  if (kind === 'snow') { for (let i = 0; i < 6; i++) hiss(out, { at: i * .014 + rnd(0, .006), dur: .03, peak: rnd(.35, .8), f: rnd(1800, 4200), q: 3 }); hiss(out, { dur: .12, peak: .4, type: 'lowpass', f: 900, color: true }); }
  else if (kind === 'forest') { hiss(out, { dur: .09, peak: 1, type: 'lowpass', f: 420 * j, color: true }); hiss(out, { at: .025, dur: .13, peak: .25, f: 4200 * j, q: .7, attack: .03 }); }
  else if (kind === 'gravel') { hiss(out, { dur: .07, peak: .6, type: 'lowpass', f: 900 * j, color: true }); for (let i = 0; i < 4; i++) hiss(out, { at: .008 + i * .018, dur: .018, peak: rnd(.2, .55), f: rnd(2200, 5200), q: 4 }); }
  else { hiss(out, { dur: .05, peak: .9, type: 'lowpass', f: 650 * j, color: true, drive: true }); tone(out, { f: (lastFoot ? 120 : 105) * j, to: 60, dur: .07, peak: .5 }); hiss(out, { at: .012, dur: .025, peak: .3, f: 2400 * j, q: 3 }); }
}
function land(drop) {
  const w = Math.min(2.4, .8 + drop * .45);
  step(me, w); setTimeout(() => step(me, w * .6), 45);
  mech(Math.min(.9, .25 + drop * .18), .4, o => tone(o, { f: 110, to: 36, dur: .18, peak: 1 }));
}

function reloadStages(id) {
  const dur = W[id][12];
  const stage = (share, play) => setTimeout(() => { if (holding(id) && me.reload > 0) mech(.6, .4, play); }, dur * share * 1000);
  stage(.12, o => { clack(o, 0, 1900, .5); hiss(o, { at: .03, dur: .14, peak: .3, f: 900, to: 500, q: 2 }); });
  stage(.55, o => { hiss(o, { dur: .1, peak: .35, f: 700, to: 1300, q: 2 }); clack(o, .1, 1200, .7); clack(o, .16, 3200, .45); });
  stage(.82, o => { clack(o, 0, 2300, .55); hiss(o, { at: .04, dur: .09, peak: .35, f: 1500, q: 3 }); clack(o, .14, 1700, .7, .1); });
}

// перехват старых писков: выстрелы, нож, гильзы, перезарядка и шаги
const gunPitches = [700, 320, 180, 380, 120, 220, 90];
function replaced(f, dur, vol, hasNoise, pos) {
  if (f === 70 && dur === .14 && vol === .25) return true;
  if (hasNoise && vol === .3 && gunPitches.includes(f) && [.6, .18, .07].includes(dur)) return true;
  if (hasNoise && vol === .2 && (f === 420 || f === 700) && (dur === .18 || dur === .1)) return true;
  if (dur === .05 && vol === .05 && f >= 4200 && f <= 4800) return true;
  if (hasNoise && vol === .2 && ((f === 500 && dur === .1) || (f === 900 && dur === .06) || (f === 1400 && dur === .05))) return true;
  return false;
}
const oldSnd = snd;
snd = function (f, dur, vol = .3, hasNoise = 0, pos) {
  graph();
  if (replaced(f, dur, vol, hasNoise, pos)) return;
  if (hasNoise && pos && ((pos === me && [.09, .075, .065].includes(dur)) || (dur === .07 && vol === .12))) return step(pos);
  oldSnd(f, dur, vol, hasNoise, pos);
};
const oldTone = uiTone;
uiTone = function (...args) { ensureAudio(); graph(); oldTone(...args); };

const oldFire = fire;
fire = function (p) {
  const cd = p?.cd, id = p?.guns?.[p.slot]?.id;
  oldFire(p);
  if (id === undefined || !(p.cd > cd && p.cd > 0)) return;
  const pos = p === me ? null : p;
  if (id === 0) return swish(pos, !!p.heavy);
  gunshot(id, pos);
  if (p === me) { pumpOrBolt(id); setTimeout(() => { if (phase !== 'menu') casing(id === 4); }, 450); }
};
const oldReload = reload;
reload = function (p) {
  const before = p.reload;
  oldReload(p);
  if (p === me && !before && p.reload > 0) reloadStages(p.guns[p.slot].id);
};
// выстрелы других игроков по сети
if (typeof on !== 'undefined' && on.player_shoot) {
  const remote = on.player_shoot;
  on.player_shoot = m => {
    const keep = snd; snd = () => {};
    try { remote(m); } finally { snd = keep; }
    if (Number.isFinite(m.ox)) gunshot(m.weapon, { x: m.ox, y: m.oy - 1.65, z: m.oz });
  };
}

let air = false, peak = 0, lastX = 0, lastZ = 0;
const oldUpdate = update;
update = function (dt) {
  oldUpdate(dt);
  const jumped = Math.hypot(me.x - lastX, me.z - lastZ) > 2; lastX = me.x; lastZ = me.z; // телепорт при новом раунде
  if (!me.alive || jumped || phase === 'freeze') { air = false; return; }
  if (me.vy !== 0) { peak = air ? Math.max(peak, me.y) : me.y; air = true; }
  else if (air) { air = false; if (peak - me.y > .38) land(peak - me.y); }
};

// ползунок громкости в настройках
const panel = document.querySelector('#pausePanel .panel');
if (panel) {
  const label = document.createElement('label');
  label.innerHTML = 'Громкость звуков <input id="soundVol" type="range" min="0" max="100"> <span id="soundVolValue"></span>';
  panel.insertBefore(label, panel.querySelector('.row'));
  const slider = label.querySelector('input'), text = label.querySelector('span');
  slider.value = Math.round(volume * 100); text.textContent = slider.value + '%';
  slider.addEventListener('input', () => {
    volume = slider.value / 100; text.textContent = slider.value + '%';
    if (graph()) master.gain.setTargetAtTime(volume, ctx.currentTime, .02);
    try { localStorage.setItem('saltVol', String(volume)); } catch (e) {}
  });
}
window.saltSound = { output: () => (graph() ? master : null) };
})();
E
node --check sound-pro.js && sed -i 's#<script src="maps-update.js"></script>#<script src="maps-update.js"></script>\n<script src="sound-pro.js"></script>#' index.html && grep -c sound-pro index.html
cat > s3.py <<'E'
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']);errs=[]
  pg=b.new_page(viewport={'width':480,'height':270});pg.on('pageerror',lambda e:errs.append((e.stack or str(e))[:300]))
  pg.route('**/three.min.js',lambda r:r.fulfill(path='/tmp/node_modules/three/build/three.min.js',content_type='text/javascript'))
  pg.route('**/examples/js/**',lambda r:r.fulfill(path='/tmp/node_modules/three/examples/js/'+r.request.url.split('examples/js/')[1],content_type='text/javascript'))
  pg.add_init_script("HTMLElement.prototype.requestPointerLock=function(){Object.defineProperty(document,'pointerLockElement',{value:this,configurable:true});document.onpointerlockchange&&document.onpointerlockchange()}")
  pg.goto('file:///tmp/m6/index.html');pg.wait_for_timeout(1200)
  pg.evaluate("quality='low';applyQuality();launchMatch.click()");pg.wait_for_timeout(800)
  pg.evaluate("phase='live';timer=999;actors.forEach(a=>{if(a!==me){a.alive=false}});window.an=null;const o=saltSound.output();an=AC.createAnalyser();an.fftSize=32768;o.connect(an);window.peakNow=()=>{const d=new Float32Array(an.fftSize);an.getFloatTimeDomainData(d);return +Math.max(...d.map(Math.abs)).toFixed(3)}")
  for i in range(7):
    pg.evaluate(f"(()=>{{const s={i}===0?3:({i}<3?2:1);me.guns[s]={{id:{i},mag:W[{i}][4],res:60}};select(s);me.cd=0;fire(me)}})()");pg.wait_for_timeout(250);print(i,pg.evaluate("peakNow()"),end='; ');pg.wait_for_timeout(700)
  print()
  pg.evaluate("me.guns[1]={id:5,mag:3,res:60};select(1);reload(me)");pg.wait_for_timeout(1600);print('reload',pg.evaluate("peakNow()"))
  for m in range(6):
    pg.evaluate(f"mapId={m};snd(100,.075,.12,1,me)");pg.wait_for_timeout(200)
  print('steps',pg.evaluate("peakNow()"))
  pg.evaluate("me.y=4;me.vy=-.1");pg.wait_for_timeout(2500);print('land',pg.evaluate("[me.y,peakNow()]"))
  pg.evaluate("soundVol.value=0;soundVol.dispatchEvent(new Event('input'))");pg.wait_for_timeout(2500);pg.evaluate("me.cd=0;fire(me)");pg.wait_for_timeout(1200);print('muted',pg.evaluate("[peakNow(),localStorage.getItem('saltVol')]"),errs[:4]);b.close()
