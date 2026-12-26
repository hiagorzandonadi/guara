// Lobo-guará: aparece solto pelo mundo; com a fruta-do-lobo (item raro) ele vira seu companheiro.
const WOLF = {
  body() {
    const R = '#a8522a', M = '#1d1614', p = [part(Sph(0.24, 14, 10), R, { p: [0, 1.02, -0.28], s: [0.85, 1.05, 1.15] }), part(Sph(0.22, 14, 10), R, { p: [0, 1, 0.3], s: [0.85, 1, 1.2] }), part(Cyl(0.19, 0.21, 0.62, 12), R, { p: [0, 1.01, 0.02], r: [1.5708, 0, 0], s: [0.88, 1, 1] })];
    p.push(log([0, 1.1, -0.4], [0, 1.42, -0.62], 0.13, R), part(Box(0.09, 0.1, 0.5), M, { p: [0, 1.26, -0.3], r: [0.45, 0, 0] }), log([0, 1.24, -0.6], [0, 1.1, -0.52], 0.1, '#e9ddcb')); return merge(p);
  },
  head() {
    const R = '#b25a2e', p = [part(Sph(0.135, 14, 10), R, { p: [0, 0, 0], s: [0.95, 0.95, 1.15] }), part(Cyl(0.045, 0.085, 0.27, 10), R, { p: [0, -0.035, -0.22], r: [-1.5708, 0, 0] }), part(Cyl(0.04, 0.05, 0.09, 10), '#1d1614', { p: [0, -0.035, -0.35], r: [-1.5708, 0, 0] }), part(Box(0.07, 0.03, 0.22), '#e9ddcb', { p: [0, -0.085, -0.2] })];
    for (const s of [1, -1]) p.push(part(new THREE.ConeGeometry(0.085, 0.3, 9), R, { p: [s * 0.1, 0.2, 0.04], r: [0.05, 0, -s * 0.28], s: [1, 1, 0.45] }), part(new THREE.ConeGeometry(0.05, 0.21, 9), '#e9ddcb', { p: [s * 0.1, 0.18, 0.005], r: [0.05, 0, -s * 0.28], s: [1, 1, 0.4] }), part(Sph(0.022, 8, 6), '#120c08', { p: [s * 0.075, 0.03, -0.125] })); return merge(p);
  },
  leg() { return merge([log([0, 0.05, 0], [0, -0.3, 0.03], 0.075, '#a8522a'), log([0, -0.28, 0.03], [0, -0.85, 0], 0.042, '#1d1614'), part(Box(0.075, 0.05, 0.13), '#1d1614', { p: [0, -0.86, -0.03] })]); },
  tail() { return merge([log([0, 0, 0], [0, -0.2, 0.2], 0.065, '#a8522a'), log([0, -0.18, 0.18], [0, -0.42, 0.3], 0.08, '#efe6d8')]); },
};
KEEP.push('fruit', 'pet');

