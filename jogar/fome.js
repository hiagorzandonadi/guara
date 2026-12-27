// Fome, bichos para caçar, carne, fogueira que assa, esquenta e cura.
ACTS[2][1].push(['KeyK', 'Comer']); ACTS[3][1].push(['KeyO', 'Montar fogueira']); KDEF.push('KeyK', 'KeyO'); KEEP.push('fome', 'crua', 'assada', 'coco');
NOVAS.push(['Sobreviver', ['Fome: coma para não perder vida', 'Veado, javali, coelho e galinha para caçar', 'Javali ferido vem para cima', 'Capivara também dá carne', 'Fogueira que assa a carne, ilumina e cura', 'Coco quando você derruba uma palmeira', 'Carne crua pode fazer mal']]);
{
  // tamanho, vida, velocidade fugindo, carne, distância em que se assusta, altura e raio do corpo, pernas [x, y, z]
  const BICHO = {
    veado: { n: 'Veado', hp: 90, v: 8.6, c: 4, sus: 17, y: 1.0, r: 0.62, pe: [[0.15, 0.82, 0.42], [-0.15, 0.82, 0.42], [0.15, 0.82, -0.42], [-0.15, 0.82, -0.42]] },
    javali: { n: 'Javali', hp: 130, v: 7.2, c: 3, sus: 8, y: 0.62, r: 0.55, pe: [[0.18, 0.42, 0.34], [-0.18, 0.42, 0.34], [0.18, 0.42, -0.36], [-0.18, 0.42, -0.36]] },
    coelho: { n: 'Coelho', hp: 20, v: 7.8, c: 1, sus: 10, y: 0.22, r: 0.36, pe: [[0.07, 0.14, 0.1], [-0.07, 0.14, 0.1], [0.08, 0.14, -0.1], [-0.08, 0.14, -0.1]] },
    galinha: { n: 'Galinha', hp: 15, v: 4.6, c: 1, sus: 6, y: 0.34, r: 0.36, pe: [[0.06, 0.24, 0], [-0.06, 0.24, 0]] },
    capi: { n: 'Capivara', hp: 60, c: 2, y: 0.6, r: 0.6, pe: [] },
  };
  const S = (r, c, p, s) => part(Sph(r, 16, 12), c, { p, s }), par = f => [1, -1].flatMap(f);
  const pedra = i => { const a = i * 0.698; return part(Sph(0.13 + (i % 3) * 0.02, 7, 5), ['#77736c', '#5f5b55', '#8b867c'][i % 3], { p: [Math.cos(a) * 0.58, 0.05, Math.sin(a) * 0.58], s: [1, 0.8, 1.15], r: [i, i * 2, 0] }); };
  const bife = (c, g) => [part(Sph(0.1, 16, 12), c, { s: [1.15, 0.62, 1] }), part(Sph(0.075, 14, 10), g, { p: [0.05, 0.012, 0.01], s: [1, 0.6, 1.05] }), log([-0.08, 0, 0], [-0.22, 0.005, 0], 0.016, '#efe5cf'), part(Sph(0.026, 9, 7), '#efe5cf', { p: [-0.225, 0.013, 0.012] }), part(Sph(0.026, 9, 7), '#efe5cf', { p: [-0.225, -0.008, -0.012] })];
  const M4 = ['xinit', 'xreset', 'xstep', 'xdraw', 'xbind', 'near', 'use', 'bullet', 'strike', 'blast', 'fell', 'hud', 'keep'].reduce((o, k) => (o[k] = Z[k], o), {}), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler(), A = new THREE.Vector3();
  const play = Snd.play; Snd.play = function (k, n = 0) {
    if (!/^(morde|frita|bicho|acende)$/.test(k)) return play.call(this, k, n); if (!this.ctx || this.ctx.state !== 'running') return; const t = this.ctx.currentTime, o = this.out;
    if (k === 'morde') for (let i = 0; i < 3; i++) this.hiss(t + i * 0.045, 0.04, 0.2 - i * 0.04, 1900 - i * 500, 'bandpass', o); if (k === 'frita') this.hiss(t, 0.35, 0.035 * n, 5200, 'highpass', o); if (k === 'acende') { this.hiss(t, 0.5, 0.2, 900, 'bandpass', o); this.hiss(t + 0.25, 0.7, 0.16, 420, 'lowpass', o); }
    if (k === 'bicho') { const [f, g, d, w] = [[620, 380, 0.28, 'triangle'], [240, 95, 0.5, 'sawtooth'], [1500, 1900, 0.16, 'sine'], [880, 520, 0.3, 'sawtooth']][n], s = this.ctx.createOscillator(), v = this.ctx.createGain(); s.type = w; s.frequency.setValueAtTime(f, t); s.frequency.exponentialRampToValueAtTime(g, t + d); v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(0.1, t + 0.03); v.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(v); v.connect(o); s.start(t); s.stop(t + d + 0.05); }
  };
  const VOZ = { veado: 0, capi: 0, javali: 1, coelho: 2, galinha: 3 }, seco = (x, z) => Terrain.h(-z, x) > 0.25;

  Object.assign(Z, {
    xinit(im) {
      M4.xinit.call(this, im); const m = this.misc; 
      const T = '#5b3d25', T2 = '#1c1613'; m.fogu = im(merge([...[...Array(9).keys()].map(pedra), part(Cyl(0.5, 0.55, 0.05, 18), T2, { p: [0, 0.02, 0] }), ...[0, 1, 2, 3, 4].map(i => { const a = i * 1.257; return log([Math.cos(a) * 0.46, 0.07, Math.sin(a) * 0.46], [Math.cos(a) * -0.05, 0.36, Math.sin(a) * -0.05], 0.052, i % 2 ? T : T2); }), ...par(s => [log([s * 0.78, 0, 0], [s * 0.74, 0.92, 0], 0.028, T), log([s * 0.74, 0.9, 0], [s * 0.8, 1.04, 0.07], 0.018, T), log([s * 0.74, 0.9, 0], [s * 0.8, 1.04, -0.07], 0.018, T)]), log([-0.95, 0.97, 0], [0.95, 0.97, 0], 0.017, '#8a8f94')]), 8);
      m.crua = im(merge(bife('#a92a26', '#d8685c')), 40); m.assada = im(merge(bife('#6b3518', '#95552a')), 40); m.coco = im(merge([part(Sph(0.1, 16, 12), '#5a3a20', {}), part(Cyl(0.075, 0.08, 0.03, 16), '#f5efe0', { p: [0, 0.075, 0] })]), 12); for (const k of ['crua', 'assada', 'coco']) this.misc[k].layers.set(0);
      const G = c => gunIcon(merge(bife(...c).map(q => q)), 88, 64); ICON.crua = G(['#a92a26', '#d8685c']); ICON.assada = G(['#6b3518', '#95552a']); ICON.coco = gunIcon(merge([part(Sph(0.1, 16, 12), '#5a3a20', {}), part(Cyl(0.075, 0.08, 0.03, 16), '#f5efe0', { p: [0, 0.075, 0] })]), 88, 64);
    },
    keep() { M4.keep.call(this); if (this.demo || this.p.hp <= 0 || !save.world) return; save.world.fogs = (this.fogs || []).slice(-6).map(f => [f.x, f.y, f.z].map(v => Math.round(v * 100) / 100)); store(); },
    xreset() { const W = this.load; this.caca = []; this.fogs = W && Array.isArray(W.fogs) ? W.fogs.map(([x, y, z]) => ({ x, y, z, n: 0, ok: 0, t: 0, l: 0 })) : []; this.bct = 1; this.comT = 0; this.comK = ''; this.fav = 0; M4.xreset.call(this); const p = this.p; for (const [k, v] of [['fome', 100], ['crua', 0], ['assada', 0], ['coco', 1]]) if (typeof p[k] !== 'number') p[k] = v; },

    // ---------- bichos ----------
    nasceB() {
      const p = this.p; for (let i = 0; i < 14; i++) { const a = Math.random() * 6.283, l = 38 + Math.random() * 55, x = p.x + Math.sin(a) * l, z = p.z + Math.cos(a) * l; if (!seco(x, z) || (this.hs.length && this.hin(x, z))) continue; const w = Terrain.bw(-z, x), r = Math.random(), k = w[0] > 0.5 ? r < 0.45 ? 'veado' : r < 0.7 ? 'javali' : 'coelho' : w[1] > 0.5 ? 'galinha' : w[2] > 0.5 ? r < 0.6 ? 'veado' : 'coelho' : r < 0.4 ? 'galinha' : r < 0.75 ? 'coelho' : r < 0.9 ? 'veado' : 'javali';
        for (let j = 0; j < (k === 'galinha' ? 3 : k === 'veado' ? 2 : 1); j++) this.caca.push({ k, x: x + rnd(3), z: z + rnd(3), y: this.g(x, z), yaw: a, hp: BICHO[k].hp, t: Math.random() * 4, v: 0, w: a, ph: 0, s: 0.9 + Math.random() * 0.22, med: 0, rai: 0, cd: 0 }); return; }
    },
    fereB(c, d, x, y, z) {
      if (c.dead) return; const B = BICHO[c.k]; c.hp -= d; c.med = 7; if (c.k === 'javali') c.rai = 9; for (let i = 0; i < 6; i++) puff(x, y, z, rnd(3), 1 + Math.random() * 2, rnd(3), 0.16, 0.45, 4, 12, 0.9); this.mark = 1; Snd.play('bicho', VOZ[c.k]); for (const o of this.caca) if (Math.hypot(o.x - c.x, o.z - c.z) < 25) o.med = Math.max(o.med, 5);
      if (c.hp <= 0) { c.dead = 0.001; c.rol = rnd(2) > 0 ? 1 : -1; this.score += 50; this.gxp(B.c * 4); this.mancha && this.mancha(c.x, this.g(c.x, c.z), c.z, 0.5); if (!save.caca) { save.caca = 1; store(); toast(this.touch ? 'Chegue perto e toque em Carne' : `Chegue perto e aperte ${kn('KeyE')} para tirar a carne`, 0, 'good'); } }
    },
    bichosB(dt) {
      const p = this.p; if ((this.bct -= dt) < 0) { this.bct = 3; this.caca = this.caca.filter(c => Math.hypot(c.x - p.x, c.z - p.z) < 135 && !(c.dead > 90) && !c.fim); if (this.caca.filter(c => !c.dead).length < 7) this.nasceB(); }
      for (const c of this.capis) if (c.hp === undefined) { c.hp = 60; c.k = 'capi'; c.s = 1; c.med = 0; }
      for (const c of this.caca) {
        c.y = Math.max(this.g(c.x, c.z), c.dead ? -0.2 : 0); if (c.dead) { c.dead += dt; continue; } const B = BICHO[c.k], dx = c.x - p.x, dz = c.z - p.z, l = Math.hypot(dx, dz) || 1; c.t -= dt; c.med -= dt; c.rai -= dt; c.cd -= dt; const alto = p.sprint || this.car ? 1.7 : this.keys.KeyC ? 0.45 : 1; let alvo = 0;
        if (c.rai > 0 && l < 40 && p.hp > 0 && !this.car && !this.fly) { alvo = B.v; c.w = Math.atan2(-dx, -dz); if (l < 1.5) { alvo = 0; if (l < 1.1) { c.v = 0; c.x = p.x + dx / l * 1.1; c.z = p.z + dz / l * 1.1; } if (c.cd < 0) { c.cd = 1.3; this.mord(p, 9, c.x, c.z); Snd.play('bicho', 1); } } } else if (l < B.sus * alto || c.med > 0) { if (c.med <= 0 && l < 30) Snd.play('bicho', VOZ[c.k]); c.med = Math.max(c.med, 2.5); alvo = B.v; if (c.t < 0) { c.t = 0.6 + Math.random(); c.w = Math.atan2(dx, dz) + rnd(0.7); } } else if (c.t < 0) { c.t = 2 + Math.random() * 5; c.an = Math.random() < 0.5; c.w = c.yaw + rnd(1.6); } else alvo = c.an ? 0.9 : 0;
        const fx = c.x + Math.sin(c.w) * 3, fz = c.z + Math.cos(c.w) * 3; if (alvo && (!seco(fx, fz) || this.hs.length && this.hin(fx, fz))) { c.w += 1.9; c.t = 0.8; } let a = c.w - c.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); c.yaw += a * (1 - Math.exp(-(alvo > 2 ? 7 : 2.5) * dt)); c.v += (alvo - c.v) * (1 - Math.exp(-5 * dt)); const nx = c.x + Math.sin(c.yaw) * c.v * dt, nz = c.z + Math.cos(c.yaw) * c.v * dt; if (seco(nx, nz) && !(this.hs.length && this.hin(nx, nz))) { c.x = nx; c.z = nz; } c.ph += dt * (3 + c.v * 1.9) * (c.v > 0.2 ? 1 : 0) / Math.sqrt(B.y + 0.35);
      }
      if (this.car && Math.abs(this.car.v) > 6) for (const c of [...this.caca, ...this.capis]) if (!c.dead && Math.hypot(c.x - this.car.x, c.z - this.car.z) < 2.2 && Math.abs((this.car.alt || 0)) < 1.5) this.fereB(c, 200, c.x, c.y + 0.5, c.z);
      const morta = this.capis.filter(c => c.dead); if (morta.length) { this.capis = this.capis.filter(c => !c.dead); this.caca.push(...morta); }
    },
    vivos() { return [...this.caca, ...this.capis].filter(c => !c.dead && c.hp !== undefined); },
    bullet(G, i) {
      const a = M4.bullet.call(this, G, i), L = this.lr; if (this.demo || !L || !this.caca) return a; const [ox, oy, oz, dx, dy, dz] = L.a; let m = L.r.end + 0.8, h = null; for (const c of this.caca) if (Math.hypot(c.x - ox, c.z - oz) < 25) c.med = Math.max(c.med, 4); for (const c of this.vivos()) { const B = BICHO[c.k], x = c.x - ox, y = c.y + B.y * c.s - oy, z = c.z - oz, t = x * dx + y * dy + z * dz; if (t > 0 && t < m && x * x + y * y + z * z - t * t < B.r * B.r) { m = t; h = c; } } if (h) this.fereB(h, this.p.dmg * G.dmg, ox + dx * (m - 0.2), oy + dy * (m - 0.2), oz + dz * (m - 0.2)); return a;
    },
    strike(w) { const r = M4.strike.call(this, w), p = this.p, G = this.G; if (this.demo) return r; const s = -Math.sin(p.yaw), c = -Math.cos(p.yaw); for (const q of this.vivos()) { const a = q.x - p.x, d = q.z - p.z, l = Math.hypot(a, d) || 1; if (l < 2.7 && Math.abs(q.y - p.y) < 2 && (a * s + d * c) / l > 0.6) { this.fereB(q, p.dmg * (G.dmg || 1), q.x, q.y + 0.5, q.z); Snd.play('hit'); return 1; } } return r; },
    blast(x, y, z, r, ...a) { const o = M4.blast.call(this, x, y, z, r, ...a); if (this.caca && !this.demo) for (const c of this.vivos()) if (Math.hypot(c.x - x, c.z - z) < r) this.fereB(c, 200, c.x, c.y + 0.4, c.z); return o; },
    fell(o, s, c) { const was = o.e.gone; M4.fell.call(this, o, s, c); if (!was && !this.demo && o.e.t === 'palm') { this.p.coco = Math.min(this.p.coco + 2, 20); toast('+2 cocos', 0, 'good'); } },

    // ---------- fogueira ----------
    fogueira() {
      const p = this.p; if (mode !== 'zplay' || this.car || this.fly || this.build || p.air) return; if (p.wood < 8) return toast('A fogueira pede 8 de madeira', 0, 'bad'); const x = p.x - Math.sin(p.yaw) * 2.1, z = p.z - Math.cos(p.yaw) * 2.1; if (Terrain.h(-z, x) < 0.1) return toast('Na água não acende', 0, 'bad'); if (this.fogs.some(f => Math.hypot(f.x - x, f.z - z) < 2.5)) return toast('Já tem uma fogueira aqui', 0, 'bad');
      p.wood -= 8; this.fogs.push({ x, y: this.floorY(x, z, p.y + 0.6), z, n: 0, ok: 0, t: 0, l: 0, meu: 1 }); if (this.fogs.length > 6) this.fogs.shift(); Snd.play('acende'); toast(p.crua > 0 ? 'Fogueira acesa: agora asse a carne' : 'Fogueira acesa', 0, 'good');
    },
    perto() { const p = this.p; return (this.fogs || []).find(f => Math.hypot(f.x - p.x, f.z - p.z) < 2.6 && Math.abs(f.y - p.y) < 2.2); },
    near() {
      const n = M4.near.call(this), p = this.p; if (this.demo || this.fly || this.car || p.air || !this.caca || n && !/^(nowolf|jan|tel|capi)$/.test(n.k)) return n;
      const c = this.caca.find(c => c.dead > 0.5 && !c.fim && Math.hypot(c.x - p.x, c.z - p.z) < 2.3); if (c) return { k: 'carn', b: 'Carne', t: 'tirar a carne', c }; const f = this.perto(); if (f && f.ok) return { k: 'fogo', b: 'Pegar', t: `pegar ${f.ok > 1 ? f.ok + ' carnes assadas' : 'a carne assada'}`, f }; if (f && !f.n && p.crua > 0) return { k: 'fogo', b: 'Assar', t: 'assar a carne', f }; return n;
    },
    use(...a) {
      const n = this.near(), p = this.p; if (!n || !/^(carn|fogo)$/.test(n.k)) return M4.use.apply(this, a);
      if (n.k === 'carn') { const c = n.c, B = BICHO[c.k]; c.fim = 1; p.crua = Math.min(p.crua + B.c, 30); Snd.play('morde'); toast(`+${B.c} ${B.c > 1 ? 'carnes cruas' : 'carne crua'}`, 0, 'good'); for (let i = 0; i < 12; i++) puff(c.x + rnd(0.6), c.y + 0.3, c.z + rnd(0.6), rnd(2), 1.5, rnd(2), 0.18, 0.5, 4, 9, 1); this.ev('caca'); if (!this.perto() && save.caca < 2) { save.caca = 2; store(); toast(this.touch ? 'Toque em Fogueira para assar' : `${kn('KeyO')} fabrica a fogueira para assar`, 0, 'good'); } return; }
      const f = n.f; if (f.ok) { p.assada = Math.min(p.assada + f.ok, 30); toast(`+${f.ok} ${f.ok > 1 ? 'carnes assadas' : 'carne assada'}`, 0, 'good'); f.ok = 0; Snd.play('perfect'); return; } f.n = Math.min(p.crua, 4); p.crua -= f.n; f.t = 0; f.meu = 1; Snd.play('frita', 3); toast('Assando: fica pronta em 9 segundos', 0, 'good');
    },
    comer(q) {
      const p = this.p; if (mode !== 'zplay' || this.comT > 0 || p.hp <= 0) return; if (p.fome > 97 && p.hp >= p.max) return toast('Barriga cheia', 0, 'good'); const k = p[q] > 0 ? q : p.assada > 0 ? 'assada' : p.milho > 0 ? 'milho' : p.coco > 0 ? 'coco' : p.crua > 0 ? 'crua' : ''; if (!k) return toast('Sem comida. Cace um bicho ou derrube uma palmeira', 0, 'bad'); p[k]--; this.comK = k; this.comT = 1.5; this.mor = 3;
    },
    xstep(dt) {
      M4.xstep.call(this, dt); if (this.demo || !this.caca) return; const p = this.p; this.bichosB(dt); if (p.hp > 0) {
        const antes = p.fome; p.fome = Math.max(p.fome - dt * (this.car || this.fly ? 0.07 : p.sprint ? 0.17 : 0.1), 0); if (antes >= 30 && p.fome < 30) toast(this.touch ? 'Você está com fome: toque em Comer' : `Você está com fome: ${kn('KeyK')} come`, 0, 'bad'); if (p.fome <= 0) { p.hp = Math.max(p.hp - dt * 0.9, Math.min(p.hp, 12)); if ((this.fav -= dt) < 0) { this.fav = 14; toast('Você está morrendo de fome', 0, 'bad'); } } else if (p.fome > 70 && !(p.hurt > 0.05)) p.hp = Math.min(p.hp + dt * 0.5, Math.max(p.hp, p.max));
      }
      if (this.comT > 0) { const a = this.comT; this.comT -= dt; p.swap = Math.max(p.swap, 0.3); const q = Math.floor(this.comT / 0.42); if (q !== this.mor && this.comK !== 'agua') { this.mor = q; Snd.play('morde'); } if (this.comT <= 0 && a > 0) { const [f, h] = { assada: [40, 18], coco: [14, 4], crua: [10, 0], milho: [26, 8], agua: [0, 0] }[this.comK]; if (p.agua !== undefined) p.agua = Math.min(p.agua + ({ agua: 45, coco: 18 }[this.comK] || 0), 100); p.fome = Math.min(p.fome + f, 100); p.hp = Math.min(p.hp + h, Math.max(p.hp, p.max)); if (this.comK === 'crua' && Math.random() < 0.45) { p.hp = Math.max(p.hp - 14, 1); toast('A carne crua fez mal', 0, 'bad'); } else toast({ assada: 'Carne assada: fome +40, vida +18', coco: 'Coco: fome +14', crua: 'Carne crua: fome +10', milho: 'Milho: fome +26, vida +8', agua: 'Água: sede +45' }[this.comK], 0, 'good'); } }
      let L = null, m = 17; for (const f of this.fogs) {
        const l = Math.hypot(f.x - p.x, f.z - p.z); if (f.n) { f.t += dt; if (f.t > 9) { f.ok = f.n; f.n = 0; Snd.play('perfect'); if (l < 30) toast('Carne no ponto', 0, 'good'); } } if (l > 70) continue; if (l < m) { m = l; L = f; } if (l < 3.4 && p.hp > 0) p.hp = Math.min(p.hp + dt * 1.2, Math.max(p.hp, p.max));
        if ((f.l -= dt) < 0) { f.l = 0.045; puff(f.x + rnd(0.22), f.y + 0.2, f.z + rnd(0.22), rnd(0.3), 1.3 + Math.random() * 0.8, rnd(0.3), 0.3, 0.42, 5, -0.6, 1); if (Math.random() < 0.16) puff(f.x + rnd(0.2), f.y + 0.9, f.z + rnd(0.2), rnd(0.3), 0.9, rnd(0.3), 0.32, 1.7, 0, -0.4, 0.5); if (Math.random() < 0.08) puff(f.x, f.y + 0.4, f.z, rnd(1.6), 2.2, rnd(1.6), 0.04, 0.9, 5, 1, 1); if (l < 12 && Math.random() < 0.1) Snd.play('frita', f.n ? 2.2 : 0.7); }
      } if (L) { const v = U.uLamp.value[1]; v.set(L.x, L.y + 0.9, L.z, (0.3 + U.uNight.value * 1.25) * (0.9 + 0.1 * Math.sin(this.t * 13) + 0.06 * Math.sin(this.t * 31))); }
    },

    // ---------- tela ----------
    hud() {
      M4.hud.call(this); const p = this.p, f = p.fome === undefined ? 100 : p.fome, n = (p.assada || 0) + (p.coco || 0) + (p.crua || 0) + (p.milho || 0) + (p.cant || 0), h = `${p.milho}|${p.cant}|${p.agua < 82}|${Math.round(f)}|${p.assada}|${p.coco}|${p.crua}|${f < 85 && n > 0}|${p.wood >= 8 && p.crua > 0}`; if (this.ui.fome === h) return; this.ui.fome = h; $('zfm').style.width = f + '%'; $('zfm').style.background = f < 30 ? '#ff4a2e' : '#f0a13a'; $('zfn').innerHTML = [['agua', p.cant], ['assada', p.assada], ['milho', p.milho], ['coco', p.coco], ['crua', p.crua]].filter(q => q[1] > 0).map(([k, v]) => `<span><img alt="${{ agua: 'Cantil', milho: 'Milho', assada: 'Carne assada', coco: 'Coco', crua: 'Carne crua' }[k]}" src="${ICON[k]}">${v}</span>`).join('') || '<span>Sem comida</span>'; $('zbk').hidden = !(this.touch && n > 0 && (f < 92 || p.agua < 82)); $('zbq').hidden = !(this.touch && p.wood >= 8 && p.crua > 0);
    },
    xbind() { M4.xbind.call(this); addEventListener('keydown', e => { if (e.repeat || !this.on || this.demo || mode !== 'zplay') return; if (e.code === 'KeyK') this.comer(); if (e.code === 'KeyO') this.fogueira(); }); $('zbk').onclick = () => this.comer(); $('zbag').addEventListener('click', e => { const b = e.target.closest('[data-come]'); if (!b || !this.p[b.dataset.come === 'agua' ? 'cant' : b.dataset.come]) return; this.inv(false); this.comer(b.dataset.come); }); $('zbq').onclick = () => this.fogueira(); },
    xdraw(o, put, F) {
      M4.xdraw.call(this, o, put, F); if (!this.caca) return; const p = this.p, por = (k, c, x, y, z, r) => { A.set(x, y, z).multiplyScalar(c.s).applyQuaternion(Q); o.position.set(c.x + A.x, c.y + A.y, c.z + A.z); if (r === undefined) o.quaternion.copy(Q); else o.quaternion.copy(Q).multiply(Q2.setFromEuler(E.set(r, 0, 0))); put(this.misc[k], k); };
      for (const c of this.caca) {
        if (!c.fim) this.bichoA(c, o, put);
      }
      o.scale.setScalar(1); for (const f of this.fogs) { o.position.set(f.x, f.y, f.z); o.rotation.set(0, 0, 0); if (!f.deB) put(this.misc.fogu, 'fogu'); const n = f.n || f.ok; for (let i = 0; i < n; i++) { o.position.set(f.x + (i - (n - 1) / 2) * 0.27, f.y + 0.95, f.z); o.rotation.set(this.t * (f.n ? 1.4 : 0), 1.57, 0, 'YXZ'); o.scale.setScalar(1.05); const k = f.ok || f.t > 5.5 ? 'assada' : 'crua'; put(this.misc[k], k); } o.scale.setScalar(1); }
      if (this.comT > 0 && mode === 'zplay') { const u = 1 - this.comT / 1.5, e = Math.min(u * 5, 1, this.comT * 7), b = Math.abs(Math.sin(u * 11)) * 0.03; A.set(0.06, -0.36 + 0.24 * e + b, -0.42).applyQuaternion(cam.quaternion); o.position.copy(cam.position).add(A); o.quaternion.copy(cam.quaternion).multiply(Q2.setFromEuler(E.set(0.5, 0.5 + b * 4, -0.5))); o.scale.setScalar(0.85 * (1 - 0.45 * Math.floor(u * 3.5) / 3)); put(this.misc[this.comK], this.comK); o.scale.setScalar(1); } o.rotation.set(0, 0, 0, 'XYZ');
    },
  });
}
