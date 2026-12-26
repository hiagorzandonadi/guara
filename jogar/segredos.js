// Segredos: coisas escondidas pelo mapa que nenhuma missão conta. Cada uma dá um prêmio na primeira vez e continua funcionando depois.
{
  const N = 7, OU = '#e8b23a', PE = '#8d8f92', LUGARES = { pato: [44, 172, 0.4], lapide: [-352, 604, 0.45], som: [300, 436, 0.6], lobo: [-468, 96, 2.4], mesa: [322, 44, 0.45] }, DISCO = [-404, 716];
  const MALHA = {
    pato: () => merge([part(Sph(1, 22, 16), '#f6c917', { p: [0, 0.75, 0], s: [1, 0.72, 1.3] }), part(Sph(0.6, 20, 14), '#f6c917', { p: [0, 1.75, 0.72] }), part(Sph(0.3, 14, 10), '#ee7a1c', { p: [0, 1.66, 1.3], s: [1.1, 0.42, 1] }), part(Sph(0.4, 12, 10), '#eebf10', { p: [0, 1.12, -1.2], s: [0.7, 0.7, 1] }), ...[1, -1].flatMap(s => [part(Sph(0.5, 14, 10), '#eebf10', { p: [s * 0.92, 0.9, -0.1], s: [0.35, 0.6, 1.3] }), part(Sph(0.09, 10, 8), '#15181b', { p: [s * 0.3, 1.94, 1.21] })])]),
    lapide: () => merge([part(Box(1.7, 0.22, 0.8), '#6f7275', { p: [0, 0.11, 0] }), part(Box(1.4, 1.5, 0.22), PE, { p: [0, 0.95, 0] }), part(Cyl(0.7, 0.7, 0.22, 24), PE, { p: [0, 1.7, 0], r: [Math.PI / 2, 0, 0] }), ...letreiro('DESCANSA', 0.17, '#2b2d30', 0, 1.72, 0.12), ...letreiro('A FOTO DE', 0.13, '#2b2d30', 0, 1.42, 0.12), ...letreiro('XXVIII GB', 0.17, '#7a1f16', 0, 1.12, 0.12), part(Box(1.5, 0.1, 2), '#5b4531', { p: [0, 0.05, 1.3] })]),
    som: () => merge([part(Box(1.15, 0.6, 0.34), '#c3281a', { p: [0, 0.32, 0] }), part(Box(0.95, 0.06, 0.08), '#22262a', { p: [0, 0.8, 0] }), ...[1, -1].flatMap(s => [part(Box(0.06, 0.2, 0.08), '#22262a', { p: [s * 0.45, 0.7, 0] }), part(Cyl(0.2, 0.2, 0.05, 20), '#17191c', { p: [s * 0.36, 0.3, 0.18], r: [Math.PI / 2, 0, 0] }), part(Cyl(0.09, 0.12, 0.05, 16), '#aab2ba', { p: [s * 0.36, 0.3, 0.2], r: [Math.PI / 2, 0, 0] })]), part(Box(0.26, 0.2, 0.03), '#d8dde1', { p: [0, 0.4, 0.18] })]),
    lobo: () => merge([part(Cyl(0.95, 1.1, 0.5, 8), '#77705f', { p: [0, 0.25, 0] }), part(Sph(0.36, 18, 12), OU, { p: [0, 1.75, 0], s: [0.8, 0.9, 1.7] }), part(Cyl(0.13, 0.2, 0.7, 12), OU, { p: [0, 2.16, 0.62], r: [0.55, 0, 0] }), part(Sph(0.22, 16, 12), OU, { p: [0, 2.5, 0.86], s: [0.9, 0.9, 1.1] }), part(Cyl(0.05, 0.12, 0.42, 12), OU, { p: [0, 2.6, 1.17], r: [1.2, 0, 0] }), part(Sph(0.16, 12, 10), OU, { p: [0, 1.66, -0.85], s: [0.8, 0.8, 1.9] }), ...[1, -1].flatMap(s => [part(Cyl(0.005, 0.11, 0.36, 8), OU, { p: [s * 0.14, 2.83, 0.8], r: [-0.1, 0, -s * 0.24] }), ...[0.4, -0.42].map(z => part(Cyl(0.075, 0.05, 1.2, 10), OU, { p: [s * 0.17, 1.05, z] }))])]),
    mesa: () => merge([part(Cyl(0.75, 0.75, 0.07, 28), '#6b4327', { p: [0, 0.8, 0] }), part(Cyl(0.08, 0.1, 0.78, 12), '#4a2d1a', { p: [0, 0.4, 0] }), part(Cyl(0.42, 0.45, 0.05, 20), '#4a2d1a', { p: [0, 0.03, 0] }), ...[1, -1].flatMap(s => [part(Box(0.52, 0.07, 0.5), '#5a1620', { p: [s * 1.15, 0.5, 0] }), part(Box(0.07, 0.75, 0.5), '#5a1620', { p: [s * 1.38, 0.88, 0] }), part(Cyl(0.05, 0.035, 0.13, 12), '#d8dde1', { p: [s * 0.3, 0.9, 0.12] }), ...[0.2, -0.2].flatMap(z => [0.95, 1.36].map(x => part(Cyl(0.03, 0.025, 0.48, 8), '#3a2415', { p: [s * x, 0.24, z] })))]), part(Box(3.5, 0.95, 0.1), '#2a1d14', { p: [0, 2.35, -0.9] }), ...[1, -1].map(s => part(Cyl(0.06, 0.07, 2.4, 10), '#3a2415', { p: [s * 1.5, 1.2, -0.9] })), ...letreiro('JUAN', 0.32, OU, 0, 2.56, -0.83), ...letreiro('HIAGOR', 0.32, OU, 0, 2.12, -0.83)]),
    disco: () => merge([part(Sph(1, 30, 12), '#8f9aa5', { p: [0, 0, 0], s: [5, 0.75, 5] }), part(Sph(1.9, 22, 14), '#2f6f78', { p: [0, 0.6, 0], s: [1, 0.8, 1] }), ...Array.from({ length: 10 }, (_, i) => glowPart(Sph(0.26, 8, 6), i % 2 ? '#7dffb0' : '#ffd36a', 2.4, { p: [Math.cos(i * 0.628) * 4.1, -0.32, Math.sin(i * 0.628) * 4.1] }))])
  };
  const BOTAO = { pato: ['Apertar', 'apertar o pato'], lapide: ['Rezar', 'prestar homenagem'], som: ['Ligar', 'ligar o som'], lobo: ['Tocar', 'tocar no guará de ouro'], mesa: ['Sentar', 'fazer um brinde'] };
  const lista = () => Array.isArray(save.seg) ? save.seg : save.seg = [], luz = Z.sunAt;
  // prêmio só na primeira vez de cada segredo
  const acha = (id, nome, dar) => { const L = lista(); if (L.includes(id)) return false; L.push(id); store(); dar(); Snd.play('up'); toast(`Segredo ${L.length} de ${N}: ${nome}`, 0, 'big'); if (L.length === N) { Z.p.max += 50; Z.p.hp = Z.p.max; toast('Você achou todos! +50 de vida máxima neste mundo', 0, 'good'); } return true; };
  const festa = (x, y, z, n = 26) => { for (let i = 0; i < n; i++) puff(x, y, z, rnd(5), 2 + Math.random() * 4, rnd(5), 0.1, 1.2, 5, 7, 1); };
  const nota = (f, t, d, v, w) => { const c = Snd.ctx; if (c && !save.mute) Snd.tone(f, c.currentTime + t, d, v, w); };
  const FAZ = {
    pato() { this.patoT = 0.5; nota(620, 0, 0.13, 0.3, 'sawtooth'); nota(430, 0.12, 0.2, 0.3, 'sawtooth'); if (!acha('pato', 'o pato de borracha', () => { this.p.coco = (this.p.coco || 0) + 3; })) toast('Quá', 0, ''); },
    lapide() { if (!acha('lapide', 'a foto que ninguém baixou', () => { this.p.metal += 28; toast('+28 de sucata. Um por giga', 0, 'good'); })) toast('Descanse em paz, foto de 28 GB', 0, ''); },
    som() { this.somT = 12; [0, 1, 2, 3, 4, 5].forEach(b => [220, 277, 330, 440, 330, 277, 247, 294].forEach((f, i) => { nota(f, b * 2 + i * 0.25, 0.2, 0.13, 'square'); if (i % 2 === 0) nota(70, b * 2 + i * 0.25, 0.16, 0.42, 'sine'); })); if (!acha('som', 'o baile dos mortos', () => { this.p.nades += 2; })) toast('Eles não resistem a essa música', 0, ''); },
    lobo() { this.p.hp = this.p.max; if (!acha('lobo', 'o guará de ouro', () => { this.gxp(300); })) toast('Vida cheia', 0, 'good'); },
    mesa() { this.p.hp = this.p.max; nota(1900, 0, 0.5, 0.16, 'sine'); nota(2500, 0.04, 0.6, 0.12, 'sine'); if (!acha('mesa', 'a mesa dos donos do jogo', () => { this.p.kits++; this.p.mol++; })) toast('Saúde! Ao Juan e ao Hiagor', 0, 'good'); }
  };
  const V = { xinit: Z.xinit, xdraw: Z.xdraw, step: Z.step, near: Z.near, use: Z.use };
  Object.assign(Z, {
    segP() { const p = this.p; for (const k in LUGARES) { const [x, d] = LUGARES[k]; if (Math.hypot(p.x - x, p.z + d) < (k === 'pato' ? 3 : 2.6)) return k; } return null; },
    xinit(im) { V.xinit.call(this, im); for (const k in MALHA) this.misc['sg_' + k] = im(MALHA[k](), 1); this.patoT = this.somT = this.discoT = 0; },
    near() { const n = V.near.call(this); if (n && n.k !== 'nowolf' || this.demo || this.car || this.fly || this.build || this.G.board || this.esc) return n; const k = this.segP(); return k ? { k: 'seg', o: k, b: BOTAO[k][0], t: BOTAO[k][1] } : n; },
    use(...a) { const n = this.near(); if (!n || n.k !== 'seg') return V.use.apply(this, a); FAZ[n.o].call(this); },
    step(dt) {
      if (!this.demo) { this.patoT = Math.max(0, this.patoT - dt); if (this.somT > 0 && !this.guest) { this.somT -= dt; const [x, d] = LUGARES.som; for (const q of this.zs) if (!q.dead && !q.dorm && !q.chefe && Math.hypot(q.x - x, q.z + d) < 32) { q.tonto = 0.3; q.yaw += dt * 7; } }
        if (this.discoV() && Math.hypot(this.p.x - DISCO[0], this.p.z + DISCO[1]) < 5 && !this.car && !this.fly) { this.discoT += dt; if (Math.random() < 0.5) puff(this.p.x + rnd(2), this.p.y + 0.2, this.p.z + rnd(2), 0, 7, 0, 0.12, 1, 5, -2, 1); if (this.discoT > 4) { this.discoT = -30; flash('#b8ffd8', 0.7); if (!acha('disco', 'eles também vieram para a praia', () => { for (const k in this.p.am) this.p.am[k] += 40; })) toast('Eles só queriam dar oi', 0, ''); this.p.hp = this.p.max; } } else if (this.discoT > 0) this.discoT = 0; else if (this.discoT < 0) this.discoT = Math.min(0, this.discoT + dt); }
      return V.step.call(this, dt);
    },
    discoV() { return !this.demo && luz.call(this, this.hour) > 6; },
    xdraw(o, put, F) {
      V.xdraw.call(this, o, put, F); if (this.demo) return; const p = this.p;
      for (const k in LUGARES) { const [x, d, r] = LUGARES[k]; if (Math.hypot(p.x - x, p.z + d) > 140) continue; const a = k === 'pato' ? 1 - Math.sin(this.patoT * 6.28) * 0.35 : k === 'som' && this.somT > 0 ? 1 + Math.abs(Math.sin(time * 12)) * 0.08 : 1; o.position.set(x, k === 'pato' ? Math.max(this.g(x, -d), 0) - 0.12 : this.g(x, -d), -d); o.rotation.set(0, r, 0); o.scale.set(1, a, 1); put(this.misc['sg_' + k], 'sg_' + k); }
      if (this.discoV() && Math.hypot(p.x - DISCO[0], p.z + DISCO[1]) < 420) { o.position.set(DISCO[0], this.g(DISCO[0], -DISCO[1]) + 21 + Math.sin(time * 0.9), -DISCO[1]); o.rotation.set(Math.sin(time * 0.7) * 0.06, time * 0.8, 0); o.scale.setScalar(1); put(this.misc.sg_disco, 'sg_disco'); }
      o.rotation.set(0, 0, 0); o.scale.setScalar(1);
    }
  });
  // a sequência clássica, em qualquer hora do jogo
  const SEQ = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'KeyB', 'KeyA']; let si = 0;
  addEventListener('keydown', e => { if (e.repeat || /INPUT|TEXTAREA/.test(e.target.tagName)) return; si = e.code === SEQ[si] ? si + 1 : e.code === SEQ[0] ? 1 : 0; if (si < SEQ.length) return; si = 0; if (mode !== 'zplay') return; if (Z.build) Z.toggle(false); festa(Z.p.x - Math.sin(Z.p.yaw) * 4, Z.p.y + 1.5, Z.p.z - Math.cos(Z.p.yaw) * 4, 60); if (!acha('codigo', 'o código dos antigos', () => { Z.p.nades += 3; Z.p.kits++; })) toast('30 vidas? Aqui não', 0, ''); });
}