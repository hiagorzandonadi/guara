// Regras, física, câmera, interface.
const $ = i => document.getElementById(i), fmt = n => Math.floor(n).toLocaleString('pt-BR');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

const BOARDS = [
  { id: 'mare', n: 'Maré', p: 0, c: ['#ff4a2e', '#fff3dc', '#e23b22'], t: 'A prancha de sempre. Equilibrada.' },
  { id: 'caju', n: 'Caju', p: 250, c: ['#ffb01f', '#d6321d', '#f59a12'], t: 'Atrai penas de mais longe.', magnet: 6 },
  { id: 'jangada', n: 'Jangada', p: 600, c: ['#1f7fc0', '#ffd23f', '#1a68a6'], t: 'Desliza na água sem perder velocidade.', skim: 1 },
  { id: 'carcara', n: 'Carcará', p: 1200, c: ['#33261f', '#ffb01f', '#4a3529'], t: 'Mortais 35% mais rápidos.', flip: 1.35 },
  { id: 'revoada', n: 'Revoada', p: 2200, c: ['#e8437f', '#fff3dc', '#c92f6a'], t: 'Começa com 2 guarás no bando.', birds: 2 },
  { id: 'lua', n: 'Lua cheia', p: 4000, c: ['#dfe9ff', '#3b56c4', '#8fa6ee'], t: 'A tempestade demora mais a chegar.', storm: 0.92 },
];
const GOALS = [
  ['perfects', 3, 'Faça 3 pousos perfeitos em uma corrida', 60], ['feathers', 40, 'Pegue 40 penas em uma corrida', 60], ['flips', 2, 'Acerte 2 mortais em uma corrida', 80],
  ['dist', 2500, 'Percorra 2.500 metros', 100], ['kites', 2, 'Acerte 2 pipas em uma corrida', 100], ['streak', 4, 'Emende 4 pousos perfeitos seguidos', 150],
  ['flights', 1, 'Voe com o bando completo', 150], ['near', 5, 'Passe raspando em 5 obstáculos', 150], ['score', 60000, 'Marque 60.000 pontos', 200],
  ['flips', 8, 'Acerte 8 mortais em uma corrida', 250], ['dist', 6000, 'Percorra 6.000 metros', 300], ['flights', 3, 'Voe com o bando 3 vezes em uma corrida', 400], ['score', 250000, 'Marque 250.000 pontos', 500],
];
const KEY = 'guara-save-1';
const save = Object.assign({ best: 0, day: {}, feathers: 0, own: ['mare'], board: 'mare', done: [], runs: 0, mute: false }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };

// ---------- cena ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: false, powerPreference: 'high-performance' });
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(62, 1, 0.3, 1600), post = new Post(renderer);
const sky = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 20), M.sky); sky.frustumCulled = false; sky.renderOrder = 1; scene.add(sky);
World.init(scene);

const man = new THREE.Group(), body = new THREE.Group(), lean = new THREE.Group(); lean.rotation.order = 'YXZ'; body.add(lean); man.add(body); scene.add(man);
let armL, armR, torso;
function dress(b) {
  while (lean.children.length) { const m = lean.children[0]; m.geometry.dispose(); lean.remove(m); }
  torso = new THREE.Mesh(Models.rider(b), M.obj); armL = new THREE.Mesh(Models.arm(b, -1), M.obj); armR = new THREE.Mesh(Models.arm(b, 1), M.obj);
  armL.position.set(0, 1.42, -0.18); armR.position.set(0, 1.42, 0.18); lean.add(new THREE.Mesh(Models.board(b), M.obj), torso, armL, armR);
}
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), M.shadow); shadow.renderOrder = 3; shadow.frustumCulled = false; scene.add(shadow);

// fita (rastro na areia e cachecol)
class Ribbon {
  constructor(n, m, order) {
    this.n = n; const g = new THREE.BufferGeometry(), idx = []; for (let i = 0; i < n - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(idx);
    for (const [k, s] of [['position', 3], ['a', 1], ['side', 1], ['normal', 3], ['col', 3], ['wing', 1]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * 2 * s), s));
    for (let i = 0; i < n * 2; i++) { g.attributes.side.array[i] = i % 2 ? 1 : -1; g.attributes.normal.array[i * 3 + 1] = 1; g.attributes.col.array.set([0.94, 0.16, 0.1], i * 3); }
    this.g = g; this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.renderOrder = order; scene.add(this.m);
  }
  set(i, ax, ay, az, bx, by, bz, a) { this.g.attributes.position.array.set([ax, ay, az, bx, by, bz], i * 6); this.g.attributes.a.array[i * 2] = this.g.attributes.a.array[i * 2 + 1] = a; }
  up() { this.g.attributes.position.needsUpdate = this.g.attributes.a.needsUpdate = true; }
}
const track = new Ribbon(110, M.trail, 1), scarf = new Ribbon(14, M.obj, 0);
let tp = [], sp = [];

