// Guará no online: dá para ver o amigo voando de longe, atirar no guará e derrubar quem está nele. Também mostra a asa, a prancha e a granada dos outros.
{
  const { ray, hurt, queima, perna, blast, xdraw, xinit, xreset, step } = Z, VIDA = 150, CORES = 12, num = v => typeof v === 'number' && isFinite(v) ? clamp(v, -1e5, 1e5) : 0, R1 = v => Math.round(v * 10) / 10;
  const penas = (x, y, z, n = 14) => { for (let i = 0; i < n; i++) puff(x + rnd(1.2), y + rnd(0.6), z + rnd(1.2), rnd(5), 0.5 + rnd(3), rnd(5), 0.16 + Math.random() * 0.12, 1.1, i % 3 ? 4 : 0, 5, 0.95); };
  const alvo = (b, x, y, z, P) => { const a = b.alv || (b.alv = { ave: 1, s: 1, k: 'ave', dead: 0, rise: 0, dono: b, P }); a.x = x; a.y = y; a.z = z; return a; };
  Object.assign(Z, {
    aves() { const L = []; for (const b of this.wild) if (b.x || b.z) L.push(alvo(b, b.x, b.y, b.z)); if (this.net && this.rd) for (const P of this.rd.pl.values()) if (P.on && P.guara) L.push(alvo(P, P.x, P.y + 2.98, P.z, P)); return L; },
    ray(...a) {
      const r = ray.apply(this, a); if (this.demo || !r || !this.wild) return r; const [x, y, z, dx, dy, dz] = a; let n = 0;
      for (const q of this.aves()) { const u = q.x - x, v = q.y - y, w = q.z - z, t = u * dx + v * dy + w * dz; if (t < 0.5 || t > r.end) continue; const d = u * u + v * v + w * w - t * t, m = 1.05 + t * 0.004; if (d < m * m && !r.hits.some(h => h.q === q)) { r.hits.push({ q, t, head: false }); n = 1; } }
      if (n) r.hits.sort((a, b) => a.t - b.t); return r;
    },
    hurt(q, dmg, ...a) { return q && q.ave ? this.feriuAve(q, dmg) : hurt.call(this, q, dmg, ...a); },
    queima(q, ...a) { if (!q || !q.ave) return queima.call(this, q, ...a); }, perna(q, ...a) { if (!q || !q.ave) return perna.call(this, q, ...a); },
    blast(x, y, z, r, dmg, k = 1) { blast.call(this, x, y, z, r, dmg, k); if (this.demo || this.mudo) return; for (const q of this.aves()) { const l = Math.hypot(q.x - x, q.y - y, q.z - z); if (l < r + 1) this.feriuAve(q, dmg * (1 - 0.6 * l / (r + 1))); } },
    feriuAve(q, dmg) {
      if (this.mudo) return; penas(q.x, q.y, q.z, 5); if (q.P) { const P = q.P; if (P.guara && this.rd) this.rd.dAve = Object.assign(this.rd.dAve || {}, { [P.slot]: ((this.rd.dAve || {})[P.slot] || 0) + dmg }); return; }
      const b = q.dono; b.vida = (b.vida === undefined ? VIDA : b.vida) - dmg; b.cx += rnd(1); if (b.vida > 0 || !this.wild.includes(b)) return; this.wild = this.wild.filter(w => w !== b); this.caiAve(b.x, b.y, b.z, b.ry || 0); this.aveM.push(60); toast('Guará abatido', 0, 'good');
      if (this.net && this.rd) this.RN.fx('W', R1(b.x), R1(b.y), R1(b.z), R1(b.ry || 0), b.id || 0);
    },
    caiAve(x, y, z, ry) { penas(x, y, z, 26); if (this.avesC.length > 5) this.avesC.shift(); this.avesC.push({ x, y, z, ry, rx: 0, rz: 0, vy: 1, vx: rnd(3), vz: rnd(3), t: 0, s: 1.7 }); const l = Math.hypot(x - this.p.x, z - this.p.z); if (l < 90) Snd.play('flip', clamp(1 - l / 90, 0.1, 1)); },
    // tiraram o guará de cima de mim: caio junto
    caiNave(n) { const b = this.fly, p = this.p; if (!b) return; this.fly = null; p.air = true; const s = Math.sin(p.yaw), c = Math.cos(p.yaw); this.caiAve(p.x - s, p.y + 3, p.z - c, p.yaw); this.RN.fx('W', R1(p.x - s), R1(p.y + 3), R1(p.z - c), R1(p.yaw), 0); this.aveM.push(60); toast(`${n || 'Alguém'} derrubou o seu guará`, 0, 'bad'); shake = 1; Snd.play('land'); },
    // avisos novos da sala
    fxX(q, f) {
      const t = f[1], n = f.slice(2);
      if (t === 'V') { if (n[0] === this.rd.slot && this.fly) { if (this.flyQ !== this.fly) { this.flyQ = this.fly; this.flyHp = VIDA; } this.flyHp -= clamp(num(n[1]), 0, 9000); penas(this.p.x, this.p.y + 3, this.p.z, 6); shake = Math.max(shake, 0.3); Snd.play('hit'); if (this.flyHp <= 0) this.caiNave(q.nome); } return true; }
      if (t === 'W') { const id = num(n[4]); if (id) { (this.rd.gx = this.rd.gx || new Map()).set(id, performance.now() / 1000 + 3); this.wild = this.wild.filter(b => b.id !== id); if (!this.guest) this.aveM.push(60); } this.caiAve(num(n[0]), num(n[1]), num(n[2]), num(n[3])); return true; }
      if (t === 'N') { if (this.ndF.length < 12) this.ndF.push({ x: num(n[0]), y: num(n[1]), z: num(n[2]), vx: clamp(num(n[3]), -80, 80), vy: clamp(num(n[4]), -80, 80), vz: clamp(num(n[5]), -80, 80), rk: n[6] ? 1 : 0, l: 3 }); return true; }
      if (t === 'e') this.ndF = this.ndF.filter(g => Math.hypot(g.x - num(n[0]), g.z - num(n[2])) > 9);
      return this.fxY ? this.fxY(q, t, n) : false;
    },
    xreset() { this.avesC = []; this.aveM = []; this.ndF = []; this.flyQ = null; xreset.call(this); },
    step(dt) {
      step.call(this, dt); if (this.demo) return; for (let i = this.aveM.length; i--;) if ((this.aveM[i] -= dt) < 0) this.aveM.splice(i, 1);
      for (const b of this.avesC) { b.t += dt; const g = this.floorY(b.x, b.z, b.y) + 0.35; if (b.y > g) { b.vy -= 14 * dt; b.y += b.vy * dt; b.x += b.vx * dt; b.z += b.vz * dt; b.rx += 2.6 * dt; b.rz += 3.4 * dt; if (Math.random() < dt * 14) penas(b.x, b.y, b.z, 1); if (b.y <= g) { b.y = g; b.rx = 0.1; b.rz = 2.9; penas(b.x, b.y, b.z, 8); } } } this.avesC = this.avesC.filter(b => b.t < 14);
      for (const g of this.ndF) { g.l -= dt; g.vy -= (g.rk ? 4 : 17) * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.z += g.vz * dt; if (g.rk) puff(g.x, g.y, g.z, rnd(0.6), 0.4, rnd(0.6), 0.25, 0.5, 6, -0.4, 0.35); const y = this.ground(g.x, g.z, g.y + 1) + 0.12; if (g.y < y) { g.y = y; g.vy = 0; g.vx *= 0.3; g.vz *= 0.3; g.l = Math.min(g.l, g.rk ? 0.05 : 0.45); } } this.ndF = this.ndF.filter(g => g.l > 0);
      if (this.net && this.rd) { for (const n of this.nd) if (!n.px) { n.px = 1; this.RN.fx('N', R1(n.x), R1(n.y), R1(n.z), R1(n.vx), R1(n.vy), R1(n.vz), n.rk ? 1 : 0); } const D = this.rd.dAve; if (D && (this.rd.dAveT = (this.rd.dAveT || 0) - dt) < 0) { this.rd.dAveT = 0.1; for (const s in D) this.RN.fx('V', +s, Math.round(D[s])); this.rd.dAve = null; } }
    },
    xinit(im) {
      xinit.call(this, im); const m = M.obj, L = new THREE.ShaderMaterial({ vertexShader: m.vertexShader, fragmentShader: m.fragmentShader, side: m.side, extensions: Object.assign({}, m.extensions), defines: Object.assign({}, m.defines), uniforms: Object.assign({}, m.uniforms, { uLon: { value: 0.3 } }) }); // mesmo desenho, com quase nada de neblina
      this.misc.guaraL = im(Models.bird(), CORES, L);
    },
    xdraw(o, put, F) {
      xdraw.call(this, o, put, F); if (this.demo) return; const m = this.misc.guaraL, ave = (x, y, z, ry, rx, rz, s) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); o.scale.setScalar(s); put(m, 'guaraL'); };
      for (const b of this.avesC) ave(b.x, b.y, b.z, b.ry, b.rx, b.rz, b.s);
      if (this.net && this.rd) for (const P of this.rd.pl.values()) { if (!P.on) continue; const s = Math.sin(P.yaw), c = Math.cos(P.yaw);
        if (P.guara) { const l = Math.hypot(P.x - this.p.x, P.z - this.p.z); P.aL = lerp(P.aL || 0, clamp(Math.hypot(P.vx, P.vz) * 0.012, 0, 0.25), 0.1); ave(P.x - s * 0.3, P.y + 2.98, P.z - c * 0.3, P.yaw, -P.aL, 0, 1.7 * (1 + clamp((l - 60) / 240, 0, 0.8))); } // longe, um pouco maior para continuar visível
        else if (P.voa && this.misc.asad) { o.position.set(P.x - s * 0.2, P.y + 3.1, P.z - c * 0.2); o.rotation.set(0.12, P.yaw, 0, 'YXZ'); o.scale.setScalar(1); put(this.misc.asad, 'asad'); }
        if (P.arma === 'prancha' && !P.car && !P.caido && this.misc.board) { o.position.set(P.x, P.y + 0.08, P.z); o.rotation.set(0, P.yaw, 0, 'YXZ'); o.scale.setScalar(1); put(this.misc.board, 'board'); } }
      for (const g of this.ndF) { o.position.set(g.x, g.y, g.z); o.rotation.set(time * 9, 0, time * 7, 'XYZ'); o.scale.setScalar(1); put(this.misc.nade, 'nade'); }
      o.position.set(0, 0, 0); o.rotation.set(0, 0, 0, 'XYZ'); o.scale.setScalar(1);
    },
  });
}