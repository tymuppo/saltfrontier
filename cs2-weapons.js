// cs2-weapons.js — детализированные модели оружия и рук для «Соляного рубежа».
// Подключается после weapons.js и game.js, сами они не меняются.
(() => {
'use strict';
const std = o => new THREE.MeshStandardMaterial(o);
const M = {
  steel: std({ color: 0x2a3238, metalness: .85, roughness: .25 }),
  dark: std({ color: 0x12161a, metalness: .85, roughness: .35 }),
  poly: std({ color: 0x1b1f22, metalness: .1, roughness: .8 }),
  wood: std({ color: 0x9a5524, roughness: .55, map: typeof woodTex !== 'undefined' ? woodTex : null }),
  edge: std({ color: 0xdfe7ec, metalness: .95, roughness: .14 }),
  brass: std({ color: 0xc9a13b, metalness: .85, roughness: .3 }),
  lens: std({ color: 0x3f8fe0, metalness: .9, roughness: .05, transparent: true, opacity: .45, side: THREE.DoubleSide }),
  dot: new THREE.MeshBasicMaterial({ color: 0xff2a1a }),
  glove: std({ color: 0x22282c, roughness: .9 }),
  pad: std({ color: 0x3b454b, roughness: .6 }),
  skin: std({ color: 0xc8926c, roughness: .75 }),
  amber: std({ color: 0xb4761f, roughness: .95 }),
  azure: std({ color: 0x1f6c88, roughness: .95 })
};
const UP = new THREE.Vector3(0, 1, 0);
const V = (f, u, x = 0) => new THREE.Vector3(.22 + x, -.2 + u, -.3 - f); // f вперёд, u вверх, x вбок

function add(parent, geo, mat, pos) { const o = new THREE.Mesh(geo, mat); if (pos) o.position.copy(pos); parent.add(o); return o; }
function group(parent) { const g = new THREE.Group(); parent.add(g); return g; }
const box = (p, w, h, len, f, u, mat, x = 0) => add(p, new THREE.BoxGeometry(w, h, len), mat, V(f, u, x));
function tube(p, r, f0, f1, u, mat, x = 0, r2 = r) {
  const o = add(p, new THREE.CylinderGeometry(r, r2, f1 - f0, 18), mat, V((f0 + f1) / 2, u, x));
  o.rotation.x = -Math.PI / 2; return o;
}
// боковой профиль [f, u] с фасками, вытянутый на ширину w
function profile3d(p, pts, w, mat, x = 0) {
  const s = new THREE.Shape();
  pts.forEach(([f, u], i) => i ? s.lineTo(f, u) : s.moveTo(f, u));
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelThickness: .005, bevelSize: .004, bevelSegments: 2 });
  g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2);
  return add(p, g, mat, V(0, 0, x));
}
function bone(p, a, b, r1, r2, mat) {
  const d = b.clone().sub(a), o = add(p, new THREE.CylinderGeometry(r2, r1, d.length(), 10), mat, a.clone().addScaledVector(d, .5));
  o.quaternion.setFromUnitVectors(UP, d.normalize());
  add(p, new THREE.SphereGeometry(r2, 10, 8), mat, b);
  return o;
}
function rail(p, f0, f1, u) {
  box(p, .024, .008, f1 - f0, (f0 + f1) / 2, u, M.dark);
  for (let f = f0 + .008; f < f1; f += .026) box(p, .036, .011, .013, f, u + .008, M.dark);
}
function guard(p, f, u) {
  const t = add(p, new THREE.TorusGeometry(.033, .0055, 8, 20, Math.PI), M.dark, V(f, u));
  t.rotation.set(Math.PI, Math.PI / 2, 0);
  bone(p, V(f - .002, u), V(f + .008, u - .024), .005, .004, M.edge);
}