// partículas
const PN = 700, pg = new THREE.BufferGeometry(), pp = new Float32Array(PN * 3), pd = new Float32Array(PN * 4), pv = Array.from({ length: PN }, () => ({ l: 0 })); let pi = 0;
pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('pd', new THREE.BufferAttribute(pd, 4));
const pts = new THREE.Points(pg, M.puff); pts.frustumCulled = false; pts.renderOrder = 4; scene.add(pts);
function puff(x, y, z, vx, vy, vz, size, life, kind = 0, grav = 14, al = 0.55) { if (!GR.tem('par') && Math.random() < 0.6) return; const i = pi = (pi + 1) % PN; pp.set([x, y, z], i * 3); pv[i] = { l: life, L: life, vx, vy, vz, s: size, g: grav, a: al }; pd[i * 4 + 2] = kind; }
const rnd = a => (Math.random() - 0.5) * a;
function parts(dt) {
  for (let i = 0; i < PN; i++) { const p = pv[i]; if (p.l <= 0) { pd[i * 4 + 1] = 0; continue; } p.l -= dt; p.vy -= p.g * dt; pp[i * 3] += p.vx * dt; pp[i * 3 + 1] += p.vy * dt; pp[i * 3 + 2] += p.vz * dt; const t = Math.max(p.l / p.L, 0); pd[i * 4] = p.s * (1.7 - t); pd[i * 4 + 1] = t * p.a; }
  pg.attributes.position.needsUpdate = pg.attributes.pd.needsUpdate = true;
}

// ---------- estado ----------
let S, mode = 'menu', daily = false, inp = { hold: false, steer: 0, flip: false }, time = 0, hour = 0, shake = 0, flash = 0, stormFx = 0, board = BOARDS[0];
const FLOCK = 6;
function fresh(seed) {
  World.reset(seed); let d0 = 20; while (d0 < 200 && !(Terrain.h(d0, 0) > 8 && Terrain.slope(d0, 0) < -0.12)) d0 += 2; // larga logo depois de uma crista
  S = { d: d0, d0, last: d0, x: 0, y: Terrain.g(d0, 0), v: 30, vy: 0, vx: 0, air: false, airT: 0, flip: 0, flipGo: false, flips: 0, spun: 0, birds: [], combo: 0, gap: 165, t: 0, inv: 0, tumble: 0, fly: 0, flyY: 0, sq: 0, fc: 0,
    st: { dist: 0, perfects: 0, feathers: 0, flips: 0, kites: 0, near: 0, flights: 0, streak: 0, score: 0 } };
  tp = []; sp = []; for (let i = 0; i < (board.birds || 0); i++) joinBird();
  camP.set(0, S.y + 7, -S.d + 14); camY = S.y;
}
const camP = V3(), look = V3(); let camY = 0;
function joinBird() { if (S.birds.length >= FLOCK) return; const s = Math.random() < 0.5 ? -1 : 1; S.birds.push({ x: S.x + s * 24, y: S.y + 12, z: -S.d + 6, vx: 0, vy: 0, vz: 0, k: Math.random() * 6 }); }
const strays = []; // guarás que deixam o bando
function loseBirds(n) { while (n-- > 0 && S.birds.length) { const b = S.birds.pop(); b.away = 2.5; b.sx = rnd(26); strays.push(b); } }
const mult = () => 1 + S.birds.length;
function addScore(n, txt, cls) { const v = Math.round(n * mult()); S.st.score += v; if (txt && mode === 'play') toast(txt, v, cls); }

let tq = 0;
function toast(txt, v, cls = '') { const e = document.createElement('div'); e.className = 'toast ' + cls; const b = document.createElement('b'); b.textContent = txt; e.append(b); if (v) { const s = document.createElement('span'); s.textContent = '+' + fmt(v); e.append(s); } const T = $(Z.on ? 'ztoasts' : 'toasts'); T.append(e); while (T.children.length > 3) T.firstChild.remove(); setTimeout(() => e.remove(), 1500); }

function crash() {
  if (S.inv > 0 || S.fly > 0 || DUPLA.on && DUPLA.protege()) return;
  S.v *= 0.42; S.tumble = 0.9; S.inv = 1.7; S.combo = 0; S.flip = 0; S.flipGo = false; shake = 1; loseBirds(Math.ceil(S.birds.length / 2));
  for (let i = 0; i < 50; i++) puff(S.x + rnd(2), S.y + 0.5, -S.d + rnd(2), rnd(14), Math.random() * 11, rnd(14) - S.v * 0.5, 1.1, 0.9);
  Snd.play('crash'); if (mode === 'play') toast('Tombo!', 0, 'bad');
}
function startFly() {
  S.fly = 7; S.flyY = S.y; S.st.flights++; S.flip = 0; S.flipGo = false; flash = 0.35; Snd.play('fly'); addScore(500, 'Revoada!', 'big');
  const p0 = rnd(6), rg = World.rng; World.rng = Math.random; /* o sorteio da pista não pode andar: ela é igual para todo mundo */ for (let i = 0; i < 90; i++) { const d = S.d + 45 + i * 5, x = clamp(S.x * (1 - Math.min(i / 25, 1)) + Math.sin(i * 0.13 + p0) * 20 * Math.min(i / 14, 1), -40, 40); World.add('feather', d, x, flyH(d, x) + 0.6); } World.rng = rg;
}
const flyH = (d, x) => (Terrain.g(d - 20, x) + Terrain.g(d + 10, x) + Terrain.g(d + 40, x)) / 3 + 12;

