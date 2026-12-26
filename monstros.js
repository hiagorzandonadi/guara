// Zumbis novos: cão, cuspidor, gritador, inchado, blindado, rastejante e o Coronel.
Object.assign(KIND, {
  dog: { n: 'Cão zumbi', hp: 38, sp: 8, dmg: 6, s: 0.55, pts: 120 }, spit: { n: 'Cuspidor', hp: 120, sp: 2.7, dmg: 9, s: 1.02, pts: 220 }, scream: { n: 'Gritador', hp: 95, sp: 3.5, dmg: 7, s: 0.98, pts: 260 },
  bomb: { n: 'Inchado', hp: 150, sp: 3.1, dmg: 6, s: 1.16, pts: 220 }, armor: { n: 'Blindado', hp: 300, sp: 2.5, dmg: 15, s: 1.1, pts: 320 }, coronel: { n: 'Coronel Ferrão', hp: 5200, sp: 3.3, dmg: 30, s: 2.1, pts: 8000 },
});
Object.assign(Snd.VZ, { groan: [1.7, 1, 1, 1.28, 0.66, 300, 640], atk: [0.72, 1.3, 1.45, 2.4, 1.05, 520, 980], pain: [0.28, 0.8, 1.8, 2.1, 1.1, 640, 460], late: [0.2, 0.85, 1.2, 2, 0.8, 520, 760], grito: [1.7, 2.2, 3.1, 5.4, 2.4, 900, 1650] });
{
  const xinit = Z.xinit, xreset = Z.xreset, xstep = Z.xstep, xdraw = Z.xdraw, spawn = Z.spawn, ray = Z.ray, bullet = Z.bullet, hurt = Z.hurt, horde = Z.horde, draw = Z.draw, voz = Z.voz, hud = Z.hud, low = q => q.k === 'dog' || q.crawl;
  const BIG = { boss: 1, coronel: 1 };
  Object.assign(Z, {
    acid: [], poca: [], bum: [], dogs: [],
    xinit(im) {
      const add = (k, c, pt, sk, hat, n, tx, hx) => { let t = ZM.torso(c, pt), h = ZM.head(sk, hat); if (tx) t = joinG(t, merge(tx)); if (hx) h = joinG(h, merge(hx)); this.sets[k] = { torso: im(t, n), head: im(h, n), arm: im(ZM.arm(c, sk), n * 2), leg: im(ZM.leg(pt, sk), n * 2) }; };
      const GR = GLOW(0.9, 1.9, 0.25), sac = (x, y, z, r) => [part(Sph(r, 14, 10), '#7da53a', { p: [x, y, z] }), glowPart(Sph(r * 0.45, 9, 7), GLOW(1.25, 1.9, 0.3), { p: [x * 1.12, y + r * 0.2, z + Math.sign(z) * r * 0.62] })];
      add('spit', '#55603a', '#2f3528', '#8fae5a', 0, 14, [...sac(0.12, 1.36, 0.2, 0.11), ...sac(-0.14, 1.22, 0.19, 0.09), ...sac(0.05, 1.45, -0.2, 0.15), ...sac(-0.12, 1.2, -0.2, 0.12)], [part(Sph(0.13, 14, 10), '#86a84a', { p: [0, 0, 0.15], s: [1.1, 1, 0.9] }), glowPart(Box(0.13, 0.05, 0.03), GR, { p: [0, 0.05, 0.27] })]);
      add('scream', '#c9c2b2', '#6d6a62', '#d8d2c4', 0, 6, null, [part(Sph(0.1, 14, 10), '#1c0506', { p: [0, 0.02, 0.16], s: [0.85, 1.7, 0.7] }), ...[...Array(16)].map((_, i) => part(Box(0.025, 0.62, 0.012), '#191512', { p: [Math.cos(i / 15 * 3.4 + 2.95) * 0.19, 0.08, Math.sin(i / 15 * 3.4 + 2.95) * 0.19 * 1.05], r: [0, 0, (i % 3 - 1) * 0.06] }))]);
      add('bomb', '#7a5a4a', '#3b332c', '#a87f6a', 0, 14, [part(Sph(0.44, 22, 16), '#a8705c', { p: [0, 1.14, 0.06], s: [1, 1.05, 0.95] }), ...[[0.2, 1.3, 0.38], [-0.22, 1.1, 0.4], [0.05, 0.95, 0.45], [-0.3, 1.3, 0.2], [0.32, 1.05, 0.25]].map(p => glowPart(Sph(0.05, 9, 7), GLOW(2.4, 0.7, 0.15), { p }))]);
      const ST = '#59616a', DK = '#2a2f35'; add('armor', '#30363c', '#23282d', '#8d9778', 0, 14, [part(Box(0.5, 0.52, 0.1), ST, { p: [0, 1.24, 0.24] }), part(Box(0.5, 0.52, 0.1), ST, { p: [0, 1.24, -0.22] }), part(Box(0.4, 0.05, 0.12), DK, { p: [0, 1.36, 0.25] }), part(Box(0.4, 0.05, 0.12), DK, { p: [0, 1.18, 0.25] }), part(Sph(0.15, 14, 10), DK, { p: [0.34, 1.5, 0] }), part(Sph(0.15, 14, 10), DK, { p: [-0.34, 1.5, 0] })], [part(Sph(0.245, 20, 14), ST, { p: [0, 0.24, 0], s: [0.95, 1.05, 1.05] }), part(Box(0.34, 0.1, 0.06), '#0f1418', { p: [0, 0.22, 0.225] }), part(Box(0.05, 0.3, 0.05), DK, { p: [0, 0.32, 0.23] })]);
      add('coronel', '#4a5a36', '#2b2f26', '#93866a', 3, 1, [part(Box(0.12, 0.05, 0.22), '#c9a23a', { p: [0.27, 1.6, 0], r: [0, 0, -0.35] }), part(Box(0.12, 0.05, 0.22), '#c9a23a', { p: [-0.27, 1.6, 0], r: [0, 0, 0.35] }), ...[0, 1, 2, 3].map(i => part(Box(0.04, 0.07, 0.02), ['#c9a23a', '#c0392b', '#d9d2b0', '#c9a23a'][i], { p: [-0.16 + i * 0.05, 1.42, 0.2] })), part(Box(0.62, 0.09, 0.08), '#5a3a20', { p: [0, 1.2, 0.17], r: [0, 0, 0.75] })], [part(Cyl(0.25, 0.21, 0.12, 20), '#3c4a2c', { p: [0, 0.4, 0] }), part(Box(0.3, 0.02, 0.18), '#14100c', { p: [0, 0.345, 0.19], r: [0.25, 0, 0] }), glowPart(Sph(0.035, 8, 6), GLOW(1.9, 1.4, 0.4), { p: [0, 0.41, 0.23] }), part(Box(0.16, 0.035, 0.04), '#2a2018', { p: [0, 0.125, 0.2] })]);
      const F = '#4b3a30', R = '#7c2f28', B = '#d8ceb4';
      this.misc.dogb = im(merge([part(Sph(0.24, 16, 12), F, { p: [0, 0.62, 0.2], s: [0.85, 1, 1.35] }), part(Sph(0.18, 14, 10), F, { p: [0, 0.62, -0.3], s: [0.85, 0.9, 1.5] }), part(Box(0.03, 0.17, 0.24), R, { p: [0.19, 0.63, 0.14] }), ...[0, 1, 2].map(i => part(Box(0.02, 0.17, 0.022), B, { p: [0.21, 0.63, 0.06 + i * 0.075] })), log([0, 0.72, 0.4], [0, 0.85, 0.62], 0.11, F), log([0, 0.7, -0.5], [0, 0.52, -0.85], 0.035, F), ...[0, 1, 2, 3, 4].map(i => part(Cyl(0.002, 0.03, 0.1, 5), '#2a211c', { p: [0, 0.87, 0.35 - i * 0.14], r: [-0.4, 0, 0] }))]), 26);
      this.misc.dogh = im(merge([part(Sph(0.15, 14, 10), F, { s: [0.9, 0.9, 1.1] }), part(Box(0.12, 0.09, 0.24), F, { p: [0, 0.0, 0.2] }), part(Box(0.1, 0.04, 0.22), R, { p: [0, -0.085, 0.17], r: [0.35, 0, 0] }), ...[-1, 1].flatMap(s => [part(tri([[s * 0.05, 0.1, -0.02], [s * 0.14, 0.09, -0.04], [s * 0.11, 0.26, -0.06], [s * 0.05, 0.1, -0.02], [s * 0.11, 0.26, -0.06], [s * 0.14, 0.09, -0.04]]), '#2a211c'), glowPart(Sph(0.024, 8, 6), GLOW(2.2, 0.35, 0.1), { p: [s * 0.075, 0.05, 0.12] }), ...[0, 1, 2].map(i => part(Box(0.012, 0.04, 0.012), B, { p: [s * 0.045, -0.055, 0.2 + i * 0.045] }))])]), 26);
      this.misc.dogl = im(merge([log([0, 0, 0], [0, -0.26, 0.04], 0.05, F), log([0, -0.26, 0.04], [0, -0.54, 0], 0.028, F), part(Box(0.07, 0.05, 0.12), '#2a211c', { p: [0, -0.56, 0.03] })]), 104);
      this.misc.acid = im(merge([glowPart(Sph(0.16, 12, 9), GLOW(1.25, 2.1, 0.3))]), 16); this.misc.apoca = im(merge([glowPart(new THREE.CircleGeometry(1, 22).rotateX(-1.5708), GLOW(1.21, 1.75, 0.22))]), 14); this.misc.capac = im(merge([part(Sph(0.245, 16, 12), ST, { s: [0.95, 1.05, 1.05] })]), 6);
      xinit.call(this, im);
    },
    xreset() { this.acid = []; this.poca = []; this.bum = []; this.elm = []; this.dogs = []; xreset.call(this); },
    voz(q, k) { if (q.k === 'dog') { q.pv = q.pv || 175 + Math.random() * 60; if (k !== 'die') k = 'late'; } return voz.call(this, q, k); },

    // ---------- quem aparece em cada noite ----------
    spawn(k, x, z) {
      let pack = 0; if (!k && !this.demo) { const w = this.wave, r = Math.random(), has = t => this.zs.filter(q => q.k === t && !q.dead).length; if (w > 1 && r < 0.13) { k = 'dog'; pack = 1 + (w > 4) + (w > 8); } else if (w > 2 && r < 0.22 && has('spit') < 5) k = 'spit'; else if (w > 3 && r < 0.26 && !has('scream')) k = 'scream'; else if (w > 3 && r < 0.34 && has('bomb') < 5) k = 'bomb'; else if (w > 4 && r < 0.43 && has('armor') < 6) k = 'armor'; }
      spawn.call(this, k); const q = this.zs[this.zs.length - 1]; q.mx = q.hp; if (x !== undefined) { q.x = x; q.z = z; q.y = this.g(x, z); } if (k === 'dog') { q.rise = 0.4; q.sp = KIND.dog.sp * (0.9 + Math.random() * 0.25); for (; pack > 0; pack--) { spawn.call(this, 'dog'); const d = this.zs[this.zs.length - 1]; d.mx = d.hp; d.x = q.x + rnd(4); d.z = q.z + rnd(4); d.y = this.g(d.x, d.z); d.rise = 0.5; } } q.t1 = 2 + Math.random() * 3; return q;
    },

    // ---------- mira nos que andam baixo, tiro na perna ----------
    ray(ox, oy, oz, dx, dy, dz, fat = 0) {
      const A = this.zs; if (!A.some(low)) return ray.call(this, ox, oy, oz, dx, dy, dz, fat); this.zs = A.filter(q => !low(q)); const r = ray.call(this, ox, oy, oz, dx, dy, dz, fat); this.zs = A; let ad = 0;
      for (const q of A) { if (!low(q) || q.dead || q.rise > 0.7) continue; const d = q.k === 'dog', s = Math.sin(q.yaw), c = Math.cos(q.yaw), T = [[d ? 0.62 : 0.95, d ? 0.92 : 0.32, d ? 0.2 : 0.26, 1], [d ? 0 : 0.2, d ? 0.6 : 0.25, d ? 0.42 : 0.42, 0]]; for (const [f, h, R0, hd] of T) { const a = q.x + s * f - ox, b = q.y + h - oy, e = q.z + c * f - oz, t = a * dx + b * dy + e * dz, R = R0 + fat; if (t < 0 || t >= r.end || a * a + b * b + e * e - t * t > R * R) continue; r.hits.push({ t, q, head: !!hd }); ad = 1; break; } }
      if (ad) r.hits.sort((a, b) => a.t - b.t); return r;
    },
    bullet(G, i) {
      const any = bullet.call(this, G, i), L = this.lr; if (!any || !L || this.demo) return any; const h = L.r.hits[0]; if (h && !h.head) this.perna(h.q, L.a[1] + L.a[4] * h.t, this.p.dmg * G.dmg); return any;
    },
    perna(q, y, dmg) { if (q.dead || q.crawl || !/^(walk|run|spit|scream)$/.test(q.k) || y > q.y + 0.82 * q.s) return; q.lg = (q.lg || 0) + dmg; if (q.lg < Math.min(q.mx * 0.42, 90)) return; q.crawl = 1; q.sp *= 0.42; q.st = 0.4; toast('Perna quebrada', 0, 'good'); this.voz(q, 'pain'); this.nleg = (this.nleg || 0) + 1; for (let i = 0; i < 12; i++) puff(q.x, q.y + 0.5, q.z, rnd(5), 1 + Math.random() * 3, rnd(5), 0.24, 0.6, 4, 13, 1); },
    hurt(q, dmg, head, dx, dz, quiet) {
      if (q.dead) return; if (q.k === 'armor') { if (head) { q.elm = (q.elm === undefined ? 150 : q.elm) - dmg; for (let i = 0; i < 6; i++) puff(q.x, q.y + 1.95 * q.s, q.z, rnd(6), rnd(5) + 2, rnd(6), 0.06, 0.3, 5, 9, 1); if (q.elm <= 0) { q.k = 'walk'; this.elm.push({ x: q.x, y: q.y + 2.1 * q.s, z: q.z, vx: dx * 2 + rnd(2), vy: 5, vz: dz * 2 + rnd(2), r: 0, l: 4 }); toast('Capacete quebrado', 100, 'good'); Snd.play('chop'); } dmg *= 0.15; head = false; } else dmg *= quiet ? 1 : 0.62; }
      const k = q.k; hurt.call(this, q, dmg, head, dx, dz, quiet); if (q.dead && k === 'bomb') this.bum.push({ x: q.x, y: q.y + 1, z: q.z, t: 0.12 }); if (q.dead && k === 'coronel') { this.ev('boss'); for (let i = 0; i < 5; i++) this.drop(i % 2 ? 'kit' : 'crate', { x: q.x + rnd(5), z: q.z + rnd(5) }); }
    },

    // ---------- cérebro de cada tipo ----------
    horde(dt) {
      const p = this.p, fast = []; if (dt > 0 && !this.guest) for (const q of this.zs) { const p = this.foe(q);
        if (q.dead || q.rise > 0) continue; const l = Math.hypot(p.x - q.x, p.z - q.z); let m = 1; if (q.rage > 0) { q.rage -= dt; m *= 1.45; } if (q.dash > 0) { q.dash -= dt; m *= 3.1; if (Math.random() < 0.5) puff(q.x, q.y + 0.2, q.z, rnd(2), 1, rnd(2), 0.6, 0.5); } q.t1 -= dt;
        if (q.k === 'dog') { if (q.hop > 0) { q.hop -= dt; m *= 1.5; } else if (l < 6.5 && l > 2.6 && q.t1 < 0) { q.hop = 0.5; q.t1 = 1.8 + Math.random(); this.voz(q, 'atk'); } }
        else if (q.k === 'spit' && l > 5 && l < 32 && q.t1 < 0 && !q.atk) { q.t1 = 3 + Math.random() * 1.6; q.st = 0.4; const T = clamp(l / 16, 0.45, 1.7), y = q.y + 1.7 * q.s; this.acid.push({ x: q.x, y, z: q.z, vx: (p.x + p.vx * 0.35 * T - q.x) / T, vy: (p.y + 1 - y) / T + 6 * T, vz: (p.z + p.vz * 0.35 * T - q.z) / T, l: 4 }); this.voz(q, 'atk'); Snd.play('flip'); }
        else if (q.k === 'scream' && l < 34 && q.t1 < 0) { q.t1 = 13; q.st = 0.4; q.gri = 1.6; this.voz(q, 'grito'); shake = Math.max(shake, 0.35); toast('O gritador chamou mais', 0, 'bad'); for (const e of this.zs) if (!e.dead && Math.hypot(e.x - q.x, e.z - q.z) < 28) e.rage = 7; if (!this.demo && !this.prep) for (let i = 0; i < 2; i++) this.nasc = (this.nasc || 0) + 1; }
        else if (q.k === 'bomb') { if (q.fuse > 0) { q.fuse -= dt; m = 0.2; if (Math.random() < 0.6) puff(q.x, q.y + 1.2 * q.s, q.z, rnd(3), 2, rnd(3), 0.12, 0.35, 5, 0, 1); if (q.fuse <= 0) { q.hp = 0; this.hurt(q, 1, false, 0, 0, true); } } else if (l < 2.6 && Math.abs(p.y - q.y) < 2.5) { q.fuse = 0.75; this.voz(q, 'grito'); } }
        else if (q.k === 'coronel') { if (q.t1 < 0) { const r = q.vez = ((q.vez || 0) + 1) % 3; q.t1 = r ? 3.6 : 5.2; if (r === 1 && l > 6) { q.dash = 1.15; this.voz(q, 'atk'); Snd.play('horn'); } else if (r === 2) { for (let i = 0; i < 3; i++) this.spawn('dog', q.x + rnd(7), q.z + rnd(7)); toast('O Coronel soltou os cães', 0, 'bad'); } else q.tiro = 6; } if (q.tiro > 0 && (q.tt = (q.tt || 0) - dt) < 0) { q.tt = 0.14; q.tiro--; const a = V3(q.x + Math.sin(q.yaw) * 1.1, q.y + 2.5, q.z + Math.cos(q.yaw) * 1.1), b = V3(p.x + rnd(1.6), p.y + 1.1 + rnd(1.2), p.z + rnd(1.6)); this.tr.push({ a, d: b.clone().sub(a), l: 0.07 }); puff(a.x, a.y, a.z, 0, 0, 0, 0.6, 0.08, 5, 0, 1); Snd.play('turret', l * 0.5); const e = b.sub(a), d = e.length(); e.divideScalar(d); if (Math.random() < 0.42 && this.hray(a.x, a.y, a.z, e.x, e.y, e.z, d) >= d - 0.6 && !this.blocked(q.x, q.z, p.x, p.z, q.y + 1)) this.mord(p, 5, q.x, q.z); } }
        if (m !== 1) { fast.push([q, q.sp]); q.sp *= m; }
      }
      horde.call(this, dt); for (const [q, s] of fast) q.sp = q.k === 'walk' && q.sp < s ? q.sp : s; if (this.nasc > 0 && !this.prep) { for (; this.nasc > 0; this.nasc--) this.spawn('run'); }
      // ácido voando, poças e explosões na fila
      for (const a of this.acid) { a.l -= dt; a.vy -= 12 * dt; a.x += a.vx * dt; a.y += a.vy * dt; a.z += a.vz * dt; if (dt && Math.random() < 0.8) puff(a.x, a.y, a.z, rnd(1), rnd(1), rnd(1), 0.14, 0.4, 4.3, 5, 0.9); const g = this.floorY(a.x, a.z, a.y + 0.5), hit = Math.hypot(a.x - p.x, a.z - p.z) < 0.75 && a.y > p.y && a.y < p.y + 2; if (hit) this.bite(9, a.x, a.z); if (hit || a.y < g + 0.05 || this.hin(a.x, a.z) && !this.hin(a.x - a.vx * dt * 2, a.z - a.vz * dt * 2) && a.y < g + 3.2 && a.y > g + 2.3) { a.l = 0; this.poca.push({ x: a.x, y: Math.max(g, this.g(a.x, a.z)), z: a.z, l: 5, c: 0 }); if (this.poca.length > 14) this.poca.shift(); for (let i = 0; i < 12; i++) puff(a.x, a.y + 0.1, a.z, rnd(6), 1 + Math.random() * 3, rnd(6), 0.17, 0.5, 4.3, 12, 1); Snd.play('chop'); } } this.acid = this.acid.filter(a => a.l > 0);
      for (const a of this.poca) { a.l -= dt; a.c -= dt; if (dt && Math.random() < 0.2) puff(a.x + rnd(1.6), a.y + 0.1, a.z + rnd(1.6), 0, 0.9, 0, 0.12, 0.5, 4.3, 0, 0.8); if (a.c < 0 && !this.car && Math.hypot(a.x - p.x, a.z - p.z) < 1.25 && Math.abs(p.y - a.y) < 0.7) { a.c = 0.6; this.bite(4, a.x, a.z); } } this.poca = this.poca.filter(a => a.l > 0);
      for (const b of [...this.bum]) { b.t -= dt; if (b.t > 0) continue; this.bum.splice(this.bum.indexOf(b), 1); this.blast(b.x, b.y, b.z, 5.2, 190); const d = Math.hypot(b.x - p.x, b.z - p.z); if (d < 4) this.bite(20 * (1 - d / 6), b.x, b.z); for (let i = 0; i < 14; i++) puff(b.x, b.y, b.z, rnd(12), 2 + Math.random() * 7, rnd(12), 0.35, 0.9, 4, 14, 1); }
      for (const e of this.elm) { e.l -= dt; e.vy -= 14 * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt; e.r += dt * 7; const g = this.g(e.x, e.z) + 0.2; if (e.y < g) { e.y = g; e.vy *= -0.3; e.vx *= 0.5; e.vz *= 0.5; e.r -= dt * 6; } } this.elm = this.elm.filter(e => e.l > 0);
    },

    // ---------- desenho ----------
    draw(dt) {
      const A = this.zs, C = []; this.dogs = A.filter(q => q.k === 'dog'); this.zs = A.filter(q => q.k !== 'dog'); for (const q of this.zs) if (q.crawl && !q.dead) { C.push([q, q.fd, q.yaw]); q.dead = 0.42; q.fd = 1; q.yaw += Math.sin(q.ph * 0.9) * 0.22; } else if (q.fuse > 0 || q.gri > 0) { if (q.gri > 0) q.gri -= dt; q.hit = Math.max(q.hit || 0, 0.4 + 0.4 * Math.sin(this.t * 40)); }
      const l = this.zs.length; draw.call(this, dt); for (const [q, f, y] of C) { q.dead = 0; q.fd = f; q.yaw = y; } this.zs = A;
    },
    xdraw(o, put, F) {
      xdraw.call(this, o, put, F); const T = this.t; for (const q of this.dogs) {
        const f = q.dead ? Math.min(q.dead * 3, 1) : 0, w = q.ph * 0.55, h = q.hop > 0 ? Math.sin((1 - q.hop / 0.5) * Math.PI) * 0.8 : 0, y = q.y - q.rise * 0.9 + h + Math.abs(Math.sin(w)) * 0.07 - Math.max(q.dead - 1.8, 0) * 0.5, s = Math.sin(q.yaw), c = Math.cos(q.yaw), at = q.atk ? Math.sin(Math.min(q.atk / 0.85, 1) * Math.PI) : 0, B = V3(q.x, y + f * 0.18, q.z);
        o.scale.setScalar(1); o.position.copy(B); o.rotation.set(-h * 0.35 + (q.hit || 0) * 0.3, q.yaw, f * 1.5, 'YXZ'); o.updateMatrix(); const M4 = o.matrix.clone(); put(this.misc.dogb, 'dogb'); const loc = (x, Y, z, rx) => { const v = V3(x, Y, z).applyMatrix4(M4); o.position.copy(v); o.rotation.set(rx - h * 0.35, q.yaw, f * 1.5, 'YXZ'); };
        if (q.hd) { loc(0, 0.92, 0.7, 0.15 + at * -0.5 + Math.sin(T * 9 + q.side) * 0.05); put(this.misc.dogh, 'dogh'); } for (const [x, z, k] of [[0.12, 0.36, 0], [-0.12, 0.36, 2.6], [0.11, -0.38, 3.4], [-0.11, -0.38, 0.8]]) { loc(x, 0.56, z, q.dead ? 0.3 : Math.sin(w * 1.6 + k) * 0.75); put(this.misc.dogl, 'dogl'); }
        if (!q.dead && q.rise < 0.5) { o.position.set(q.x, q.y + 0.1, q.z); o.rotation.set(0, 0, 0, 'XYZ'); o.scale.setScalar(0.5); put(this.misc.blob, 'blob'); }
      }
      o.rotation.set(0, 0, 0, 'XYZ'); for (const a of this.acid) { o.position.set(a.x, a.y, a.z); o.scale.setScalar(1 + Math.sin(T * 20) * 0.15); put(this.misc.acid, 'acid'); } for (const a of this.poca) { o.position.set(a.x, a.y + 0.05, a.z); o.scale.setScalar(1.25 * Math.min(a.l, 1, (5.05 - a.l) * 5)); put(this.misc.apoca, 'apoca'); } for (const e of this.elm) { o.position.set(e.x, e.y, e.z); o.rotation.set(e.r, 0, e.r * 0.5); o.scale.setScalar(1.1); put(this.misc.capac, 'capac'); } o.scale.setScalar(1); o.rotation.set(0, 0, 0);
    },
    hud() {
      hud.call(this); const b = this.zs.find(q => BIG[q.k] && !q.dead && q.rise < 0.6), e = $('zboss'); e.hidden = !b; if (b) { const n = b.k === 'boss' ? 'Gigante' : KIND[b.k].n; if (this.ui.zbon !== n) { this.ui.zbon = n; e.firstElementChild.textContent = n; } e.querySelector('.zb div').style.width = clamp(b.hp / b.mx, 0, 1) * 100 + '%'; }
    },
  });
}