{
  const xinit = Z.xinit, xreset = Z.xreset, xstep = Z.xstep, xdraw = Z.xdraw, near = Z.near, use = Z.use, openChest = Z.openChest, ev = Z.ev, hud = Z.hud, PMAX = 900;
  Object.assign(Z, {
    wolves: [], dog: null,
    xinit(im) { xinit.call(this, im); for (const k in WOLF) this.misc['w' + k] = im(WOLF[k](), k === 'leg' ? 24 : 6); },
    xreset() { this.dog = null; this.wolves = []; xreset.call(this); this.p.fruit = this.p.fruit || 0; this.p.pet = this.p.pet || 0; if (this.p.pet > 0) this.dog = this.pup(this.p.x + 3, this.p.z + 3); },
    pup(x, z) { return { x, z, y: this.g(x, z), yaw: 0, ph: 0, v: 0, cd: 2, at: 0, a: Math.random() * 6, tq: 0 }; },
    fruit(c) { if (this.demo || Math.random() > c) return; this.p.fruit++; toast('Item raro: fruta-do-lobo', 0, 'big'); toast('Dê a um lobo-guará para domesticar', 0, 'good'); Snd.play('fly'); },
    openChest(...a) { const r = openChest.apply(this, a); this.fruit(0.08); return r; },
    ev(k, ...a) { const r = ev.call(this, k, ...a); if (k === 'drop') this.fruit(0.25); if (k === 'boss') this.fruit(0.5); return r; },
    wild1() { let b = null, m = 3.4; for (const w of this.wolves) { const l = Math.hypot(w.x - this.p.x, w.z - this.p.z); if (l < m) { m = l; b = w; } } return b; },
    near() { const n = near.call(this); if (n || this.car || this.fly || this.p.pet > 0 || !this.wild1()) return n; return this.p.fruit > 0 ? { k: 'wolf', b: 'Lobo', t: 'dar a fruta ao lobo-guará' } : { k: 'nowolf', b: 'Lobo', t: 'domesticar (precisa da fruta-do-lobo)' }; },
    use(...a) {
      const n = this.near(); if (!n || (n.k !== 'wolf' && n.k !== 'nowolf')) return use.apply(this, a); if (n.k === 'nowolf') return toast('Falta a fruta-do-lobo: procure em baús e airdrops', 0, 'bad');
      const w = this.wild1(); this.wolves = this.wolves.filter(q => q !== w); this.p.fruit--; this.p.pet = PMAX; this.dog = w; w.cd = 2; w.q = null; toast('O lobo-guará é seu', 0, 'big'); Snd.play('fly'); for (let i = 0; i < 14; i++) puff(w.x + rnd(1), w.y + 1, w.z + rnd(1), rnd(3), 2 + Math.random() * 3, rnd(3), 0.25, 0.9, 3, 4, 1); this.keep();
    },
    pace(w, x, z, sp, dt) {
      const a = x - w.x, b = z - w.z, l = Math.hypot(a, b) || 1, t = Math.min(sp, l * 4); w.v += (t - w.v) * (1 - Math.exp(-6 * dt)); if (l > 0.3) { let d = Math.atan2(-a, -b) - w.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); w.yaw += d * (1 - Math.exp(-9 * dt)); w.x += a / l * w.v * dt; w.z += b / l * w.v * dt; }
      for (const o of this.obs) { if (o.home) continue; const e = w.x - o.x, f = w.z - o.z, m = Math.hypot(e, f), r = o.r + 0.35; if (m < r && m > 0) { w.x = o.x + e / m * r; w.z = o.z + f / m * r; } } this.hwalls(w, 0.4); const g = this.floorY(w.x, w.z, w.y + 0.6); w.y = g > w.y ? g : Math.max(g, w.y - 12 * dt); w.ph += w.v * dt * 2.3; return l;
    },
    xstep(dt) {
      xstep.call(this, dt); if (this.demo) return; const p = this.p;
      if (!this.guest) for (const q of this.zs) { // quem travar em algum canto reaparece mais perto
        const p = this.foe(q); if (q.dead || q.rise > 0 || q.k === 'boss') continue; q.sk = (q.sk || 0) + dt; if (q.sk < 5) continue; q.sk = 0; const l = Math.hypot(q.x - p.x, q.z - p.z), stuck = q.lx !== undefined && Math.hypot(q.x - q.lx, q.z - q.lz) < 1.5; q.lx = q.x; q.lz = q.z; if ((!stuck && l < 95) || l < 9 || this.builds.some(b => Math.hypot(b.x - q.x, b.z - q.z) < 4)) continue;
        for (let i = 0; i < 8; i++) { const a = Math.random() * 6.28, r = 26 + Math.random() * 10, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (this.g(x, z) < 0.1 || this.hin(x, z) || this.bx.some(b => Math.abs(b.x - x) < 9 && Math.abs(b.z - z) < 9)) continue; q.x = x; q.z = z; q.y = this.g(x, z); q.rise = 1; q.lx = undefined; break; }
      }
      this.wolves = this.wolves.filter(w => Math.hypot(w.x - p.x, w.z - p.z) < 150);
      if (this.wolves.length < 2 && (this.wT = (this.wT || 0) - dt) < 0) { this.wT = 12; const a = Math.random() * 6.28, r = 55 + Math.random() * 50, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (Terrain.bw(-z, x)[1] < 0.2 && this.g(x, z) > 0.4) this.wolves.push(this.pup(x, z)); }
      for (const w of this.wolves) { const l = Math.hypot(w.x - p.x, w.z - p.z); if (p.fruit > 0 && !p.pet && l < 30) { if (l > 2.6) this.pace(w, p.x, p.z, 5, dt); else { w.v = 0; w.yaw = Math.atan2(w.x - p.x, w.z - p.z); } continue; } w.tq -= dt; if (w.tq < 0) { w.tq = 3 + Math.random() * 4; const a = Math.random() * 6.28; w.tx = w.x + Math.sin(a) * 9; w.tz = w.z + Math.cos(a) * 9; } if (l < 5 && !p.duck) { w.tx = w.x + (w.x - p.x) * 2; w.tz = w.z + (w.z - p.z) * 2; w.tq = 1; this.pace(w, w.tx, w.tz, 7, dt); } else this.pace(w, w.tx, w.tz, 1.8, dt); }
      const w = this.dog; if (!w || p.pet <= 0) return; w.cd -= dt; w.at = Math.max(w.at - dt * 2.6, 0); const far = Math.hypot(w.x - p.x, w.z - p.z); if (far > 70) { w.x = p.x + Math.sin(p.yaw) * 5; w.z = p.z + Math.cos(p.yaw) * 5; w.y = this.g(w.x, w.z); w.q = null; }
      if (w.q && (w.q.dead || !this.zs.includes(w.q) || far > 32)) w.q = null; if (!w.q && w.cd <= 0) { let m = 18; for (const q of this.zs) { if (q.dead || q.rise > 0.3) continue; const l = Math.hypot(q.x - w.x, q.z - w.z); if (l < m) { m = l; w.q = q; } } if (!w.q) w.cd = 0.5; }
      if (w.q) { const q = w.q; if (this.pace(w, q.x, q.z, 13, dt) < 1.4 + q.s * 0.3) { w.at = 1; this.hurt(q, 70 + this.wave * 16, false, (q.x - w.x) * 2, (q.z - w.z) * 2, true); q.st = Math.max(q.st, 0.4); if (Math.hypot(w.x - p.x, w.z - p.z) < 25) Snd.play('hit'); w.q = null; w.cd = 2.2 + Math.random() * 2.2; } }
      else { const s = Math.sin(p.yaw), c = Math.cos(p.yaw); this.pace(w, p.x + c * 2.3 - s * 1.5, p.z - s * 2.3 - c * 1.5, far > 14 ? 24 : 10, dt); }
      w.hT = (w.hT || 0) - dt; if (w.hT < 0) { w.hT = 0.6; let n = 0; for (const q of this.zs) if (!q.dead && q.rise < 0.3 && Math.hypot(q.x - w.x, q.z - w.z) < 1.5) n += KIND[q.k].dmg * 0.6; if (n) { p.pet -= n; w.safe = 8; } } w.safe = (w.safe || 0) - dt; if (w.safe < 0) p.pet = Math.min(PMAX, p.pet + 12 * dt);
      if (p.pet <= 0) { p.pet = 0; this.dog = null; toast('Os zumbis mataram seu lobo-guará', 0, 'bad'); Snd.play('over'); for (let i = 0; i < 16; i++) puff(w.x, w.y + 0.8, w.z, rnd(4), 2 + Math.random() * 3, rnd(4), 0.4, 0.8); }
    },
    xdraw(o, put, F) {
      xdraw.call(this, o, put, F); const M = this.root, list = this.dog ? [...this.wolves, this.dog] : this.wolves;
      for (const w of list) {
        const s = Math.sin(w.ph * 1.7), run = clamp(w.v / 9, 0, 1), am = clamp(w.v / 3, 0, 1) * (0.35 + run * 0.45), lun = Math.sin(w.at * 3.14); o.position.set(w.x, w.y + Math.abs(s) * run * 0.12 + lun * 0.25, w.z); o.rotation.set(lun * 0.25 + s * run * 0.09, w.yaw, 0, 'YXZ'); o.scale.setScalar(1.12); o.updateMatrix(); M.copy(o.matrix); o.scale.setScalar(1); o.rotation.order = 'XYZ';
        o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); put(this.misc.wbody, 'wbody'); o.position.set(0, 1.48, -0.68); o.rotation.set(-lun * 0.5 + Math.sin(time * 1.3 + w.a) * 0.06, w.v < 1 ? Math.sin(time * 0.7 + w.a) * 0.5 : 0, 0); put(this.misc.whead, 'whead'); o.position.set(0, 1.08, 0.52); o.rotation.set(-run * 0.7, Math.sin(time * 5 + w.a) * 0.25, 0); put(this.misc.wtail, 'wtail');
        for (const [x, z, f] of [[0.13, -0.36, 0], [-0.13, -0.36, 3.14 - run * 2.4], [0.13, 0.38, 3.14], [-0.13, 0.38, run * 2.4]]) { o.position.set(x, 0.9, z); o.rotation.set(Math.sin(w.ph * 1.7 + f) * am, 0, 0); put(this.misc.wleg, 'wleg'); }
      } M.identity(); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0);
    },
    hud() { hud.call(this); const p = this.p; $('zpet').hidden = !(p.pet > 0 || p.fruit > 0); this.set('zpet', p.pet > 0 ? 'Lobo-guará ' + Math.ceil(p.pet / PMAX * 100) + '%' : 'Fruta-do-lobo ' + p.fruit); },
  });
}