function land(slope) {
  const n = Math.hypot(1, slope), vn = (slope * S.v - S.vy) / n, tot = Math.hypot(S.v, S.vy), q = vn / tot, along = (S.v + S.vy * slope) / n;
  const frac = S.flip / 6.2832, rest = frac - Math.floor(frac), bad = S.flipGo && rest > 0.14 && rest < 0.86;
  const T = S.airT; S.air = false; S.sq = clamp(vn / 25, 0, 1);
  const keep = lerp(tot, Math.max(along, 8), clamp((q - 0.2) / 0.35, 0, 1)); S.v = keep / n; S.vy = S.v * slope;
  for (let i = 0; i < 8 + S.sq * 40; i++) puff(S.x + rnd(1.5), S.y + 0.2, -S.d + rnd(2), rnd(9), Math.random() * 7 * (0.5 + S.sq), -S.v * 0.45 + rnd(8), 0.9, 0.7, S.wet ? 1 : 0);
  if (bad) { S.flips = 0; crash(); return; }
  if (S.flipGo) { S.flips = Math.max(S.flips, Math.round(frac)); } S.flip = 0; S.flipGo = false;
  if (S.flips) { S.st.flips += S.flips; addScore(400 * S.flips * S.flips, S.flips > 1 ? ['', '', 'Mortal duplo', 'Mortal triplo'][S.flips] || 'Mortal x' + S.flips : 'Mortal', 'good'); joinBird(); S.flips = 0; }
  if (T < 0.4) return;
  if (q < 0.28) { S.combo++; S.st.perfects++; S.st.streak = Math.max(S.st.streak, S.combo); S.v += 6; flash = Math.max(flash, 0.12); joinBird(); addScore(150 + 50 * S.combo, S.combo > 1 ? 'Perfeito x' + S.combo : 'Pouso perfeito', 'good'); Snd.play('perfect', S.combo); for (let i = 0; i < 16; i++) puff(S.x + rnd(2), S.y + 0.6, -S.d, rnd(12), Math.random() * 9, -S.v * 0.6 + rnd(8), 0.35, 0.8, 3, 10, 1); }
  else { if (q > 0.6) { shake = Math.max(shake, 0.4); if (S.combo && mode === 'play') toast('Pouso pesado', 0, 'bad'); loseBirds(1); } S.combo = 0; Snd.play('land'); }
}

function step(dt) {
  const T = Terrain; S.t += dt; S.inv -= dt; S.tumble -= dt; S.sq *= Math.exp(-7 * dt);
  const can = S.tumble <= 0, hold = inp.hold && can;
  // lateral, com as bordas do vale empurrando de volta
  let tx = inp.steer * (S.air ? 21 : 25) * (can ? 1 : 0.3); if (Math.abs(S.x) > 40) tx -= Math.sign(S.x) * (Math.abs(S.x) - 40) * 4;
  S.vx += (tx - S.vx) * (1 - Math.exp(-(S.air ? 5 : 7.5) * dt)); S.x += S.vx * dt;
  if (S.fly > 0) {
    S.fly -= dt; S.v += (74 - S.v) * (1 - Math.exp(-2 * dt)); S.d += S.v * dt; S.flyY += (flyH(S.d, S.x) - S.flyY) * (1 - Math.exp(-3 * dt)); const py = S.y; S.y = Math.max(S.flyY, T.g(S.d, S.x) + 0.5); S.vy = clamp((S.y - py) / dt, -8, 8); S.air = true; S.airT = 0;
    if (S.fly <= 0) { S.vy = 2; loseBirds(S.birds.length - 2); }
  } else {
    const G = hold ? (S.air ? 44 : 60) : 15.5; // peso: segurar faz mergulhar
    if (S.air) {
      S.airT += dt; S.vy -= G * dt; S.v -= S.v * S.v * 0.0011 * dt; S.d += S.v * dt; S.y += S.vy * dt;
      if (inp.flip && can && !S.flipGo && S.airT > 0.08) { S.flipGo = true; S.flip = 0; Snd.play('flip'); } inp.flip = false;
      if (S.flipGo) { S.flip += dt * 7.6 * (board.flip || 1); if (S.flip >= 6.2832) { S.flips++; S.flip = 0; S.flipGo = false; } }
      const g = T.g(S.d, S.x); if (S.y <= g) { S.y = g; S.wet = T.h(S.d, S.x) < 0; land(T.slope(S.d, S.x)); }
    } else {
      inp.flip = false; const s = T.slope(S.d, S.x), n = Math.hypot(1, s); S.wet = T.h(S.d, S.x) < -0.1; let sp = S.v * n;
      sp += (-G * s / n + 7.5 - sp * sp * 0.0036 - (S.wet && !board.skim ? 5 : 0)) * dt; sp = Math.max(sp, 12);
      S.v = sp / n; S.vy = S.v * s; S.d += S.v * dt; const by = S.y + (S.vy - G * dt) * dt, g = T.g(S.d, S.x), s2 = T.slope(S.d, S.x);
      if (by > g + 0.004 && s2 < s && S.v > 20) { S.air = true; S.airT = 0; S.y = by; S.vy -= G * dt; } else { S.y = g; }
    }
  }
  // tempestade
  const sv = (31 + 17 * clamp(S.t / 170, 0, 1) + clamp((S.t - 170) / 200, 0, 1) * 9) * (board.storm || 1);
  S.gap = Math.min(S.gap + (S.v - sv) * dt, 210);
  const nd = S.d; if (nd > S.last) { S.st.score += (nd - S.last) * mult(); S.last = nd; } S.st.dist = S.d - S.d0;
  hit(dt);
  if (S.birds.length >= FLOCK && S.fly <= 0 && S.tumble <= 0) startFly();
}
function hit(dt) {
  const mag = (S.fly > 0 ? 7 : 2.4) + (board.magnet || 0);
  for (const e of World.ents) {
    if (e.gone || e.deco) continue; const dd = e.d - S.d; if (dd > 14 || dd < -6) continue; const dx = e.x - S.x, dy = e.y - S.y;
    if (e.t === 'feather') {
      const r = Math.hypot(dd, dx, dy - 0.8); if (r < mag + 2) { const k = 1 - Math.exp(-14 * dt); e.x -= dx * k; e.y -= (dy - 0.8) * k; e.d += (S.v * 0.9) * dt * (dd < 1 ? 1 : 0); if (r < 2.2) { e.gone = 1; S.st.feathers++; S.fc++; if (S.fc % 12 === 0 && S.fly <= 0) { joinBird(); if (mode === "play") toast("Mais um guará", 0, "good"); } S.st.score += 10 * mult(); Snd.play('feather', S.fc); for (let i = 0; i < 4; i++) puff(e.x, e.y, -e.d, rnd(8), rnd(8) + 3, -S.v * 0.8 + rnd(8), 0.28, 0.5, 2, 6, 1); } }
    } else if (e.t === 'kite') {
      if (Math.abs(dd) < 3.2 && Math.abs(dx) < 3.4 && Math.abs(dy) < 3.6) { e.gone = 1; S.st.kites++; S.air = true; S.vy = Math.max(S.vy, 0) * 0.4 + 17; S.v += 5; addScore(300, 'Pipa!', 'good'); joinBird(); Snd.play('kite'); for (let i = 0; i < 26; i++) puff(e.x, e.y, -e.d, rnd(20), rnd(16), -S.v * 0.6 + rnd(16), 0.4, 0.9, i % 2 ? 2 : 3, 8, 1); }
    } else {
      const R = { palm: 0.95, rock: 2.3, boat: 2.2 }[e.t] * e.s, H = { palm: 8.2, rock: 2.2, boat: 3 }[e.t] * e.s, r = Math.hypot(dd, dx);
      if (r < R && S.y < e.y + H) { if (S.inv <= 0 && S.fly <= 0) { e.near = 1; crash(); } }
      else if (!e.near && dd < 0 && r < R + 2.4 && S.y < e.y + H && S.inv <= 0 && S.fly <= 0) { e.near = 1; S.st.near++; addScore(120, 'Por um triz', ''); }
    }
  }
}

