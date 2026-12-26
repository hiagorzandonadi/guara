// Mão e golpe das ferramentas, árvore que balança, racha e cai, cabana alta com sniper, madeira e sucata na tela.
gunBy('pistola').dmg = 0.6; gunBy('karambit').dmg = 1.7; gunBy('sniper').t = 'Atravessa quatro zumbis com um tiro. Só existe nas cabanas altas.';

const CAB = { h: 7, w: 2.5, lz: 3.05 }; // altura do piso, meia largura, distância da escada
Models.cabana = () => {
  const H = CAB.h, L = '#6b4a30', D = '#4d3522', p = [], W = ['#a9743f', '#956233', '#b98249'];
  for (const x of [-2.2, 2.2]) for (const z of [-2.2, 2.2]) p.push(log([x * 1.18, -4, z * 1.18], [x, H, z], 0.15, L), log([x, H, z], [x, H + 2.75, z], 0.1, L));
  for (const s of [1, -1]) p.push(log([-2.45, 0.8, s * 2.45], [2.25, H - 0.6, s * 2.25], 0.07, D), log([2.45, 0.8, s * 2.45], [-2.25, H - 0.6, s * 2.25], 0.07, D), log([s * 2.45, 0.8, -2.45], [s * 2.25, H - 0.6, 2.25], 0.07, D), log([s * 2.45, 0.8, 2.45], [s * 2.25, H - 0.6, -2.25], 0.07, D));
  for (let i = 0; i < 11; i++) p.push(part(Box(5.3, 0.12, 0.45), W[i % 3], { p: [0, H - 0.06, -2.4 + i * 0.48] })); for (const x of [-2, 0, 2]) p.push(part(Box(0.2, 0.24, 5.2), D, { p: [x, H - 0.24, 0] }));
  for (let i = 0; i < 10; i++) { const a = -2.36 + i * 0.524; for (const s of [1, -1]) p.push(part(Box(0.09, 1, 0.48), W[i % 3], { p: [s * 2.6, H + 0.5, a] })); p.push(part(Box(0.48, 1, 0.09), W[(i + 1) % 3], { p: [a, H + 0.5, -2.6] })); if (Math.abs(a) > 0.6) p.push(part(Box(0.48, 1, 0.09), W[(i + 2) % 3], { p: [a, H + 0.5, 2.6] })); }
  for (const s of [1, -1]) { p.push(part(Box(0.18, 0.09, 5.4), D, { p: [s * 2.6, H + 1.03, 0] })); for (let i = 0; i < 6; i++) p.push(part(Box(6.4, 0.08, 0.62), W[i % 3], { p: [0, H + 3.5 - i * 0.2, s * (0.25 + i * 0.52)], r: [s * 0.37, 0, 0] })); }
  p.push(part(Box(5.4, 0.09, 0.18), D, { p: [0, H + 1.03, -2.6] }), part(Cyl(0.015, 0.015, 0.4, 5), D, { p: [1.8, H + 2.7, -1.8] }), glowPart(Sph(0.08, 10, 8), GLOW(2.2, 1.5, 0.7), { p: [1.8, H + 2.45, -1.8] }), log([0, H + 3.4, 0], [0, H + 5.6, 0], 0.04, D), part(tri([[0, H + 5.5, 0], [0, H + 4.7, 0], [1.5, H + 5.1, 0.1]]), '#e2301c'));
  for (const s of [1, -1]) p.push(log([s * 0.4, -3, CAB.lz + 0.06], [s * 0.4, H + 1, CAB.lz - 0.22], 0.05, D)); for (let i = -6; i < 17; i++) p.push(part(Cyl(0.032, 0.032, 0.8, 7), W[2], { p: [0, i * 0.42 + 0.2, CAB.lz], r: [0, 0, 1.5708] })); return merge(p);
};

