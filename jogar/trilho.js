// Trilhos de trem: a curva se ajeita sozinha pelos vizinhos, e o carrinho anda neles com você em cima, livre para atirar.
{
  const { ghosts, near, use, step, xinit, xreset, xdraw, xstep, keep, ev, fxY, cant } = Z, D = i => Z.dirv(((i % 4) + 4) % 4), ck = (x, z) => Math.round(x / 3) + ',' + Math.round(z / 3), ehT = b => b.k === 'trilho' || b.k === 'trilhoc', PRECO = 15, N = v => typeof v === 'number' && isFinite(v) ? clamp(v, -1e5, 1e5) : 0;
  const FE = '#8d949b', MA = '#6b4a2f', BR = '#7d776c';
  PIECE.trilho = () => { const p = [part(Box(2.1, 0.5, 3), BR, { p: [0, -0.21, 0] })]; for (let i = 0; i < 5; i++) p.push(part(Box(1.9, 0.1, 0.3), MA, { p: [0, 0.08, -1.2 + i * 0.6] })); for (const s of [1, -1]) p.push(part(Box(0.09, 0.12, 3), FE, { p: [s * 0.55, 0.18, 0] })); return merge(p); };
  PIECE.trilhoc = () => { // curva entre o lado 0 e o lado 1
    const a = Z.dirv(0), b = Z.dirv(1), cx = (a[0] + b[0]) * 1.5, cz = (a[1] + b[1]) * 1.5, p = [], a0 = Math.atan2(b[1], b[0]) + Math.PI, a1 = Math.atan2(a[1], a[0]) + Math.PI; let da = a1 - a0; da = Math.atan2(Math.sin(da), Math.cos(da));
    for (let i = 0; i < 8; i++) { const t = a0 + da * (i + 0.5) / 8, c = Math.cos(t), s = Math.sin(t), r = -t; p.push(part(Box(2.1, 0.5, 0.66), BR, { p: [cx + c * 1.5, -0.21 - i * 0.002, cz + s * 1.5], r: [0, r, 0] })); if (i % 2) p.push(part(Box(1.9, 0.1, 0.24), MA, { p: [cx + c * 1.5, 0.08, cz + s * 1.5], r: [0, r, 0] })); for (const R of [0.95, 2.05]) p.push(part(Box(0.09, 0.12, R * Math.abs(da) / 8 + 0.03), FE, { p: [cx + c * R, 0.18, cz + s * R], r: [0, r, 0] })); } return merge(p);
  };
  for (const k of ['trilho', 'trilhoc']) { BHP[k] = 220; TRAP[k] = 1; MOVEIS[k] = [0, 0.3]; PLANS.push([k === 'trilho' ? 'Trilho de trem' : 'Curva de trilho', k, 2, 3]); } ABAS.find(a => a[0] === 'Piso e teto')[1].push('trilho');
  const lados = b => b.k === 'trilho' ? [b.r % 2, b.r % 2 + 2] : [b.r % 4, (b.r + 1) % 4], opo = s => (s + 2) % 4;
  let M = new Map(), ref = null, tam = -1; const mapa = f => { const B = Z.builds; if (!f && B === ref && B.length === tam) return M; ref = B; tam = B.length; M = new Map(); for (const b of B) if (ehT(b)) M.set(ck(b.cx, b.cz), b); return M; };
  const viz1 = (b, s) => { const d = D(s), q = M.get(ck(b.cx + d[0] * 3, b.cz + d[1] * 3)); return q && Math.abs(q.y - b.y) < 1.6 ? q : null; }, ligado = (b, s) => { const q = viz1(b, s); return q && lados(q).includes(opo(s)) ? q : null; };
  const ajeita = b => { // escolhe reta ou curva conforme quem está em volta
    const S = [0, 1, 2, 3].filter(s => { const q = viz1(b, s); return q && (lados(q).includes(opo(s)) || lados(q).filter(e => ligado(q, e)).length < 2); }); if (!S.length) return; let k = 'trilho', r = S[0] % 2;
    if (S.length > 1) { const J = S.filter(s => ligado(b, s)), U = J.length === 2 ? J : S, o = U.find(s => U.includes(opo(s))); if (o !== undefined) r = o % 2; else { k = 'trilhoc'; r = U.find(s => U.includes((s + 1) % 4)); } } if (b.k !== k || b.r !== r) { b.k = k; b.r = r; Z.bv = (Z.bv || 0) + 1; }
  };
  const arruma = b => { mapa(1); ajeita(b); for (let s = 0; s < 4; s++) { const q = viz1(b, s); if (q && lados(q).filter(e => ligado(q, e)).length < 2) ajeita(q); } ajeita(b); mapa(1); };
  // ponto e altura dentro de um trilho, do lado a até o lado b
  const ponto = (T, a, t) => { const L = lados(T), b = L[0] === a ? L[1] : L[0], A = D(a), B = D(b); let x, z, dx, dz; if (T.k === 'trilho') { x = T.cx + A[0] * 1.5 * (1 - 2 * t); z = T.cz + A[1] * 1.5 * (1 - 2 * t); dx = -A[0]; dz = -A[1]; } else { const e = t * 1.5708, c = Math.cos(e), s = Math.sin(e); x = T.cx + (A[0] + B[0]) * 1.5 - B[0] * 1.5 * c - A[0] * 1.5 * s; z = T.cz + (A[1] + B[1]) * 1.5 - B[1] * 1.5 * c - A[1] * 1.5 * s; dx = B[0] * s - A[0] * c; dz = B[1] * s - A[1] * c; } const h = s => { const q = ligado(T, s); return q ? (q.y + T.y) / 2 : T.y; }; return { x, z, dx, dz, b, y: lerp(h(a), h(b), t) + 0.24, inc: (h(b) - h(a)) / (T.k === 'trilho' ? 3 : 2.36) }; };

  Object.assign(Z, {
    vags: [], vagEu: null,
    xinit(im) { const p = [part(Box(1.15, 0.12, 1.75), '#3a3f46', { p: [0, 0.34, 0] })], T = '#8a5a34'; for (const s of [1, -1]) { p.push(part(Box(0.09, 0.62, 1.8), T, { p: [s * 0.58, 0.7, 0] }), part(Box(1.2, 0.62, 0.09), T, { p: [0, 0.7, s * 0.88] }), part(Box(0.12, 0.08, 1.9), '#4a4f57', { p: [s * 0.58, 1.03, 0] }), part(Box(1.28, 0.08, 0.12), '#4a4f57', { p: [0, 1.03, s * 0.9] })); for (const e of [1, -1]) p.push(part(Cyl(0.2, 0.2, 0.1, 18), '#23272c', { p: [s * 0.55, 0.2, e * 0.55], r: [0, 0, 1.5708] })); } this.misc.vagao = im(merge(p), 16); xinit.call(this, im); },
    xreset() { xreset.call(this); this.vags = []; this.vagEu = null; this.vgT = 0; const W = this.load; if (W && Array.isArray(W.vag) && !this.x1) for (const q of W.vag.slice(0, 12)) this.vags.push({ id: 'v' + (Math.random() * 1e9 | 0), c: String(q), a: null, t: 0.5, v: 0 }); },
    keep() { keep.call(this); if (!this.demo && save.world && !this.net) { save.world.vag = this.vags.map(v => v.c); store(); } },
    ghosts() { const k = PLANS[this.plan][1]; if (k !== 'trilho') return ghosts.call(this); const A = this.aimAt(6.5), p = this.p, f = this.face(), cx = Math.round(A.x / 3) * 3, cz = Math.round(A.z / 3) * 3; let y = this.floorY(cx, cz, p.y + 1.2) + 0.05; return [{ k, r: (f + this.brot) % 2, hp: BHP[k], max: BHP[k], cx, cz, by: y, y, x: cx, z: cz }]; },
    cant(G) { if (G.length === 1 && G[0].k === 'trilho') { mapa(); if (M.has(ck(G[0].cx, G[0].cz))) return 'Já tem trilho aqui'; } return cant.call(this, G); },
    ev(k, n) { if (k === 'build') { const b = this.builds[this.builds.length - 1]; if (b && b.k === 'trilho') arruma(b); } return ev.call(this, k, n); },
    trilhoP() { const p = this.p; mapa(); for (const q of [M.get(ck(p.x, p.z)), M.get(ck(p.x - Math.sin(p.yaw) * 2, p.z - Math.cos(p.yaw) * 2))]) if (q && Math.abs(q.y - p.y) < 1.5) return q; return null; },
    near() {
      if (this.vagEu) return { k: 'vagS', b: 'Sair', t: 'sair do carrinho' }; const n = near.call(this), p = this.p; if (n || this.demo || this.car || this.fly || this.build || this.x1 || this.G.board) return n;
      const v = this.vags.find(v => v.x !== undefined && !v.dono && Math.hypot(v.x - p.x, v.z - p.z) < 2.2 && Math.abs(v.y - p.y) < 2); if (v) return { k: 'vagE', v, b: 'Entrar', t: 'entrar no carrinho' }; const T = this.trilhoP(); if (T && !this.vags.some(v => Math.hypot(v.x - T.cx, v.z - T.cz) < 7)) return { k: 'vagN', T, b: 'Carrinho', t: `colocar um carrinho (${PRECO} de sucata)` }; return n;
    },
    use(...a) {
      const n = mode === 'zplay' && this.near(), p = this.p; if (!n || !/^vag[SEN]$/.test(n.k)) return use.apply(this, a);
      if (n.k === 'vagN') { if (p.metal < PRECO) return toast(`Falta ${PRECO - p.metal} de sucata`, 0, 'bad'); if (this.vags.length >= 12) return toast('Já tem 12 carrinhos neste mundo', 0, 'bad'); p.metal -= PRECO; const v = { id: 'v' + (Math.random() * 1e9 | 0), c: ck(n.T.cx, n.T.cz), a: null, t: 0.5, v: 0 }; this.vags.push(v); Snd.play('build'); this.vagPoe(v); return this.vagManda(v); }
      if (n.k === 'vagE') { this.vagEu = n.v; this.vgE = this.t; Snd.play('swap'); return toast(this.touch ? 'Empurre para frente para andar, pule para sair' : 'W acelera, S freia, E sai. Dá para atirar daqui', 0, 'good'); } this.vagSai();
    },
    vagSai() { const v = this.vagEu, p = this.p; if (!v) return; this.vagEu = null; v.v = 0; p.x += Math.cos(v.yaw || 0) * 1.5; p.z -= Math.sin(v.yaw || 0) * 1.5; p.y = this.floorY(p.x, p.z, p.y + 1); p.vy = 0; this.vagManda(v); },
    vagPoe(v) { const T = M.get(v.c); if (!T) return false; const L = lados(T); if (v.a === null || !L.includes(v.a)) { v.a = L[0]; v.t = 0.5; } const q = ponto(T, v.a, v.t); v.x = q.x; v.y = q.y; v.z = q.z; v.inc = q.inc; v.dx = q.dx; v.dz = q.dz; v.yaw = Math.atan2(-q.dx, -q.dz); return true; },
    vagAnda(v, th, dt) { // anda ds metros, passando de um trilho para o outro
      const T0 = M.get(v.c); if (!T0) return; const L0 = lados(T0); if (!L0.includes(v.a)) v.a = L0[0]; v.v += (th * 7 - (v.inc || 0) * 9) * dt; v.v *= Math.exp(-(th ? 0.18 : 0.55) * dt); if (th * v.v < 0) v.v *= Math.exp(-2.4 * dt); v.v = clamp(v.v, -16, 16); if (!th && Math.abs(v.v) < 0.12 && Math.abs(v.inc || 0) < 0.04) v.v = 0; let ds = v.v * dt;
      for (let i = 0; i < 6 && ds; i++) { const T = M.get(v.c), L = lados(T), b = L[0] === v.a ? L[1] : L[0], C = T.k === 'trilho' ? 3 : 2.356, t = v.t + ds / C; if (t >= 0 && t <= 1) { v.t = t; break; } const s = t > 1 ? b : v.a, q = ligado(T, s); if (!q) { v.t = t > 1 ? 1 : 0; if (Math.abs(v.v) > 4) { Snd.play('hit'); shake = Math.max(shake, 0.2); } v.v = 0; break; } const e = opo(s), Q = lados(q), o = Q[0] === e ? Q[1] : Q[0]; v.c = ck(q.cx, q.cz); if (t > 1) { ds = (t - 1) * C; v.a = e; v.t = 0; } else { ds = t * C; v.a = o; v.t = 1; } }
    },
    vagManda(v) { if (this.net && this.RN && !this.x1) this.RN.fx('Vg', v.id, v.c, v.a === null ? 0 : v.a, Math.round(v.t * 100) / 100, Math.round(v.v * 10) / 10, this.vagEu === v ? 1 : 0); },
    fxY(q, t, n) { if (t !== 'Vg' || this.x1) return fxY.call(this, q, t, n); if (typeof n[0] !== 'string' || typeof n[1] !== 'string' || !/^-?\d{1,6},-?\d{1,6}$/.test(n[1])) return true; const id = n[0].slice(0, 14); let v = this.vags.find(v => v.id === id); if (!v) { if (this.vags.length >= 24) return true; v = { id }; this.vags.push(v); } if (v === this.vagEu) return true; Object.assign(v, { c: n[1], a: clamp(N(n[2]), 0, 3) | 0, t: clamp(N(n[3]), 0, 1), v: clamp(N(n[4]), -16, 16), dono: n[5] ? q.slot + 1 : 0, dt: this.t }); return true; },
    step(dt) {
      step.call(this, dt); const v = this.vagEu, p = this.p; if (!v) return; if (mode !== 'zplay' && mode !== 'zdown' || this.car || this.fly || p.hp <= 0 || !M.has(v.c)) { this.vagEu = null; return; } if (p.vy > 2 && this.t - this.vgE > 0.4) return this.vagSai();
      const l = p.vx * (v.dx || 0) + p.vz * (v.dz || 0), th = Math.abs(l) > 0.7 ? clamp(l / 4, -1, 1) : 0; this.vagAnda(v, th, dt); this.vagPoe(v); p.x = v.x; p.z = v.z; p.y = v.y + 0.3; p.vy = 0; p.air = 0;
      if (Math.abs(v.v) > 5) for (const q of this.zs) if (!q.dead && !(q.rise > 0) && Math.hypot(q.x - v.x, q.z - v.z) < 1.5 && Math.abs(q.y - v.y) < 2 && this.t - (q.vgT || -9) > 0.6) { q.vgT = this.t; this.hurt(q, Math.abs(v.v) * 11, false, v.dx * Math.sign(v.v), v.dz * Math.sign(v.v)); v.v *= 0.86; Snd.play('hit'); }
    },
    xstep(dt) { xstep.call(this, dt); if (this.demo || !this.vags.length || !(dt > 0)) return; mapa(); for (const v of [...this.vags]) { if (v !== this.vagEu && M.has(v.c) && (v.v || v.inc) && !(v.dono && this.t - v.dt > 1)) this.vagAnda(v, 0, dt); if (v !== this.vagEu && !this.vagPoe(v)) this.vags = this.vags.filter(q => q !== v); } if (this.vagEu && (this.vgT -= dt) < 0) { this.vgT = 0.15; this.vagManda(this.vagEu); } },
    xdraw(o, put, F) { xdraw.call(this, o, put, F); if (this.demo) return; const p = this.p; for (const v of this.vags) { if (v.x === undefined || Math.hypot(v.x - p.x, v.z - p.z) > 130) continue; o.position.set(v.x, v.y - 0.06, v.z); o.rotation.set(Math.atan(v.inc || 0), v.yaw, 0, 'YXZ'); o.scale.setScalar(1); put(this.misc.vagao, 'vagao'); } o.rotation.set(0, 0, 0, 'XYZ'); },
  });
}