// piloto automático do menu (e dos testes)
function guess(G) { let d = S.d, y = S.y, v = S.v, w = S.vy; for (let i = 0; i < 90; i++) { w -= G * 0.05; d += v * 0.05; y += w * 0.05; if (y <= Terrain.g(d, S.x)) break; } const s = Terrain.slope(d, S.x); return (s * v - w) / Math.hypot(1, s) / Math.hypot(v, w); }
function bot() {
  const T = Terrain, s = T.slope(S.d + S.v * 0.05, S.x); const gh = S.air ? guess(44) : 0; inp.hold = S.air ? gh < 0.2 || (gh < 0.5 && gh < guess(15.5)) : s < -0.05;
  if (S.air && S.airT < 0.2 && S.vy > 12) inp.flip = true;
  let want = 0, w = 0; for (const e of World.ents) { const dd = e.d - S.d, dx = e.x - S.x; if (e.gone || e.deco || dd < 0 || dd > 70) continue; if (e.t === 'feather') { if (!w && Math.abs(dx) < 25) want = clamp(dx / 7, -1, 1); } else if (e.t !== 'kite' && Math.abs(dx) < 5.5) { w = 1; want = dx > 0 ? -1 : 1; if (Math.abs(S.x) > 36) want = -Math.sign(S.x); break; } }
  inp.steer += (want - inp.steer) * 0.12;
}

