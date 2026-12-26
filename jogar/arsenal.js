// Armas novas, molotov, fogo que queima, acessórios novos, raridade e som próprio para cada arma.
ACTS[1][1].push(['KeyU', 'Molotov']); KDEF.push('KeyU'); KEEP.push('mol');
AMMO.flecha = ['Flechas', 40, 8, '#8a6448']; AMMO.gas = ['Gasolina', 400, 80, '#d8722a'];
Object.assign(AMT, { revolver: 'leve', carabina: 'fuzil', besta: 'flecha', chamas: 'gas', giratoria: 'fuzil' });
GUNS.push(
  { id: 'revolver', n: 'Revólver', t: 'Seis tiros que derrubam. Devagar e forte.', dmg: 2.4, rate: 0.24, mag: 0.1875, rel: 1.05, kick: 0.72, fz: -0.33, sy: 0.082, side: 1 },
  { id: 'carabina', n: 'Carabina', t: 'Um tiro por vez, certeira de longe.', dmg: 2.5, rate: 0.36, mag: 0.47, rel: 1.05, kick: 0.5, fz: -0.98, tight: 1, sy: 0.12, pierce: 1 },
  { id: 'besta', n: 'Besta', t: 'Silenciosa. A flecha volta: é só pegar do chão.', dmg: 5.6, rate: 0.14, mag: 0.03, rel: 1.1, kick: 0.22, fz: -0.6, flecha: 1, nm: 1, sy: 0.13 },
  { id: 'chamas', n: 'Lança-chamas', t: 'Queima a fila inteira de perto.', dmg: 0.2, rate: 1.5, mag: 2.5, rel: 1.5, kick: 0.05, fz: -0.86, fogo: 1, nm: 1 },
  { id: 'giratoria', n: 'Giratória', t: 'Demora a girar. Depois, ninguém passa.', dmg: 0.72, rate: 2.5, mag: 4.7, rel: 2.4, spread: 0.03, kick: 0.14, fz: -1.02, gira: 1, nm: 1 },
);
MODS.laser = { n: 'Laser', s: 'punho', t: 'Ponto vermelho no alvo, sem mirar espalha 70% menos' }; MODS.incend = { n: 'Munição incendiária', s: 'pente', t: 'Cada tiro põe fogo no zumbi' };
MM.laser = () => merge([part(Box(0.03, 0.03, 0.09), '#20262e'), part(Cyl(0.01, 0.01, 0.02, 10), '#14181d', { p: [0, 0, -0.05], r: [1.5708, 0, 0] }), glowPart(Sph(0.006, 7, 5), GLOW(3, 0.2, 0.15), { p: [0, 0, -0.062] })]);
MM.incend = () => merge([part(Box(0.034, 0.1, 0.055), '#20262e'), glowPart(Box(0.038, 0.018, 0.06), GLOW(2.4, 0.8, 0.15), { p: [0, -0.055, 0] })]);
{
  const K = '#20262e', G = '#4a535e', W = '#7b4a30', r = [1.5708, 0, 0], tube = (a, l, x, y, z, c = K) => part(Cyl(a, a, l, 14), c, { p: [x, y, z], r });
  GM.revolver = () => merge([part(Box(0.03, 0.05, 0.12), G, { p: [0, 0.03, 0.01] }), tube(0.031, 0.075, 0, 0.026, -0.05, '#39424d'), ...[0, 1, 2, 3, 4, 5].map(i => tube(0.009, 0.078, Math.cos(i * 1.047) * 0.02, 0.026 + Math.sin(i * 1.047) * 0.02, -0.05, '#14181d')), tube(0.014, 0.23, 0, 0.044, -0.2, G), part(Box(0.014, 0.022, 0.2), G, { p: [0, 0.02, -0.19] }), part(Box(0.006, 0.018, 0.03), K, { p: [0, 0.066, -0.29] }), part(Box(0.034, 0.13, 0.052), W, { p: [0, -0.07, 0.08], r: [0.34, 0, 0] }), part(Box(0.012, 0.03, 0.02), K, { p: [0, 0.07, 0.07], r: [-0.4, 0, 0] }), part(new THREE.TorusGeometry(0.024, 0.005, 6, 16), K, { p: [0, -0.03, -0.005], r: [0, 1.5708, 0] })]);
  GM.carabina = () => merge([part(Box(0.056, 0.085, 0.34), W, { p: [0, -0.005, 0] }), part(Box(0.05, 0.06, 0.46), W, { p: [0, -0.02, -0.38] }), part(Box(0.048, 0.11, 0.28), W, { p: [0, -0.06, 0.3], r: [0.16, 0, 0] }), part(Box(0.05, 0.13, 0.03), '#2b1c12', { p: [0, -0.085, 0.445], r: [0.16, 0, 0] }), part(Box(0.05, 0.035, 0.3), G, { p: [0, 0.05, -0.02] }), tube(0.014, 0.62, 0, 0.03, -0.68, K), tube(0.019, 0.05, 0, 0.03, -0.96, K), part(Box(0.006, 0.05, 0.02), K, { p: [0, 0.07, -0.92] }), part(Box(0.03, 0.03, 0.02), K, { p: [0, 0.08, 0.08] }), part(Box(0.04, 0.07, 0.07), K, { p: [0, -0.08, -0.03] }), part(Box(0.05, 0.012, 0.012), G, { p: [0.045, 0.05, 0.03] })]);
  GM.besta = () => { const p = [part(Box(0.05, 0.06, 0.62), W, { p: [0, -0.01, -0.12] }), part(Box(0.045, 0.12, 0.2), W, { p: [0, -0.05, 0.27], r: [0.15, 0, 0] }), part(Box(0.034, 0.11, 0.05), K, { p: [0, -0.09, 0.1], r: [0.25, 0, 0] }), part(Box(0.02, 0.02, 0.55), G, { p: [0, 0.03, -0.12] }), tube(0.007, 0.5, 0, 0.055, -0.27, '#caa06a'), part(new THREE.ConeGeometry(0.014, 0.05, 8), '#aeb8c4', { p: [0, 0.055, -0.54], r: [-1.5708, 0, 0] }), part(Box(0.05, 0.05, 0.07), K, { p: [0, 0.02, -0.42] })]; for (const s of [1, -1]) p.push(log([0, 0.03, -0.43], [s * 0.2, 0.03, -0.39], 0.015, G), log([s * 0.2, 0.03, -0.39], [s * 0.33, 0.03, -0.27], 0.011, G), log([s * 0.33, 0.03, -0.27], [0, 0.045, -0.02], 0.003, '#efe6d2'), part(Box(0.02, 0.002, 0.06), '#c0392b', { p: [s * 0.012, 0.055, -0.06] })); return merge(p); };
  GM.chamas = () => merge([part(Box(0.07, 0.09, 0.32), '#8a3a22', { p: [0, 0, 0.02] }), tube(0.05, 0.3, 0, -0.1, -0.12, '#b8462a'), part(Sph(0.05, 12, 8), '#b8462a', { p: [0, -0.1, -0.27] }), part(Sph(0.05, 12, 8), '#b8462a', { p: [0, -0.1, 0.03] }), tube(0.02, 0.6, 0, 0.02, -0.46, G), tube(0.036, 0.13, 0, 0.02, -0.76, K), part(Box(0.036, 0.13, 0.05), K, { p: [0, -0.1, 0.14], r: [0.3, 0, 0] }), part(Box(0.045, 0.08, 0.2), K, { p: [0, -0.03, 0.27] }), tube(0.008, 0.4, 0.032, -0.02, -0.52, '#d9a441'), glowPart(Sph(0.012, 8, 6), GLOW(3, 1.4, 0.3), { p: [0.03, -0.01, -0.83] }), part(Box(0.03, 0.04, 0.14), K, { p: [0, 0.07, -0.02] })]);
  GM.giratoria = () => merge([part(Box(0.12, 0.14, 0.34), G, { p: [0, -0.01, 0.05] }), tube(0.075, 0.12, 0, 0.01, -0.16, K), ...[0, 1, 2, 3, 4, 5].map(i => tube(0.014, 0.78, Math.cos(i * 1.047) * 0.045, 0.01 + Math.sin(i * 1.047) * 0.045, -0.6, '#39424d')), tube(0.066, 0.03, 0, 0.01, -0.62, K), tube(0.066, 0.04, 0, 0.01, -0.95, K), part(Box(0.13, 0.16, 0.18), '#4d5b34', { p: [-0.12, -0.08, 0.08] }), part(Box(0.03, 0.03, 0.26), K, { p: [0, 0.12, 0.05] }), part(Box(0.03, 0.06, 0.03), K, { p: [0, 0.09, 0.15] }), part(Box(0.03, 0.06, 0.03), K, { p: [0, 0.09, -0.05] }), part(Box(0.04, 0.13, 0.05), K, { p: [0, -0.13, 0.2], r: [0.3, 0, 0] })]);
}
const RAR = ['Comum', 'Rara', 'Épica', 'Lendária'], RCOR = ['#fff6e4', '#5fd0ff', '#c99aff', '#ffb03a'];
{ // cada arma com seu som, e a troca de arma com pano e metal
  const play = Snd.play, F = {
    pistola(t, o, S) { S.hiss(t, 0.11, 0.6, 1300, 'lowpass', o); S.hiss(t, 0.03, 0.55, 3400, 'highpass', o); S.tone(230, t, 0.07, 0.55, 'square', 60, o); S.hiss(t + 0.04, 0.3, 0.07, 700, 'lowpass', o); },
    revolver(t, o, S) { S.hiss(t, 0.3, 1, 700, 'lowpass', o); S.hiss(t, 0.05, 0.7, 2200, 'highpass', o); S.tone(130, t, 0.22, 0.95, 'square', 30, o); S.hiss(t + 0.08, 0.7, 0.14, 420, 'lowpass', o); },
    carabina(t, o, S) { S.hiss(t, 0.2, 0.9, 1000, 'lowpass', o); S.hiss(t, 0.05, 0.75, 3000, 'highpass', o); S.tone(155, t, 0.15, 0.8, 'square', 36, o); S.hiss(t + 0.06, 0.8, 0.13, 560, 'lowpass', o); },
    besta(t, o, S) { S.hiss(t, 0.05, 0.4, 1500, 'bandpass', o); S.tone(190, t, 0.14, 0.45, 'triangle', 82, o); S.hiss(t + 0.03, 0.18, 0.12, 3200, 'bandpass', o); },
    chamas(t, o, S) { S.hiss(t, 0.16, 0.22, 700 + Math.random() * 400, 'bandpass', o); S.hiss(t, 0.2, 0.18, 240, 'lowpass', o); },
    giratoria(t, o, S) { S.hiss(t, 0.09, 0.5, 1100 + Math.random() * 500, 'lowpass', o); S.tone(150, t, 0.06, 0.5, 'square', 48, o); },
  };
  Snd.play = function (k, n = 0) {
    const f = k === 'shot' && Z.on && !Z.demo && F[Z.G.id]; if (!f && !/^(swap|vidro|fogo|giro)$/.test(k)) return play.call(this, k, n); if (!this.ctx || this.ctx.state !== 'running') return; const t = this.ctx.currentTime, o = this.out; if (f) return f(t, o, this);
    if (k === 'swap') { this.hiss(t, 0.13, 0.16, 900, 'bandpass', o); this.hiss(t + 0.1, 0.022, 0.42, 2700, 'bandpass', o); this.tone(520, t + 0.1, 0.035, 0.16, 'triangle', 210, o); this.hiss(t + 0.17, 0.028, 0.5, 1700, 'bandpass', o); this.tone(300, t + 0.17, 0.05, 0.24, 'triangle', 110, o); }
    if (k === 'vidro') { this.hiss(t, 0.12, 0.6, 4200, 'highpass', o); for (let i = 0; i < 5; i++) { const f0 = 2300 + Math.random() * 3200; this.tone(f0, t + Math.random() * 0.1, 0.12, 0.06, 'sine', f0 * 0.96, o); } this.hiss(t + 0.05, 1.1, 0.5, 420, 'lowpass', o); }
    if (k === 'fogo') this.hiss(t, 0.3, 0.1 * n, 500 + Math.random() * 500, 'bandpass', o);
    if (k === 'giro') this.tone(120 + n * 260, t, 0.09, 0.1, 'sawtooth', 130 + n * 280, o);
  };
}
{
  const xinit = Z.xinit, xreset = Z.xreset, xstep = Z.xstep, xdraw = Z.xdraw, xbind = Z.xbind, shoot = Z.shoot, bullet = Z.bullet, eff = Z.eff, rgun = Z.rgun, openChest = Z.openChest, spill = Z.spill, step = Z.step, hud = Z.hud, cell = Z.cell, horde = Z.horde, chance = p => Math.random() < p;
  Object.assign(Z, {
    setas: [], chm: [], mls: [], fgo: [], giro: 0,
    xinit(im) {
      this.misc.seta = im(merge([part(Cyl(0.012, 0.012, 0.7, 7), '#caa06a', { r: [1.5708, 0, 0] }), part(new THREE.ConeGeometry(0.024, 0.08, 8), '#aeb8c4', { p: [0, 0, -0.38], r: [-1.5708, 0, 0] }), part(Box(0.07, 0.004, 0.12), '#c0392b', { p: [0, 0, 0.3] }), part(Box(0.004, 0.07, 0.12), '#c0392b', { p: [0, 0, 0.3] })]), 44);
      this.misc.mol = im(merge([part(Cyl(0.06, 0.06, 0.18, 14), '#4f7a34', {}), part(Cyl(0.022, 0.05, 0.09, 12), '#4f7a34', { p: [0, 0.13, 0] }), part(Box(0.035, 0.09, 0.035), '#efe6d2', { p: [0, 0.2, 0] }), glowPart(Sph(0.035, 8, 6), GLOW(3, 1.3, 0.3), { p: [0, 0.26, 0] })]), 6); this.misc.lasd = im(merge([glowPart(Sph(0.02, 8, 6), GLOW(3.4, 0.2, 0.15))]), 1);
      const ring = (a, b, c) => merge([glowPart(new THREE.RingGeometry(0.42, 0.52, 28).rotateX(-1.5708), GLOW(a, b, c)), glowPart(Cyl(0.02, 0.05, 1.5, 7), GLOW(a, b, c), { p: [0, 0.75, 0] })]); this.misc.rar1 = im(ring(1.21, 1.9, 2.8), 14); this.misc.rar2 = im(ring(1.9, 1.1, 2.8), 14); this.misc.rar3 = im(ring(2.8, 1.7, 0.4), 14);
      xinit.call(this, im); for (const k of ['lasd', 'rar1', 'rar2', 'rar3']) this.misc[k].layers.set(0); ICON.mol = gunIcon(this.misc.mol.geometry, 90, 70);
    },
    xreset() { this.setas = []; this.chm = []; this.mls = []; this.fgo = []; this.giro = 0; const novo = !this.load; xreset.call(this); const p = this.p; if (p.am) for (const k in AMMO) p.am[k] = p.am[k] || 0; if (novo || p.mol === undefined) p.mol = 1; },

    // ---------- arma com raridade e acessórios novos ----------
    eff(q) {
      const m = q.m; if (!m || !(m.mira || m.cano || m.pente || m.punho || m.rar)) return q.g; if (q.e && q.e.ok) return q.e; q.e = null; const G = Object.assign({}, eff.call(this, q));
      if (m.pente === 'incend') { G.mag /= 1.5; G.inc = 1; } if (m.punho === 'laser') { G.hold = 0.3; G.laser = 1; } if (m.rar) { G.dmg *= 1 + 0.15 * m.rar; G.rar = m.rar; } G.ok = 1; return q.e = G;
    },
    spill(it, ...a) { if (it && it.k === 'gun' && it.id !== 'pistola' && !this.demo) { it.m = it.m || {}; if (it.m.rar === undefined) { const r = Math.random(), b = Math.min(this.wave * 0.012, 0.15); it.m.rar = r < 0.52 - b ? 0 : r < 0.82 - b ? 1 : r < 0.96 - b * 0.5 ? 2 : 3; if (it.m.rar > 1) toast(RAR[it.m.rar] + ': ' + gunBy(it.id).n, 0, 'big'); } } spill.call(this, it, ...a); },
    rgun(k) {
      const w = this.wave, has = id => this.slots.some(s => s && s.g && s.g.id === id), L = k ? [['revolver', 0.13], ['besta', 0.11], ['carabina', w > 1 ? 0.13 : 0]] : [['chamas', 0.2], ['carabina', 0.15], ['giratoria', w > 3 ? 0.16 : 0.05]]; let r = Math.random(); for (const [id, v] of L) if ((r -= has(id) ? v * 0.2 : v) < 0) return id; return rgun.call(this, k);
    },
    openChest(o) {
      const n = this.opened; openChest.call(this, o); if (this.opened === n) return; const p = this.p, [x, z] = this.wor(o, -2.3, -1.85), l = Math.hypot(p.x - x, p.z - z) || 1, out = it => spill.call(this, it, x, o.y + 0.75, z, (p.x - x) / l * 2.6 + rnd(1.5), (p.z - z) / l * 2.6 + rnd(1.5));
      if (chance(0.34)) { p.mol = (p.mol || 0) + 1; toast('+1 molotov', 0, 'good'); } if (chance(0.16)) out({ k: 'mod', id: chance(0.5) ? 'laser' : 'incend' });
    },
    cell(z, it, x = '', key = '') { const r = it && kindOf(it) === 'gun' && it.m && it.m.rar; return cell.call(this, z, it, x + (r ? ' rar' + r : ''), key); },

    // ---------- tiro ----------
    shoot() {
      const p = this.p, G = this.G; if (!G.flecha && !G.fogo && !G.gira) return shoot.call(this); if (G.gira && this.giro < 0.92) { p.cd = 0.03; return; } if (G.gira) return shoot.call(this);
      p.cd = 1 / (p.rate * G.rate * (p.fury > 0 ? 1.6 : 1)); if (p.fury <= 0) p.ammo--; const c = Math.cos(p.pit + p.rec), dx = -Math.sin(p.yaw) * c, dy = Math.sin(p.pit + p.rec), dz = -Math.cos(p.yaw) * c, m = V3(0, G.my || 0.02, G.fz).applyMatrix4(this.gun.matrixWorld); p.kick = Math.min(p.kick + G.kick, 1.3);
      if (G.flecha) this.setas.push({ x: p.x + dx * 0.5, y: p.y + this.eh + dy * 0.5, z: p.z + dz * 0.5, vx: dx * 78, vy: dy * 78 + 0.6, vz: dz * 78, l: 70, dmg: p.dmg * G.dmg, inc: G.inc });
      else { for (let i = 0; i < 3; i++) puff(m.x + dx * i * 0.3, m.y + dy * i * 0.3, m.z + dz * i * 0.3, dx * (13 + rnd(4)) + rnd(2.4) + p.vx, dy * 13 + rnd(2.4) + 0.8, dz * (13 + rnd(4)) + rnd(2.4) + p.vz, 0.3 + Math.random() * 0.35, 0.5 + Math.random() * 0.15, 5, -3, 1); this.flT = 0.03; let any = 0; for (const q of [...this.zs]) { if (q.dead || q.rise > 0.5) continue; const a = q.x - p.x, b = q.y + 0.9 * q.s - p.y - this.eh, e = q.z - p.z, l = Math.hypot(a, b, e) || 1; if (l > 10.5 || (a * dx + b * dy + e * dz) / l < 0.93 - Math.min(0.25 / l, 0.2) || this.hray(p.x, p.y + this.eh, p.z, a / l, b / l, e / l, l) < l - 0.4) continue; any = 1; this.hurt(q, p.dmg * G.dmg, false, dx * 0.2, dz * 0.2, true); this.queima(q, 4); } if (any) this.mark = 1; }
      if (!this.demo) Snd.play('shot', G.kick); if (p.ammo <= 0) this.reload();
    },
    bullet(G, i) { const a = bullet.call(this, G, i); if (a && G.inc && this.lr) { const h = this.lr.r.hits[0]; if (h) this.queima(h.q, 3); } return a; },
    queima(q, s) { if (!q.dead) q.fogo = Math.max(q.fogo || 0, s); },
    incendio(x, z, y, r = 3, l = 7) { this.fgo.push({ x, y, z, r, l, c: 0 }); if (this.fgo.length > 6) this.fgo.shift(); for (const o of [...this.obs]) if (o.e.t === 'barrel' && Math.hypot(o.x - x, o.z - z) < r) this.pop(o); },
    molo() { const p = this.p; if (mode !== 'zplay' || this.car || this.fly) return; if (!p.mol) return toast('Sem molotov. Procure nos baús', 0, 'bad'); p.mol--; const c = Math.cos(p.pit + 0.12), s = -Math.sin(p.yaw), k = -Math.cos(p.yaw); this.mls.push({ x: p.x + s * 0.6, y: p.y + 1.6, z: p.z + k * 0.6, vx: s * c * 17 + p.vx * 0.5, vy: Math.sin(p.pit + 0.12) * 17 + 3, vz: k * c * 17 + p.vz * 0.5, l: 5 }); this.thr = 1; Snd.play('flip'); },

    horde(dt) {
      if (dt > 0) for (const q of this.zs) { if (!(q.fogo > 0) || q.dead) continue; q.fogo -= dt; q.fc = (q.fc || 0) - dt; if (Math.random() < dt * 26) puff(q.x + rnd(0.5 * q.s), q.y + (0.4 + Math.random() * 1.4) * q.s, q.z + rnd(0.5 * q.s), rnd(0.8), 1.6, rnd(0.8), 0.24 * q.s, 0.35, 5, -4, 1); if (q.fc < 0) { q.fc = 0.35; this.hurt(q, 9 + this.wave * 1.5, false, 0, 0, true); if (q.dead) this.nfogo = (this.nfogo || 0) + 1; } }
      horde.call(this, dt);
    },
    step(dt) { const p = this.p, s = p.spd, G = this.G; if (G.gira) p.spd = s * 0.72; step.call(this, dt); if (p.spd === s * 0.72 && G.gira) p.spd = s; },
    xstep(dt) {
      xstep.call(this, dt); const p = this.p, G = this.G; if (G.gira) { const on = (this.fire || this.aim) && p.relT <= 0 && p.ammo > 0; this.giro = clamp(this.giro + (on ? dt / 0.55 : -dt / 0.8), 0, 1); this.gsn = (this.gsn || 0) - dt; if (this.giro > 0.05 && this.gsn < 0) { this.gsn = 0.08; Snd.play('giro', this.giro); } } else this.giro = 0;
      for (const a of this.setas) {
        a.l -= dt; if (a.on) { if (Math.hypot(a.x - p.x, a.z - p.z) < 1.7 && Math.abs(a.y - p.y - 0.8) < 2.4) { a.l = 0; p.am.flecha = Math.min(p.am.flecha + 1, AMMO.flecha[1]); toast('Flecha recuperada', 0, 'good'); Snd.play('ui'); } continue; }
        a.vy -= 11 * dt; const v = Math.hypot(a.vx, a.vy, a.vz), L = v * dt, dx = a.vx / v, dy = a.vy / v, dz = a.vz / v, r = this.ray(a.x, a.y, a.z, dx, dy, dz), h = r.hits[0]; a.ax = Math.atan2(dy, Math.hypot(dx, dz)); a.ay = Math.atan2(-dx, -dz);
        if (h && h.t <= L) { this.hurt(h.q, a.dmg * (h.head ? p.head : 1), h.head, dx, dz); if (a.inc) this.queima(h.q, 4); this.mark = h.head ? 2 : 1; Snd.play(h.head ? 'headshot' : 'hit'); for (let i = 0; i < 6; i++) puff(a.x + dx * h.t, a.y + dy * h.t, a.z + dz * h.t, rnd(4), 1 + rnd(3), rnd(4), 0.22, 0.4, 4, 13, 0.95); if (chance(0.7)) { a.on = 1; a.x = h.q.x + rnd(0.6); a.z = h.q.z + rnd(0.6); a.y = this.floorY(a.x, a.z, h.q.y + 0.5) + 0.22; a.ax = -1; } else a.l = 0; continue; }
        const g = this.g(a.x + a.vx * dt, a.z + a.vz * dt); if (r.end <= L || a.y + a.vy * dt < g) { const m = Math.min(r.end, L); a.x += dx * m; a.z += dz * m; a.y = Math.max(a.y + dy * m, this.g(a.x, a.z) + 0.1); a.on = 1; Snd.play('chop'); } else { a.x += dx * L; a.y += dy * L; a.z += dz * L; }
      } this.setas = this.setas.filter(a => a.l > 0);
      for (const n of this.mls) { n.l -= dt; n.vy -= 15 * dt; n.x += n.vx * dt; n.y += n.vy * dt; n.z += n.vz * dt; if (Math.random() < 0.7) puff(n.x, n.y + 0.2, n.z, rnd(0.5), 0.6, rnd(0.5), 0.13, 0.25, 5, -2, 1); const g = this.ground(n.x, n.z, n.y + 0.6); if (n.y < g + 0.1 || this.zs.some(q => !q.dead && q.rise < 0.5 && Math.hypot(q.x - n.x, q.z - n.z) < 0.55 * q.s && n.y < q.y + 1.9 * q.s) || this.hray(n.x - n.vx * dt, n.y - n.vy * dt, n.z - n.vz * dt, n.vx, n.vy, n.vz, dt) < dt || n.l <= 0) { n.l = 0; Snd.play('vidro'); const y = this.ground(n.x, n.z, n.y + 0.6); this.incendio(n.x, n.z, y); for (let i = 0; i < 26; i++) puff(n.x, y + 0.2, n.z, rnd(9), 1 + Math.random() * 4, rnd(9), 0.5, 0.6, 5, 3, 1); } } this.mls = this.mls.filter(n => n.l > 0);
      for (const f of this.fgo) { f.l -= dt; f.c -= dt; const k = Math.min(f.l, 1); for (let i = 0; i < 2; i++) if (Math.random() < 0.7) { const a = Math.random() * 6.283, l = Math.sqrt(Math.random()) * f.r * k; puff(f.x + Math.cos(a) * l, f.y + 0.1, f.z + Math.sin(a) * l, rnd(0.5), 1.8 + Math.random() * 1.6, rnd(0.5), 0.32 + Math.random() * 0.3, 0.55, 5, -2, 1); } if (Math.random() < dt * 6) puff(f.x + rnd(f.r), f.y + 1.6, f.z + rnd(f.r), rnd(0.5), 1.2, rnd(0.5), 0.6, 1.5, 6, -0.6, 0.35); if (f.c < 0) { f.c = 0.3; Snd.play('fogo', clamp(1.4 - Math.hypot(f.x - p.x, f.z - p.z) / 25, 0, 1)); for (const q of this.zs) if (!q.dead && q.rise < 0.5 && Math.hypot(q.x - f.x, q.z - f.z) < f.r + 0.3 * q.s && Math.abs(q.y - f.y) < 2) this.queima(q, 2.6); if (Math.hypot(p.x - f.x, p.z - f.z) < f.r * 0.8 && Math.abs(p.y - f.y) < 1) this.bite(4, f.x, f.z); } } this.fgo = this.fgo.filter(f => f.l > 0);
    },

    // ---------- desenho ----------
    xdraw(o, put, F) {
      xdraw.call(this, o, put, F); const p = this.p, G = this.G; o.scale.setScalar(1);
      for (const a of this.setas) { o.position.set(a.x, a.y, a.z); o.rotation.set(a.ax || 0, a.ay || 0, 0, 'YXZ'); put(this.misc.seta, 'seta'); } for (const n of this.mls) { o.position.set(n.x, n.y, n.z); o.rotation.set(this.t * 11, 0, this.t * 4, 'XYZ'); put(this.misc.mol, 'mol'); }
      o.rotation.set(0, 0, 0, 'XYZ'); 
      if (this.giro > 0 && this.gm.giratoria) this.gm.giratoria.rotation.z = 0; const pi = G.id === 'pistola' || G.id === 'revolver' || G.id === 'pistolao'; if (this.mm.laser) { this.mm.laser.position.set(0.035, pi ? 0.0 : 0.012, pi ? -0.14 : -0.4); this.mm.incend.position.copy(this.mm.pente.position); if (this.mm.incend.visible) this.mm.incend.visible = pi || !!G.pel; }
      if (G.laser && !this.demo && mode === 'zplay' && this.gun.visible) { const c = Math.cos(p.pit), dx = -Math.sin(p.yaw) * c, dy = Math.sin(p.pit), dz = -Math.cos(p.yaw) * c, k = this.lr, r = this.ray(p.x, p.y + this.eh, p.z, dx, dy, dz), t = r.hits[0] ? r.hits[0].t : r.end; this.lr = k; if (t < 120) { o.position.set(p.x + dx * (t - 0.08), p.y + this.eh + dy * (t - 0.08), p.z + dz * (t - 0.08)); o.scale.setScalar(0.7 + t * 0.11); put(this.misc.lasd, 'lasd'); o.scale.setScalar(1); } }
    },
    hud() { hud.call(this); const p = this.p, r = this.G.rar || 0; this.set('zmol', p.mol || 0); if (this.ui.zrar !== r) { this.ui.zrar = r; $('zgname').style.color = RCOR[r]; } },
    xbind() { xbind.call(this); addEventListener('keydown', e => { if (e.code === 'KeyU' && this.on && !this.demo && !e.repeat) this.molo(); }); $('zbo').onclick = () => this.molo(); $('zbz').onclick = () => this.luz(); },
  });
}
