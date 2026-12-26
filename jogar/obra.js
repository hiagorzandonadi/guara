// Obra: porta que abre, escada de parede, janela, telhado, cerca, poste de luz, reforço de metal, espinho que fura e peça sem apoio que cai.
const ACO = c => { const v = Math.max(c[0], c[1], c[2]), l = 0.24 + v * 0.42; return [l * 0.93, l, l * 1.08]; };
PIECE.janela = () => { const p = []; for (const s of [1, -1]) p.push(part(Box(0.42, 4.4, 0.12), WOOD[0], { p: [s * 1.27, 0.8, 0] }), part(Box(0.34, 4.4, 0.12), WOOD[1], { p: [s * 0.88, 0.8, 0] }), part(Box(0.12, 1.36, 0.2), '#7a5230', { p: [s * 0.68, 1.62, 0] })); for (let i = 0; i < 3; i++) p.push(part(Box(0.44, 2.3, 0.12), WOOD[i], { p: [-0.46 + i * 0.46, -0.2, 0] }), part(Box(0.44, 0.7, 0.12), WOOD[(i + 1) % 3], { p: [-0.46 + i * 0.46, 2.65, 0] })); p.push(part(Box(1.6, 0.12, 0.34), '#e2301c', { p: [0, 0.97, 0] }), part(Box(1.5, 0.12, 0.2), '#e2301c', { p: [0, 2.3, 0] }), part(Box(0.07, 1.3, 0.07), '#7a5230', { p: [0, 1.62, 0] }), part(Box(3, 0.2, 0.2), '#7a5230', { p: [0, 0.45, 0] })); return merge(p); };
PIECE.meia = () => { const p = []; for (let i = 0; i < 6; i++) p.push(part(Box(0.46, 2.55, 0.12), WOOD[i % 3], { p: [-1.25 + i * 0.5, -0.12, 0] })); p.push(part(Box(3.04, 0.12, 0.32), '#7a5230', { p: [0, 1.2, 0] }), part(Box(3, 0.18, 0.2), '#7a5230', { p: [0, 0.4, 0] })); return merge(p); };
PIECE.cerca = () => { const p = []; for (let i = 0; i < 7; i++) { const x = -1.32 + i * 0.44; p.push(part(Box(0.22, 2.2, 0.07), WOOD[i % 3], { p: [x, -0.1, 0] }), part(new THREE.ConeGeometry(0.155, 0.2, 4), WOOD[i % 3], { p: [x, 1.1, 0], r: [0, 0.785, 0], s: [1, 1, 0.33] })); } for (const y of [0.32, 0.78]) p.push(part(Box(3, 0.13, 0.1), '#7a5230', { p: [0, y, 0.07] })); return merge(p); };
PIECE.telha = () => { const p = [], a = Math.atan2(1.5, 3); for (let i = 0; i < 8; i++) { const u = (i + 0.5) / 8; p.push(part(Box(3.1, 0.08, 0.5), ['#b8452a', '#a33a22', '#c9552f'][i % 3], { p: [0, u * 1.5 + 0.05, 1.5 - u * 3], r: [a + 0.07, 0, 0] })); } for (const s of [1, -1]) p.push(part(Box(0.14, 0.18, 3.36), '#7a5230', { p: [s * 1.3, 0.66, 0], r: [a, 0, 0] })); return merge(p); };
PIECE.escad = () => { const p = []; for (const s of [1, -1]) p.push(part(Box(0.09, 3.1, 0.09), '#7a5230', { p: [s * 0.4, 1.5, 0] })); for (let i = 0; i < 9; i++) p.push(part(Box(0.86, 0.07, 0.08), WOOD[i % 3], { p: [0, 0.2 + i * 0.33, -0.02] })); return merge(p); };
PIECE.poste = () => { const p = [part(Cyl(0.05, 0.075, 2.5, 10), '#7a5230', { p: [0, 1.2, 0] }), part(Box(0.42, 0.1, 0.42), '#7a5230', { p: [0, 0.05, 0] }), part(Box(0.52, 0.06, 0.06), '#7a5230', { p: [0.2, 2.35, 0] }), part(Cyl(0.05, 0.14, 0.1, 10), '#30363d', { p: [0.4, 2.27, 0] }), part(Cyl(0.13, 0.13, 0.03, 10), '#30363d', { p: [0.4, 1.96, 0] }), glowPart(Cyl(0.085, 0.085, 0.24, 10), GLOW(2.6, 1.9, 0.9), { p: [0.4, 2.1, 0] })]; for (let i = 0; i < 4; i++) p.push(part(Box(0.018, 0.28, 0.018), '#30363d', { p: [0.4 + Math.sin(i * 1.571) * 0.12, 2.1, Math.cos(i * 1.571) * 0.12] })); return merge(p); };
Object.assign(BHP, { janela: 240, meia: 220, cerca: 130, telha: 180, escad: 120, poste: 90 }); Object.assign(TRAP, { escad: 1, poste: 1 });
{ const pl = (k, ...a) => { const i = PLANS.findIndex(q => q[1] === k); PLANS.splice(i + 1, 0, ...a); }; pl('door', ['Janela', 'janela', 8]); pl('ramp', ['Escada de parede', 'escad', 6], ['Telhado', 'telha', 6], ['Meia parede', 'meia', 5], ['Cerca', 'cerca', 4], ['Poste de luz', 'poste', 5, 3]); }
// estado que viaja no online: 1 quebrada, 2 metal, 4 porta aberta
const maxB = b => BHP[b.k] * (b.mt ? 2.6 : 1), bitsB = b => (b.hp < b.max * 0.45 ? 1 : 0) | (b.mt ? 2 : 0) | (b.ab ? 4 : 0);
const poeB = (b, n) => { n |= 0; if (!!b.mt !== !!(n & 2)) { b.mt = n & 2 ? 1 : 0; b.hp = b.max = maxB(b); } if (!!b.ab !== !!(n & 4)) { b.ab = n & 4 ? 1 : 0; if (Z.p && Math.hypot(b.x - Z.p.x, b.z - Z.p.z) < 25) Snd.play('porta', b.ab); } b.sf = n & 6; };
{ // cenas curtas de cada peça nova
  const { S, VIEW, SHOT, piece, you, zum, cl, grow, stop } = Cenas; S.janela = stop('janela', 0.75); S.meia = stop('meia', 0.75); S.cerca = stop('cerca', 0.75);
  S.telha = t => [{ g: piece('wall'), z: -1.5 }, { g: piece('wall'), x: 1.5, r: 1.5708 }, { g: piece('telha'), y: 3 + (1 - cl(t, 0.1, 0.4)) ** 2 * 1.6 }]; S.escad = t => { const u = cl(t, 0.15, 0.7); return [{ g: piece('wall') }, { g: piece('escad'), z: 0.16, s: grow(t) }, { g: piece('floor'), y: 3, z: -1.5 }, you(0, u < 1 ? 0.5 : 0.5 - cl(t, 0.7, 0.9) * 1.6, { y: u * 3 })]; }; S.poste = t => [{ g: piece('poste'), s: grow(t), x: -0.2 }, you(1.1, 0.6, { r: 0.8 })];
  Object.assign(VIEW, { janela: VIEW.wall, meia: [0.6, 0.9, 5.8], cerca: [0.6, 0.9, 5.8], telha: [0, 2.4, 7.6], escad: [0, 1.9, 7], poste: [0.3, 1.2, 4.6] }); Object.assign(SHOT, { janela: 0.47, meia: 0.47, cerca: 0.47, telha: 0.6, escad: 0.42, poste: 0.6 });
}
{
  const { xinit, xreset, xstep, binit, step, near, use, ghosts, aimAt, unbuild, cant, chew, floorY, hud, xbind, place, toggle } = Z, UP = PAREDE, ALT = ALTURA, REF = 6;
  const play = Snd.play; Snd.play = function (k, n = 0) {
    if (k !== 'porta' && k !== 'metal') return play.call(this, k, n); if (!this.ctx || this.ctx.state !== 'running') return; const t = this.ctx.currentTime, o = this.out;
    if (k === 'porta') { this.tone(n ? 210 : 330, t, 0.26, 0.1, 'sawtooth', n ? 340 : 190, o); this.hiss(t, 0.22, 0.12, 1300, 'bandpass', o); if (!n) { this.tone(120, t + 0.24, 0.12, 0.4, 'triangle', 60, o); this.hiss(t + 0.24, 0.06, 0.4, 900, 'lowpass', o); } } else for (const d of [0, 0.13, 0.26]) { this.tone(1900, t + d, 0.16, 0.12, 'triangle', 1500, o); this.hiss(t + d, 0.04, 0.4, 3200, 'bandpass', o); }
  };
  const lado = (b, p) => { const [n] = Z.side(b, p.x, p.z); return n >= 0 ? b.r : (b.r + 2) % 4; }; // direção da parede para quem olha
  Object.assign(Z, {
    quedas: [], esc: null, escT: 0, gsm: [], apoT: 0, espT: 0, alc: 0, passoE: 0,
    binit(im) { binit.call(this, im); this.metalim = im; },
    xinit(im) {
      xinit.call(this, im); const f = (c, d) => { const p = []; for (let i = 0; i < 3; i++) p.push(part(Box(0.385, 2.22, 0.075), c ? c[i] : WOOD[i], { p: [0.2 + i * 0.4, 1.13, 0] })); for (const y of [0.4, 1.85]) p.push(part(Box(1.18, 0.15, 0.13), d, { p: [0.6, y, 0] })); p.push(part(Box(1.3, 0.12, 0.11), d, { p: [0.6, 1.12, 0], r: [0, 0, 0.88] })); for (const s of [1, -1]) p.push(part(Sph(0.05, 10, 8), '#d9a441', { p: [1.05, 1.08, s * 0.1] })); return merge(p); };
      this.misc.folha = im(f(null, '#7a5230'), 60); this.misc.folhaM = im(f(['#7d8790', '#737d87', '#88929b'], '#525b65'), 60);
      for (const k in PIECE) if (!TRAP[k] && k !== 'barri') { const g = PIECE[k](), C = g.attributes.col; for (let i = 0; i < C.count; i++) { const c = [C.getX(i), C.getY(i), C.getZ(i)]; if (c[0] > 1.2) continue; C.setXYZ(i, ...ACO(c)); } this.misc['mt_' + k] = im(g, 150); }
      const st = document.createElement('style'); st.textContent = '@media(min-width:861px) and (min-height:561px){#zslots.bld{flex-wrap:wrap!important;width:max-content;max-width:474px!important}#zslots.bld button{width:54px;height:46px}#zbuild{bottom:138px!important}}#zslots.bld button:nth-child(n+11)::after{content:none}#zobra{display:flex;gap:6px;grid-column:2}#zobra[hidden]{display:none}#zobra span{align-self:center;font-weight:700}#zbtx .bk button{white-space:nowrap}'; document.head.append(st);
      const e = document.createElement('div'); e.id = 'zobra'; e.hidden = true; $('zbtx').append(e); this.obraE = e;
    },
    xreset() { this.quedas = []; this.esc = null; this.escT = 0; this.gsm = []; xreset.call(this); },

    // ---------- paredes, portas e pisos ----------
    walls(o, r, y0, y1, zombie) {
      let hit = null; for (const b of this.builds) { if (!UP[b.k] || y1 < b.y - 0.5 || y0 > b.y + (ALT[b.k] || 2.7)) continue; const [n, t] = this.side(b, o.x, o.z); if (Math.abs(n) > r || Math.abs(t) > 1.5 + r * 0.5) continue; if (PORTA[b.k] && b.ab && Math.abs(t) < PORTA[b.k] || Math.abs(t) < VAO[b.k]) continue; const [dx, dz] = this.dirv(b.r), f = (n >= 0 ? r : -r) - n; o.x += dx * f; o.z += dz * f; hit = b; } return hit;
    },
    blocked(ax, az, bx, bz, y) { for (const b of this.builds) { if (!UP[b.k] || ALT[b.k] || Math.abs(b.y - y) > 2.5) continue; const [n, t] = this.side(b, ax, az), [m, u] = this.side(b, bx, bz); if (n * m < 0) { const s = t + (u - t) * (n / (n - m)); if (Math.abs(s) < 1.6 && !(b.ab && Math.abs(s) < (PORTA[b.k] || 0) || Math.abs(s) < VAO[b.k])) return b; } } return null; },
    floorY(x, z, y) { let g = floorY.call(this, x, z, y); for (const b of this.builds) { if (fam(b.k) !== 'telha') continue; const a = x - b.cx, c = z - b.cz; if (Math.abs(a) > 1.6 || Math.abs(c) > 1.6) continue; const [dx, dz] = this.dirv(b.r), h = b.y + clamp(a * dx + c * dz + 1.5, 0, 3) / 2 + 0.1; if (h > g && y >= h - 0.75) g = h; } return g; },

    // ---------- onde a peça vai ----------
    aimAt(m) { const A = aimAt.call(this, m + this.alc); if (this.tira && A.b && UP[A.b.k]) { const e = this.builds.find(e => e.k === 'escad' && Math.abs(e.y - A.b.y) < 0.5 && Math.hypot(e.x - A.b.x, e.z - A.b.z) < 0.3); if (e && Math.abs(this.side(A.b, A.x, A.z)[1]) < 0.5) return { ...A, b: e }; } return A; },
    ghosts() {
      const k = PLANS[this.plan][1], p = this.p; this.alc = 1; try {
        if (fam(k) === 'telha') { const o = this.plan, base = { hp: BHP[k], max: BHP[k] }; this.plan = PLANS.findIndex(q => q[1] === 'floor'); try { return ghosts.call(this).map(q => ({ ...q, ...base, k, r: (this.face() + this.brot) % 4 })); } finally { this.plan = o; } }
        if (k === 'escad') {
          const A = this.aimAt(6.5); let w = A.b && CHEIA[A.b.k] ? A.b : null; if (!w) { let m = 0.8; const s = -Math.sin(p.yaw), c = -Math.cos(p.yaw); for (const b of this.builds) { if (!CHEIA[b.k] || Math.abs(b.y - p.y) > 3.4) continue; const l = Math.hypot(b.x - p.x, b.z - p.z), q = l > 0.1 && l < 5 ? ((b.x - p.x) * s + (b.z - p.z) * c) / l : 0; if (q > m) { m = q; w = b; } } }
          if (!w) { const x = p.x - Math.sin(p.yaw) * 3, z = p.z - Math.cos(p.yaw) * 3, y = this.floorY(x, z, p.y + 0.8); return [{ k, r: this.face(), cx: x, cz: z, by: y, y, x, z, hp: BHP[k], max: BHP[k], no: 1 }]; }
          for (let i = 0; i < 3 && this.builds.some(b => b.k === 'escad' && Math.abs(b.y - w.y) < 0.4 && Math.hypot(b.x - w.x, b.z - w.z) < 0.4); i++) { const u = this.builds.find(b => CHEIA[b.k] && Math.abs(b.y - w.y - 3) < 0.4 && Math.hypot(b.x - w.x, b.z - w.z) < 0.4); if (!u) break; w = u; }
          const r = lado(w, p), [dx, dz] = this.dirv(r), x = w.x + dx * 0.15, z = w.z + dz * 0.15; return [{ k, r, cx: x, cz: z, by: w.y, y: w.y, x, z, hp: BHP[k], max: BHP[k] }];
        } return ghosts.call(this);
      } finally { this.alc = 0; }
    },
    has(q) { return this.builds.some(b => (b.k === q.k || CHEIA[b.k] + CHEIA[q.k] === 2 || fam(b.k) === 'floor' && fam(q.k) === 'floor' || UP[b.k] && UP[q.k] && b.k !== 'barri' && q.k !== 'barri') && Math.hypot(b.x - q.x, b.z - q.z) < 0.4 && Math.abs(b.y - q.y) < 0.4); },
    firm(q) { return q.y - this.g(q.x, q.z) < (UP[q.k] ? 1.4 : 1.9); },
    cant(G) { const e = G.length === 1 && G[0]; if (e && e.no) return 'Mire numa parede sua para prender a escada'; const m = cant.call(this, G); if (!m && e && !TRAP[e.k] && Math.hypot(e.x - this.p.x, e.z - this.p.z) < 0.5 && UP[e.k]) return 'Dê um passo para trás'; return m; },
    unbuild() { this.tira = 1; try { return unbuild.call(this); } finally { this.tira = 0; } },

    // ---------- quebra e queda ----------
    chew(b, d) { if (b.k === 'spike' && d === 4) d = 9 + this.wave * 0.7; else if (d < 3) d *= Math.min(1 + Math.max(this.wave - 1, 0) * 0.08, 3); if (b.mt && Math.random() < 0.05) puff(b.x + rnd(2), b.y + 1.2, b.z + rnd(2), rnd(5), 3, rnd(5), 0.08, 0.3, 5, 9, 1); return chew.call(this, b, d); },
    cave(f) {
      const was = new Set(this.loose()), n = this.builds.length; f(); if (this.builds.length === n) return; this.apoT = 0; const L = this.loose().filter(b => !was.has(b)); if (!L.length) return; this.builds = this.builds.filter(b => !L.includes(b)); this.derruba(L);
    },
    derruba(L) { L.forEach((b, i) => this.quedas.push({ b, y: b.y, vy: 0, t: -i * 0.05, a: 0, c: 0, va: rnd(1.6), vc: rnd(1.6) })); if (this.quedas.length > 60) this.quedas.splice(0, this.quedas.length - 60); shake = Math.max(shake, 0.3); if (!this.demo) Snd.play('crack'); },
    apoio() { // armadilha, poste, baú e escada também precisam de chão ou parede
      const cai = []; for (const b of this.builds) { if (!TRAP[b.k]) continue; if (b.k === 'escad') { if (!this.builds.some(w => CHEIA[w.k] && Math.abs(w.y - b.y) < 0.5 && Math.hypot(w.x - b.x, w.z - b.z) < 0.4)) cai.push(b); continue; } const g = this.floorY(b.x, b.z, b.y + 0.3); if (g < b.y - 0.2) { b.y = b.by = g; for (let i = 0; i < 8; i++) puff(b.x + rnd(1), g + 0.2, b.z + rnd(1), rnd(3), 1, rnd(3), 0.5, 0.6); } } if (cai.length) { this.builds = this.builds.filter(b => !cai.includes(b)); this.derruba(cai); }
    },
    xstep(dt) {
      for (const b of this.builds) if (b.k === 'escad' || b.k === 'poste') b.t = 1e9; xstep.call(this, dt); const p = this.p; if (this.demo) return; this.espT -= dt; this.escT -= dt; this.apoT -= dt; if (this.apoT <= 0) { this.apoT = 0.5; if (!this.guest) this.apoio(); }
      for (const b of this.builds) if (PORTA[b.k]) { b.an = b.an === undefined ? (b.ab ? 1 : 0) : b.an + ((b.ab ? 1 : 0) - b.an) * (1 - Math.exp(-9 * dt)); }
      for (const b of [...this.builds]) { // espinho fura você e fura pneu
        if (b.k !== 'spike') continue; const c = this.car; if (c) { if (!(c.alt > 0) && Math.hypot(c.x - b.x, c.z - b.z) < 1.9 && Math.abs(c.v) > 2 && this.espT <= 0) { this.espT = 0.7; if (this.fura) this.fura(c); this.chew(b, 90); } continue; }
        if (this.fly || p.y - b.y > 0.55 || p.y - b.y < -1) continue; const [n, t] = this.side(b, p.x, p.z); if (Math.abs(n) > 1.3 || Math.abs(t) > 1.3) continue; const k = Math.exp(-60 * dt); p.vx *= k; p.vz *= k; p.slide = 0; if (this.espT <= 0) { this.espT = 0.55; this.bite(9, b.x, b.z); this.chew(b, 16); for (let i = 0; i < 6; i++) puff(p.x + rnd(0.5), p.y + 0.4, p.z + rnd(0.5), rnd(3), 2, rnd(3), 0.14, 0.4, 4, 13, 1); }
      }
      for (const q of this.quedas) { q.t += dt; if (q.t < 0) continue; q.vy -= 15 * dt; q.y += q.vy * dt; q.a += q.va * dt; q.c += q.vc * dt; const g = this.g(q.b.x, q.b.z); if (q.y < g + 0.1 && (q.vy < -1.5 || q.t > 0.4)) { q.fim = 1; for (let i = 0; i < 9; i++) puff(q.b.x + rnd(2.4), g + Math.random(), q.b.z + rnd(2.4), rnd(6), Math.random() * 4, rnd(6), 0.7, 0.8); if (Math.random() < 0.4) Snd.play('chop', 1); } } this.quedas = this.quedas.filter(q => !q.fim);
      let l = null, m = 18; for (const b of this.builds) if (LUZP[b.k]) { const d = Math.hypot(b.x - p.x, b.z - p.z); if (d < m) { m = d; l = b; } } if (l) { const v = U.uLamp.value[1], n = U.uNight.value, a = l.r * 1.5708, [ox, oy, fo, di] = LUZP[l.k], tr = l.k === 'tocha' || l.k === 'lareira' ? 0.9 + Math.sin(time * 11) * 0.06 + Math.sin(time * 17.3) * 0.05 : 1; v.set(l.x + Math.cos(a) * ox, l.y + oy, l.z - Math.sin(a) * ox, (di + n * fo) * tr); }
    },

    // ---------- escada ----------
    pegaE(y) { const p = this.p; for (const b of this.builds) { if (b.k !== 'escad' || y < b.y - 0.35 || y > b.y + 3.05) continue; const [n, t] = this.side(b, p.x, p.z); if (Math.abs(t) < 0.62 && n > -0.12 && n < 0.72) return b; } return null; },
    step(dt) {
      const p = this.p, y0 = p.y; step.call(this, dt); if (this.demo || this.car || this.fly || this.climb || this.G.board || this.vau || this.gan || mode !== 'zplay') { this.esc = null; return; } if (this.escT > 0 || !this.builds.length) { this.esc = null; return; }
      const b = this.pegaE(this.esc ? y0 : p.y); if (!b) { this.esc = null; return; } const K = this.keys, mz = (K.KeyW ? 1 : 0) - (K.KeyS ? 1 : 0) + (this.joy ? this.joy.y : 0), [ox, oz] = this.dirv(b.r), olha = Math.sin(p.yaw) * ox + Math.cos(p.yaw) * oz, s = olha > -0.35 ? mz : -mz;
      if (!this.esc) { const chao = !p.air && Math.abs(p.y - this.floorY(p.x, p.z, p.y)) < 0.1; if (chao ? !(s > 0.3 && Math.abs(olha) > 0.4) : p.vy > 2) return; if (chao && this.side(b, p.x, p.z)[0] > 0.6) return; this.esc = b; p.slide = 0; this.asa = false; }
      this.esc = b; if (K.Space) { this.esc = null; this.escT = 0.45; p.vx = ox * 5; p.vz = oz * 5; p.vy = 5; p.air = true; p.y = y0; return; }
      const top = b.y + 3, ve = Math.abs(s) > 0.15 ? clamp(s, -1, 1) * (s > 0 ? 3.3 : 4.2) : 0; let y = y0 + ve * dt; const k = 1 - Math.exp(-12 * dt); p.x += (b.x + ox * 0.36 - p.x) * k; p.z += (b.z + oz * 0.36 - p.z) * k; p.vx = p.vz = p.vy = 0; p.air = false; p.bob += Math.abs(ve) * dt * 0.4; this.passoE += Math.abs(ve) * dt; if (this.passoE > 0.55) { this.passoE = 0; Snd.play('passo', 1); }
      const g = this.floorY(p.x, p.z, y); if (ve < 0 && y <= g + 0.02) { p.y = g; this.esc = null; this.escT = 0.25; return; }
      if (y >= top - 0.02 && !this.builds.some(e => e.k === 'escad' && Math.abs(e.y - top) < 0.5 && Math.hypot(e.x - b.x, e.z - b.z) < 0.4)) {
        if (this.floorY(p.x, p.z, top + 0.2) > top - 0.3) { p.y = this.floorY(p.x, p.z, top + 0.2); this.esc = null; this.escT = 0.5; return; }
        const w = this.builds.some(e => UP[e.k] && !(PORTA[e.k] && e.ab) && Math.abs(e.y - top) < 0.5 && Math.hypot(e.x - b.x, e.z - b.z) < 0.4); if (w) y = top - 0.02; else if (ve > 0) { p.x = b.x - ox * 0.75; p.z = b.z - oz * 0.75; p.y = Math.max(this.floorY(p.x, p.z, top + 0.3), top); p.vx = -ox * 2; p.vz = -oz * 2; this.esc = null; this.escT = 0.5; return; }
      } p.y = y;
    },

    // ---------- porta e reforço ----------
    portaP() { const p = this.p, s = -Math.sin(p.yaw), c = -Math.cos(p.yaw); let o = null, m = 2.7; for (const b of this.builds) { if (!PORTA[b.k] || Math.abs(b.y - p.y) > 1.6) continue; const a = b.x - p.x, d = b.z - p.z, l = Math.hypot(a, d); if (l < m && (l < 0.9 || (a * s + d * c) / l > 0.35)) { m = l; o = b; } } return o; },
    near() { const n = near.call(this); if (n && n.k !== 'nowolf' || this.demo || this.car || this.fly || this.build || this.G.board) return n; if (this.esc) return n; const b = this.portaP(); return b ? { k: 'porta', o: b, b: b.ab ? 'Fechar' : 'Abrir', t: b.ab ? 'fechar a porta' : 'abrir a porta' } : n; },
    use(...a) { const n = this.near(); if (!n || n.k !== 'porta') return use.apply(this, a); const b = n.o; b.ab = b.ab ? 0 : 1; b.tm = performance.now(); Snd.play('porta', b.ab); if (!b.ab) { const [d, t] = this.side(b, this.p.x, this.p.z); if (Math.abs(d) < 0.42 && Math.abs(t) < PORTA[b.k] + 0.04) { const [x, z] = this.dirv(b.r), f = (d >= 0 ? 0.45 : -0.45) - d; this.p.x += x * f; this.p.z += z * f; } } },
    refor() {
      this.tira = 1; this.alc = 1; let b; try { b = this.aimAt(6.5).b; } finally { this.tira = this.alc = 0; } const p = this.p; if (!b || TRAP[b.k] || b.k === 'barri') { if (!b || b.hp >= b.max || b.k === 'bau') return toast('Mire numa parede, porta, piso ou telhado', 0, 'bad'); }
      const novo = !b.mt && !TRAP[b.k] && b.k !== 'barri', c = novo ? REF : 2; if (!novo && b.hp > b.max * 0.98) return toast('Essa já está inteira e reforçada', 0, ''); if (p.metal < c) return toast(`Falta ${c - p.metal} de sucata`, 0, 'bad'); p.metal -= c; if (novo) b.mt = 1; b.max = maxB(b); b.hp = b.max; b.tm = performance.now(); this.bpop.push({ b, t: 0 }); Snd.play('metal'); for (let i = 0; i < 16; i++) puff(b.x + rnd(2.4), b.y + Math.random() * 2.4, b.z + rnd(2.4), rnd(4), 1 + Math.random() * 3, rnd(4), 0.09, 0.5, 5, 10, 1);
    },
    hud() {
      hud.call(this); const e = this.obraE; if (!e) return; const on = this.build && mode === 'zplay'; e.hidden = !on; $('zammo').style.visibility = on ? 'hidden' : ''; if (!on) return; if (e.parentNode !== $('zbtx')) $('zbtx').append(e); const h = `<button data-b="refor"><kbd>${kn('KeyE')}</kbd>Metal ou conserto</button><span><img alt="sucata" src="${ICON.r_metal}" width="20"> ${REF}</span>`; if (this.obraH !== h) { this.obraH = h; e.innerHTML = h; }
    },
    xbind() { xbind.call(this); addEventListener('keydown', e => { if (!this.build || mode !== 'zplay' || e.code !== 'KeyE') return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) this.refor(); }, true); },

    // ---------- desenho ----------
    bdraw(o, put) {
      const pinta = (b, x, y, z, a, c) => { o.position.set(x, y, z); o.rotation.set(a, b.yaw !== undefined ? b.yaw : b.r * 1.5708, c, 'YXZ'); const m = b.mt && this.misc['mt_' + b.k]; if (m) put(m, 'mt_' + b.k); else put(this.pm[b.k], 'b' + b.k); };
      for (const b of this.builds) {
        const f = b.hp < b.max * 0.45 && b.k !== 'escad'; o.scale.setScalar(this.popS(b)); pinta(b, b.x, b.y, b.z, f ? 0.06 : 0, f ? 0.04 : 0);
        if (PORTA[b.k] > 1) { const a = b.r * 1.5708, c = Math.cos(a), s = Math.sin(a); for (const l of [1, -1]) { o.position.set(b.x - l * 1.2 * c, b.y + 0.02, b.z + l * 1.2 * s); o.rotation.set(0, a + (l < 0 ? 3.1416 : 0) + l * (b.an || 0) * 1.62, 0, 'YXZ'); put(this.misc.folhaM, 'folhaM'); } } else if (PORTA[b.k]) { const a = b.r * 1.5708, c = Math.cos(a), s = Math.sin(a); o.position.set(b.x - 0.6 * c, b.y + 0.02, b.z + 0.6 * s); o.rotation.set(0, a + (b.an || 0) * 1.62, 0, 'YXZ'); const fm = b.mt || b.k === 'portaf'; put(fm ? this.misc.folhaM : this.misc.folha, fm ? 'folhaM' : 'folha'); }
      }
      o.scale.setScalar(1); for (const q of this.quedas) pinta(q.b, q.b.x, q.y, q.b.z, q.a, q.c); o.rotation.set(0, 0, 0, 'XYZ');
      const on = this.build && mode === 'zplay', G = on ? this.ghosts() : [], S = this.gsm, novo = S.length !== G.length || !G.length || S[0].k !== G[0].k; if (on) M.ghost.uniforms.uBad.value = this.cant(G) ? 1 : 0;
      this.gsm = G.map((b, i) => { let q = S[i]; if (novo || Math.hypot(q.x - b.x, q.z - b.z) + Math.abs(q.y - b.y) > 9) q = { k: b.k, x: b.x, y: b.y, z: b.z, a: b.r * 1.5708 }; else { const f = 0.38, d = b.r * 1.5708 - q.a; q.x += (b.x - q.x) * f; q.y += (b.y - q.y) * f; q.z += (b.z - q.z) * f; q.a += Math.atan2(Math.sin(d), Math.cos(d)) * f; } o.position.set(q.x, q.y, q.z); o.rotation.set(0, q.a, 0); o.scale.setScalar(1.012); put(this.gh[b.k], 'g' + b.k); return q; }); o.scale.setScalar(1); o.rotation.set(0, 0, 0);
    },
  });
}