// ---------- desenho ----------
const nrm = V3(), up = V3(0, 1, 0), qd = new THREE.Quaternion(), qs = new THREE.Quaternion(); let pitch = 0, roll = 0;
function draw(dt) {
  const T = Terrain, z = -S.d, k = r => 1 - Math.exp(-r * dt);
  // herói
  const sl = T.slope(S.d, S.x), tilt = S.fly > 0 ? 0.12 : S.air ? clamp(Math.atan2(S.vy, S.v) * 0.75, -0.8, 0.7) : Math.atan(sl);
  pitch += (tilt - pitch) * k(S.air ? 7 : 22); roll += (-S.vx * 0.021 - roll) * k(10); man.position.set(S.x, S.y + 0.22, z); man.rotation.set(0, 0, 0);
  body.position.y = 0.9; body.rotation.set(pitch + (S.flipGo ? S.flip : 0) + (S.tumble > 0 ? -S.tumble * 14 : 0), -S.vx * 0.012, roll, 'YXZ'); lean.position.y = -0.9;
  const cr = (inp.hold && S.tumble <= 0 ? 0.22 : 0) + S.sq * 0.35; torso.scale.y += (1 - cr - torso.scale.y) * k(16); torso.position.x = roll * 0.25;
  const at = torso.scale.y, sw = Math.sin(time * 5) * 0.08, ao = S.fly > 0 ? 0.75 : S.air ? 0.55 : -0.15; armL.position.y = armR.position.y = 1.42 * at; armL.rotation.x += (ao + sw - armL.rotation.x) * k(9); armR.rotation.x += (-ao + sw - armR.rotation.x) * k(9);
  man.visible = !(S.inv > 0 && S.tumble <= 0 && Math.sin(time * 40) > 0.3);
  // sombra projetada na areia
  const hgt = S.y - T.g(S.d, S.x), gx = (T.g(S.d, S.x + 0.6) - T.g(S.d, S.x - 0.6)) / 1.2; nrm.set(-gx, 1, sl).normalize(); shadow.position.set(S.x, T.g(S.d, S.x) + 0.16, z).addScaledVector(nrm, 0.05); shadow.quaternion.setFromUnitVectors(V3(0, 0, 1), nrm); const ss = 1.25 + hgt * 0.045; shadow.scale.set(ss * 0.75, ss * 1.25, 1); M.shadow.uniforms.uA.value = 0.62 / (1 + hgt * 0.06);
  // rastro
  const lp = tp[0]; if (!lp || S.d - lp.d > 1.1) { tp.unshift({ d: S.d, x: S.x, a: S.air || S.wet ? 0 : 1 }); if (tp.length > 110) tp.pop(); }
  for (let i = 0; i < 110; i++) { const p = tp[Math.min(i, tp.length - 1)], w = 0.42, a = i < tp.length ? p.a * (1 - i / 110) : 0; if (p.yl === undefined) { p.yl = T.g(p.d, p.x - w) + 0.09; p.yr = T.g(p.d, p.x + w) + 0.09; } track.set(i, p.x - w, p.yl, -p.d, p.x + w, p.yr, -p.d, a); } track.up();
  // cachecol
  const nk = V3(0, 1.58 * at - 0.9, 0.1).applyEuler(body.rotation).add(man.position); nk.y += 0.9; if (!sp.length) sp = Array.from({ length: 14 }, () => nk.clone()); sp[0].copy(nk);
  for (let i = 1; i < 14; i++) { const p = sp[i], q = sp[i - 1]; p.z += S.v * 0.35 * dt; p.y += (Math.sin(time * 11 - i * 0.75) * 1.8 - S.vy * 0.03 - 1) * dt; p.x += Math.cos(time * 8 - i * 0.6) * 1.3 * dt; const dx = p.x - q.x, dy = p.y - q.y, dz = p.z - q.z, l = Math.hypot(dx, dy, dz) || 1, L = 0.19; p.set(q.x + dx / l * L, q.y + dy / l * L, q.z + Math.max(dz / l, 0.3) * L); }
  for (let i = 0; i < 14; i++) { const p = sp[i], w = 0.1 + i * 0.008; scarf.set(i, p.x, p.y + w, p.z, p.x, p.y - w, p.z, 1); } scarf.up(); scarf.m.visible = man.visible && S.tumble <= 0 && !S.flipGo;
  // bando em V
  const F = []; S.birds.forEach((b, i) => { const r = (i >> 1) + 1, s = i % 2 ? 1 : -1, fl = S.fly > 0, tx = S.x + s * r * (fl ? 1.7 : 2.3) + Math.sin(time * 1.3 + b.k) * 0.4, ty = S.y + (fl ? 2.6 : 3.4) + r * 0.35 + Math.sin(time * 2 + b.k) * 0.3, tz = z - 3 + r * 1.9; b.x += (tx - b.x) * k(4.5); b.y += (ty - b.y) * k(5); b.z += -S.v * dt; b.z += (tz - b.z) * k(5); b.rz = clamp(-(tx - b.x) * 0.2, -0.6, 0.6); b.rx = clamp(S.vy * 0.012, -0.3, 0.3); F.push(b); });
  for (let i = strays.length - 1; i >= 0; i--) { const b = strays[i]; b.away -= dt; b.x += b.sx * dt; b.y += 9 * dt; b.z -= S.v * 0.8 * dt; b.ry = -b.sx * 0.03; if (b.away < 0) strays.splice(i, 1); else F.push(b); }
  for (let i = 0; i < 7; i++) F.push({ x: Math.sin(time * 0.1 + i) * 30 + 55 + i * 4, y: 44 + Math.sin(i * 3 + time * 0.4) * 5, z: z - 190 - i * 7 + Math.cos(i * 2) * 5, rz: 0.1 });
  if (DUPLA.on) DUPLA.desenha(F, dt);
  World.draw(F, time);
  // jatos de areia ou água
  if (!S.air && dt > 0) { const n = Math.min(3, 1 + Math.abs(S.vx) / 9 | 0) * (S.v > 22 ? 1 : 0); for (let i = 0; i < n; i++) puff(S.x + rnd(0.6), S.y + 0.15, z + 1, -S.vx * 0.35 + rnd(5), 1.5 + Math.random() * (S.wet ? 8 : 4) + Math.abs(S.vx) * 0.12, -S.v * 0.35 + rnd(3), S.wet ? 0.5 : 0.75, 0.65, S.wet ? 1 : 0, 13, 0.4); }
  const near = clamp(1 - S.gap / 95, 0, 1); if (near > 0 && dt > 0) for (let i = 0; i < 2; i++) puff(S.x + rnd(26), S.y + Math.random() * 8, z + 14, rnd(6), 1, -S.v - 26, 1.6, 1.1, 0, 0, near * 0.4);
  parts(dt);
  // câmera
  const asp = cam.aspect, por = asp < 0.8, menu = mode === 'menu', back = (por ? 12.5 : 10.5) + S.v * 0.035, cd = S.d - back; camY += (S.y - camY) * k(S.air ? 6 : 9);
  const cy = Math.max(camY + (menu ? 3.4 : 4.6) + (S.fly > 0 ? 1 : 0), T.g(cd, camP.x) + 2.4), cx = S.x * 0.93 + (menu && !por ? -3.4 : 0); camP.x += (cx - camP.x) * k(8); camP.y += (cy - camP.y) * k(14); camP.z = -cd; cam.position.copy(camP);
  shake *= Math.exp(-5 * dt); if (!calm) { const a = shake * 0.5 + near * 0.06; cam.position.x += rnd(a); cam.position.y += rnd(a); }
  const ah = S.d + 16; look.set(lerp(camP.x, S.x, 0.75) + (menu && !por ? -1.4 : 0), lerp(S.y + 1.4, T.g(ah, S.x) + 1.8, 0.4), -ah); if (menu && por) cam.setViewOffset(100, 100 / asp, 0, 24 / asp, 100, 100 / asp); else if (cam.view) cam.clearViewOffset(); cam.lookAt(look); if (!calm) cam.rotateZ(roll * 0.13);
  const fov = (por ? 74 : 60) + clamp(S.v - 30, 0, 50) * 0.28; cam.fov += (fov - cam.fov) * k(4); cam.updateProjectionMatrix();
  // luz, tempestade, brilho
  hour = S.d / 1500 + DUPLA.hora; setHour(hour); U.uT.value = time; flash *= Math.exp(-6 * dt); stormFx += ((DUPLA.on ? Math.max(near * 0.4, DUPLA.areia()) : mode === 'over' ? 1 : near * 0.55) - stormFx) * k(mode === 'over' ? 3 : 3);
  const f = post.fin.uniforms; f.sp.value = calm ? 0 : clamp((S.v - 34) / 40, 0, 1) * 1.6; f.st.value = stormFx; f.fl.value = calm ? 0 : flash;
  post.render(scene, cam); Snd.amb(mode === 'pause' ? 0 : S.v, !S.air, S.wet, mode === 'play' ? near : 0); Snd.level = mode === 'play' ? (S.fly > 0 ? 3 : S.birds.length > 4 ? 2 : S.birds.length > 0 ? 1 : 0) : 1;
}

