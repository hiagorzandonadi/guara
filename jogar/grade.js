// Construção sem limite: um quadriculado guarda onde está cada peça, então o jogo só olha e só desenha as que estão perto.
{
  const LADO = 8, { walls, blocked, floorY, bdraw, has, holds, portaP, pegaE, chew } = Z, VAZIO = [];
  let ref = null, tam = -1, G = new Map();
  const cel = (x, z) => Math.floor(x / LADO) * 100003 + Math.floor(z / LADO);
  const monta = B => { if (B !== ref || B.length < tam) { G = new Map(); ref = B; tam = 0; } for (; tam < B.length; tam++) { const b = B[tam], k = cel(b.x, b.z), L = G.get(k); if (L) L.push(b); else G.set(k, [b]); } };
  // troca a lista inteira pela lista de perto só enquanto a função original olha para ela
  const com = (L, f) => { const B = Z.builds; Z.builds = L; try { return f(); } finally { Z.builds = B; } };
  Object.assign(Z, {
    fortes: [], // peças das bases dos outros: valem para parede, chão e tiro, mas não são suas
    viz(x, z, r) {
      const B = this.builds; monta(B); const out = []; if (B.length) for (let i = Math.floor((x - r) / LADO), I = Math.floor((x + r) / LADO); i <= I; i++) for (let j = Math.floor((z - r) / LADO), J = Math.floor((z + r) / LADO); j <= J; j++) { const L = G.get(i * 100003 + j); if (L) for (const b of L) out.push(b); }
      for (const f of this.fortes) if (Math.abs(f.x - x) < r + 24 && Math.abs(f.z - z) < r + 24) for (const b of f.pecas) if (Math.abs(b.x - x) < r + 4 && Math.abs(b.z - z) < r + 4) out.push(b);
      return out;
    },
    temPeca() { return this.builds.length > 0 || this.fortes.length > 0; },
    walls(o, ...a) { return this.temPeca() ? com(this.viz(o.x, o.z, 5), () => walls.call(this, o, ...a)) : walls.call(this, o, ...a); },
    blocked(ax, az, bx, bz, y) { return this.temPeca() ? com(this.viz((ax + bx) / 2, (az + bz) / 2, Math.hypot(ax - bx, az - bz) / 2 + 3), () => blocked.call(this, ax, az, bx, bz, y)) : null; },
    floorY(x, z, y) { return com(this.temPeca() ? this.viz(x, z, 4) : VAZIO, () => floorY.call(this, x, z, y)); },
    has(q) { return com(this.viz(q.x, q.z, 3), () => has.call(this, q)); },
    holds(q) { return com(this.viz(q.x, q.z, 6), () => holds.call(this, q)); },
    portaP() { return com(this.viz(this.p.x, this.p.z, 4), () => portaP.call(this)); },
    pegaE(y) { return com(this.viz(this.p.x, this.p.z, 4), () => pegaE.call(this, y)); },
    // o que ficou solto quando uma peça cai
    loose() { const L = this.builds.filter(b => !TRAP[b.k]), ok = new Set(L.filter(b => this.firm(b))), Q = [...ok]; if (ok.size === L.length) return []; while (Q.length) { const a = Q.pop(); if (a.k !== 'barri') for (const b of this.viz(a.x, a.z, 6)) if (!ok.has(b) && !TRAP[b.k] && !b.cla && this.joins(a, b)) { ok.add(b); Q.push(b); } } return L.filter(b => !ok.has(b)); },
    chew(b, d) {
      if (!b.cla) return chew.call(this, b, d); b.hp -= d; if (b.hp > 0) return; const f = b.cla, i = f.pecas.indexOf(b); if (i < 0) return; f.pecas.splice(i, 1); this.derruba([b]);
    },
    bdraw(o, put) {
      const c = cam.position, d = cam.getWorldDirection(new THREE.Vector3()), n = this.builds.length, ar = this.car && this.car.alt > 0 || this.fly, R = n < 150 ? 1e9 : (GR.n < 1 ? 105 : 165) + (ar ? 110 : 0), L = [];
      const ve = b => { const x = b.x - c.x, y = b.y - c.y, z = b.z - c.z, l = x * x + z * z; if (l < 324 || l < R * R && x * d.x + y * d.y + z * d.z > -4) L.push(b); };
      for (const b of this.builds) ve(b); for (const f of this.fortes) if (Math.hypot(f.x - c.x, f.z - c.z) < 210) for (const b of f.pecas) ve(b);
      com(L, () => bdraw.call(this, o, put));
    },
    // a malha cresce quando falta lugar
    cresce(m) { const a = m.instanceMatrix, N = Math.min(a.count * 2, 12000); if (N <= a.count) return false; const b = new THREE.InstancedBufferAttribute(new Float32Array(N * 16), 16); b.array.set(a.array); b.usage = a.usage; m.dispose(); m.instanceMatrix = b; return true; },
  });
}
// Carro com vida, drift, queda de avião e curativo sem a mão solta na tela.
{
  const { drive, bite, xstep, hud, near, xreset, horde, start, use } = Z, AR = c => Z.aeroDe(c), VIDA = c => (Z.tipoCarro(c).moto ? 260 : AR(c) ? 420 : 520) * (save.car && save.car.arm ? 1.6 : 1);
  const vida = c => { if (c.max === undefined || c.vd === undefined) { c.max = VIDA(c); c.vd = c.max; } return c.vd; };
  Object.assign(Z, {
    vidaC: vida,
    // machuca o veículo; quando acaba, ele explode
    batC(c, n, x, z) {
      if (!c || this.demo || c.fimC) return; vida(c); c.vd -= n; c.dor = 1; if (c === this.car && c.vd > 0) { const f = c.vd / c.max; if (f < 0.35 && !c.avs) { c.avs = 1; toast(AR(c) ? 'O motor está pegando fogo' : 'O carro está quase quebrando. Desça e conserte', 0, 'bad'); } }
      if (c.vd <= 0) this.explodeC(c);
    },
    explodeC(c, morre) {
      if (c.fimC) return; c.fimC = 1; const meu = c === this.car, y = c.y + 0.8, x = c.x, z = c.z, p = this.p; if (meu) { this.car = null; this.incl = 0; p.x = x + 1.5; p.z = z + 1.5; p.y = Math.max(this.g(p.x, p.z), c.y); p.vx = rnd(8); p.vz = rnd(8); p.vy = 6; p.air = true; }
      this.cars = this.cars.filter(q => q !== c); if (this.meu === c) this.meu = null; if (c.id) (this.mortoC = this.mortoC || new Map()).set(c.id, this.t); this.blast(x, y, z, 7, 260);
      for (let i = 0; i < 34; i++) puff(x + rnd(2), y + rnd(1), z + rnd(2), rnd(14), 3 + Math.random() * 9, rnd(14), 0.35 + Math.random() * 0.4, 1.4, i % 3 ? 5 : 6, 12, 1); this.fogoC.push({ x, z, y: this.g(x, z), t: 14 });
      if (this.net && this.RN && this.rd) this.RN.fx('X', String(c.id), Math.round(x), Math.round(y), Math.round(z)); if (meu) { toast(AR(c) ? 'O avião explodiu' : 'O carro explodiu', 0, 'big'); bite.call(this, morre || 38, x + 1, z + 1); }
    },
    bite(n, x, z) { const c = this.car; if (c && !this.demo && !(this.rd && this.carP != null)) this.batC(c, n * 1.7, x, z); return bite.call(this, n, x, z); },
    start(demo) { this.mortoC = null; start.call(this, demo); },
    xreset() { this.fogoC = []; xreset.call(this); },
    // ---------- drift: freio de mão na curva ----------
    drive(dt, mx, mz) {
      const c = this.car, M = this.tipoCarro(c), K = this.keys; if (AR(c)) { c.ant = c.vy; return drive.call(this, dt, mx, mz); }
      vida(c); const f = c.vd / c.max, sp = K.Space, quer = sp && Math.abs(c.v) > (c.dft ? 5 : 9) && (Math.abs(mx) > 0.2 || c.dft); if (f < 0.35) c.v -= c.v * 0.25 * dt;
      if (quer) { K.Space = false; c.v -= c.v * 0.16 * dt; if (!c.dft) { c.dft = 0.001; c.dsx = -Math.sin(c.yaw) * c.v; c.dsz = -Math.cos(c.yaw) * c.v; c.dang = 0; } } const x0 = c.x, z0 = c.z;
      try { drive.call(this, dt, quer ? mx * (M.moto ? 1.25 : 1.75) : mx, mz); } finally { if (quer) K.Space = sp; } if (this.car !== c || !c.dft && !quer) { if (this.car === c) c.dft = 0; return; }
      const hx = -Math.sin(c.yaw) * c.v, hz = -Math.cos(c.yaw) * c.v, k = 1 - Math.exp(-(quer ? 1.5 : 7) * dt); c.dsx += (hx - c.dsx) * k; c.dsz += (hz - c.dsz) * k; const ex = (c.dsx - hx) * dt, ez = (c.dsz - hz) * dt; if (Math.hypot(c.x - x0, c.z - z0) > Math.abs(c.v) * dt * 0.5) { c.x += ex; c.z += ez; this.p.x += ex; this.p.z += ez; }
      const lado = Math.hypot(c.dsx - hx, c.dsz - hz); if (quer || lado > 1.2) { c.dft += dt; if (lado > 2.5) { c.dang += lado * dt; for (const s of [1, -1]) puff(c.x + Math.sin(c.yaw) * 1.4 + Math.cos(c.yaw) * s, c.y + 0.15, c.z + Math.cos(c.yaw) * 1.4 - Math.sin(c.yaw) * s, rnd(1.5), 0.9, rnd(1.5), 0.75, 0.9, 0, 2, 0.5); if ((c.dsom = (c.dsom || 0) - dt) < 0) { c.dsom = 0.32; Snd.play('drift'); } } }
      else { const v = Math.round(c.dang * 6); if (v > 60) { this.score += v; toast(v > 500 ? 'Drift monstro' : v > 220 ? 'Drift bonito' : 'Drift', v, v > 220 ? 'big' : 'good'); } c.dft = 0; }
    },
    near() {
      const n = near.call(this), c = !this.car && n && n.k === 'car' && this.cars.find(c => Math.hypot(c.x - this.p.x, c.z - this.p.z) < 3.6); if (c && !(c.q && c.q.length) && c.vd < c.max * 0.97 && this.G.melee && this.p.metal >= 5) return { ...n, k: 'consC', o: c, b: 'Consertar', t: 'consertar o veículo (5 de sucata)' }; return n;
    },
    use() { const n = mode === 'zplay' && !this.car && this.near(); if (n && n.k === 'consC') { const c = n.o; this.p.metal -= 5; c.vd = Math.min(c.max, c.vd + c.max * 0.25); c.avs = 0; Snd.play('build'); toast('Veículo em ' + Math.round(c.vd / c.max * 100) + '%', 0, 'good'); return; } return use.call(this); },
    xstep(dt) {
      xstep.call(this, dt); if (this.demo) return; if (this.mortoC && this.mortoC.size) { for (const [k, t] of this.mortoC) if (this.t - t > 240) this.mortoC.delete(k); if (this.cars.some(c => this.mortoC.has(c.id) && c !== this.car)) this.cars = this.cars.filter(c => !this.mortoC.has(c.id) || c === this.car); }
      for (const f of this.fogoC) { f.t -= dt; if (Math.random() < 0.5) puff(f.x + rnd(1.6), f.y + 0.3, f.z + rnd(1.6), rnd(0.5), 2 + Math.random() * 2, rnd(0.5), 0.5, 0.7, 5, -1, 0.9); if (Math.random() < 0.3) puff(f.x + rnd(1), f.y + 1.4, f.z + rnd(1), rnd(0.6), 2.6, rnd(0.6), 0.9, 1.8, 6, -0.4, 0.5); } this.fogoC = this.fogoC.filter(f => f.t > 0);
      for (const c of this.cars) if (c.vd < c.max * 0.35 && Math.random() < 0.35) puff(c.x + rnd(0.7) - Math.sin(c.yaw) * 1.2, c.y + 1.3, c.z + rnd(0.7) - Math.cos(c.yaw) * 1.2, rnd(0.5), 2, rnd(0.5), 0.5, 1.2, c.vd < c.max * 0.18 ? 5 : 6, -0.4, 0.6);
    },
    // zumbi encostado no carro bate nele, com você dentro ou não
    horde(dt) {
      horde.call(this, dt); if (this.guest || this.demo || !(dt > 0)) return; for (const c of this.cars) { if (c.alt > 1 || c.remoto > 0 || Math.hypot(c.x - this.p.x, c.z - this.p.z) > 40) continue; const rap = Math.abs(c.v || 0) > 5 && c === this.car; if (rap) continue; for (const q of this.zs) { if (q.dead || q.rise > 0.3 || q.dorm || q.cal || Math.abs(q.y - c.y) > 2.2) continue; if (Math.hypot(q.x - c.x, q.z - c.z) > 2.1 + q.s * 0.5) continue; q.tc = (q.tc || 0) - dt; if (q.tc < 0) { q.tc = 0.9; if (!q.atk) { q.atk = 0.43; } this.batC(c, KIND[q.k].dmg * 0.9 * (1 + this.wave * 0.04), q.x, q.z); Snd.play('chop'); if (c.fimC) return; } } }
    },
    hud() {
      hud.call(this); const c = this.car, e = $('zvidc') || (() => { const d = document.createElement('div'); d.id = 'zvidc'; d.innerHTML = '<span></span><i><b></b></i>'; $('zhud').append(d); const s = document.createElement('style'); s.textContent = '#zvidc{position:absolute;left:50%;bottom:118px;transform:translateX(-50%);display:flex;align-items:center;gap:8px;padding:5px 12px;border-radius:8px;background:rgba(16,22,30,.62);color:#fff;font-weight:700;font-size:13px;pointer-events:none;white-space:nowrap}#zvidc[hidden]{display:none}#zvidc i{display:block;width:120px;height:7px;border-radius:4px;background:rgba(255,255,255,.22);overflow:hidden}#zvidc b{display:block;height:100%;background:#ffb03a}#zvidc.mal b{background:#ff4a2e}@media(max-width:820px),(max-height:480px){#zvidc{bottom:auto;top:92px}}'; document.head.append(s); return d; })();
      const cu = this.cura && this.longeV(), on = !!(c || cu); if (e.hidden === on) e.hidden = !on; if (!on) return; const w = cu ? this.cura.t / this.cura.d : clamp(vida(c) / c.max, 0, 1), t = cu ? 'Passando a bandagem' : AR(c) ? 'Aeronave' : 'Veículo'; if (this.ui.vdt !== t) e.firstElementChild.textContent = this.ui.vdt = t; const l = Math.round(w * 100) + '%'; if (this.ui.vdl !== l) e.querySelector('b').style.width = this.ui.vdl = l; e.classList.toggle('mal', !cu && w < 0.35);
    },
    // câmera de fora: nada de mão em primeira pessoa na frente da tela
    longeV() { const c = this.car; return !!c && (this.deFora() || !!AR(c)); },
  });
}
// Mochila que cresce: mais espaço e mais munição a cada nível.
{
  const { xbind } = Z, BASE = {}, NV = [[60, 40], [110, 80], [180, 140], [280, 220]]; for (const t in AMMO) BASE[t] = AMMO[t][1];
  Object.assign(Z, {
    mocNv: 0,
    tamMoc(n) { this.mocNv = clamp(n | 0, 0, NV.length); for (const t in BASE) AMMO[t][1] = Math.round(BASE[t] * (1 + this.mocNv * 0.5)); return 14 + this.mocNv * 6; },
    botaoMoc() { const N = NV[this.mocNv]; return N ? `<button data-b="mocx" id="mq-mx" ${this.p.wood < N[0] || this.p.metal < N[1] ? 'disabled' : ''}>Aumentar: ${N[0]} madeira, ${N[1]} sucata</button>` : ''; },
    aumentaMoc() { const N = NV[this.mocNv], p = this.p; if (!N || p.wood < N[0] || p.metal < N[1]) return; p.wood -= N[0]; p.metal -= N[1]; MOCN = this.tamMoc(this.mocNv + 1); while (this.moc.length < MOCN) this.moc.push(0); this.bv++; Snd.play('build'); toast('Mochila nível ' + (this.mocNv + 1) + ': mais espaço e mais munição', 0, 'big'); this.keep(); if (mode === 'zinv') { this.inv(false); this.inv(true); } },
    xbind() { xbind.call(this); document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#mq-mx'); if (b && !b.disabled) { e.stopImmediatePropagation(); this.aumentaMoc(); } }, true); },
  });
}