// правая кисть держит рукоять (mode = 'grip'), левая поддерживает снизу (mode = 'fore')
function hand(p, f, u, mode) {
  const sleeve = me.team ? M.azure : M.amber, right = mode === 'grip', s = right ? 1 : -1;
  const palm = add(p, new THREE.SphereGeometry(.036, 16, 12), M.glove, V(f - (right ? .012 : 0), u - (right ? 0 : .032), right ? .022 : -.012));
  palm.scale.set(right ? .8 : 1.15, right ? 1.15 : .7, 1.35);
  for (let i = 0; i < 4; i++) {
    let k0, k1, k2;
    if (right) { const y = u + .022 - i * .019; k0 = V(f - .004, y, .034); k1 = V(f + .036, y - .004, .012); k2 = V(f + .026, y - .006, -.03); }
    else { const ff = f + .034 - i * .023; k0 = V(ff, u - .044, -.006); k1 = V(ff, u - .024, -.048); k2 = V(ff, u + .012, -.044); }
    bone(p, k0, k1, .0115, .0105, M.glove); bone(p, k1, k2, .0095, .0085, M.skin);
    add(p, new THREE.BoxGeometry(.014, .012, .016), M.pad, right ? k0.clone().add(new THREE.Vector3(.01, 0, 0)) : k1.clone().add(new THREE.Vector3(-.008, 0, 0)));
  }
  const t0 = V(f - .012, u + (right ? .028 : -.022), right ? -.004 : .03), t1 = V(f + .032, u + (right ? .03 : .002), right ? -.032 : .038);
  bone(p, V(f - .02, u - (right ? .006 : .03), s * .018), t0, .016, .013, M.glove); bone(p, t0, t1, .011, .009, M.skin);
  const wrist = V(f - .07, u - (right ? .045 : .07), s * .045), elbow = V(f - .34, u - .24, s * (right ? .13 : .17));
  bone(p, V(f - .025, u - (right ? .012 : .038), s * .02), wrist, .033, .03, M.glove);
  const cuff = wrist.clone().lerp(elbow, .14);
  bone(p, wrist, cuff, .037, .039, M.pad);
  bone(p, cuff, elbow, .041, .064, sleeve);
  bone(p, cuff, cuff.clone().lerp(elbow, .08), .047, .047, sleeve);
}

function knife(rig) {
  const g = group(rig.body), ring = V(.02, -.05);
  g.position.copy(ring);
  const k = group(g); k.position.copy(ring).negate(); // вращение идёт вокруг кольца
  add(k, new THREE.TorusGeometry(.031, .009, 12, 28), M.steel, ring).rotation.y = Math.PI / 2;
  profile3d(k, [[.04, -.072], [.075, -.058], [.135, -.022], [.19, -.002], [.18, .034], [.12, .018], [.048, -.034]], .032, M.poly);
  for (const [f, u] of [[.082, -.026], [.128, -.002], [.165, .012]]) for (const x of [-.022, .022]) add(k, new THREE.SphereGeometry(.007, 8, 8), M.brass, V(f, u, x));
  // изогнутый клинок: обух, дол и светлая заточка по внутренней кромке
  profile3d(k, [[.18, -.004], [.24, .004], [.3, -.012], [.345, -.052], [.372, -.11], [.335, -.074], [.29, -.046], [.24, -.026], [.185, -.022]], .01, rig.skin);
  profile3d(k, [[.185, .034], [.245, .034], [.305, .008], [.345, -.052], [.3, -.012], [.24, .004], [.18, -.004]], .008, M.steel);
  profile3d(k, [[.19, -.022], [.24, -.026], [.29, -.046], [.335, -.074], [.372, -.11], [.325, -.086], [.285, -.062], [.238, -.04], [.19, -.034]], .004, M.edge);
  for (const x of [-.008, .008]) bone(k, V(.2, .018, x), V(.29, 0, x), .0035, .002, M.dark);
  hand(k, .085, -.035, 'grip');
  rig.knife = g; rig.muzzle = null;
}

function pistol(rig, big) {
  const b = rig.body, s = big ? 1.16 : 1, L = .27 * s;
  const slide = rig.slide = group(b);
  profile3d(slide, [[0, .004], [L, .004], [L, .044 * s], [L - .022, .062 * s], [.014, .062 * s], [0, .046]], .05 * s, rig.skin);
  box(slide, .004, .024, .075, L * .56, .044 * s, M.dark, .031 * s);
  box(slide, .004, .012, .05, L * .56, .048 * s, M.brass, .032 * s);
  for (let i = 0; i < 5; i++) for (const x of [-1, 1]) box(slide, .003, .036, .005, .022 + i * .013, .032, M.dark, x * .031 * s);
  box(slide, .007, .018, .012, L - .018, .072 * s, M.dark);
  for (const x of [-.013, .013]) box(slide, .009, .018, .016, .028, .072 * s, M.dark, x);
  profile3d(b, [[.008, -.03], [L - .016, -.028], [L - .016, .002], [.008, .002]], .042, M.steel);
  rail(b, L * .56, L - .02, -.04);
  profile3d(b, [[-.004, -.022], [.084, -.026], [.046, -.172], [-.04, -.166]], .042, M.poly);
  for (let i = 0; i < 6; i++) box(b, .052, .005, .046, .018 - i * .008, -.055 - i * .019, M.dark);
  profile3d(b, [[-.034, .03], [-.006, .016], [.002, .05], [-.018, .064]], .014, M.dark);
  tube(b, .013 * s, L - .01, L + .022, .028, M.dark);
  tube(b, .007, L + .02, L + .024, .028, M.poly);
  guard(b, .113, -.03);
  const m = rig.mag = group(b); profile3d(m, [[-.036, -.17], [.048, -.176], [.046, -.194], [-.038, -.188]], .048, M.steel);
  hand(b, .016, -.09, 'grip'); hand(b, .012, -.12, 'fore');
  rig.muzzle = [L + .06, .028];
}