// punho fechado em volta de um cabo vertical, e braço que sempre liga a mão ao corpo
const FIST = () => {
  const S = '#8a5230', K = '#9a6240', p = [part(Sph(0.05, 14, 10), S, { p: [0.022, 0, 0.034], s: [0.82, 1.05, 0.95] })];
  for (let i = 0; i < 4; i++) { const y = 0.041 - i * 0.027, r = i === 3 ? 0.0125 : 0.0145; p.push(part(new THREE.TorusGeometry(0.035, r, 8, 16, 4.1), S, { p: [0, y, 0], r: [1.5708, 0, 0.5] }), part(Sph(r * 1.12, 8, 6), K, { p: [0.034, y, -0.012] })); }
  p.push(part(Cyl(0.015, 0.018, 0.062, 9), S, { p: [-0.026, 0.066, 0.004], r: [1.35, 0, 0.5] }), part(Sph(0.016, 8, 6), S, { p: [-0.04, 0.068, -0.025] })); return merge(p);
};
const ARM = () => merge([part(Cyl(0.036, 0.05, 0.3, 14), '#8a5230', { p: [0, 0, 0.17], r: [1.5708, 0, 0], s: [1, 1, 0.9] }), part(Cyl(0.047, 0.05, 0.05, 14), '#3a2a20', { p: [0, 0, 0.11], r: [1.5708, 0, 0] }), part(Cyl(0.068, 0.072, 0.05, 16), '#3c4234', { p: [0, 0, 0.29], r: [1.5708, 0, 0] }), part(Cyl(0.064, 0.1, 0.75, 16), '#4b5240', { p: [0, 0, 0.66], r: [1.5708, 0, 0] })]);
// poses no espaço da câmera: x, y, z, giro x, giro y, giro z
const POSE = {
  picareta: { rest: [0.33, -0.33, -0.72, 0.02, 0.22, 0.06], up: [0.33, -0.12, -0.5, 0.92, 0.12, -0.16], hit: [0.13, -0.27, -0.7, -0.92, 0.2, 0.16], miss: [0.08, -0.46, -0.64, -1.45, 0.24, 0.2] },
  karambit: { rest: [0.27, -0.27, -0.56, 0.22, 0.4, -0.35], up: [0.4, -0.13, -0.5, 0.35, -0.55, -0.9], hit: [0.02, -0.2, -0.64, 0.05, 0.75, -1.15], miss: [-0.16, -0.27, -0.56, -0.05, 1.25, -1.2] },
};
const GRIP = { picareta: [[0, -0.17, 0.025], -0.45], karambit: [[0, -0.05, 0.1], -1.45] };
const mixP = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const HITS = { palm: 3, tree: 3, pine: 3, spine: 3, house: 7, house2: 7 }, TRUNK = { palm: 0.33, tree: 0.29, pine: 0.23, spine: 0.23 }, CROWN = { palm: 7.3, tree: 5, pine: 4.6, spine: 4.6 };

