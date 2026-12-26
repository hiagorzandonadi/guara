// Movimento e mundo: janela, telhado, gancho, asa, rolamento, morro, pneu, nitro, capivara, loja, níveis e sequências.
ACTS[0][1].push(['KeyZ', 'Gancho']); KDEF.push('KeyZ'); KEEP.push('xp', 'lvl');
const MONTE = { x: -20, d: 515, r: 118, h: 62 }; // morro da antena
{
  const bh = Terrain.bh, bw = Terrain.bw, cell = World.cell;
  Terrain.mont = false;
  Terrain.bw = function (d, x) { const w = bw.call(this, d, x); if (this.mont) { const l = Math.hypot(d - MONTE.d, x - MONTE.x); if (l < 52) w[2] = Math.max(w[2], 1 - sstep(24, 50, l + (this.n2(x / 9, d / 9) - 0.5) * 16)); } return w; };
  Terrain.bh = function (v, d, x) {
    if (!this.mont) return bh.call(this, v, d, x); const l = Math.hypot(d - MONTE.d, x - MONTE.x); if (l > MONTE.r) return bh.call(this, v, d, x);
    const t = clamp(1 - (l - 10) / (MONTE.r - 10), 0, 1), k = t * t * (3 - 2 * t), a = Math.atan2(x - MONTE.x, d - MONTE.d), rug = (0.8 + 0.2 * Math.sin(a * 5 + this.n2(x / 26, d / 26) * 5)) * (0.86 + 0.28 * this.n2(x / 13 + 3, d / 13)), top = sstep(0.8, 0.97, t);
    return lerp(bh.call({ bw: (p, q) => bw.call(this, p, q), n2: (p, q) => this.n2(p, q) }, v, d, x), 3, k) + MONTE.h * k * lerp(rug, 0.98, top);
  };
  World.cell = function (ci, cj) { const out = cell.call(this, ci, cj); return !Terrain.mont ? out : out.filter(e => { const l = Math.hypot(e.d - MONTE.d, e.x - MONTE.x); return l > MONTE.r || WOODY[e.t] && l > 50 && (e.d * 7 + e.x * 3 | 0) % 3 === 0; }); };
}
{ // sons
  const play = Snd.play; Snd.play = function (k, n = 0) {
    if (!/^(passo|gancho|asa|nivel|seq|capi|pneu|moeda)$/.test(k)) return play.call(this, k, n); if (!this.ctx || this.ctx.state !== 'running') return; const t = this.ctx.currentTime, o = this.out;
    if (k === 'passo') { const f = [700, 1500, 420, 950][n] * (0.85 + Math.random() * 0.3); this.hiss(t, 0.055, n === 1 ? 0.16 : 0.12, f, 'bandpass', o); if (n === 3) this.hiss(t, 0.12, 0.1, 2400, 'bandpass', o); }
    if (k === 'gancho') { this.hiss(t, 0.05, 0.6, 2400, 'bandpass', o); this.hiss(t + 0.03, 0.4, 0.25, 1500, 'bandpass', o); this.tone(300, t, 0.32, 0.16, 'sawtooth', 780, o); }
    if (k === 'asa') this.hiss(t, 0.35, 0.4, 800, 'bandpass', o);
    if (k === 'nivel') [0, 4, 7, 12].forEach((i, j) => this.tone(this.note(12 + i), t + j * 0.09, 0.5, 0.2, 'triangle', 0, o));
    if (k === 'seq') this.tone(this.note(10 + n * 3), t, 0.28, 0.24, 'square', this.note(12 + n * 3), o);
    if (k === 'capi') for (let i = 0; i < 3; i++) this.tone(900 + i * 160, t + i * 0.09, 0.08, 0.09, 'sine', 1300 + i * 160, o);
    if (k === 'pneu') { this.hiss(t, 0.05, 0.8, 1700, 'lowpass', o); this.hiss(t + 0.04, 0.9, 0.3, 3600, 'highpass', o); }
    if (k === 'moeda') { this.tone(1300, t, 0.07, 0.12, 'square', 1310, o); this.tone(1750, t + 0.07, 0.22, 0.12, 'square', 1760, o); }
  };
}
const LOJA = [
  ['Munição da arma na mão', 20, Z => { const t = AMT[Z.G.id] || 'leve'; Z.p.am[t] = Math.min(Z.p.am[t] + AMMO[t][2] * 2, AMMO[t][1]); }], ['Kit de vida', 25, Z => Z.p.kits++], ['Granada', 20, Z => Z.p.nades++], ['Molotov', 20, Z => { Z.p.mol = (Z.p.mol || 0) + 1; }],
  ['Acessório surpresa', 45, Z => { const p = Z.p, L = Object.keys(MODS); Z.spill({ k: 'mod', id: L[Math.random() * L.length | 0] }, p.x, p.y + 1.3, p.z); }], ['Arma misteriosa', 90, Z => { const p = Z.p, id = Z.rgun(); Z.spill({ k: 'gun', id, a: Z.mg(gunBy(id)), m: {} }, p.x, p.y + 1.3, p.z); Z.spill(Z.pack(AMT[id], 1.5), p.x, p.y + 1.3, p.z); }],
];
{
  const xinit = Z.xinit, xreset = Z.xreset, xstep = Z.xstep, xdraw = Z.xdraw, xbind = Z.xbind, near = Z.near, use = Z.use, step = Z.step, start = Z.start, keep = Z.keep, drive = Z.drive, bite = Z.bite, hurt = Z.hurt, bullet = Z.bullet, frame = Z.frame, hud = Z.hud, parts0 = Z.parts, SEQ = ['', '', 'Dupla', 'Tripla', 'Quádrupla', 'Massacre', 'Imparável', 'Lenda do sertão'];
  const need = l => 60 + l * 45;
  Object.assign(Z, {
    vau: null, gan: null, asa: false, rol: null, capis: [], nit: 1, fimT: 0,
    xinit(im) {
      this.misc.corda = im(merge([part(Box(0.025, 0.025, 1), '#2a2018')]), 1); this.misc.garra = im(merge([part(Cyl(0.03, 0.03, 0.2, 8), '#aeb8c4', { r: [1.5708, 0, 0] }), ...[0, 2.1, 4.2].map(a => part(Box(0.03, 0.14, 0.03), '#aeb8c4', { p: [Math.cos(a) * 0.07, Math.sin(a) * 0.07, -0.08], r: [0.7, 0, a] }))]), 1);
      const RD = '#d83a2a', w = []; for (const s of [1, -1]) { const q = [[0, 0.1, -1.1], [s * 2.6, 0.28, 0.5], [0, 0.02, 0.75]]; w.push(part(tri([...q, q[0], q[2], q[1]]), RD), log([0, 0.1, -1.1], [s * 2.6, 0.28, 0.5], 0.03, '#d9a441')); w.push(part(tri([[s * 0.9, 0.16, 0.1], [s * 1.9, 0.24, 0.35], [s * 1.2, 0.13, 0.62], [s * 0.9, 0.16, 0.1], [s * 1.2, 0.13, 0.62], [s * 1.9, 0.24, 0.35]]), '#14100c', { p: [0, 0.012, 0] })); } w.push(log([0, 0.1, -1.1], [0, 0.02, 0.75], 0.03, '#d9a441'), log([-0.45, -0.95, -0.1], [0.45, -0.95, -0.1], 0.025, '#d9a441'), log([-0.45, -0.95, -0.1], [0, 0.05, -0.1], 0.015, '#efe6d2'), log([0.45, -0.95, -0.1], [0, 0.05, -0.1], 0.015, '#efe6d2')); this.misc.asad = im(merge(w), 1);
      const P = '#8a6240', E = '#5d4029'; this.misc.capi = im(merge([part(Sph(0.36, 18, 12), P, { p: [0, 0.55, -0.12], s: [0.86, 0.86, 1.35] }), part(Sph(0.24, 16, 12), P, { p: [0, 0.74, 0.46], s: [0.85, 0.9, 1.1] }), part(Box(0.24, 0.22, 0.26), P, { p: [0, 0.68, 0.68] }), part(Box(0.2, 0.1, 0.05), E, { p: [0, 0.72, 0.81] }), ...[1, -1].flatMap(s => [part(Sph(0.055, 8, 6), E, { p: [s * 0.14, 0.95, 0.34] }), part(Sph(0.026, 8, 6), '#14100c', { p: [s * 0.18, 0.82, 0.62] }), part(Cyl(0.075, 0.055, 0.32, 9), E, { p: [s * 0.17, 0.16, 0.2] }), part(Cyl(0.08, 0.055, 0.32, 9), E, { p: [s * 0.19, 0.16, -0.38] })])]), 8);
      xinit.call(this, im); for (const k of ['asad', 'corda', 'garra']) this.misc[k].layers.set(0);
    },
    start(demo) { Terrain.mont = !demo && (this.load ? !!this.load.mt : this.semente ? !!this.montS : true); start.call(this, demo); },
    keep() { keep.call(this); if (this.demo || this.p.hp <= 0 || !save.world) return; save.world.mt = Terrain.mont ? 1 : 0; store(); },
    xreset() { this.vau = this.gan = this.rol = null; this.asa = false; this.capis = []; this.nit = 1; this.fimT = 0; this.gcd = 0; this.seqn = 0; this.seqt = 0; this.pas = 0; this.cpt = 1; xreset.call(this); const p = this.p; p.xp = p.xp || 0; p.lvl = p.lvl || 1; },

    // ---------- pular janela e subir na laje ----------
    pared() {
      const p = this.p, dx = -Math.sin(p.yaw), dz = -Math.cos(p.yaw); for (const o of this.hs) {
        if (Math.hypot(o.x - p.x, o.z - p.z) > 5.5 || p.y > o.y + 1.4) continue; const [a, b] = this.loc(o, p.x, p.z), [c, d] = this.loc(o, p.x + dx, p.z + dz), u = c - a, v = d - b;
        for (const [n, q, w, lim, s, jan] of [['b', b, v, a, -1, 1], ['b', b, v, a, 1, 0], ['a', a, u, b, 1, 1], ['a', a, u, b, -1, 1]]) {
          const W = n === 'b' ? HD : HW, g = s * W - q, far = n === 'b' ? HW : HD; if (Math.abs(g) > 1.15 || g * w <= 0.45 * Math.abs(g) || Math.abs(lim) > far) continue; const e = Math.sign(g) * 0.95, inn = Math.abs(q) < W;
          if (jan && Math.abs(lim) < 0.72) { const t = s * W + e; return { k: 'jan', b: 'Pular', t: 'pular a janela', to: this.wor(o, ...(n === 'b' ? [lim * 0.5, t] : [t, lim * 0.5])), y: o.y + 0.1, h: 1.15, o }; } if (inn || !jan && Math.abs(lim) < 1.2) continue; const t = s * (W - 0.9); return { k: 'tel', b: 'Subir', t: 'subir na laje', to: this.wor(o, ...(n === 'b' ? [clamp(lim, -HW + 0.6, HW - 0.6), t] : [t, clamp(lim, -HD + 0.6, HD - 0.6)])), y: o.y + 3.5, o };
        }
      } return null;
    },
    near() {
      const n = near.call(this), p = this.p; if (this.demo || this.fly || this.car || this.vau || this.gan || p.air) return n;
      const c = this.cars.find(c => c.pn > 0 && Math.hypot(c.x - p.x, c.z - p.z) < 3.6); if (c && p.metal >= 5 && (!n || n.k !== 'item')) return { k: 'pneu', b: 'Trocar', t: 'trocar o pneu (5 de sucata)', c }; if (n && n.k !== 'nowolf') return n;
      const m = this.capis.find(c => c.cd <= 0 && Math.hypot(c.x - p.x, c.z - p.z) < 2.4); if (m) return { k: 'capi', b: 'Carinho', t: 'fazer carinho na capivara', c: m }; return (this.hs.length && !this.G.board && !this.build && this.pared()) || n;
    },
    use(...a) {
      const n = this.near(), p = this.p; if (!n || !/^(pneu|capi|jan|tel)$/.test(n.k)) return use.apply(this, a);
      if (n.k === 'pneu') { p.metal -= 5; n.c.pn = 0; Snd.play('build'); toast('Pneu novo', 0, 'good'); return; }
      if (n.k === 'capi') { n.c.cd = 60; n.c.t = 3; p.hp = Math.min(p.max, p.hp + 40); Snd.play('capi'); toast('A capivara te acalmou: +40 de vida', 0, 'good'); for (let i = 0; i < 9; i++) puff(n.c.x + rnd(0.8), n.c.y + 1, n.c.z + rnd(0.8), rnd(0.6), 1.2, rnd(0.6), 0.16, 1.1, 2, -0.5, 1); return; }
      this.salto(n);
    },
    salto(n) { const p = this.p; if (this.vau) return; this.vau = { t: 0, d: n.k === 'jan' ? 0.46 : 0.85, a: [p.x, p.y, p.z], b: [n.to[0], n.y, n.to[1]], h: n.h || 0, k: n.k }; p.slide = 0; this.keys.Space = false; Snd.play('passo', 0); if (n.k === 'jan') Snd.play('asa'); },

    // ---------- gancho, asa e rolamento ----------
    gancho() {
      const p = this.p; if (mode !== 'zplay' || this.car || this.fly || this.vau || this.G.board) return; if (this.gan) { this.gan = null; return; } if (this.gcd > 0) return toast('Gancho em ' + Math.ceil(this.gcd) + ' s', 0, '');
      const c = Math.cos(p.pit), dx = -Math.sin(p.yaw) * c, dy = Math.sin(p.pit), dz = -Math.cos(p.yaw) * c, k = this.lr, r = this.ray(p.x, p.y + this.eh, p.z, dx, dy, dz); this.lr = k; if (r.end > 55 || r.end < 3) { Snd.play('pin'); return toast('Mire num lugar mais perto', 0, 'bad'); }
      const t = Math.max(r.end - 0.3, 0); this.gan = { x: p.x + dx * t, y: p.y + this.eh + dy * t, z: p.z + dz * t, u: 0, l: 1e9, s: 0 }; this.gcd = 4; Snd.play('gancho'); p.slide = 0;
    },
    rola(x, z) { const p = this.p; if (this.rol || p.air || this.car || this.fly || this.build || this.climb || this.vau || this.G.board || (this.rcd || 0) > this.t) return; const s = Math.sin(p.yaw), c = Math.cos(p.yaw); this.rol = { t: 0, x: c * x - s * z, z: -s * x - c * z, sd: x }; this.rcd = this.t + 0.9; Snd.play('asa'); },
    bite(n, x, z) { if (this.rol && !this.demo) return; if (this.car && Math.random() < 0.09 && !this.demo) this.fura(this.car); return bite.call(this, n, x, z); },
    step(dt) {
      const p = this.p; if (this.demo) return step.call(this, dt); const sp = this.keys.Space, edge = sp && !this.spw; this.spw = sp; let j;
      if (edge && !p.air && !this.vau && !this.car && !this.fly && !this.build && !this.G.board && this.hs.length && (j = this.pared()) && j.k === 'jan') this.salto(j);
      if (edge && this.asa) { this.asa = false; } else if (edge && p.air && !this.fly && !this.car && !this.gan && p.y - this.floorY(p.x, p.z, p.y) > 2.6) { this.asa = true; Snd.play('asa'); } if (this.vau) this.keys.Space = false;
      step.call(this, dt); this.gcd -= dt; const v = this.vau, g = this.gan, r = this.rol;
      if (v) { v.t += dt; const u = clamp(v.t / v.d, 0, 1), e = u * u * (3 - 2 * u); if (v.k === 'jan') { p.x = lerp(v.a[0], v.b[0], e); p.z = lerp(v.a[2], v.b[2], e); p.y = lerp(v.a[1], v.b[1], e) + Math.sin(u * Math.PI) * v.h * 0.75; } else { const h = clamp(u / 0.72, 0, 1), w = clamp((u - 0.6) / 0.4, 0, 1); p.x = lerp(v.a[0], v.b[0], w); p.z = lerp(v.a[2], v.b[2], w); p.y = lerp(v.a[1], v.b[1], Math.sin(h * 1.5708)); } p.vx = p.vz = p.vy = 0; p.air = false; if (u >= 1) { this.vau = null; p.y = v.b[1]; Snd.play('passo', 1); } }
      if (g) { g.u += dt; const a = g.x - p.x, b = g.y - p.y - 0.6, c = g.z - p.z, l = Math.hypot(a, b, c), sp = Math.min(12 + g.u * 60, 30); if (g.u > 0.12) { p.x += a / l * sp * dt; p.y += (b / l * sp + 0) * dt; p.z += c / l * sp * dt; p.vy = 0; p.air = true; p.vx = a / l * sp * 0.5; p.vz = c / l * sp * 0.5; } if (l > g.l - 0.02 && g.u > 0.3) g.s += dt; g.l = l; p.y = Math.max(p.y, this.g(p.x, p.z)); if (l < 1.7 || g.s > 0.18 || g.u > 3.2 || edge) { this.gan = null; p.vy = 7.5; p.air = true; } }
      if (this.asa) { if (!p.air || this.fly || this.car) this.asa = false; else { const s = -Math.sin(p.yaw), c = -Math.cos(p.yaw), f = 13 + clamp(-p.pit, -0.2, 0.8) * 14; p.vy = Math.max(p.vy, -2.4 - clamp(-p.pit, 0, 1) * 7); const k = 1 - Math.exp(-3 * dt); p.vx += (s * f - p.vx) * k; p.vz += (c * f - p.vz) * k; this.evo = (this.evo || 0) + Math.hypot(p.vx, p.vz) * dt; if (Math.random() < 0.3) puff(p.x + rnd(3), p.y + 2, p.z + rnd(3), -s * 6, 0, -c * 6, 0.12, 0.4, 1, 0, 0.35); } }
      if (r) { r.t += dt; const u = r.t / 0.36; p.vx = r.x * 15 * (1 - u * 0.5); p.vz = r.z * 15 * (1 - u * 0.5); this.eh = lerp(1.68, 0.75, Math.sin(clamp(u, 0, 1) * Math.PI)); if (u >= 1) { this.rol = null; this.eh = 1.68; } }
    },

    // ---------- buggy: pneu e nitro ----------
    fura(c) { if ((c.pn || 0) >= 4) return; c.pn = (c.pn || 0) + 1; Snd.play('pneu'); toast('Pneu furado', 0, 'bad'); for (let i = 0; i < 8; i++) puff(c.x + rnd(2), c.y + 0.3, c.z + rnd(2), rnd(3), 1.5, rnd(3), 0.35, 0.6, 0, 3, 0.7); },
    bullet(G, i) {
      const a = bullet.call(this, G, i), L = this.lr; if (this.demo || !L || this.car) return a; const [ox, oy, oz, dx, dy, dz] = L.a; for (const c of this.cars) { const s = Math.sin(c.yaw), k = Math.cos(c.yaw); if (Math.hypot(c.x - ox, c.z - oz) > 60 || (c.pn || 0) > 3) continue; for (const [u, v] of [[1, 1.25], [-1, 1.25], [1, -1.25], [-1, -1.25]]) { const x = c.x + k * u + s * v - ox, y = c.y + 0.4 - oy, z = c.z - s * u + k * v - oz, t = x * dx + y * dy + z * dz; if (t > 0 && t < L.r.end + 1.5 && x * x + y * y + z * z - t * t < 0.17) { this.fura(c); return a; } } } return a;
    },
    drive(dt, mx, mz) {
      const c = this.car, v = c.v, n = c.pn || 0; if (this.keys.ShiftLeft && this.nit > 0.02 && mz > 0) { this.nit = Math.max(this.nit - dt * 0.38, 0); c.v += 12 * dt; this.nio = 1; for (let i = 0; i < 3; i++) puff(c.x + Math.sin(c.yaw) * 1.9 + rnd(0.5), c.y + 0.7, c.z + Math.cos(c.yaw) * 1.9 + rnd(0.5), Math.sin(c.yaw) * 9, rnd(1), Math.cos(c.yaw) * 9, 0.28, 0.28, 5, 0, 1); shake = Math.max(shake, 0.12); } else { this.nit = Math.min(this.nit + dt * 0.09, 1); this.nio = 0; }
      if (n) { c.v *= Math.exp(-0.42 * n * dt); c.yaw += Math.sin(this.t * 3) * 0.12 * n * dt * clamp(c.v / 8, -1, 1); if (Math.abs(c.v) > 5 && Math.random() < 0.4) puff(c.x + rnd(2), c.y + 0.1, c.z + rnd(2), rnd(3), 1.5, rnd(3), 0.08, 0.3, 5, 6, 1); }
      drive.call(this, dt, mx, mz); if (Math.abs(v) > 15 && c.v * v < 0 && Math.random() < 0.5) this.fura(c);
    },

    // ---------- capivaras na beira d'água ----------
    bichos(dt) {
      const p = this.p; if ((this.cpt -= dt) < 0) { this.cpt = 4; this.capis = this.capis.filter(c => Math.hypot(c.x - p.x, c.z - p.z) < 130); if (this.capis.length < 5) for (let i = 0; i < 24; i++) { const a = Math.random() * 6.283, l = 28 + Math.random() * 60, x = p.x + Math.sin(a) * l, z = p.z + Math.cos(a) * l, h = Terrain.h(-z, x); if (h > 0.1 && h < 0.9 && Terrain.bw(-z, x)[1] < 0.2) { this.capis.push({ x, z, y: this.g(x, z), yaw: a, t: 2, cd: 0, ph: 0, tx: x, tz: z }); break; } } }
      for (const c of this.capis) { c.cd -= dt; c.t -= dt; const dx = c.tx - c.x, dz = c.tz - c.z, l = Math.hypot(dx, dz); if (c.t < 0) { c.t = 3 + Math.random() * 6; for (let i = 0; i < 6; i++) { const x = c.x + rnd(14), z = c.z + rnd(14), h = Terrain.h(-z, x); if (h > 0 && h < 1.4) { c.tx = x; c.tz = z; break; } } } if (l > 0.4 && c.t < 90) { let a = Math.atan2(dx, dz) - c.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); c.yaw += a * (1 - Math.exp(-3 * dt)); c.x += Math.sin(c.yaw) * 1.1 * dt; c.z += Math.cos(c.yaw) * 1.1 * dt; c.ph += dt * 7; } c.y = this.g(c.x, c.z); }
    },
    xstep(dt) {
      xstep.call(this, dt); if (this.demo) return; const p = this.p; this.bichos(dt); this.seqt -= dt; if (this.seqt < 0) this.seqn = 0; const s = Math.floor(p.bob / 3.1416); if (s !== this.pas) { this.pas = s; if (!p.air && !this.car && !this.fly && !this.G.board && Math.hypot(p.vx, p.vz) > 1.5) { const w = Terrain.bw(-p.z, p.x), h = Terrain.h(-p.z, p.x); Snd.play('passo', h < 0.05 ? 3 : w[1] > 0.5 || this.hs.length && this.hin(p.x, p.z) ? 1 : w[2] > 0.5 ? 2 : 0); } }
    },

    // ---------- nível, sequência e câmera lenta no último ----------
    gxp(n) { const p = this.p; p.xp += n; while (p.xp >= need(p.lvl)) { p.xp -= need(p.lvl); p.lvl++; p.max += 4; p.hp = Math.min(p.max, p.hp + 25); p.dmg *= 1.02; toast('Nível ' + p.lvl, 0, 'big'); toast('+4 de vida e +2% de dano', 0, 'good'); Snd.play('nivel'); } },
    hurt(q, ...a) {
      const was = q.dead; hurt.call(this, q, ...a); if (was || !q.dead || this.demo) return; this.gxp(KIND[q.k].pts / 10); this.seqn = this.seqt > 0 ? this.seqn + 1 : 1; this.seqt = 1.5; if (this.seqn > 1) { const i = Math.min(this.seqn, SEQ.length - 1); if (this.seqn <= i) { toast(SEQ[i], this.seqn * 50, i > 4 ? 'big' : 'good'); Snd.play('seq', i); } this.score += this.seqn * 50; }
      if (!this.prep && this.left <= 0 && !(this.nasc > 0) && mode === 'zplay' && !this.zs.some(e => !e.dead) && Math.hypot(q.x - this.p.x, q.z - this.p.z) < 45) this.fimT = 1;
    },
    frame(dt) { if (this.fimT > 0 && mode === 'zplay') { this.fimT -= dt; dt *= 0.2; } return frame.call(this, dt); },

    // ---------- loja ----------
    parts() { parts0.call(this); const p = this.p; $('zloja').innerHTML = LOJA.map(([n, c], i) => `<button id="loja-${i}" data-i="${i}" ${p.metal < c ? 'disabled' : ''}><strong>${n}</strong><em>${c} sucata</em></button>`).join(''); },
    compra(i) { const L = LOJA[i], p = this.p; if (!L || p.metal < L[1]) return; p.metal -= L[1]; L[2](this); Snd.play('moeda'); this.parts(); },

    // ---------- desenho ----------
    xdraw(o, put, F) {
      xdraw.call(this, o, put, F); const p = this.p, g = this.gan; o.scale.setScalar(1);
      for (const c of this.capis) { const s = Math.sin(c.yaw), k = Math.cos(c.yaw); o.position.set(c.x, c.y + Math.abs(Math.sin(c.ph)) * 0.03, c.z); o.rotation.set(Math.atan2(this.g(c.x - s * 0.5, c.z - k * 0.5) - this.g(c.x + s * 0.5, c.z + k * 0.5), 1), c.yaw, Math.sin(c.ph) * 0.05, 'YXZ'); put(this.misc.capi, 'capi'); }
      if (g) { const a = V3(p.x + Math.cos(p.yaw) * 0.3, p.y + this.eh - 0.35, p.z - Math.sin(p.yaw) * 0.3), e = V3(g.x, g.y, g.z), d = e.clone().sub(a), l = d.length(), u = clamp(g.u / 0.12, 0.05, 1); d.divideScalar(l); o.quaternion.setFromUnitVectors(V3(0, 0, -1), d); o.position.copy(a).addScaledVector(d, l * u); put(this.misc.garra, 'garra'); o.position.copy(a).addScaledVector(d, l * u / 2); o.scale.set(1, 1, l * u); put(this.misc.corda, 'corda'); o.scale.setScalar(1); }
      if (this.asa) { o.position.set(p.x - Math.sin(p.yaw) * 1, p.y + this.eh + 1.4, p.z - Math.cos(p.yaw) * 1); o.rotation.set(0.12, p.yaw, clamp(-this.sx * 2.5, -0.4, 0.4), 'YXZ'); put(this.misc.asad, 'asad'); } o.rotation.set(0, 0, 0, 'XYZ');
    },
    hud() {
      hud.call(this); if (this.touch && this.ui.nb !== !!this.car) { this.ui.nb = !!this.car; $('zbr').textContent = this.car ? 'Nitro' : this.rtx; } const p = this.p, e = $('zlv'), k = this.car ? 'n' + (this.nit * 50 | 0) : p.lvl + ':' + (p.xp | 0); if (this.ui.lv === k) return; this.ui.lv = k; e.firstElementChild.textContent = this.car ? 'Nitro' + (this.touch ? '' : ', ' + kn('ShiftLeft')) : 'Nível ' + p.lvl; e.querySelector('.zb div').style.width = (this.car ? this.nit : p.xp / need(p.lvl)) * 100 + '%';
    },
    xbind() {
      xbind.call(this); const tap = {}; addEventListener('keydown', e => { if (!this.on || this.demo || mode !== 'zplay' || e.repeat) return; if (e.code === 'KeyZ') this.gancho(); const D = { KeyA: [-1, 0], KeyD: [1, 0], KeyS: [0, -1] }[e.code]; if (D) { const t = performance.now(); if (t - (tap[e.code] || 0) < 270) { this.rola(...D); tap[e.code] = 0; } else tap[e.code] = t; } });
      this.rtx = $('zbr').textContent; addEventListener('click', e => { if (e.target.id === 'zbr' && this.car) { e.stopPropagation(); this.keys.ShiftLeft = 1; setTimeout(() => this.keys.ShiftLeft = 0, 1500); } }, true); $('zbg').onclick = () => this.gancho(); $('zloja').onclick = e => { const q = e.target.closest('[data-i]'); if (q) this.compra(+q.dataset.i); };
    },
  });
}
