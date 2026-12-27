// Pico Gelado: montanha enorme em degraus, escalada com fôlego, frio, roupa de pele fabricada na bancada e o Abominável no topo.
const PICO = { x: -760, d: 1130, r: 340, h: 285, n: 6 };
KEEP.push('pele', 'roupa', 'frioP', 'picoV');
{
  const bh = Terrain.bh, bw = Terrain.bw, cell = World.cell, N = PICO.n, dl = (d, x) => Math.hypot(d - PICO.d, x - PICO.x);
  // degraus: patamar largo, depois paredão
  const perfil = t => { const u = t * N, i = Math.floor(u), f = u - i; return (i + 0.1 * f + 0.9 * sstep(0.56, 0.98, f)) / N; };
  Terrain.bh = function (v, d, x) {
    const o = bh.call(this, v, d, x); if (!this.mont) return o; const l = dl(d, x); if (l > PICO.r) return o; const a = Math.atan2(x - PICO.x, d - PICO.d), t0 = 1 - (l - 14) / (PICO.r - 14), t = clamp(t0 + (this.n2(Math.sin(a) * 3 + 9, Math.cos(a) * 3 + 9) - 0.5) * 0.07 * sstep(0, 0.12, t0) * sstep(1, 0.86, t0), 0, 0.9999);
    return lerp(o, 2.5, sstep(0, 0.1, t0)) + PICO.h * perfil(t) + (this.n2(x / 7, d / 7) - 0.5) * 2.2 * sstep(0.02, 0.15, t0) * sstep(1, 0.93, t0);
  };
  Terrain.bw = function (d, x) { const w = bw.call(this, d, x); if (this.mont) { const l = dl(d, x); if (l < PICO.r + 40) { const k = 1 - sstep(PICO.r - 60, PICO.r + 30, l); w[1] *= 1 - sstep(PICO.r + 40, PICO.r, l); w[2] = Math.max(w[2], k); } } return w; };
  World.cell = function (ci, cj) { const o = cell.call(this, ci, cj); return Terrain.mont ? o.filter(e => { const l = dl(e.d, e.x); return l > PICO.r + 8 || WOODY[e.t] && l > PICO.r * 0.62 && (e.d * 7 + e.x * 3 | 0) % 3 === 0 && Math.abs(Terrain.h(e.d + 2, e.x) - Terrain.h(e.d - 2, e.x)) + Math.abs(Terrain.h(e.d, e.x + 2) - Terrain.h(e.d, e.x - 2)) < 2.6; }) : o; };

  KIND.yeti = { n: 'Abominável', hp: 5200, sp: 3.6, dmg: 40, s: 2.7, pts: 9000 }; KIND.gelado = { n: 'Congelado', hp: 210, sp: 3.1, dmg: 14, s: 1.05, pts: 260 };
  if (typeof ATOR !== 'undefined' && ATOR.TIPO) Object.assign(ATOR.TIPO, {
    yeti: v => { ATOR.ROUPA.nu(v); v.pele = '#dfe8ee'; v.cam = '#eef3f6'; v.cal = '#cfdbe4'; v.cal0 = 0; v.perna = 1; v.pe = '#8fa3b3'; v.cab = '#f4f8fa'; v.forte = 4.6; v.gordo = 1.2; v.pc = ['longo', 'barba']; v.sangue = 0.1; v.terra = 0; v.esc = { mao: 1.7, pe: 1.4, cab: 0.95 }; },
    gelado: v => { ATOR.ROUPA.xadrez(v); v.pele = '#9cc3d8'; v.cam = '#54707f'; v.cam2 = '#c6d9e2'; v.cab = '#e6f0f5'; v.pc.push('ralo'); v.sangue = 0.05; v.terra = 0; },
  });
  const ROUPAS = [['Bota de gelo', 5, 25], ['Casaco de pele', 9, 35], ['Máscara de frio', 5, 30]], PELE = { veado: 3, javali: 3, capi: 2, coelho: 1, galinha: 0 };
  const { step, xstep, xreset, near, use, hud, keep, spawn, gancho, marcaF, horde } = Z, alt = p => { const l = dl(-p.z, p.x); return l > PICO.r ? 0 : clamp((p.y - 4) / PICO.h, 0, 1); };
  // Se o jogo pedir o mouse e logo abrir um painel, o mouse é solto na hora.
  document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement && /^z(shop|inv|cards|over|map|loj|acamp|escolha|pause|fim|ban)/.test(mode)) document.exitPointerLock(); });
  const sobe = (x, z, dx, dz) => (Terrain.h(-(z + dz), x + dx) - Terrain.h(-z, x)) / (Math.hypot(dx, dz) || 1);
  Object.assign(Z, {
    altP: alt,
    xreset() { this.folP = 100; this.escP = 0; this.nevT = 40; this.nevF = 0; this.gelT = 5; this.yetT = 0; this.avPico = 0; xreset.call(this); const p = this.p; for (const [k, v] of [['pele', 0], ['roupa', 0], ['frioP', 0]]) if (typeof p[k] !== 'number') p[k] = v; if (typeof p.picoV !== 'number') p.picoV = -99; },
    step(dt) {
      const p = this.p, x0 = p.x, z0 = p.z, ape = !this.demo && !this.car && !this.fly && !this.asa && Terrain.mont && dl(-z0, x0) < PICO.r + 4; step.call(this, dt); if (!ape || this.car || this.fly || !(dt > 0) || mode !== 'zplay') { this.escP = 0; return; }
      const dx = p.x - x0, dz = p.z - z0, l = Math.hypot(dx, dz), k = l > 1e-4 ? sobe(x0, z0, dx / l * 1.2, dz / l * 1.2) * 0.833 : 0, chao = p.y - Terrain.h(-p.z, p.x) < 4; let e = 0;
      if (l > 1e-4 && l < 3 && k > 0.72 && chao) { // parede: só escalando
        const v = this.folP > 0 ? Math.min(l, 0.95 * dt * (p.roupa > 0 ? 1.25 : 1)) : 0; p.x = x0 + dx / l * v; p.z = z0 + dz / l * v; p.vx *= 0.5; p.vz *= 0.5; p.vy = Math.min(p.vy, 0); p.air = false; p.sprint = false; p.y = this.floorY(p.x, p.z, Terrain.h(-p.z, p.x) + 1); e = 1; this.folP -= dt * (3.1 + this.nevF * 1.6 + (p.frioP > 60 ? 1.2 : 0));
        if ((this.picT = (this.picT || 0) - dt) < 0) { this.picT = 0.55; Snd.play('chop'); for (let i = 0; i < 5; i++) puff(p.x + dx / l * 0.7 + rnd(0.4), p.y + 1.5, p.z + dz / l * 0.7 + rnd(0.4), rnd(1.5), 0.6, rnd(1.5), 0.1, 0.6, 1, 8, 0.9); }
        if (this.folP <= 0) { this.folP = 0; this.caiP = 1.7; toast('Sem fôlego! Você escorregou', 0, 'bad'); }
      }
      if (this.caiP > 0) { this.caiP -= dt; const gx = sobe(p.x, p.z, 1.5, 0), gz = sobe(p.x, p.z, 0, 1.5), g = Math.hypot(gx, gz); if (g > 0.5) { p.x -= gx / g * 9 * dt; p.z -= gz / g * 9 * dt; p.y = Terrain.h(-p.z, p.x) + 0.05; p.vy = 0; shake = Math.max(shake, 0.25); puff(p.x + rnd(0.5), p.y + 0.2, p.z + rnd(0.5), rnd(2), 1, rnd(2), 0.5, 0.7, 1, 2, 0.6); } else this.caiP = 0; if (this.caiP <= 0) this.bite(12, p.x + 1, p.z); }
      this.escP = e; if (!e) this.folP = Math.min(this.folP + dt * (l < 0.002 ? 24 : 13), 100);
    },
    gancho(...a) { if (!this.demo && Terrain.mont && dl(-this.p.z, this.p.x) < PICO.r) return toast('O gancho não prende no gelo. Escale', 0, 'bad'); return gancho.apply(this, a); },
    xstep(dt) {
      xstep.call(this, dt); if (this.demo || !(dt > 0) || this.x1 || !Terrain.mont) return; const p = this.p, l = dl(-p.z, p.x), a = alt(p), c = this.car;
      for (const q of this.caca || []) if (q.fim && !q.pel) { q.pel = 1; const n = PELE[q.k] || 0; if (n && Math.hypot(q.x - p.x, q.z - p.z) < 4) { p.pele = Math.min(p.pele + n, 60); toast(`+${n} ${n > 1 ? 'peles' : 'pele'}`, 0, 'good'); } }
      // vento não deixa chegar voando nem de carro
      if (c && l < PICO.r - 20) { const u = (p.x - PICO.x) / (l || 1), w = (p.z + PICO.d) / (l || 1), f = (c.alt > 0 || this.tipoCarro(c).voa || c.vy) ? 46 : 14; c.x += u * f * dt; c.z += w * f * dt; shake = Math.max(shake, 0.25); if (this.t > (this.avV || 0)) { this.avV = this.t + 7; toast(c.alt > 0 ? 'O vento do Pico empurra o avião. Suba a pé' : 'O carro patina no gelo. Suba a pé', 0, 'bad'); } }
      if (l < PICO.r + 25 && !this.avPico) { this.avPico = 1; toast('Pico Gelado', 0, 'big'); toast(p.roupa < 3 ? 'Lá em cima você congela. Fabrique a roupa de pele na bancada' : 'Escale os paredões e descanse nos patamares', 0, p.roupa < 3 ? 'bad' : 'good'); } else if (l > PICO.r + 160) this.avPico = 0;
      // nevasca de tempo em tempo
      if (l < PICO.r) { this.nevT -= dt; if (this.nevT < 0) { this.nevO = !this.nevO; this.nevT = this.nevO ? 22 : 45 + Math.random() * 40; if (this.nevO && a > 0.12) toast('Nevasca! Pare perto do fogo', 0, 'bad'); } } this.nevF += ((l < PICO.r && this.nevO ? 1 : 0) - this.nevF) * (1 - Math.exp(-dt)); if (this.nevF > 0.05 && a > 0.1) for (let i = 0; i < 4; i++) puff(p.x + rnd(9), p.y + 1 + Math.random() * 4, p.z + rnd(9), 9, -1.5, 3, 0.06 + Math.random() * 0.06, 0.8, 1, 0, 0.8 * this.nevF);
      const fogo = (this.fogs || []).some(f => Math.hypot(f.x - p.x, f.z - p.z) < 3.8 && Math.abs(f.y - p.y) < 3), falta = [2.6, 1.7, 0.9, 0.16][p.roupa]; if (fogo) p.frioP = Math.max(p.frioP - 16 * dt, 0); else if (a > 0.14) p.frioP = Math.min(p.frioP + dt * falta * (0.45 + a * 1.5) * (1 + this.nevF * 1.1), 100); else p.frioP = Math.max(p.frioP - 7 * dt, 0);
      if (p.frioP >= 100) { p.hp -= dt * (p.roupa === 3 ? 3 : 7); p.hurt = Math.max(p.hurt, 0.25); if (this.t > (this.avF || 0)) { this.avF = this.t + 9; toast(p.roupa < 3 ? 'Você está congelando. Falta: ' + ROUPAS[p.roupa][0] : 'Você está congelando. Faça uma fogueira', 0, 'bad'); } if (p.hp <= 0) this.bite(1, p.x, p.z); }
      if (this.guest) return; const P = [p, ...(this.net && this.alguem ? this.alguem() : [])], la = P.filter(q => alt(q) > 0.2 && dl(-q.z, q.x) < PICO.r); for (const q of this.zs) if (q.pico && !q.dead && !P.some(e => Math.hypot(e.x - q.x, e.z - q.z) < 95)) q.some = 1; if (this.zs.some(q => q.some)) this.zs = this.zs.filter(q => !q.some);
      if (la.length && (this.gelT -= dt) < 0) { this.gelT = 13; const e = la[Math.random() * la.length | 0]; if (this.zs.filter(q => q.pico && !q.dead).length < 4 && this.zs.length < 42) for (let i = 0; i < 12; i++) { const b = Math.random() * 6.283, x = e.x + Math.sin(b) * 20, z = e.z + Math.cos(b) * 20; if (Math.abs(Terrain.h(-z, x) - e.y) < 6 && Math.abs(sobe(x, z, 1, 0)) + Math.abs(sobe(x, z, 0, 1)) < 0.6) { this.nasceP('gelado', x, z); break; } } }
      if (this.wave - p.picoV >= 5 && !this.yeti) for (const e of P) if (dl(-e.z, e.x) < 44 && alt(e) > 0.8) { this.yeti = this.nasceP('yeti', PICO.x + 6, -PICO.d); toast('O Abominável acordou', 0, 'big'); Snd.play('horn'); break; } if (this.yeti && !this.zs.includes(this.yeti) && !this.yeti.dead) this.yeti = null;
      if (this.yeti && this.yeti.dead) { this.yeti = null; this.vencePico(); }
    },
    nasceP(k, x, z) { const n = this.zs.length, L = this.left; this.spawn(k, x, z); this.left = L; const q = this.zs[this.zs.length - 1]; if (this.zs.length === n || !q) return null; q.pico = 1; q.rise = 0; q.x = x; q.z = z; q.y = this.g(x, z); return q; },
    vencePico() {
      const p = this.p, um = p.picoV < 0; p.picoV = this.wave; this.score += 9000; this.gxp(500); p.metal += 120; p.wood += 60; for (let i = 0; i < 3; i++) this.drop('crate', { x: PICO.x + rnd(7), z: -PICO.d + rnd(7) }); this.supplies && this.supplies(3); if (um) { p.max += 60; p.hp = p.max; p.pw = p.pw || {}; p.pw.gelo = (p.pw.gelo || 0) + 2; toast('Você conquistou o Pico Gelado!', 9000, 'big'); toast('+60 de vida máxima e Bala gelada nível 2', 0, 'good'); } else toast('Abominável derrotado de novo', 9000, 'big'); Snd.play('perfect'); this.keep();
    },
    // roupa de pele: na bancada
    near() {
      const n = near.call(this), p = this.p; if (n && n.k !== 'nowolf' || this.demo || this.car || this.fly || this.build || this.x1 || this.nearB) return n; const b = this.viz(p.x, p.z, 3).find(b => b.k === 'bancada' && !b.cla && Math.hypot(b.x - p.x, b.z - p.z) < 2.4 && Math.abs(b.y - p.y) < 1.8); if (!b) return n; const R = ROUPAS[p.roupa]; return { k: 'roupa', o: b, b: 'Fabricar', t: `fabricar ${R[0]}: ${p.pele} de ${R[1]} peles, ${p.metal} de ${R[2]} sucatas` };
    },
    use(...a) {
      const n = mode === 'zplay' && this.near(), p = this.p; if (!n || n.k !== 'roupa') return use.apply(this, a); const R = ROUPAS[p.roupa]; if (p.pele < R[1]) return toast(`Faltam ${R[1] - p.pele} peles. Cace veado e javali`, 0, 'bad'); if (p.metal < R[2]) return toast(`Faltam ${R[2] - p.metal} sucatas`, 0, 'bad'); p.pele -= R[1]; p.metal -= R[2]; p.roupa++; Snd.play('build'); toast(R[0] + ' pronta', 0, 'big'); toast(p.roupa < 3 ? 'Próxima peça: ' + ROUPAS[p.roupa][0] : 'Roupa completa: agora dá para subir o Pico Gelado', 0, 'good'); this.keep();
    },
    hud() {
      hud.call(this); const p = this.p; if (this.demo) return; let e = $('zpico'); if (!e) { const s = document.createElement('style'); s.textContent = '#zpico{position:absolute;left:50%;bottom:222px;transform:translateX(-50%);display:grid;grid-template-columns:auto 120px;gap:5px 9px;align-items:center;padding:7px 13px;border-radius:9px;background:rgba(16,22,30,.68);color:#fff;font-weight:700;font-size:13px;pointer-events:none;white-space:nowrap}#zpico[hidden]{display:none}#zpico i{display:block;height:7px;border-radius:4px;background:rgba(255,255,255,.22);overflow:hidden}#zpico b{display:block;height:100%}#zgelo{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 140px 50px #cfeaff;opacity:0}'; document.head.append(s); const g = document.createElement('div'); g.id = 'zgelo'; e = document.createElement('div'); e.id = 'zpico'; e.hidden = true; e.innerHTML = '<span>Frio</span><i><b style="background:#8fd4ff"></b></i><span>Fôlego</span><i><b style="background:#9be35a"></b></i>'; $('zhud').append(g, e); }
      const on = !this.x1 && (p.frioP > 1 || dl(-p.z, p.x) < PICO.r) && !this.car, h = on ? Math.round(p.frioP) + '|' + Math.round(this.folP) : ''; if (this.ui.pico === h) return; this.ui.pico = h; e.hidden = !on; $('zgelo').style.opacity = on ? Math.max(p.frioP - 45, 0) / 70 : 0; if (on) { const B = e.querySelectorAll('b'); B[0].style.width = p.frioP + '%'; B[1].style.width = this.folP + '%'; }
      },
    marcaF(P, fora, bola, txt) { const [u, w] = P(PICO.x, -PICO.d); if (!fora(u, w)) { bola(u, w, 12, '#5fb4e6', '▲', '#fff'); txt('Pico Gelado', u, w + 27, 14); } marcaF.call(this, P, fora, bola, txt); },
  });
}
