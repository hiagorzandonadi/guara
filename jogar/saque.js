// Saque: tampa do baú que abre de verdade, itens que caem em arco, quicam e ficam deitados no chão, com peças bem feitas.
{
  const { xinit, xdraw, abreBau, xreset } = Z, Q = new THREE.Quaternion(), QY = new THREE.Quaternion(), QT = new THREE.Quaternion(), UP = V3(0, 1, 0), N = V3(), E = new THREE.Euler(), PI2 = Math.PI / 2, MAXP = 26, MOLA = [[0, 0], [0.55, 1.08], [0.75, 0.96], [1, 1]];
  const aco = () => 1, pano = () => 5, bala = (c, x, z, y, r, h) => [part(Cyl(r, r, h, 9), '#c79a3e', { p: [x, y, z] }, aco), part(Cyl(r * 0.25, r * 0.92, h * 0.55, 9), c, { p: [x, y + h * 0.77, z] }, aco)];
  // caixa de munição aberta, com as balas de pé e a faixa na cor do tipo
  const caixa = (c, t) => {
    const A = '#3f4931', B = '#2c3324', p = [part(Box(0.32, 0.15, 0.18), A, { p: [0, 0.078, 0] }), part(Box(0.33, 0.016, 0.19), B, { p: [0, 0.01, 0] }), part(Box(0.324, 0.05, 0.184), c, { p: [0, 0.075, 0] }), part(Box(0.29, 0.01, 0.15), '#14160f', { p: [0, 0.151, 0] }), part(Box(0.33, 0.02, 0.014), B, { p: [0, 0.152, 0.09] }), part(Box(0.33, 0.02, 0.014), B, { p: [0, 0.152, -0.09] }), part(Box(0.014, 0.02, 0.18), B, { p: [0.16, 0.152, 0] }), part(Box(0.014, 0.02, 0.18), B, { p: [-0.16, 0.152, 0] }),
      part(Box(0.32, 0.022, 0.18), A, { p: [0, 0.225, -0.128], r: [-1.92, 0, 0] }), part(Box(0.28, 0.008, 0.14), B, { p: [0, 0.221, -0.112], r: [-1.92, 0, 0] }), part(Box(0.05, 0.045, 0.014), '#7d858c', { p: [0, 0.13, 0.096] }, aco), part(Box(0.02, 0.05, 0.1), '#1d211a', { p: [0.17, 0.1, 0] }), part(Box(0.02, 0.05, 0.1), '#1d211a', { p: [-0.17, 0.1, 0] })];
    if (t === 'cart') for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) p.push(part(Cyl(0.017, 0.017, 0.05, 10), '#b8301f', { p: [-0.115 + i * 0.046, 0.172, -0.046 + j * 0.046] }), part(Cyl(0.0172, 0.0172, 0.012, 10), '#8d1f13', { p: [-0.115 + i * 0.046, 0.2, -0.046 + j * 0.046] }));
    else if (t === 'fog') for (const z of [-0.035, 0.04]) p.push(part(Cyl(0.032, 0.032, 0.2, 14), '#5d6a45', { p: [-0.02, 0.18, z], r: [0, 0, PI2] }), part(new THREE.ConeGeometry(0.032, 0.09, 14), c, { p: [0.125, 0.18, z], r: [0, 0, -PI2] }));
    else { const g = t === 'snp' ? 1.35 : t === 'leve' ? 0.85 : 1; for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) p.push(...bala('#a5562c', -0.122 + i * 0.035, -0.042 + j * 0.042, 0.158, 0.0115 * g, 0.045 * g)); }
    return merge(p);
  };
  const kit = () => { const R = '#b0221b', S = '#7f1611', W = '#f3efe6', p = [part(Box(0.34, 0.1, 0.24), R, { p: [0, 0.06, 0] }, pano), part(Box(0.31, 0.13, 0.21), R, { p: [0, 0.066, 0] }, pano), part(Box(0.346, 0.012, 0.246), '#1c1b1a', { p: [0, 0.078, 0] }, pano), part(Box(0.05, 0.02, 0.012), '#c9ced2', { p: [0.11, 0.078, 0.126] }, aco), part(Box(0.13, 0.006, 0.042), W, { p: [0, 0.133, 0] }), part(Box(0.042, 0.006, 0.13), W, { p: [0, 0.133, 0] }), part(Box(0.034, 0.02, 0.02), S, { p: [0.06, 0.085, 0.128] }, pano), part(Box(0.034, 0.02, 0.02), S, { p: [-0.06, 0.085, 0.128] }, pano), part(new THREE.TorusGeometry(0.06, 0.009, 8, 16, Math.PI), S, { p: [0, 0.085, 0.13], r: [PI2 * 0.8, 0, 0] }, pano)]; for (const x of [0.115, -0.115]) p.push(part(Box(0.022, 0.136, 0.216), S, { p: [x, 0.066, 0] }, pano)); return merge(p); };
  // assenta a peça: gira para a pose de deitada, põe a base em y = 0 e o meio na origem
  const deita = (g, rx, rz, k) => { g = g.clone(); g.rotateZ(rz); g.rotateX(rx); g.scale(k, k, k); g.computeBoundingBox(); const b = g.boundingBox; g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); g.computeBoundingBox(); g.computeBoundingSphere(); return g; };
  const chaveI = i => i.k === 'gun' ? 'g_' + i.id : i.k === 'mod' ? 'm_' + i.id : i.k === 'am' ? 'a_' + i.t : i.k;
  const meia = (r, l) => new THREE.CylinderGeometry(r, r, l, 16, 1, false, 0, Math.PI);

  Object.assign(Z, {
    saqG: {}, saqP: [],
    xinit(im) {
      xinit.call(this, im); const G = this.saqG, m = this.misc; for (const t in AMMO) G['a_' + t] = deita(caixa(AMMO[t][3], t), 0, 0, 1.15); G.kit = deita(kit(), 0, 0, 1.15); G.nade = deita(m.nadei.geometry, 0, 1.35, 1.25); G.slow = deita(m.slow.geometry, 0, 0, 0.62);
      for (const g of GUNS) if (AMT[g.id]) { const q = this.cheia && this.cheia[g.id] || this.gm[g.id].geometry; G['g_' + g.id] = deita(q, 0, PI2 * 0.96, 1.12); } for (const k in MODS) if (m['m_' + k]) G['m_' + k] = deita(m['m_' + k].geometry, 0, k === 'ponto' || k === 'luneta' ? 1.2 : PI2, 1.7); for (const k of ['crua', 'assada', 'coco']) if (m[k]) G[k] = deita(m[k].geometry, 0, 0, 1);
      M.armaC = M.arma.clone(); M.armaC.uniforms = Object.assign({}, M.arma.uniforms, { uSk: { value: 0 }, uHot: { value: 0 }, uMz: { value: V3(0, -999, 0) } }); for (let i = 0; i < MAXP; i++) { const q = new THREE.Mesh(G.kit, M.armaC); q.visible = false; q.matrixAutoUpdate = false; q.layers.enable(1); scene.add(q); this.saqP.push(q); }
      m.luzit = im(merge([glowPart(Cyl(0.02, 0.05, 1, 10, true), GLOW(1, 0.95, 0.8), { p: [0, 0.5, 0] })]), 40, M.facho); m.luzit.renderOrder = 5; m.luzit.layers.set(0);
      // baú aberto: corpo oco e tampa separada, com a dobradiça atrás
      NIVEIS.forEach(([, W, Y, , ], n) => {
        const g = NIVEIS[n][3], B = [part(Box(1, 0.06, 0.62), W, { p: [0, 0.03, 0] }), part(Box(1.04, 0.07, 0.66), Y, { p: [0, 0.05, 0] }), part(Box(0.9, 0.02, 0.52), '#1a110a', { p: [0, 0.1, 0] })]; for (const s of [1, -1]) B.push(part(Box(1, 0.46, 0.05), W, { p: [0, 0.27, s * 0.285] }), part(Box(0.05, 0.46, 0.62), W, { p: [s * 0.475, 0.27, 0] }), part(Box(1.03, 0.05, 0.06), Y, { p: [0, 0.48, s * 0.295] }), part(Box(0.06, 0.05, 0.65), Y, { p: [s * 0.485, 0.48, 0] })); for (const x of [0.4, -0.4]) for (const s of [1, -1]) B.push(part(Box(0.1, 0.5, 0.03), Y, { p: [x, 0.26, s * 0.318] })); if (n) B.push(glowPart(Box(0.84, 0.012, 0.46), GLOW(...g.map(v => v * 0.62)), { p: [0, 0.13, 0] })); if (n > 2) B.push(glowPart(Box(0.5, 0.05, 0.02), GLOW(...g), { p: [0, 0.27, 0.325] }));
        const T = [part(meia(0.31, 1), W, { p: [0, 0, 0.31], r: [0, 0, PI2], s: [0.75, 1, 1] }), part(Box(0.9, 0.012, 0.54), '#1a110a', { p: [0, -0.004, 0.31] }), part(Box(0.18, 0.2, 0.05), Y, { p: [0, 0.0, 0.625] })]; for (const x of [0.4, -0.4]) T.push(part(meia(0.325, 0.1), Y, { p: [x, 0, 0.31], r: [0, 0, PI2], s: [0.75, 1, 1] }));
        const q = m['chesto' + n]; q.geometry = merge(B); m['tampa' + n] = im(merge(T), 30);
      });
    },
    xreset() { xreset.call(this); for (const q of this.saqP) q.visible = false; },
    // cada item cai num lugar só dele, em leque na frente do baú e longe da parede
    abreBau(o, velho, x, z, y) {
      const n = this.items.length, antes = this.opened, V = new Set(this.items); abreBau.call(this, o, velho, x, z, y); if (this.opened === antes) return; o.tab = this.t; const p = this.p, L = this.items.filter(e => !V.has(e)), a0 = Math.atan2(p.x - x, p.z - z);
      L.forEach((e, i) => { const f = Math.floor(i / 4), c = Math.min(L.length - f * 4, 4), a = a0 + (c > 1 ? ((i % 4) / (c - 1) - 0.5) * 1.75 : 0) + (f % 2) * 0.22, r = 1.15 + f * 0.62, q = { x: x + Math.sin(a) * r, z: z + Math.cos(a) * r, y: o.y + 0.2, k: 1 }; this.hwalls(q, 0.42); e.x = x; e.z = z; e.y = y - 0.25; e.w = 0.3 + i * 0.09; e.vx = (q.x - x) / 0.74; e.vz = (q.z - z) / 0.74; e.vy = 4.35; e.gt = 1; });
    },
    // física de um item solto: arco, parede, quique, repouso; o que vai para o bolso voa até você
    itemFis(e, dt) {
      const p = this.p; if (e.l !== undefined) e.l -= dt; if (e.w > 0) { e.w -= dt; if (e.w <= 0) Snd.play('asa'); return; } e.t0 = (e.t0 || 0) + dt; e.nc = Math.max((e.nc || 0) - dt, 0);
      if (e.im) { const dx = p.x - e.x, dy = p.y + 0.95 - e.y, dz = p.z - e.z, l = Math.hypot(dx, dy, dz), s = Math.min((6 + e.im * 16) * dt, l); e.im += dt; e.ok = 0; e.x += dx / (l || 1) * s; e.y += dy / (l || 1) * s; e.z += dz / (l || 1) * s; if (l < 0.5 || e.im > 2.2) { e.im = 0; const left = this.addCount(e.it), got = e.it.n - (left ? left.n : 0); if (got > 0) { toast('+' + got + ' ' + nameOf(e.it).split(' ×')[0].toLowerCase(), 0, 'good'); Snd.play('swap'); } if (left) { e.it = left; e.nc = 4; e.vx = e.vy = e.vz = 0; } else e.l = -1; } return; }
      if (e.it.n && !e.nc && e.t0 > (e.gt ? 1.1 : 0.45) && !this.car && Math.hypot(e.x - p.x, e.z - p.z) < 1.9 && Math.abs(e.y - p.y) < 2) { e.im = 0.01; return; }
      if (e.ok) { if ((e.ch = (e.ch || Math.random()) - dt) < 0) { e.ch = 0.8; if (e.y - this.floorY(e.x, e.z, e.y + 0.6) > 0.15) { e.ok = 0; e.qn = null; } } return; }
      e.vy = Math.max(e.vy - 14 * dt, -20); e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt; if (this.hs.length || this.lugs && this.lugs.length) { const a = e.x, b = e.z, k = e.k; e.k = 1; this.hwalls(e, 0.24); e.k = k; if (Math.abs(a - e.x) + Math.abs(b - e.z) > 0.004) { e.vx *= 0.4; e.vz *= 0.4; } }
      const g = this.floorY(e.x, e.z, e.y + 0.6); if (e.y > g) return; e.y = g; if (e.vy < -2.6 && !e.qk) { e.qk = 1; e.vy *= -0.3; e.vx *= 0.3; e.vz *= 0.3; if (Math.hypot(e.x - p.x, e.z - p.z) < 14 && !this.demo) Snd.play('passo', 0); for (let i = 0; i < 3; i++) puff(e.x + rnd(0.2), g + 0.05, e.z + rnd(0.2), rnd(0.8), 0.5, rnd(0.8), 0.14, 0.4); return; }
      e.vy = 0; const f = Math.exp(-14 * dt); e.vx *= f; e.vz *= f; if (Math.hypot(e.vx, e.vz) > 0.12) return; e.vx = e.vz = 0; for (const q of this.items) if (q !== e && q.ok && !e.sp && Math.abs(q.x - e.x) < 0.42 && Math.abs(q.z - e.z) < 0.42 && Math.abs(q.y - e.y) < 0.4) { const a = Math.atan2(e.x - q.x, e.z - q.z) || Math.random() * 6; e.vx = Math.sin(a) * 2.6; e.vz = Math.cos(a) * 2.6; e.sp = 1; return; } e.sp = 0; e.ok = 1; e.qk = 0;
    },
    pousa(k) { const g = this.misc[k].geometry; g.computeBoundingBox(); return -g.boundingBox.min.y * 1.15; },
    itemPose(e) { // deitado conforme a inclinação do chão
      if (!e.qn) { const y = e.y + 0.4, r = 0.25, a = this.floorY(e.x + r, e.z, y) - this.floorY(e.x - r, e.z, y), b = this.floorY(e.x, e.z + r, y) - this.floorY(e.x, e.z - r, y); N.set(Math.abs(a) > 0.5 ? 0 : -a, 2 * r, Math.abs(b) > 0.5 ? 0 : -b).normalize(); e.qn = new THREE.Quaternion().setFromUnitVectors(UP, N).multiply(QY.setFromAxisAngle(UP, e.gy)); } return e.qn;
    },
    xdraw(o, put, F) {
      const cs = [...this.hs, ...this.cabs]; xdraw.call(this, o, (m, k) => {
        put(m, k); if (!/^chesto\d$/.test(k)) return; const x = o.position.x, y = o.position.y, z = o.position.z, n = k.slice(6), h = cs.find(h => h.bx && Math.abs(h.bx[1] !== undefined && h.bx.length === 2 ? h.bx[0] - x : 9) < 0.1 && Math.abs(h.bx[1] - z) < 0.1), t = h && h.tab !== undefined ? clamp((this.t - h.tab) / 0.5, 0, 1) : 1, a = 1.95 * kf(t, MOLA), r = o.rotation.y, od = o.rotation.order;
        o.position.set(x - Math.sin(r) * 0.31, y + 0.505, z - Math.cos(r) * 0.31); o.rotation.set(-a, r, 0, 'YXZ'); put(this.misc['tampa' + n], 'tampa' + n); o.rotation.set(0, r, 0, od); o.position.set(x, y, z);
      }, F);
      const P = this.saqP, p = this.p; let n = 0; if (!this.demo) { const L = this.items.filter(e => !(e.w > 0) && Math.hypot(e.x - p.x, e.z - p.z) < 70); if (L.length > MAXP) L.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z));
        for (const e of L) {
          let g = this.saqG[chaveI(e.it)]; if (!g || n >= MAXP) continue; const UU = this.chaoU && this.chaoU(e.it); if (UU && UU[0]) g = UU[0]; if (e.gy === undefined) e.gy = Math.random() * 6.283; const q = P[n++]; q.geometry = g; q.material = UU ? UU[1] : M.armaC; q.visible = true; let s = 1, y = e.y + 0.012; const v = (e.t0 || 0) < 0.2 && e.gt ? 0.4 + (e.t0 || 0) * 3 : 1; s = e.im ? Math.max(1 - e.im * 1.3, 0.35) : v;
          if (e.ok) Q.copy(this.itemPose(e)); else { const w = e.qk || !e.gt && Math.abs(e.vy) < 0.5 ? 0 : Math.min((e.t0 || 0) / 0.62, 1), k = e.gt && !e.im ? 6.283 * w : 0; Q.setFromAxisAngle(UP, e.gy).multiply(QT.setFromEuler(E.set(k, 0, Math.sin(k) * 0.35))); if (k) y += g.boundingBox.max.y * 0.5 * Math.sin(w * Math.PI); }
          q.matrix.compose(N.set(e.x, y, e.z), Q, V3(s, s, s)); q.matrixWorld.copy(q.matrix);
          const r = e.it.k === 'gun' && e.it.m && e.it.m.rar || 0; if (e.ok && (e.it.k === 'gun' || e.it.k === 'mod' || e.it.k === 'slow')) { o.rotation.set(0, 0, 0, 'XYZ'); if (r) { o.scale.set(0.5, 0.35, 0.5); o.position.set(e.x, e.y + 0.012, e.z); put(this.misc['rar' + r], 'rar' + r); } o.position.set(e.x, e.y + 0.04, e.z); o.scale.set(1, 0.75 + r * 0.25, 1); if (!r) put(this.misc.luzit, 'luzit'); o.scale.setScalar(1); }
        } }
      for (; n < MAXP; n++) P[n].visible = false;
    },
  });
}