function smg(rig) {
  const b = rig.body;
  profile3d(b, [[0, -.035], [.29, -.035], [.29, .035], [.26, .046], [.02, .046], [0, .028]], .058, rig.skin);
  profile3d(b, [[.02, -.03], [.082, -.03], [.046, -.162], [-.02, -.154]], .038, M.poly); guard(b, .1, -.04);
  for (const x of [-.026, .026]) { bone(b, V(0, .02, x), V(-.2, .014, x), .006, .006, M.steel); bone(b, V(0, -.025, x), V(-.2, -.082, x), .006, .006, M.steel); }
  box(b, .072, .12, .02, -.205, -.035, M.poly);
  tube(b, .031, .29, .46, .004, M.dark);
  for (let i = 0; i < 4; i++) for (let a = 0; a < 6; a++) add(b, new THREE.SphereGeometry(.007, 8, 6), M.poly, V(.315 + i * .035, .004 + Math.sin(a * 1.047) * .029, Math.cos(a * 1.047) * .029));
  tube(b, .013, .46, .53, .004, M.steel);
  rail(b, .03, .28, .052);
  const ring = add(b, new THREE.TorusGeometry(.038, .01, 12, 28), M.dark, V(.14, .11)); ring.scale.z = 2.2;
  add(b, new THREE.CircleGeometry(.033, 24), M.lens, V(.152, .11));
  add(b, new THREE.SphereGeometry(.0045, 8, 8), M.dot, V(.15, .11));
  box(b, .048, .022, .07, .14, .068, M.dark);
  const m = rig.mag = group(b); profile3d(m, [[.162, -.035], [.218, -.035], [.228, -.235], [.172, -.235]], .034, M.steel);
  const bolt = rig.bolt = group(b); box(bolt, .022, .016, .03, .22, .02, M.edge, -.042);
  hand(b, .025, -.09, 'grip'); hand(b, .34, -.01, 'fore');
  rig.muzzle = [.55, .004];
}

function shotgun(rig) {
  const b = rig.body;
  profile3d(b, [[0, -.045], [.25, -.045], [.25, .034], [.21, .048], [.02, .048], [0, .03]], .062, rig.skin);
  box(b, .004, .028, .09, .13, .012, M.dark, .037);
  profile3d(b, [[0, .022], [-.08, .016], [-.29, -.012], [-.3, -.12], [-.245, -.128], [-.085, -.056], [.02, -.045]], .044, M.wood);
  box(b, .054, .128, .018, -.305, -.067, M.poly);
  tube(b, .019, .25, .76, .016, M.steel); tube(b, .021, .25, .66, -.03, M.dark); tube(b, .025, .65, .69, -.03, M.steel);
  box(b, .026, .006, .5, .5, .05, M.dark);
  for (let f = .28; f < .75; f += .058) box(b, .012, .024, .012, f, .036, M.dark);
  add(b, new THREE.SphereGeometry(.009, 10, 8), M.brass, V(.745, .061));
  guard(b, .1, -.055);
  const pump = rig.pump = group(b);
  tube(pump, .037, .34, .54, -.03, M.wood);
  for (let i = 0; i < 7; i++) tube(pump, .0405, .355 + i * .027, .366 + i * .027, -.03, M.wood);
  for (const x of [-.026, .026]) box(pump, .006, .012, .14, .29, -.02, M.steel, x);
  hand(b, .02, -.092, 'grip'); hand(pump, .445, -.028, 'fore');
  rig.muzzle = [.79, .016];
}