// ---------- interface ----------
const BIRD = '<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M2 9C12 3 20 6 24 13 28 6 36 3 46 9 38 9 33 12 29 18 34 18 39 21 42 26 36 23 31 22 27 23L24 28 21 23C17 22 12 23 6 26 9 21 14 18 19 18 15 12 10 9 2 9Z"/></svg>';
$('flock').innerHTML = Array(FLOCK).fill('<i>' + BIRD + '</i>').join('');
let ui = {};
const put = (id, v) => { if (ui[id] !== v) { ui[id] = v; $(id).textContent = v; } };
function hud() {
  put('score', fmt(S.st.score)); put('mult', '×' + mult()); put('pen', fmt(S.st.feathers)); put('km', fmt(Math.max(S.st.dist, 0)) + ' m');
  if (ui.b !== S.birds.length) { ui.b = S.birds.length; [...$('flock').children].forEach((e, i) => e.className = i < ui.b ? 'on' : ''); }
  $('me').style.left = clamp(S.gap / 210, 0, 1) * 100 + '%'; $('chase').className = S.gap < 60 ? 'danger' : ''; $('warn').hidden = !(S.gap < 60 && mode === 'play');
}
const touch = matchMedia('(pointer:coarse)').matches;
const TIPS = touch ? ['Segure o dedo na descida para ganhar peso', 'Solte na subida para voar', 'Arraste o dedo para os lados para desviar', 'No ar, deslize para cima e dê um mortal', 'Pouse na descida: cada pouso perfeito traz um guará'] : ['Segure espaço na descida para ganhar peso', 'Solte na subida para voar', 'Use as setas ← → para desviar', 'No ar, aperte ↑ e dê um mortal', 'Pouse na descida: cada pouso perfeito traz um guará'];
function tips() { if (save.runs > 2 || mode !== 'play') { $('tip').hidden = true; return; } const i = Math.floor((S.t - 0.6) / 4.2); $('tip').hidden = i < 0 || i >= TIPS.length; if (TIPS[i]) put('tip', TIPS[i]); }

