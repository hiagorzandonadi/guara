// Visual do mundo: capim, flores, chuva, neve, raio, neblina, sangue, furos de bala, cápsulas e lanterna.
ACTS[1][1].push(['KeyL', 'Lanterna']); KDEF.push('KeyL');
// junta malhas prontas sem perder a cor de cada uma
const joinG = (...L) => {
  const o = new THREE.BufferGeometry();
  for (const [k, s] of [['position', 3], ['normal', 3], ['col', 3], ['wing', 1]]) { const n = L.reduce((a, g) => a + g.attributes.position.count, 0) * s, f = new Float32Array(n); let i = 0; for (const g of L) { const A = g.attributes[k]; if (A) f.set(A.array.subarray(0, g.attributes.position.count * s), i); i += g.attributes.position.count * s; } o.setAttribute(k, new THREE.BufferAttribute(f, s)); } return o;
};
{ // sons: chuva contínua, trovão, cápsula, coração, bichos
  Snd.chuva = function (v) {
    const c = this.ctx; if (!c || c.state !== 'running') return;
    if (!this.rn) { if (!v) return; const s = c.createBufferSource(), a = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; s.loop = true; a.type = 'lowpass'; a.frequency.value = 2600; g.gain.value = 0; s.connect(a); a.connect(g); g.connect(this.out); s.start(); this.rn = g; }
    this.rn.gain.setTargetAtTime(v, c.currentTime, 0.4);
  };
  const play = Snd.play; Snd.play = function (k, n = 0) {
    if (!/^(trovao|capsula|coracao|grilo|passaro|gota)$/.test(k)) return play.call(this, k, n); if (!this.ctx || this.ctx.state !== 'running') return; const t = this.ctx.currentTime, o = this.out;
    if (k === 'trovao') { this.hiss(t, 0.25, 0.5 * n, 1400, 'lowpass', o); this.hiss(t + 0.05, 3.2, 0.95 * n, 190, 'lowpass', o); this.hiss(t + 0.7, 2.4, 0.6 * n, 120, 'lowpass', o); this.tone(58, t, 1.6, 0.4 * n, 'sine', 26, o); }
    if (k === 'capsula') { const f = 3600 + Math.random() * 1700; this.tone(f, t, 0.09, 0.045, 'sine', f * 0.98, o); this.tone(f * 1.51, t + 0.05, 0.05, 0.02, 'sine', f * 1.5, o); }
    if (k === 'coracao') { this.tone(62, t, 0.13, 0.55, 'sine', 40, o); this.tone(55, t + 0.2, 0.15, 0.4, 'sine', 36, o); }
    if (k === 'grilo') for (let i = 0; i < 4; i++) this.tone(4200 + n * 500, t + i * 0.055, 0.035, 0.016, 'square', 4300 + n * 500, o);
    if (k === 'passaro') { const f = 1900 + Math.random() * 1500; for (let i = 0; i < 3; i++) this.tone(f * (1 + i * 0.12), t + i * 0.12, 0.09, 0.035, 'sine', f * (1.35 - i * 0.1), o); }
  };
}
{
  const TUFT = (cols, n, h, w, spread, flower) => { // moita: lâminas curvas em volta de um centro
    const R = mulberry(n * 97 + h * 1000 | 0), P = []; for (let i = 0; i < n; i++) {
      const a = R() * 6.283, r = Math.sqrt(R()) * spread, x = Math.cos(a) * r, z = Math.sin(a) * r, b = R() * 6.283, H = h * (0.6 + R() * 0.6), k = H * (0.25 + R() * 0.45), c = Math.cos(b), s = Math.sin(b), W = w * (0.7 + R() * 0.6), px = -s * W, pz = c * W, m = [x + c * k * 0.3, H * 0.55, z + s * k * 0.3], t = [x + c * k, H, z + s * k];
      const g = tri([[x - px, 0, z - pz], [x + px, 0, z + pz], [m[0] + px * 0.7, m[1], m[2] + pz * 0.7], [x - px, 0, z - pz], [m[0] + px * 0.7, m[1], m[2] + pz * 0.7], [m[0] - px * 0.7, m[1], m[2] - pz * 0.7], [m[0] - px * 0.7, m[1], m[2] - pz * 0.7], [m[0] + px * 0.7, m[1], m[2] + pz * 0.7], t]); P.push(part(g, cols[R() * cols.length | 0], {}, v => -v[1] * 0.8));
      if (flower && i % 4 === 0) P.push(part(Sph(0.045, 6, 4), flower[R() * flower.length | 0], { p: [t[0], H + 0.02, t[2]], s: [1, 0.55, 1] }, () => -H * 0.8));
    }
    const G = merge(P), N = G.attributes.normal; for (let i = 0; i < N.count; i++) N.setXYZ(i, N.getX(i) * 0.25, 1, N.getZ(i) * 0.25); return G;
  };
  const SP = 1.35, RG = 37, xinit = Z.xinit, xreset = Z.xreset, xstep = Z.xstep, xdraw = Z.xdraw, xbind = Z.xbind, stop = Z.stop, shoot = Z.shoot, bullet = Z.bullet, ray = Z.ray, hurt = Z.hurt, spawn = Z.spawn, cards = Z.cards, draw = Z.draw, si = Sh.init, sh = setHour;
  Sh.init = function () { si.call(this); for (const m of Z.capim) m.layers.set(0); Z.gota.layers.set(0); for (const k of ['brass', 'bolt', 'furo', 'poca']) Z.misc[k].layers.set(0); };
  // o céu acompanha a chuva e a lua de sangue
  setHour = function (t) {
    sh(t); if (!Z.on) return; const w = U.uWet.value * 0.62, l = Z.lua || 0; if (w > 0.01) for (const k of KEYS) { const c = U[k].value, g = (c.x + c.y + c.z) / 3 * (k === 'cSun' ? 0.45 : 0.74); c.lerp(V3(g * 0.93, g, g * 1.06), k === 'cSand' || k === 'cShade' ? w * 0.55 : w); }
    if (l > 0.01) { U.cTop.value.lerp(V3(0.13, 0.012, 0.02), l); U.cHor.value.lerp(V3(0.36, 0.06, 0.05), l); U.cSun.value.lerp(V3(1, 0.42, 0.34), l * 0.8); U.cSand.value.lerp(V3(0.62, 0.36, 0.34), l * 0.7); }
  };
  Object.assign(Z, {
    capim: [], brass: [], poc: [], fur: [], clim: 0, lan: null,
    xinit(im) {
      const G = ['#4c7a2e', '#5d8f38', '#3f6a29', '#76a348'], S = ['#b79a55', '#a2864a', '#c9b06c', '#8f8a4a'];
      this.capim = [im(TUFT(G, 27, 0.5, 0.021, 0.68), 2600), im(TUFT(S, 22, 0.44, 0.019, 0.58), 2000), im(TUFT(G, 16, 0.42, 0.028, 0.5, ['#f2c14e', '#e8604c', '#f6efe0', '#a06bd0']), 420), im(TUFT(['#6d8f3a', '#8a9a4c', '#4f7a34'], 10, 1.25, 0.022, 0.4), 420)];
      this.misc.brass = im(merge([part(Cyl(0.011, 0.012, 0.055, 7), '#d9a441', { r: [1.5708, 0, 0] })]), 46);
      const z = []; { let a = [0, 0, 0]; const R = mulberry(9); for (let i = 1; i < 13; i++) { const b = [(R() - 0.5) * 26, 0, (R() - 0.5) * 26]; b[1] = i * 13; const A = V3(...a), B = V3(...b), d = B.clone().sub(A), q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.clone().normalize())); z.push(glowPart(Cyl(0.35, 0.35, d.length(), 5), GLOW(4, 4.4, 5.2), { p: A.add(B).multiplyScalar(0.5).toArray(), r: [q.x, q.y, q.z] })); a = b; } }
      this.misc.bolt = im(merge(z), 1);
      const pl = new THREE.PlaneGeometry(2, 2).rotateX(-1.5708); this.misc.poca = im(pl, 70, M.blood); this.misc.furo = im(pl.clone(), 60, M.hole); this.misc.poca.renderOrder = this.misc.furo.renderOrder = 2;
      const n = 1500, P = new Float32Array(n * 12), C = new Float32Array(n * 8), I = []; for (let i = 0; i < n; i++) { const a = [Math.random(), Math.random(), Math.random()]; for (let j = 0; j < 4; j++) { P.set(a, i * 12 + j * 3); C.set([j & 1 ? 1 : -1, j & 2 ? 1 : -1], i * 8 + j * 2); } const v = i * 4; I.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); }
      const g = new THREE.BufferGeometry(); g.setIndex(I); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('c', new THREE.BufferAttribute(C, 2)); this.gota = new THREE.Mesh(g, M.rain); this.gota.frustumCulled = false; this.gota.visible = false; this.gota.renderOrder = 6; scene.add(this.gota);
      xinit.call(this, im);
    },
    xreset() { this.brass = []; this.poc = []; this.fur = []; this.gk = ''; this.gc = new Map(); this.rai = null; this.tro = 0; this.lan = null; this.lua = 0; this.wet = this.snw = 0; this.bch = 3; this.cor = 0; U.uWet.value = U.uTor.value = U.uBolt.value = U.uMist.value = 0; xreset.call(this); },
    stop() { stop.call(this); for (const m of this.capim) m.visible = false; if (this.gota) this.gota.visible = false; U.uWet.value = U.uTor.value = U.uBolt.value = U.uMist.value = 0; U.uFog.value = 1; Snd.chuva(0); const f = post.fin.uniforms; f.blood.value = f.low.value = 0; this.lua = 0; },

    // ---------- capim: grade fixa no mundo, refeita quando você anda ----------
    grama() {
      if (!GR.tem('mat')) { if (this.gk !== 'x') { this.gk = 'x'; for (const m of this.capim) m.visible = false; } return; }
      const p = this.p, ci = Math.round(p.x / SP), cj = Math.round(p.z / SP), key = (ci >> 1) + ',' + (cj >> 1); if (key === this.gk) return; this.gk = key; const n = [0, 0, 0, 0], N = Math.ceil(RG / SP), o = this.go || (this.go = new THREE.Object3D()), C = this.gc, lite = this.touch ? 0.62 : 1; if (C.size > 24000) C.clear();
      for (let j = -N; j <= N; j++) for (let i = -N; i <= N; i++) {
        if (i * i + j * j > N * N) continue; const a = ci + i, b = cj + j, id = a * 65536 + b; let e = C.get(id);
        if (e === undefined) {
          e = null; const q = mulberry(Math.imul(a, 73856093) ^ Math.imul(b, 19349663)), r = q(), x = (a + q() * 0.9 - 0.45) * SP, z = (b + q() * 0.9 - 0.45) * SP, h = Terrain.h(-z, x);
          if (h > 0.12) { const [g, c, s] = Terrain.bw(-z, x), m = Terrain.n2(x / 17 + 31, -z / 17), near = 1 - sstep(0.5, 2.2, h), den = g * 0.92 + (1 - g) * (0.12 + near * 0.6 + sstep(0.42, 0.66, m) * 0.8) * (1 - c * 0.93) * (1 - s * 0.97); if (r < den * lite) { const u = q(), k = near > 0.45 && g < 0.5 && u < 0.45 ? 3 : g > 0.4 || near > 0.3 ? (u > 0.88 ? 2 : 0) : u > 0.95 ? 2 : 1; e = [k, x, this.g(x, z), z, q() * 6.28, (0.75 + q() * 0.75) * (1 - Math.max(c, s) * 0.5)]; } }
          C.set(id, e);
        }
        if (!e) continue; const m = this.capim[e[0]]; if (n[e[0]] >= m.instanceMatrix.count) continue; const l = Math.hypot(e[1] - p.x, e[3] - p.z), f = 1 - sstep(RG - 11, RG - 1, l); if (f < 0.05 || this.demo && CAPA.limpo(e[1], e[3]) || this.hs.length && this.hin(e[1], e[3])) continue;
        o.position.set(e[1], e[2] - 0.03, e[3]); o.rotation.set(0, e[4], 0); o.scale.set(e[5], e[5] * f, e[5]); o.updateMatrix(); m.setMatrixAt(n[e[0]]++, o.matrix);
      }
      this.capim.forEach((m, i) => { m.count = n[i]; m.visible = n[i] > 0; m.instanceMatrix.needsUpdate = true; });
    },

    // ---------- tempo: chuva, neve, raio, neblina, lua de sangue ----------
    tempo(dt) {
      const p = this.p, k = r => 1 - Math.exp(-r * dt), seg = Math.floor(this.t / 70), r = this.fclima !== undefined ? this.fclima : this.demo || this.t < 50 ? 0 : Terrain.h1(9001 + seg), w = Terrain.bw(-p.z, p.x), cold = w[2] > 0.5, on = r > (cold ? 0.45 : 0.64) ? 1 : 0;
      this.wet += ((on && !cold ? 1 : 0) - this.wet) * k(0.16); this.snw += ((on && cold ? 1 : 0) - this.snw) * k(0.3); if (on && !this.chv && !this.demo) toast(cold ? 'Começou a nevar' : 'Começou a chover', 0, ''); this.chv = on;
      U.uWet.value = this.wet; const amt = Math.max(this.wet, this.snw), S = M.rain.uniforms; S.uR.value = cold ? this.snw : this.wet * 0.95; S.uS.value = cold ? 1 : 0; const o = this.hs.length && this.hin(p.x, p.z), cb = !o && this.cabs.length && this.cabAt(p); let rf = null; if (o && p.y < o.y + 2.7) rf = [o.x, o.z, 3.3]; else if (cb) rf = [cb.x, cb.z, 3]; else for (const b of this.builds) if (fam(b.k) === 'floor' && b.y > p.y + 1.6 && Math.hypot(b.x - p.x, b.z - p.z) < 1.9) rf = [b.x, b.z, 1.7]; this.abr = !!rf; S.uRoof.value.set(rf ? rf[0] : 0, rf ? rf[1] : 0, rf ? rf[2] : 0, rf ? 1 : 0);
      this.gota.visible = amt > 0.03; Snd.chuva(this.demo || mode !== 'zplay' ? 0 : this.wet * (rf ? 0.1 : 0.2)); if (this.wet > 0.3 && !this.demo) for (let i = 0; i < 2; i++) { const a = Math.random() * 6.283, l = 2 + Math.random() * 11, x = p.x + Math.sin(a) * l, z = p.z + Math.cos(a) * l; if (rf && Math.hypot(x - rf[0], z - rf[1]) < rf[2]) continue; puff(x, Math.max(this.g(x, z), 0) + 0.05, z, rnd(0.5), 0.8 + Math.random() * 0.7, rnd(0.5), 0.05, 0.22, 1, 9, 0.6); }
      // tempestade forte: raio e trovão
      if (r > 0.82 && this.wet > 0.6 && Math.random() < dt * 0.13) this.raio(); U.uBolt.value *= Math.exp(-7 * dt); if (this.rai) { this.rai.l -= dt; if (this.rai.l > 0.1 && Math.random() < dt * 12) U.uBolt.value = 0.8; if (this.rai.l <= 0) this.rai = null; } if (this.tro > 0) { this.tro -= dt; if (this.tro <= 0) { Snd.play('trovao', this.trovV); shake = Math.max(shake, 0.12); } }
      const H = ((this.hour % 5) + 5) % 5, man = this.demo ? 0 : H > 4.2 || H < 0.62 ? 1 : H > 2.6 && H < 3.6 ? 0.45 : 0; U.uMist.value += (man * (0.34 + w[0] * 0.25) * (1 - this.wet * 0.5) - U.uMist.value) * k(0.35); U.uFog.value += (1 + this.wet * 0.75 + this.snw * 1.5 - U.uFog.value) * k(0.3);
      const L = !this.demo && !this.prep && this.lsang() ? 1 : 0; this.lua += (L - this.lua) * k(0.6); const f = post.fin.uniforms; f.blood.value = this.lua * 0.75; const lo = this.demo || mode !== 'zplay' ? 0 : clamp(1 - p.hp / 34, 0, 1); f.low.value += (lo - f.low.value) * k(4); if (lo > 0.05 && (this.cor -= dt) < 0) { this.cor = 1.05 - lo * 0.4; Snd.play('coracao'); }
      // bichos: vaga-lume e grilo de noite, passarinho e folha caindo de dia
      if (this.demo || mode !== 'zplay') return; const nt = U.uNight.value; if (nt > 0.6 && !on && w[1] < 0.5 && !cold && Math.random() < dt * 9) { const a = Math.random() * 6.283, l = 4 + Math.random() * 15, x = p.x + Math.sin(a) * l, z = p.z + Math.cos(a) * l; puff(x, this.g(x, z) + 0.4 + Math.random() * 1.6, z, rnd(0.8), 0.15, rnd(0.8), 0.13, 2.6, 7, -0.02, 0.9); }
      if (w[0] > 0.5 && nt < 0.6 && Math.random() < dt * 2.5) { const a = Math.random() * 6.283, l = 3 + Math.random() * 12; this.bit('leaf', p.x + Math.sin(a) * l, p.y + 5 + Math.random() * 4, p.z + Math.cos(a) * l, rnd(1), 0, rnd(1), 7); } if ((this.bch -= dt) < 0) { this.bch = 1.2 + Math.random() * 4; if (!on && w[1] < 0.5) Snd.play(nt > 0.5 ? 'grilo' : 'passaro', Math.random()); }
    },
    lsang(w = this.wave) { return w % 3 === 0; },
    raio() { const p = this.p, a = p.yaw + Math.PI + rnd(2.2), l = 130 + Math.random() * 130; this.rai = { x: p.x + Math.sin(a) * l, z: p.z + Math.cos(a) * l, l: 0.24, r: Math.random() * 6 }; U.uBolt.value = 1; this.tro = l / 260; this.trovV = clamp(1.25 - l / 300, 0.3, 0.9); },
    spawn(k) { spawn.call(this, k); if (!this.demo && this.lsang() && !this.prep) { const q = this.zs[this.zs.length - 1]; if (q) q.sp *= 1.18; } },
    cards() { if (!this.demo && this.lsang()) { this.p.wood += 60; this.p.metal += 60; save.feathers += 40; toast('Venceu a lua de sangue: +60 de madeira e sucata', 0, 'big'); } cards.call(this); },

    // ---------- marcas: sangue, furos, cápsulas ----------
    mancha(x, y, z, s, grow) { if (y < 0.05) return; const e = 0.4, n = V3(this.g(x - e, z) - this.g(x + e, z), 2 * e, this.g(x, z - e) - this.g(x, z + e)).normalize(); this.poc.push({ x, y: y + 0.025, z, s: grow ? 0.1 : s, m: s, n, a: Math.random() * 6.28, l: 55 }); if (this.poc.length > 70) this.poc.shift(); },
    hurt(q, dmg, head, dx, dz, quiet) {
      const was = q.dead; hurt.call(this, q, dmg, head, dx, dz, quiet); if (was) return; const l = Math.hypot(dx, dz) || 1, r = 0.4 + Math.random() * 1.5, x = q.x + dx / l * r + rnd(0.7), z = q.z + dz / l * r + rnd(0.7), F = (a, b) => Math.max(this.g(a, b), this.hfl(a, b, q.y + 0.5));
      if (q.dead) this.mancha(q.x + rnd(0.3), F(q.x, q.z), q.z + rnd(0.3), (0.75 + Math.random() * 0.45) * Math.min(q.s, 2.2), 1); else if (this.t - (q.bt || 0) > 0.12) { q.bt = this.t; this.mancha(x, F(x, z), z, 0.16 + Math.random() * 0.3); }
    },
    ray(...a) { const r = ray.apply(this, a); this.lr = { a, r }; return r; },
    furo(x, y, z, n, s = 0.075) { this.fur.push({ x: x + n.x * 0.012, y: y + n.y * 0.012, z: z + n.z * 0.012, n, s, l: 40 }); if (this.fur.length > 60) this.fur.shift(); },
    bullet(G, i) {
      const any = bullet.call(this, G, i), L = this.lr; if (this.demo || any || !L || L.r.end > 110 || G.rocket) return any; const [ox, oy, oz, dx, dy, dz] = L.a, at = t => [ox + dx * t, oy + dy * t, oz + dz * t]; let t = L.r.end; const ob = L.r.ob;
      if (ob) { const T = ob.e.t; if (!WOODY[T]) return any; const R = TRUNK[T] * ob.e.s, f = dx * dx + dz * dz || 1e-6, u = ((ob.x - ox) * dx + (ob.z - oz) * dz) / f, m = Math.hypot(ox + dx * u - ob.x, oz + dz * u - ob.z); if (m > R * 0.95) return any; t = u - Math.sqrt((R * R - m * m) / f); const [x, y, z] = at(t); this.furo(x, y, z, V3(x - ob.x, 0, z - ob.z).normalize(), 0.085); for (let j = 0; j < 4; j++) this.bit('chip', x, y, z, -dx * 3 + rnd(3), 1 + Math.random() * 2, -dz * 3 + rnd(3), 0.9); return any; }
      let [x, y, z] = at(t); if (y < this.g(x, z) + 0.02) { let a = Math.max(t - 1.6, 0), b = t; for (let j = 0; j < 7; j++) { const m = (a + b) / 2, q = at(m); if (q[1] < this.g(q[0], q[2])) b = m; else a = m; } [x, y, z] = at(b); if (y > 0.1) { const e = 0.3; this.furo(x, this.g(x, z), z, V3(this.g(x - e, z) - this.g(x + e, z), 2 * e, this.g(x, z - e) - this.g(x, z + e)).normalize(), 0.09); } return any; }
      for (const o of this.hs) { if (Math.hypot(o.x - x, o.z - z) > 5) continue; const [a, b] = this.loc(o, x, z), h = y - o.y, c = [[Math.abs(Math.abs(b) - HD), 0, Math.sign(b)], [Math.abs(Math.abs(a) - HW), Math.sign(a), 0]].sort((p, q) => p[0] - q[0])[0]; if (c[0] > 0.06 || h < 0.1 || h > 3.4) continue; let [nx, nz] = [this.wor(o, c[1], c[2])[0] - o.x, this.wor(o, c[1], c[2])[1] - o.z]; const s = nx * dx + nz * dz > 0 ? -1 : 1; this.furo(x + nx * s * 0.07, y, z + nz * s * 0.07, V3(nx * s, 0, nz * s)); return any; } return any;
    },
    shoot() {
      const G = this.G, a = this.p.ammo; shoot.call(this); if (this.demo || G.melee || G.rocket || G.fogo || G.flecha || this.p.ammo === a && this.p.fury <= 0) return; const p = this.p, c = Math.cos(p.yaw), s = Math.sin(p.yaw), e = V3(0.03, 0.04, G.ez || 0).applyMatrix4(this.gun.matrixWorld);
      this.brass.push({ x: e.x, y: e.y, z: e.z, vx: c * (1.9 + rnd(0.7)) + p.vx, vy: 1.9 + Math.random() * 0.8, vz: -s * (1.9 + rnd(0.7)) + p.vz, r: Math.random() * 6, w: 14 + Math.random() * 14, l: 9, n: 0, s: G.pel ? 1.9 : G.zoom ? 1.7 : 1 }); if (this.brass.length > 46) this.brass.shift();
    },
    xstep(dt) {
      xstep.call(this, dt); this.tempo(dt); for (const b of this.brass) { b.l -= dt; if (b.n > 3) continue; b.vy -= 13 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.r += b.w * dt; const g = this.floorY(b.x, b.z, b.y + 0.4) + 0.015; if (b.y < g) { b.y = g; if (!b.n && Math.random() < 0.6) Snd.play('capsula'); b.n++; b.vy = b.n > 3 ? 0 : -b.vy * 0.38; b.vx *= 0.45; b.vz *= 0.45; b.w *= 0.5; } } this.brass = this.brass.filter(b => b.l > 0);
      for (const b of this.poc) { b.l -= dt; b.s += (b.m - b.s) * (1 - Math.exp(-1.6 * dt)); } this.poc = this.poc.filter(b => b.l > 0); for (const b of this.fur) b.l -= dt; this.fur = this.fur.filter(b => b.l > 0);
    },

    // ---------- lanterna e faróis ----------
    luz() { this.lan = !this.lanOn(); Snd.play('ui'); toast(this.lan ? 'Lanterna ligada' : 'Lanterna desligada', 0, ''); },
    lanOn() { return this.lan === null ? U.uNight.value > 0.45 : this.lan; },
    xdraw(o, put, F) {
      xdraw.call(this, o, put, F); this.grama(); const Q = this.vq || (this.vq = new THREE.Quaternion()), up = V3(0, 1, 0), sp = new THREE.Quaternion();
      for (const [L, k] of [[this.poc, 'poca'], [this.fur, 'furo']]) for (const b of L) { o.position.set(b.x, b.y, b.z); o.quaternion.copy(Q.setFromUnitVectors(up, b.n)); if (b.a) o.quaternion.multiply(sp.setFromAxisAngle(up, b.a)); o.scale.setScalar(b.s * Math.min(b.l * 0.4, 1)); put(this.misc[k], k); }
      for (const b of this.brass) { o.position.set(b.x, b.y, b.z); o.rotation.set(b.n > 3 ? 0 : b.r, b.r * 0.6, 0); o.scale.setScalar(b.s * Math.min(b.l, 1)); put(this.misc.brass, 'brass'); }
      if (this.rai) { const r = this.rai; o.position.set(r.x, Math.max(this.g(r.x, r.z), 0), r.z); o.rotation.set(0, r.r, 0); o.scale.setScalar(1); put(this.misc.bolt, 'bolt'); } o.scale.setScalar(1); o.rotation.set(0, 0, 0);
      const p = this.p, on = !this.demo && mode[0] === 'z' && this.lanOn(), c = this.car; this.torv = lerp(this.torv || 0, on ? (c ? 2.2 : 1.35) : 0, 0.2); U.uTor.value = this.torv; if (c) { const s = Math.sin(c.yaw), q = Math.cos(c.yaw); U.uDir.value.set(-s, -0.06, -q).normalize(); U.uTP.value.set(c.x - s * 1.6, c.y + 0.9, c.z - q * 1.6); } else { cam.getWorldDirection(U.uDir.value); U.uTP.value.copy(cam.position).add(V3(Math.cos(p.yaw) * 0.18, -0.12, -Math.sin(p.yaw) * 0.18)); }
    },
    xbind() { xbind.call(this); addEventListener('keydown', e => { if (e.code === 'KeyL' && this.on && !this.demo && mode === 'zplay' && !e.repeat) this.luz(); }); },
  });
}