function rifle(rig) {
  const b = rig.body;
  profile3d(b, [[0, -.035], [.34, -.035], [.34, .02], [.02, .022], [0, .012]], .058, rig.skin);
  profile3d(b, [[.02, .024], [.31, .024], [.3, .05], [.05, .052], [.02, .038]], .05, M.steel);
  for (let f = .06; f < .29; f += .036) box(b, .064, .006, .012, f, .05, M.dark);
  rail(b, .1, .25, .062);
  profile3d(b, [[.02, -.032], [.086, -.032], [.046, -.17], [-.022, -.162]], .04, M.poly); guard(b, .108, -.04);
  profile3d(b, [[0, .016], [-.09, .02], [-.27, .006], [-.285, -.112], [-.235, -.12], [-.2, -.062], [-.08, -.052], [0, -.035]], .042, M.wood);
  box(b, .052, .128, .018, -.29, -.052, M.poly);
  profile3d(b, [[.35, -.038], [.55, -.03], [.55, .006], [.35, .01]], .062, M.wood);
  profile3d(b, [[.36, .028], [.53, .028], [.52, .056], [.36, .058]], .038, M.wood);
  for (let f = .39; f < .53; f += .042) box(b, .072, .01, .018, f, -.012, M.dark);
  tube(b, .012, .34, .66, .043, M.steel); tube(b, .013, .34, .84, -.002, M.steel);
  box(b, .026, .07, .03, .66, .026, M.dark); box(b, .008, .05, .012, .775, .034, M.dark);
  for (const x of [-.014, .014]) box(b, .005, .028, .016, .775, .05, M.dark, x);
  tube(b, .023, .835, .91, -.002, M.dark);
  for (let i = 0; i < 3; i++) box(b, .05, .006, .008, .85 + i * .02, -.002, M.poly);
  box(b, .006, .026, .022, .315, .066, M.dark, -.012); box(b, .006, .026, .022, .315, .066, M.dark, .012);
  const m = rig.mag = group(b);
  profile3d(m, [[.155, -.035], [.232, -.035], [.262, -.13], [.342, -.222], [.282, -.264], [.205, -.17], [.166, -.09]], .038, M.dark);
  for (let i = 0; i < 3; i++) bone(m, V(.185 + i * .026, -.075 - i * .048, -.024), V(.235 + i * .03, -.062 - i * .048, -.024), .004, .004, M.steel);
  const bolt = rig.bolt = group(b);
  box(bolt, .006, .02, .075, .2, .018, M.edge, -.033); tube(bolt, .008, .215, .235, .02, M.edge, -.052);
  bone(bolt, V(.225, .02, -.033), V(.225, .02, -.058), .006, .007, M.edge);
  hand(b, .025, -.09, 'grip'); hand(b, .445, -.02, 'fore');
  rig.muzzle = [.93, -.002];
}

function sniper(rig) {
  const b = rig.body;
  const body = equippedByWeapon[6] != null || skin ? rig.skin : std({ color: 0x4d5c36, roughness: .6 });
  profile3d(b, [[0, -.04], [.34, -.042], [.6, -.024], [.6, .006], [.34, .022], [0, .022]], .066, body);
  profile3d(b, [[0, .022], [-.06, .036], [-.2, .036], [-.29, .012], [-.3, -.12], [-.235, -.128], [-.19, -.07], [-.09, -.06], [-.03, -.14], [.03, -.15], [.075, -.04], [0, -.035]], .044, body);
  box(b, .054, .14, .022, -.305, -.054, M.poly); profile3d(b, [[-.18, .04], [-.06, .042], [-.065, .066], [-.17, .066]], .036, M.poly);
  guard(b, .11, -.045);
  tube(b, .018, .34, 1.14, .022, M.steel, 0, .024);
  tube(b, .032, 1.12, 1.23, .022, M.dark);
  for (let i = 0; i < 3; i++) box(b, .074, .016, .018, 1.14 + i * .034, .022, M.dark);
  for (const x of [-.026, .026]) { bone(b, V(.56, -.04, x), V(.84, -.048, x), .007, .007, M.dark); add(b, new THREE.SphereGeometry(.012, 10, 8), M.poly, V(.85, -.048, x)); }
  box(b, .07, .022, .035, .56, -.034, M.steel);
  tube(b, .028, .0, .35, .12, M.dark);
  tube(b, .05, .35, .47, .12, M.dark, 0, .03); tube(b, .032, -.08, 0, .12, M.dark, 0, .044);
  add(b, new THREE.CircleGeometry(.045, 28), M.lens, V(.472, .12));
  add(b, new THREE.CircleGeometry(.04, 28), M.lens, V(-.082, .12));
  for (const f of [.06, .27]) { tube(b, .035, f, f + .028, .12, M.steel); box(b, .022, .07, .026, f + .014, .07, M.steel); }
  tube(b, .014, .155, .2, .158, M.steel); bone(b, V(.178, .12, -.028), V(.178, .12, -.056), .014, .014, M.steel);
  const m = rig.mag = group(b); profile3d(m, [[.165, -.042], [.255, -.042], [.25, -.128], [.17, -.128]], .042, M.dark);
  const bolt = rig.bolt = group(b), turn = rig.boltTurn = group(bolt);
  turn.position.copy(V(0, .022)); // поворот вокруг оси ствола
  const h = group(turn); h.position.copy(V(0, .022)).negate();
  tube(h, .014, -.01, .11, .022, M.edge);
  bone(h, V(.06, .022, -.014), V(.04, -.012, -.072), .007, .007, M.edge);
  add(h, new THREE.SphereGeometry(.018, 12, 10), M.dark, V(.04, -.012, -.072));
  hand(b, .012, -.085, 'grip'); hand(b, .45, -.035, 'fore');
  rig.muzzle = [1.27, .022];
}