function show(id) { for (const s of ['menu', 'shop', 'over', 'pause', 'zcards', 'zover', 'zpause', 'zinv', 'zshop', 'zmap', 'zkeys', 'zcamp', 'zfim', 'znov', 'zskin', 'zon', 'zcfg']) $(s).hidden = s !== id; $('hud').hidden = !(mode === 'play' || mode === 'pause'); $('zhud').hidden = mode !== 'zplay'; const f = id && $(id).querySelector('.go'); if (f) f.focus({ preventScroll: true }); }
const active = () => GOALS.map((g, i) => i).filter(i => !save.done.includes(i)).slice(0, 3);
function goalsHtml(el, list, stat) { el.innerHTML = list.length ? list.map(i => { const g = GOALS[i], v = stat ? Math.min(stat[g[0]], g[1]) : 0, ok = stat && v >= g[1]; return `<li class="${ok ? 'ok' : ''}"><span>${g[2]}</span><b>${ok ? 'Feito, +' + g[3] : stat ? fmt(v) + '/' + fmt(g[1]) : g[3] + ' penas'}</b></li>`; }).join('') : '<li><span>Todas as missões cumpridas</span></li>'; }
function menu() { if (mode === 'zpause') Z.keep(); mode = 'menu'; $('cont').hidden = !save.world; $('go').textContent = save.world ? 'Mundo novo' : 'Jogar'; $('go').classList.toggle('go', !save.world); if (save.world) $('contd').textContent = 'Dia ' + save.world.wave + ', ' + fmt(save.world.kills) + ' zumbis mortos'; stormFx = 0; daily = false; Z.start(true); $('mbestz').textContent = fmt(save.bestz || 0); goalsHtml($('goals'), active()); $('mbest').textContent = fmt(save.best); $('mpen').textContent = fmt(save.feathers); const t = save.day[today()]; $('daybest').textContent = t ? 'Seu recorde de hoje: ' + fmt(t) : 'As mesmas dunas para todo mundo, só hoje'; show('menu'); }
function play(isDaily, sd) { if (Z.on) Z.stop(); daily = isDaily; Snd.start(); mode = 'play'; inp = { hold: false, steer: 0, flip: false }; fresh(sd || (isDaily ? today() : 1 + Math.random() * 1e9 | 0)); ui = {}; save.runs++; store(); stormFx = 0; $('toasts').textContent = ''; show(null); document.activeElement && document.activeElement.blur(); }
// penas e missões de uma descida
function premia(s) {
  const rec = s.score > save.best, list = active(); let gain = s.feathers;
  for (const i of list) if (s[GOALS[i][0]] >= GOALS[i][1]) { save.done.push(i); gain += GOALS[i][3]; }
  save.feathers += gain; if (rec) save.best = Math.floor(s.score); if (daily) save.day = { [today()]: Math.max(save.day[today()] || 0, Math.floor(s.score)) }; store(); return { rec, list, gain };
}
function over() {
  mode = 'over'; Snd.play('over'); const s = S.end = Object.assign({}, S.st), { rec, list, gain } = premia(s);
  $('otitle').textContent = rec ? 'Novo recorde' : 'A tempestade te pegou'; $('oscore').textContent = fmt(s.score); $('ostats').innerHTML = [['Distância', fmt(s.dist) + ' m'], ['Pousos perfeitos', s.perfects], ['Mortais', s.flips], ['Penas ganhas', '+' + fmt(gain)]].map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('');
  goalsHtml($('ogoals'), list, s); $('copy').textContent = 'Copiar resultado'; $('hud').hidden = true; $('tip').hidden = true; $('warn').hidden = true; setTimeout(() => mode === 'over' && show('over'), 900);
}
function shop() {
  $('wallet').textContent = fmt(save.feathers); $('boards').innerHTML = BOARDS.map(b => { const own = save.own.includes(b.id), use = save.board === b.id; return `<button id="b-${b.id}" data-b="${b.id}" class="${use ? 'use' : ''}" ${!own && save.feathers < b.p ? 'aria-disabled="true"' : ''}><svg viewBox="0 0 40 110" aria-hidden="true"><path d="M20 3C33 8 35 24 35 55S33 102 20 107C7 102 5 86 5 55S7 8 20 3Z" fill="${b.c[0]}"/><path d="M8 22Q20 30 32 22L33 34Q20 42 7 34ZM5 60Q20 68 35 60V70Q20 78 5 70Z" fill="${b.c[1]}"/></svg><span><strong>${b.n}</strong><small>${b.t}</small><em>${use ? 'Em uso' : own ? 'Usar' : fmt(b.p) + ' penas'}</em></span></button>`; }).join('');
}
$('boards').onclick = e => { const t = e.target.closest('[data-b]'); if (!t) return; const b = BOARDS.find(b => b.id === t.dataset.b); if (!save.own.includes(b.id)) { if (save.feathers < b.p) { t.querySelector('em').textContent = 'Faltam ' + fmt(b.p - save.feathers) + ' penas'; return; } save.feathers -= b.p; save.own.push(b.id); } save.board = b.id; board = b; dress(b); store(); Snd.play('ui'); shop(); $('b-' + b.id).focus(); };
const pause = v => { if (v && mode === 'play') { mode = 'pause'; show('pause'); inp.hold = false; } else if (!v && mode === 'pause') { mode = 'play'; show(null); } };
const muteUi = () => { $('mute').textContent = save.mute ? 'Ligar o som' : 'Desligar o som'; $('mute2').textContent = $('mute3').textContent = $('mute').textContent; };
$('go').onclick = () => Z.play(); $('surf').onclick = () => play(false); $('daily').onclick = () => play(true); $('again').onclick = () => play(daily); $('resume').onclick = () => pause(false); $('pbtn').onclick = () => pause(true); $('quit').onclick = $('home').onclick = menu;
$('toshop').onclick = $('oshop').onclick = () => { Snd.start(); if (mode === 'over') menu(); shop(); show('shop'); }; $('back').onclick = menu;
$('mute').onclick = $('mute2').onclick = $('mute3').onclick = () => { save.mute = !save.mute; Snd.mute(save.mute); store(); muteUi(); };
$('copy').onclick = async () => { const s = S.end, t = `Guará${daily ? ' (desafio do dia)' : ''}: ${fmt(s.score)} pontos, ${fmt(s.dist)} m, ${s.perfects} pousos perfeitos. Duvido passar!`; try { await navigator.clipboard.writeText(t); $('copy').textContent = 'Copiado'; } catch (e) { $('copy').textContent = 'Não deu para copiar'; } };