{ // sons: machadada, madeira rachando, degrau
  const play = Snd.play; Snd.play = function (k, n = 0) {
    if (!/^(axe|crack|rung)$/.test(k)) return play.call(this, k, n); if (!this.ctx || this.ctx.state !== 'running') return; const t = this.ctx.currentTime, o = this.out, f = 0.9 + Math.random() * 0.2;
    if (k === 'axe') { this.tone(165 * f, t, 0.13, 0.75, 'triangle', 58, o); this.hiss(t, 0.035, 0.7, 2300 * f, 'bandpass', o); this.hiss(t + 0.012, 0.1, 0.55, 620 * f, 'bandpass', o); for (let i = 0; i < 3; i++) this.hiss(t + 0.09 + Math.random() * 0.2, 0.02, 0.12, 2600, 'bandpass', o); }
    if (k === 'crack') { for (let i = 0; i < 12; i++) this.hiss(t + (i / 12) ** 1.4 * 1.05 + Math.random() * 0.03, 0.03, 0.2 + i * 0.035, 900 + Math.random() * 1500, 'bandpass', o); this.tone(92 * f, t, 0.85, 0.16, 'sawtooth', 61, o); this.tone(140 * f, t + 0.3, 0.7, 0.1, 'sawtooth', 82, o); }
    if (k === 'rung') { this.tone(270 * f, t, 0.06, 0.25, 'triangle', 150, o); this.hiss(t, 0.03, 0.15, 1300, 'bandpass', o); }
  };
}
{ // cabanas: nos pontos altos do mapa, sem mexer no resto do mundo
  const cell = World.cell; World.cell = function (ci, cj) {
    const out = cell.call(this, ci, cj), R = mulberry(this.oseed ^ Math.imul(ci, 83492791) ^ Math.imul(cj, 2971215073 | 0)); if (R() > 0.045) return out; let b = null;
    for (let i = 0; i < 16; i++) { const d = ci * 60 + 8 + R() * 44, x = cj * 60 + 8 + R() * 44, h = Terrain.h(d, x); if ((!b || h > b.h) && !out.some(e => !WOODY[e.t] && Math.hypot(e.d - d, e.x - x) < 13)) b = { d, x, h }; }
    if (!b || b.h < 1.8 || Terrain.bw(b.d, b.x)[1] > 0.01 || Math.hypot(b.d - 300, b.x) < 170) return out; return [...out.filter(e => Math.hypot(e.d - b.d, e.x - b.x) > 6), { t: 'cabana', d: b.d, x: b.x, y: b.h, r: R() * 6.28, s: 1 }];
  };
}
{
  const xinit = Z.xinit, xreset = Z.xreset, xdraw = Z.xdraw, region = Z.region, step = Z.step, fell = Z.fell, hfl = Z.hfl, hwalls = Z.hwalls, path = Z.path, horde = Z.horde, near = Z.near, use = Z.use, hud = Z.hud, paintMap = Z.paintMap, equip = Z.equip, si = Sh.init;
  const smooth = t => t * t * (3 - 2 * t), Q = new THREE.Quaternion(), E = new THREE.Euler(), M4 = new THREE.Matrix4();
  Sh.init = function () { si.call(this); Z.fa.layers.set(0); };
  Object.assign(Z, {
    cabs: [], stumps: [], bits: [], cuts: [], wobs: [], sw: null, climb: null,
    xinit(im) {
      const B = '#b98a55', chip = merge([part(Box(0.13, 0.035, 0.05), '#e0b070'), part(Box(0.1, 0.03, 0.04), '#8a6448', { p: [0.01, -0.03, 0] })]), leaf = c => merge([part(tri([[0, 0, -0.22], [0.08, 0.02, 0], [0, 0, 0.22], [0, 0, -0.22], [0, 0, 0.22], [-0.08, 0.02, 0]]), c)]);
      const stump = (c, r) => { const p = [part(Cyl(r * 0.92, r * 1.12, 1.3, 12), c, { p: [0, 0.22, 0] }), part(Cyl(r * 0.9, r * 0.9, 0.03, 12), '#e0b070', { p: [0, 0.88, 0], r: [0.1, 0, 0.06] }), part(Cyl(r * 0.5, r * 0.5, 0.035, 12), B, { p: [0, 0.885, 0], r: [0.1, 0, 0.06] })]; for (let i = 0; i < 7; i++) p.push(part(new THREE.ConeGeometry(0.035, 0.2 + (i * 7 % 3) * 0.09, 5), i % 2 ? '#e0b070' : c, { p: [Math.cos(i * 0.9) * r * 0.78, 0.93, Math.sin(i * 0.9) * r * 0.78], r: [0.12, 0, 0.1] })); return merge(p); };
      this.misc.chip = im(chip, 90); this.misc.leaf = im(leaf('#4f8a3c'), 130); this.misc.snow = im(leaf('#eef3f8'), 90); this.misc.stump0 = im(stump('#8a6448', 0.33), 24); this.misc.stump1 = im(stump('#54402f', 0.28), 24);
      this.misc.notch = im(merge([part(Sph(0.17, 12, 8), '#dba765', { s: [1, 0.5, 0.42] }), part(Sph(0.14, 12, 8), '#3a2416', { p: [0, 0, 0.028], s: [1, 0.15, 0.42] })]), 24);
      xinit.call(this, im); this.fist = new THREE.Mesh(FIST(), M.obj); this.fist.frustumCulled = false; this.fist.visible = false; this.gun.add(this.fist); this.fa = new THREE.Mesh(ARM(), M.obj); this.fa.frustumCulled = false; this.fa.visible = false; scene.add(this.fa);
      const disc = (y, z) => [part(Cyl(0.15, 0.15, 0.6, 16), '#7a5230', { p: [0, y, z], r: [0, 0, 1.5708] }), part(Cyl(0.125, 0.125, 0.62, 16), '#e0b070', { p: [0, y, z], r: [0, 0, 1.5708] }), part(Cyl(0.07, 0.07, 0.64, 14), '#c08c50', { p: [0, y, z], r: [0, 0, 1.5708] }), part(Cyl(0.03, 0.03, 0.66, 10), '#a06f3c', { p: [0, y, z], r: [0, 0, 1.5708] })]; ICON.r_wood = gunIcon(merge([...disc(0.13, -0.17), ...disc(0.13, 0.17), ...disc(0.4, 0)]), 72, 60);
      const gear = [part(new THREE.TorusGeometry(0.17, 0.065, 8, 22), '#a9b4bf', { r: [0, 1.5708, 0] })]; for (let i = 0; i < 8; i++) gear.push(part(Box(0.12, 0.11, 0.1), '#a9b4bf', { p: [0, Math.cos(i * 0.785) * 0.26, Math.sin(i * 0.785) * 0.26], r: [i * 0.785, 0, 0] })); gear.push(part(Box(0.08, 0.1, 0.42), '#7b4a30', { p: [0.1, -0.24, 0.1], r: [0.3, 0, 0] })); ICON.r_metal = gunIcon(merge(gear), 72, 60);
      $('zrwi').src = ICON.r_wood; $('zrmi').src = ICON.r_metal;
    },
    xreset() { this.stumps = []; this.bits = []; this.cuts = []; this.wobs = []; this.sw = null; this.climb = null; this.res0 = null; xreset.call(this); },
    equip(i) { this.sw = null; return equip.call(this, i); },

    // ---------- golpe: prepara, bate, trava na madeira e volta ----------
    swing() {
      const p = this.p, G = this.G, k = G.id === 'karambit'; p.cd = 1 / (p.rate * G.rate); const f = Math.min(p.cd / (k ? 0.298 : 0.454), 1), o = this.target(); this.sw = { t: 0, d: (k ? 0.29 : 0.45) * f, hit: (k ? 0.11 : 0.2) * f, id: G.id, done: 0, got: 0, near: o ? Math.max(Math.hypot(o.x - p.x, o.z - p.z) - 0.35, 0.3) : 9 }; if (!this.demo && k) Snd.play('knife');
    },
    strike(w) {
      const p = this.p, G = this.G, s = -Math.sin(p.yaw), c = -Math.cos(p.yaw), kar = w.id === 'karambit'; let any = 0; for (const q of [...this.zs]) { const a = q.x - p.x, d = q.z - p.z, l = Math.hypot(a, d) || 1; if (!q.dead && q.rise < 0.5 && l < 2.6 + q.s * 0.4 && Math.abs(q.y - p.y) < 2.5 * q.s && (a * s + d * c) / l > 0.7) { this.hurt(q, p.dmg * G.dmg, false, s * 6, c * 6); any = 1; } } if (any) { this.mark = 1; Snd.play('hit'); shake = Math.max(shake, 0.12); }
      const o = GRIP[w.id] && this.target(); if (!o || (kar && !WOODY[o.e.t])) return any; const e = o.e, T = e.t, hy = p.y + 1.4; if (T === 'barrel') { this.pop(o); return 1; }
      const a = p.x - o.x, b = p.z - o.z, l = Math.hypot(a, b) || 1, R = WOODY[T] ? TRUNK[T] * e.s : o.r, hx = o.x + a / l * R, hz = o.z + b / l * R; shake = Math.max(shake, kar ? 0.12 : 0.24);
      if (T === 'tower' || T === 'lamp' || T === 'wreck') for (let i = 0; i < 10; i++) puff(hx, hy, hz, a / l * 3 + rnd(5), 1 + Math.random() * 4, b / l * 3 + rnd(5), 0.07, 0.4, 5, 14, 1); if (T === 'tower' || T === 'lamp') { Snd.play('chop'); return 1; }
      e.hp = (e.hp || HITS[T] || 4) - (kar ? 0.61 : 1); if (T === 'wreck') p.metal += 4; else p.wood += kar ? 3 : 5; Snd.play(T === 'wreck' ? 'chop' : 'axe');
      if (WOODY[T]) {
        if (!e.cut) { e.cut = { a: Math.atan2(a, b), y: clamp(hy, e.y + 0.65, e.y + 1.5), n: 0, o }; this.cuts.push(e); if (this.cuts.length > 20) this.cuts.shift(); } e.cut.n += kar ? 0.6 : 1; this.wobs = this.wobs.filter(q => q.e !== e); this.wobs.push({ e, t: 0, a: kar ? 0.018 : 0.038 }); e.dir = Math.atan2(s, c);
        for (let i = 0; i < (kar ? 5 : 11); i++) this.bit('chip', hx, e.cut.y, hz, a / l * (1.5 + Math.random() * 3) + rnd(3), 1.5 + Math.random() * 3.5, b / l * (1.5 + Math.random() * 3) + rnd(3), 1.6 + Math.random()); this.shed(e, kar ? 3 : 7);
      } for (let i = 0; i < 7; i++) puff(hx, hy, hz, a / l * 2 + rnd(3), 0.6 + Math.random() * 2, b / l * 2 + rnd(3), 0.22, 0.5, 3, 6, 0.6); if (e.hp <= 0) this.fell(o, s, c); return 1;
    },
    bit(k, x, y, z, vx, vy, vz, l) { this.bits.push({ k, x, y, z, vx, vy, vz, l, r: Math.random() * 6, w: rnd(14) }); if (this.bits.length > 200) this.bits.shift(); },
    shed(e, n) { const h = CROWN[e.t] * e.s; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, r = (0.4 + Math.random() * 1.6) * e.s; this.bit(e.t === 'spine' && i % 3 ? 'snow' : 'leaf', e.x + Math.cos(a) * r, e.y + h * (0.85 + Math.random() * 0.2), -e.d + Math.sin(a) * r, rnd(1.4), 0.4, rnd(1.4), 5); } },
    fell(o, s, c) {
      const e = o.e, was = e.gone; fell.call(this, o, s, c); if (was || !WOODY[e.t]) return; Snd.play('crack'); this.cuts = this.cuts.filter(q => q !== e); this.wobs = this.wobs.filter(q => q.e !== e); e.wob = 0; this.shed(e, 16); this.stumps.push({ x: e.x, y: e.y, z: -e.d, s: e.s, r: e.r, k: e.t === 'palm' ? 'stump0' : 'stump1' }); if (this.stumps.length > 40) this.stumps.shift();
    },
    // árvore caindo: gira na altura do corte, quica e some
    fallen(f) {
      const e = f.e, D = 1.35, u = Math.min(f.t / D, 1), S = Math.sin(f.r), C = Math.cos(f.r), H = CROWN[e.t] * e.s * 0.75, A = f.A || (f.A = clamp(1.5708 - Math.atan2(this.g(e.x + S * H, -e.d + C * H) - this.g(e.x + S, -e.d + C), H - 1), 0.9, 2.1)), a = f.t < D ? u ** 2.7 * A + 0.012 : A - Math.sin((f.t - D) * 11) * 0.07 * Math.exp(-(f.t - D) * 5), h = 0.85 * e.s * (1 - u ** 7);
      return Object.assign({}, e, { gone: 0, wob: 0, tilt: a, dir: f.r, x: e.x - S * (Math.sin(a) * h - u ** 7 * 0.6), d: e.d + C * (Math.sin(a) * h - u ** 7 * 0.6), y: e.y + h * (1 - Math.cos(a)) + u ** 7 * (this.g(e.x + S * 0.6, -e.d + C * 0.6) - e.y + 0.24) - Math.max(f.t - 3, 0) * 1.3 });
    },
    bstep(dt) {
      const p = this.p, w = this.sw; p.sw = 0; if (w) { const a = w.t; w.t += dt; if (w.id !== 'karambit' && a < w.hit * 0.6 && w.t >= w.hit * 0.6) Snd.play('flip'); if (!w.done && w.t >= w.hit) { w.done = 1; w.got = this.strike(w); } if (w.t >= w.d) this.sw = null; }
      for (const q of this.wobs) { q.t += dt; q.e.wob = q.a * Math.exp(-4.2 * q.t) * Math.sin(q.t * 21 + 0.35); if (q.t > 1.3) q.e.wob = 0; } this.wobs = this.wobs.filter(q => q.t <= 1.3);
      for (const f of this.falls) { const a = f.t; f.t += dt; if (a >= 1.35 || f.t < 1.35) continue; const e = f.e, s = Math.sin(f.r), c = Math.cos(f.r), H = CROWN[e.t] * e.s; for (let i = 0; i < 34; i++) { const k = 1 + Math.random() * H, x = e.x + s * k, z = -e.d + c * k; puff(x + rnd(1.5), this.g(x, z) + 0.3, z + rnd(1.5), rnd(5), Math.random() * 3, rnd(5), 1, 0.9); } for (let i = 0; i < 16; i++) { const x = e.x + s * H, z = -e.d + c * H; this.bit(e.t === 'spine' ? 'snow' : 'leaf', x + rnd(2.4), this.g(x, z) + 0.6 + Math.random(), z + rnd(2.4), rnd(4), 2 + Math.random() * 2, rnd(4), 4); }
        shake = Math.max(shake, clamp(0.55 - Math.hypot(e.x - p.x, -e.d - p.z) * 0.02, 0.1, 0.5)); if (!this.demo) { Snd.play('land'); Snd.play('chop', 1); } for (const q of [...this.zs]) { const x = q.x - e.x, z = q.z + e.d, t = x * s + z * c; if (!q.dead && t > 0 && t < H + 1 && Math.abs(x * c - z * s) < 0.9 + q.s * 0.3) this.hurt(q, 320, false, s * 4, c * 4, true); } } this.falls = this.falls.filter(f => f.t < 4);
      for (const b of this.bits) { b.l -= dt; if (b.on) continue; const lf = b.k !== 'chip'; b.vy -= (lf ? 3 : 13) * dt; if (lf) { const f = Math.exp(-1.6 * dt); b.vx = b.vx * f + Math.sin(this.t * 3 + b.r) * dt * 2; b.vz *= f; b.vy = Math.max(b.vy, -1.7); } b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.r += b.w * dt * (lf ? 0.25 : 1); const g = this.g(b.x, b.z) + 0.03; if (b.y < g) { b.y = g; b.on = 1; b.l = Math.min(b.l, 2); } } this.bits = this.bits.filter(b => b.l > 0);
    },

    // ---------- cabana alta ----------
    region() { region.call(this); this.cabs = World.ents.filter(e => e.t === 'cabana').map(e => ({ x: e.x, z: -e.d, y: e.y, e })); },
    cabAt(q) { return this.cabs.find(o => { if (Math.abs(q.x - o.x) > 4 || Math.abs(q.z - o.z) > 4 || q.y < o.y + CAB.h - 0.8 || q.y > o.y + CAB.h + 4) return false; const [a, b] = this.loc(o, q.x, q.z); return Math.abs(a) < 2.75 && Math.abs(b) < 2.9; }); },
    hfl(x, z, y = 1e9) { let g = hfl.call(this, x, z, y); if (y < 1e8) for (const o of this.cabs) { if (Math.abs(x - o.x) > 4 || Math.abs(z - o.z) > 4 || y < o.y + CAB.h - 0.75) continue; const [a, b] = this.loc(o, x, z); if (Math.abs(a) < 2.65 && Math.abs(b) < 2.65) g = Math.max(g, o.y + CAB.h); } return g; },
    hwalls(q, r) {
      const hit = hwalls.call(this, q, r); for (const o of this.cabs) { if (Math.abs(q.x - o.x) > 4 || Math.abs(q.z - o.z) > 4) continue; const y = q.y - o.y - CAB.h; if (y < -0.6 || y > 0.95) continue; let [a, b] = this.loc(o, q.x, q.z); if (Math.abs(a) > 2.75 || Math.abs(b) > 2.75) continue; const m = 2.52 - Math.min(r, 0.6), gap = Math.abs(a) < 0.5 && b > 0, A = clamp(a, -m, m), B = gap ? Math.max(b, -m) : clamp(b, -m, m); if (A !== a || B !== b) [q.x, q.z] = this.wor(o, A, B); } return hit;
    },
    path(q, p) { const o = this.cabs.length && this.cabAt(p); if (o && q.y < o.y + CAB.h - 0.8) { const [x, z] = this.wor(o, 0, CAB.lz + 0.3); if (q.s < 2 && Math.hypot(q.x - x, q.z - z) < 0.9) q.up = o; return [x, z, 1]; } return path.call(this, q, p); },
    horde(dt) {
      horde.call(this, dt); if (this.guest) return; for (const q of this.zs) { if (!q.up) continue; const c = this.cabs.length && this.cabAt(this.foe(q)); if (q.dead || q.up !== c) { q.up = null; q.cy = 0; continue; } const o = q.up, y = o.y + CAB.h; q.cy = Math.max(q.cy || q.y, q.y) + (this.slowT > 0 ? 0.6 : 2.3) * dt; q.y = q.cy; q.ph += dt * 6; [q.x, q.z] = this.wor(o, 0, CAB.lz + 0.3); q.yaw = o.e.r + Math.PI; if (q.y >= y) { [q.x, q.z] = this.wor(o, 0, 1.8); q.y = y; q.up = null; q.cy = 0; } }
    },
    near() {
      if (this.climb) return null; const n = near.call(this), p = this.p; if (this.demo || this.car || this.fly || this.G.board || (n && n.k === 'item')) return n;
      for (const o of this.cabs) { if (Math.abs(p.x - o.x) > 6 || Math.abs(p.z - o.z) > 6) continue; const [a, b] = this.loc(o, p.x, p.z), up = p.y > o.y + CAB.h - 0.8; if (!up && Math.hypot(a, b - CAB.lz) < 1.9) return { k: 'esc', o, b: 'Subir', t: 'subir na cabana' }; if (!up) continue; if (!o.e.open && Math.hypot(a, b + 1.7) < 2.1) return { k: 'cab', o, b: 'Abrir', t: 'abrir o baú' }; if (Math.hypot(a, b - 2.2) < 1.3) return { k: 'des', o, b: 'Descer', t: 'descer a escada' }; } return n;
    },
    use(...a) {
      const n = this.near(), p = this.p; if (!n || !/^(esc|des|cab)$/.test(n.k)) return use.apply(this, a); if (n.k === 'cab') return this.openCab(n.o); this.toggle(false); this.climb = { o: n.o, up: n.k === 'esc', y: p.y, n: 0 }; p.slide = 0; if (n.k === 'esc') p.yaw = n.o.e.r;
    },
    step(dt) {
      step.call(this, dt); const c = this.climb; if (!c) return; const p = this.p, top = c.o.y + CAB.h, [x, z] = this.wor(c.o, 0, CAB.lz + 0.42), k = 1 - Math.exp(-14 * dt); if (this.keys.Space && c.n > 0.3) { this.climb = null; p.y = c.y; p.air = true; p.vy = 0; return; }
      p.x += (x - p.x) * k; p.z += (z - p.z) * k; p.vx = p.vz = p.vy = 0; p.air = false; c.y += (c.up ? 4.4 : -5.5) * dt; p.y = c.y; const r = c.n; c.n += dt; if ((r / 0.2 | 0) !== (c.n / 0.2 | 0)) Snd.play('rung'); p.bob += dt * 7;
      if (c.up && c.y >= top) { [p.x, p.z] = this.wor(c.o, 0, 1.7); p.y = top; this.climb = null; } else if (!c.up && c.y <= this.g(p.x, p.z) + 0.05) { p.y = this.g(p.x, p.z); this.climb = null; }
    },
    openCab(o) {
      const p = this.p, [x, z] = this.wor(o, 0, -1.7), y = o.y + CAB.h + 0.75, l = Math.hypot(p.x - x, p.z - z) || 1, out = it => this.spill(it, x, y, z, (p.x - x) / l * 1.6 + rnd(1), (p.z - z) / l * 1.6 + rnd(1)), has = id => this.slots.some(s => s && s.g && s.g.id === id); o.e.open = 1; this.mem.open.add(ekey(o.e)); this.opened++; this.score += 500; this.ev('chest'); for (let i = 0; i < 26; i++) puff(x, y, z, rnd(3), 1.5 + Math.random() * 3.5, rnd(3), 0.16, 1, 3, 5, 1); Snd.play('fly');
      const g = !has('sniper') ? 'sniper' : !has('fuzil') && Math.random() < 0.35 ? 'fuzil' : null; if (g) { out({ k: 'gun', id: g, a: this.mg(gunBy(g)), m: {} }); toast(gunBy(g).n, 0, 'big'); } out(this.pack(g ? AMT[g] : 'snp', 2)); out(g ? { k: 'kit', n: 1 } : { k: 'mod', id: ['luneta', 'cano', 'pente'][Math.random() * 3 | 0] }); p.wood += 20; p.metal += 15; toast('+20 madeira, +15 sucata', 0, 'good');
    },

    // ---------- onde cada arma aparece ----------
    rgun(k) {
      const w = this.wave, L = k === 'casa' ? [['escopeta', 3], ['metranca', 3], ['fuzil', w > 1 ? 1 : 0]] : k === 'vila' || w < 2 ? [['escopeta', 1], ['metranca', 1]] : [['fuzil', 5], ['escopeta', 1], ['metranca', 1], ['bazuca', 0.8]]; for (const e of L) if (this.slots.some(s => s && s.g && s.g.id === e[0])) e[1] *= 0.3; let r = Math.random() * L.reduce((s, e) => s + e[1], 0); for (const [id, v] of L) if ((r -= v) < 0) return id; return L[0][0];
    },
    gain(k) {
      const p = this.p, s = -Math.sin(p.yaw) * 1.6, c = -Math.cos(p.yaw) * 1.6, put = it => this.spill(it, p.x + s, p.y + 1, p.z + c); if (k === 'vila' && Math.random() < 0.65) { put(this.pack(this.myAmmo(), 1.5)); put({ k: 'nade', n: 2 }); toast('Munição e granadas', 0, 'good'); return true; }
      const id = this.rgun(k), g = gunBy(id); put({ k: 'gun', id, a: this.mg(g), m: k !== 'vila' && Math.random() < 0.4 ? this.rmod(id) : {} }); put(this.pack(AMT[id], 1.5)); toast(g.n + ' no chão', 0, 'big'); return true;
    },
    openChest(o) {
      const p = this.p, first = !this.opened; o.e.open = 1; this.mem.open.add(ekey(o.e)); this.opened++; this.score += 250; const [x, z] = this.wor(o, -2.3, -1.85), y = o.y + 0.75, l = Math.hypot(p.x - x, p.z - z) || 1, mod = () => Object.keys(MODS)[Math.random() * 6 | 0], out = it => this.spill(it, x, y, z, (p.x - x) / l * 2.6 + rnd(2), (p.z - z) / l * 2.6 + rnd(2)); for (let i = 0; i < 26; i++) puff(x, y, z, rnd(3), 1.5 + Math.random() * 3.5, rnd(3), 0.16, 1, 3, 5, 1); Snd.play('fly'); this.ev('chest');
      if (first) { out(this.pack('leve', 1.3)); out({ k: 'mod', id: 'ponto' }); out({ k: 'kit', n: 1 }); } else { if (Math.random() < Math.min(0.13 + this.wave * 0.03, 0.32)) { const g = this.rgun('casa'); out({ k: 'gun', id: g, a: this.mg(gunBy(g)), m: {} }); out(this.pack(AMT[g], 1.3)); } else out(this.pack(this.myAmmo(), 1.2)); if (Math.random() < 0.35) out({ k: 'mod', id: mod() }); if (Math.random() < 0.3) out({ k: 'kit', n: 1 }); if (Math.random() < 0.28) out({ k: 'nade', n: 2 }); if (Math.random() < 0.06) out({ k: 'slow' }); }
      const w = 15 + (Math.random() * 4 | 0) * 5, mt = 8 + (Math.random() * 5 | 0) * 2, f = 5 + (Math.random() * 10 | 0); p.wood += w; p.metal += mt; save.feathers += f; store(); toast(`+${w} madeira, +${mt} sucata, +${f} penas`, 0, 'good'); this.fruit(0.08);
    },

    // ---------- desenho ----------
    xdraw(o, put, F) {
      xdraw.call(this, o, put, F); const p = this.p, far = (x, z, d) => Math.hypot(x - p.x, z - p.z) > d;
      for (const c of this.cabs) { const [x, z] = this.wor(c, 0, -1.7); if (far(x, z, 90)) continue; o.position.set(x, c.y + CAB.h, z); o.rotation.set(0, c.e.r, 0); o.scale.setScalar(1); const k = c.e.open ? 'chesto' : 'chest'; put(this.misc[k], k); }
      for (const e of this.cuts) { if (e.gone || far(e.x, -e.d, 60)) continue; const c = e.cut, R = TRUNK[e.t] * e.s - 0.02, w = (e.wob || 0) * (c.y - e.y); o.position.set(e.x + Math.sin(c.a) * R + Math.sin(e.dir || 0) * w, c.y, -e.d + Math.cos(c.a) * R + Math.cos(e.dir || 0) * w); o.rotation.set(0, c.a, 0.12); o.scale.setScalar((0.75 + c.n * 0.28) * Math.min(e.s, 1.2)); put(this.misc.notch, 'notch'); }
      for (const t of this.stumps) { if (far(t.x, t.z, 110)) continue; o.position.set(t.x, t.y, t.z); o.rotation.set(0, t.r, 0); o.scale.setScalar(t.s); put(this.misc[t.k], t.k); }
      for (const b of this.bits) { o.position.set(b.x, b.y, b.z); o.rotation.set(b.on ? 0 : b.r, b.r * 0.7, b.on ? 0 : b.r * 1.3); o.scale.setScalar(Math.min(b.l * 1.5, 1) * (b.k === 'chip' ? 1 : 1.15)); put(this.misc[b.k], b.k); } o.scale.setScalar(1); o.rotation.set(0, 0, 0);
      this.arm();
    },
    arm() {
      const p = this.p, id = this.G.id, A = POSE[id], on = !!A && this.gun.visible; this.fa.visible = this.fist.visible = on; this.rh.visible = !A; if (!on) return; const w = this.sw && this.sw.id === id ? this.sw : null; let q = A.rest;
      if (w) { const u = w.t, a = w.hit * 0.62, h = w.hit, hold = w.got ? 0.07 : 0.06; if (u < a) q = mixP(A.rest, A.up, 1 - (1 - u / a) ** 2); else if (u < h) q = mixP(A.up, A.hit, ((u - a) / (h - a)) ** 1.8); else { const end = w.got ? A.hit : A.miss; if (u < h + hold) { q = w.got ? [...A.hit] : mixP(A.hit, A.miss, (u - h) / hold); if (w.got) q[3] += Math.sin((u - h) * 120) * 0.035; } else q = mixP(end, A.rest, smooth(clamp((u - h - hold) / Math.max(w.d - h - hold, 0.01), 0, 1))); } }
      const push = w && w.near < 1.15 ? (1.15 - w.near) * 0.45 * clamp(w.t / w.hit, 0, 1) * (w.t > w.hit ? 1 - clamp((w.t - w.hit) / (w.d - w.hit), 0, 1) : 1) : 0, bx = Math.cos(p.bob) * 0.022, by = Math.abs(Math.sin(p.bob)) * 0.026, hx = q[0] + bx + this.sx * 0.35, hy = q[1] - by - p.swap * 0.5 - this.pull * 0.25 - p.sprint * 0.03, hz = q[2] + push, G = this.gun, tool = this.gm[id], [g, tilt] = GRIP[id];
      let sp = 0; if (id === 'karambit' && this.spin > 0) sp = this.spin * this.spin * (3 - 2 * this.spin) * 12.566; const c = Math.cos(sp), s = Math.sin(sp); tool.rotation.x = sp; tool.position.set(-g[0], -(g[1] * c - g[2] * s), -(g[1] * s + g[2] * c)); this.fist.rotation.set(tilt, 0, 0);
      const world = (m, x, y, z, qt, sz = 1) => { m.position.set(x, y, z); m.quaternion.copy(qt); m.scale.set(1, 1, sz); m.updateMatrix(); m.matrix.premultiply(cam.matrixWorld); m.matrix.decompose(m.position, m.quaternion, m.scale); m.updateMatrixWorld(true); };
      world(G, hx, hy, hz, Q.setFromEuler(E.set(q[3] - p.sprint * 0.2 + p.swap * 0.5, q[4] + p.sprint * 0.35 + this.sx, q[5] + this.sx + (this.slk || 0) * 0.22, 'YXZ'))); const d = V3(hx * 0.5 + 0.34, -0.95, 0.1).sub(V3(hx, hy, hz)), L = d.length(); world(this.fa, hx, hy, hz, Q.setFromUnitVectors(V3(0, 0, 1), d.divideScalar(L)), Math.max(L, 0.95));
    },
    hud() {
      hud.call(this); const p = this.p, r = this.res0 || (this.res0 = [p.wood, p.metal]); [['zrw', p.wood], ['zrm', p.metal]].forEach(([id, v], i) => { const n = v - r[i]; if (!n) return; r[i] = v; const e = $(id), b = document.createElement('i'); b.textContent = (n > 0 ? '+' : '') + n; b.className = n > 0 ? '' : 'neg'; e.append(b); e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); setTimeout(() => b.remove(), 900); while (e.querySelectorAll('i').length > 3) e.querySelector('i').remove(); });
      if (!this.cabs.length) return; const x = $('zradar').getContext('2d'), s = Math.sin(p.yaw), c = Math.cos(p.yaw); for (const o of this.cabs) { const a = o.x - p.x, b = o.z - p.z, l = Math.hypot(a, b); if (o.e.open || l > 160) continue; const f = l > 42 ? 42 / l : 1, u = 60 + (a * c - b * s) * f * 1.27, v = 60 + (a * s + b * c) * f * 1.27; x.fillStyle = '#c9a2ff'; x.beginPath(); x.moveTo(u, v - 7); x.lineTo(u + 6, v + 5); x.lineTo(u - 6, v + 5); x.fill(); }
    },
    paintMap() {
      paintMap.call(this); const x = $('zmapc').getContext('2d'), p = this.p; for (const o of this.cabs) { const u = 320 + (o.x - p.x) / 620 * 320, v = 320 + (o.z - p.z) / 620 * 320; x.fillStyle = o.e.open ? '#8a8378' : '#c9a2ff'; x.strokeStyle = '#16283c'; x.lineWidth = 2; x.beginPath(); x.moveTo(u, v - 10); x.lineTo(u + 9, v + 7); x.lineTo(u - 9, v + 7); x.closePath(); x.fill(); x.stroke(); x.font = '800 16px Figtree,sans-serif'; x.textAlign = 'center'; x.lineWidth = 4; x.strokeStyle = 'rgba(16,28,46,.85)'; x.strokeText('Cabana', u, v - 15); x.fillStyle = '#fff'; x.fillText('Cabana', u, v - 15); }
    },
  });
}