const BUILD = [knife, r => pistol(r, false), r => pistol(r, true), smg, shotgun, rifle, sniper];
let rig = null, anim = 9, lastCd = 0, inspectTotal = 0, lastInspect = 0;
const heldId = () => me.slot < 4 && me.guns?.[me.slot] ? me.guns[me.slot].id : -1;

const originalViewModel = viewModel;
viewModel = function () {
  originalViewModel();
  rig = null; anim = 9; lastCd = me.cd;
  const root = vm.children[0], id = heldId();
  if (!root || !BUILD[id]) return; // гранаты остаются как были
  // брелок уже собран игрой: сохраняем его, качать будет прежний код
  const charm = typeof pivot !== 'undefined' && pivot && pivot.parent === root ? pivot : null;
  if (charm) root.remove(charm);
  root.traverse(o => { if (o !== root) o.geometry?.dispose(); });
  root.clear();
  const gun = new THREE.Group(), body = new THREE.Group(); // gun крутится вокруг середины оружия
  gun.position.set(.22, -.2, -.5); body.position.copy(gun.position).negate(); gun.add(body); root.add(gun);
  mag = null;
  rig = { id, gun, body, skin: skinMat(id), home: gun.position.clone() };
  BUILD[id](rig);
  if (rig.mag) { mag = rig.mag; mag.y0 = 0; } // прежняя анимация перезарядки двигает эту группу
  if (charm && id > 0) body.add(charm);
};

const ease = t => t * t * (3 - 2 * t);
const pulse = (t, start, length) => t > start && t < start + length ? Math.sin(Math.PI * (t - start) / length) : 0;
const originalDraw = draw;
let then = performance.now();
draw = function () {
  originalDraw();
  const now = performance.now(), dt = Math.min(.05, (now - then) / 1000); then = now;
  if (!rig) return;
  if (me.cd > lastCd + .01 && rig.id > 0) anim = 0;
  lastCd = me.cd; anim += dt;
  if (inspectLeft > lastInspect + .01) inspectTotal = inspectLeft;
  lastInspect = inspectLeft;
  const p = inspectLeft > 0 && inspectTotal ? 1 - inspectLeft / inspectTotal : 0;
  const show = Math.sin(Math.PI * p);
  if (rig.knife) rig.knife.rotation.x = -Math.PI * 2 * ease(p);
  else {
    rig.gun.rotation.set(show * .12, -show * .85, -show * .45);
    rig.gun.position.set(rig.home.x - show * .12, rig.home.y + show * .04, rig.home.z);
  }
  if (rig.slide) rig.slide.position.z = pulse(anim, 0, .13) * .065;
  if (rig.pump) rig.pump.position.z = pulse(anim, .18, .45) * .13;
  if (rig.boltTurn) {
    rig.boltTurn.rotation.z = pulse(anim, .22, .8) > 0 ? Math.min(1, pulse(anim, .22, .8) * 3) * .9 : 0;
    rig.bolt.position.z = pulse(anim, .34, .52) * .15;
  } else if (rig.bolt) rig.bolt.position.z = pulse(anim, 0, .09) * .07;
  // вспышка у настоящего дульного среза новой модели (контейнер в масштабе 0.5)
  const root = vm.children[0];
  if (rig.muzzle && root && flashMesh.visible) {
    const v = V(rig.muzzle[0], rig.muzzle[1]);
    flashMesh.position.copy(v).multiplyScalar(root.scale.x).add(root.position).add(vm.position);
  }
};
})();