// ---------- controles ----------
const keys = {}, dir = () => (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
addEventListener('keydown', e => {
  if (e.code === 'Escape' || e.code === 'KeyP') { pause(mode === 'play'); return; }
  if (mode !== 'play') return; if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); if (!e.repeat && (e.code === 'ArrowUp' || e.code === 'KeyW')) inp.flip = true; keys[e.code] = 1; inp.hold = !!(keys.Space || keys.ArrowDown || keys.KeyS); inp.steer = dir();
});
addEventListener('keyup', e => { keys[e.code] = 0; if (mode === 'play') { inp.hold = !!(keys.Space || keys.ArrowDown || keys.KeyS); inp.steer = dir(); } });
let fg = null; const V = $('view');
V.addEventListener('pointerdown', e => { if (mode !== 'play') return; fg = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }; try { V.setPointerCapture(e.pointerId); } catch (_) {} inp.hold = true; });
V.addEventListener('pointermove', e => { if (!fg || e.pointerId !== fg.id || mode !== 'play') return; const dx = e.clientX - fg.x, w = 58; inp.steer = Math.abs(dx) < 8 ? 0 : clamp(dx / w, -1, 1); if (Math.abs(dx) > w * 1.3) fg.x = e.clientX - Math.sign(dx) * w * 1.3; const dy = e.clientY - fg.y; if (dy < -46) { inp.flip = true; inp.hold = false; fg.y = e.clientY; } else if (dy > 0) fg.y = e.clientY; });
const lift = e => { if (fg && e.pointerId === fg.id) { fg = null; inp.hold = false; inp.steer = 0; } }; V.addEventListener('pointerup', lift); V.addEventListener('pointercancel', lift); V.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('blur', () => { for (const k in keys) keys[k] = 0; if (DUPLA.on) { inp.hold = false; inp.steer = 0; } else pause(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden && !DUPLA.on) pause(true); Snd.sleep(document.hidden); });

// ---------- laço ----------
let q = 1, slow = 0, fast = 0, lastT = 0;
function size() { const v = $('view'), w = v.clientWidth || innerWidth || 1, h = v.clientHeight || innerHeight || 1, pr = GR.escala(w, h); renderer.setPixelRatio(1); renderer.setSize(Math.round(w * pr), Math.round(h * pr), false); post.size(Math.round(w * pr), Math.round(h * pr), GR.n > 1 && q > 0.6 ? 1 : 0); cam.view = null; cam.aspect = w / h; M.puff.uniforms.uPx.value = h * pr * 0.8; }
addEventListener('resize', size);
  // o iPhone avisa que girou antes de girar de fato: confere o tamanho desenhado e refaz se a proporção não bater
  setInterval(() => { const v = $('view'), a = v.clientWidth / v.clientHeight; if (a > 0 && (Math.abs(cam.aspect - a) > 0.004 || Math.abs(v.width / v.height - a) > 0.02)) size(); }, 300);
function advance(dt) { const n = Math.max(1, Math.ceil(dt / 0.0085)); for (let i = 0; i < n; i++) step(dt / n); World.update(S.d); }
function frame(now) {
  requestAnimationFrame(frame); if (GR.pula(now)) return; const gapT = now - lastT, raw = clamp(gapT / 1000, 0, 0.1); lastT = now; let dt = Math.min(raw, 0.05); if (mode === 'pause' && !DUPLA.on) dt = 0; time += dt;
  GR.mede(gapT);
  if (Z.on) { time -= dt; Z.frame(dt); return; }
  if (DUPLA.on) { DUPLA.quadro(dt); if (!Z.on) draw(dt); return; }
  if (mode === 'menu') { bot(); S.gap = 200; advance(dt); } else if (mode === 'play') { DUPLA.guia(); advance(dt); if (S.gap <= 0) over(); hud(); tips(); } else if (mode === 'over') { inp.hold = false; inp.steer = 0; S.v *= Math.exp(-1.2 * dt); advance(dt * 0.6); S.gap = 0; }
  draw(dt);
}
board = BOARDS.find(b => b.id === save.board) || BOARDS[0]; dress(board); Snd.on = !save.mute; muteUi(); size(); menu(); $('load').remove(); requestAnimationFrame(t => { lastT = t; frame(t); });
