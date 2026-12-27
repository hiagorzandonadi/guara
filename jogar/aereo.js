// Avião e helicóptero que você pilota: vão para onde você olha.
CARROS.push(
  { n: 'Avião', t: 'Pega velocidade, sobe e voa para onde você olha', aero: 1, ac: 1.25, gr: 0.8, at: 1.3, pr: 0.7, w: 50, m: 110, f: 3.2, top: 0, tor: [0, -0.92, 1.75], r: [[1.15, -0.95, 0.4], [0, 3.55, 0.2]],
    mk: (R, Y) => {
      const p = [part(Cyl(0.18, 0.62, 3.6, 20), R, { p: [0, 1.12, 2.3], r: [1.5, 0, 0] }), part(Cyl(0.62, 0.56, 2, 20), R, { p: [0, 1, -0.5 - 1.05], r: [1.5708, 0, 0] }), part(Cyl(0.6, 0.58, 0.5, 20), '#c9ced6', { p: [0, 1, -2.5], r: [1.5708, 0, 0] }), part(Sph(0.24, 14, 10), Y, { p: [0, 1, -2.86], s: [1, 1, 1.5] }), cx3(9.4, 0.13, 1.5, R, 0, 0.78, -0.45), cx3(9.4, 0.05, 0.3, Y, 0, 0.82, 0.36), cx3(3.2, 0.09, 0.8, R, 0, 1.32, 3.8), lataria([[-3.3, 1.3], [-4.2, 1.3], [-4.3, 2.45], [-3.85, 2.5]], 0.12, Y), cx3(1.06, 0.1, 1.2, CK, 0, 0.92, 0.2), cx3(1.0, 0.3, 0.14, CK, 0, 1.42, -0.62), ...banco(0, 0.5, 0.95), cx3(0.9, 0.12, 1.5, CK, 0, 1.02, 1.75), ...banco(0, 1.45, 1.05), part(new THREE.TorusGeometry(0.42, 0.05, 8, 26), CK, { p: [0, 1.42, 2.3], r: [1.5708, 0, 0] }), part(Cyl(0.07, 0.1, 0.5, 12), CG, { p: [0, 1.6, 2.3] }), ...[2.4, -2.4].flatMap(x => [cx3(0.8, 0.05, 0.8, CK, x, 0.87, -0.4), log([x - 0.3, 0.9, -0.95], [x - 0.3, 1.25, -0.95], 0.025, CG), log([x + 0.3, 0.9, -0.95], [x + 0.3, 1.25, -0.95], 0.025, CG), log([x - 0.3, 1.25, -0.95], [x + 0.3, 1.25, -0.95], 0.025, CG)]), log([0, 1, 0], [0, 1.4, -0.1], 0.03, CK), log([-0.46, 1.5, -0.72], [-0.4, 1.86, -0.55], 0.022, CG), log([0.46, 1.5, -0.72], [0.4, 1.86, -0.55], 0.022, CG), log([-0.4, 1.86, -0.55], [0.4, 1.86, -0.55], 0.022, CG), glowPart(Sph(0.1, 8, 6), GLOW(3, 0.2, 0.1), { p: [-4.72, 0.8, -0.45] }), glowPart(Sph(0.1, 8, 6), GLOW(0.2, 3, 0.4), { p: [4.72, 0.8, -0.45] }), log([0, 1, 3.4], [0, 0.25, 3.55], 0.04, CK)];
      for (const s of [1, -1]) p.push(cx3(0.1, 0.62, 1.5, R, s * 0.54, 1.18, 0.15), log([s * 0.5, 0.9, -0.95], [s * 1.02, 0.4, -0.95], 0.06, CK), cx3(1.5, 0.02, 0.32, Y, s * 3.6, 0.86, -0.75), log([s * 0.45, 0.72, -2.2], [s * 0.5, 0.66, -1.5], 0.06, CK)); return p;
    } },
  { n: 'Helicóptero', t: 'Sobe reto e fica parado no ar', aero: 2, ac: 1, gr: 1, at: 1, pr: 0.7, w: 60, m: 150, f: 2.4, top: 0, tor: [0, -2.15, -1.55], r: [],
    mk: (R, Y) => {
      const p = [cx3(1.7, 0.14, 2.9, CK, 0, 0.62, -0.1), cx3(1.72, 0.12, 2.3, R, 0, 2.42, 0.35), lataria([[-0.95, 0.65], [-1.7, 1.1], [-1.75, 2.1], [-1.4, 2.45], [-0.95, 2.45]], 1.66, R, 0, 0.06), lataria([[1.3, 0.6], [1.95, 0.75], [2.1, 0.98], [1.5, 1.22], [1.2, 1.22]], 1.4, R, 0, 0.05), log([0, 1.85, 1.6], [0, 2.1, 5.4], 0.2, R), lataria([[-5, 1.9], [-5.5, 1.9], [-5.9, 3], [-5.45, 3]], 0.1, Y), cx3(1.5, 0.06, 0.4, Y, 0, 2.08, 4.9), cx3(0.5, 0.32, 1.1, Y, 0, 2.62, 0.5), part(Cyl(0.08, 0.08, 0.5, 10), CK, { p: [0, 2.9, 0.4] }), cx3(1.1, 0.26, 0.24, CK, 0, 1.3, -1.15), ...banco(-0.45, 0.55), ...banco(0.45, 0.55), log([0, 0.7, -0.1], [0, 1.25, -0.25], 0.028, CK), part(Cyl(0.05, 0.05, 0.5, 8), CK, { p: [0.12, 2.1, 5.4], r: [0, 0, 1.5708] }), glowPart(Sph(0.13, 10, 8), FAROL, { p: [0, 0.72, -1.95] }), glowPart(Sph(0.08, 8, 6), RE, { p: [0, 2.35, 5.6] })];
      for (const s of [1, -1]) p.push(log([s * 1, 0.1, -1.7], [s * 1, 0.1, 1.5], 0.06, CK), log([s * 1, 0.1, -0.9], [s * 0.7, 0.6, -0.8], 0.045, CK), log([s * 1, 0.1, 0.8], [s * 0.7, 0.6, 0.7], 0.045, CK), log([s * 0.72, 1.18, -1.5], [s * 0.76, 2.4, -0.75], 0.04, R), cx3(0.06, 0.4, 1.3, R, s * 0.84, 0.86, 0.75)); return p;
    } });
{
  const { xinit, start, region, near, ride, drive, carro, frame, hud, xstep } = Z, q0 = new THREE.Quaternion(), e0 = new THREE.Euler(), v = new THREE.Vector3(), p0 = new THREE.Vector3(), CASA = [15, -309], aero = c => c ? CARROS[c.m || 0].aero || 0 : 0;
  const chao = c => Math.max(Z.g(c.x, c.z), -0.3);
  Object.assign(Z, {
    aeroDe: aero, incl: 0,
    xinit(im) {
      xinit.call(this, im); const D = '#23282d'; this.misc.pa = im(merge([part(Box(0.17, 2.5, 0.06), D, { r: [0, 0, 0] }), part(Box(2.5, 0.17, 0.06), D), part(Box(0.18, 0.2, 0.062), '#ffb03a', { p: [0, 1.15, 0] }), part(Box(0.18, 0.2, 0.062), '#ffb03a', { p: [0, -1.15, 0] })]), 12); this.misc.rot2 = im(merge([part(Box(8.4, 0.05, 0.28), D), part(Box(0.28, 0.05, 8.4), D), part(Cyl(0.16, 0.16, 0.2, 12), D)]), 12);
    },
    // um avião de graça sempre espera perto de onde você nasce
    pista() { if (!this.demo && !this.cars.some(c => c.id === 'aviao0') && Math.hypot(this.p.x - CASA[0], this.p.z - CASA[1]) < 380) this.cars.push({ id: 'aviao0', m: 7, p: 5, x: CASA[0], z: CASA[1], y: this.g(...CASA), yaw: -0.5, v: 0 }); },
    start(demo) { start.call(this, demo); this.incl = 0; this.pista(); },
    region() { region.call(this); if (this.p) this.pista(); },
    near() {
      const n = near.call(this), c = this.car; if (!n || n.k !== 'car') return n; if (!c) { const q = this.cars.find(c => Math.hypot(c.x - this.p.x, c.z - this.p.z) < 3.6); return aero(q) ? { ...n, b: 'Pilotar', t: 'pilotar: ' + CARROS[q.m].n } : n; } const a = aero(c); if (!a) return n;
      return c.alt > 0 ? { ...n, b: 'Pular', t: this.touch ? 'Olhe para onde quer ir. Pular abre o paraquedas' : a === 1 ? `W e S mudam o motor. ${kn('KeyC')} gira no ar, S com ${kn('KeyC')} faz looping. E pula` : 'Olhe e use WASD, Espaço sobe, C desce, E pula' } : { ...n, t: a === 1 ? (this.touch ? 'Acelere bastante e olhe para cima para decolar' : 'Segure W numa reta longa e depois Espaço. E sai') : this.touch ? 'Segure Pular para subir' : 'Segure Espaço para subir, E sai' };
    },
    ride() {
      const c = this.car, p = this.p; if (!c || !aero(c)) { ride.call(this); if (this.car && aero(this.car)) { this.car.vx = this.car.vz = this.car.vy = 0; } return; }
      if (!(c.alt > 0)) { c.v = 0; return ride.call(this); } const s = Math.sin(c.yaw), k = Math.cos(c.yaw), y = c.y; this.car = null; p.x = c.x + k * 2.4; p.z = c.z - s * 2.4; p.y = y + 1; p.vx = -s * 6; p.vz = -k * 6; p.vy = 1; p.air = true; this.asa = true; this.incl = 0; Snd.play('asa');
    },
    // bater em árvore, casa e prédio só conta abaixo do topo deles
    choque(c, v) {
      let hit = 0; for (const o of this.obs) { if (c.y + 0.4 > o.y + o.h) continue; const a = c.x - o.x, b = c.z - o.z, l = Math.hypot(a, b), r = o.r + 1.7; if (l < r && l > 0) { if (WOODY[o.e.t] && v > 11) { this.fell(o, -Math.sin(c.yaw), -Math.cos(c.yaw)); } c.x = o.x + a / l * r; c.z = o.z + b / l * r; hit = 1; } }
      if (this.bx.length) { const w = { x: c.x, z: c.z, y: c.y }, hs = this.hs; this.hs = []; if (this.hwalls(w, 1.6)) { c.x = w.x; c.z = w.z; hit = 1; } this.hs = hs; } if (hit && v > 7) { shake = 1; Snd.play('land'); this.batC(c, v * v * 0.32); if (this.car === c) this.bite(Math.min(v, 30), c.x, c.z); for (let i = 0; i < 14; i++) puff(c.x + rnd(2), c.y + 1, c.z + rnd(2), rnd(9), Math.random() * 6, rnd(9), 0.4, 0.8, 5, 6, 1); } return hit;
    },
    bate(c, y) { for (const q of this.zs) if (!q.dead && !(q.rise > 0.5) && Math.abs(q.y - y) < 2.2 && Math.hypot(q.x - c.x, q.z - c.z) < 2.6 && Math.hypot(c.vx, c.vz) > 7) { this.hurt(q, 900, false, c.vx * 0.5, c.vz * 0.5); if (!this.demo) Snd.play('hit'); } },
    drive(dt, mx, mz) {
      const c = this.car, a = aero(c), p = this.p, K = this.keys; if (!a) { this.incl = lerp(this.incl, 0, 0.2); return drive.call(this, dt, mx, mz); } let g = chao(c); const s = Math.sin(c.yaw), k = Math.cos(c.yaw); c.pt = c.pt || 0; c.rl = c.rl || 0;
      if (a === 1 && !(c.alt > 0)) {
        const sp = K.Space, sh = K.ShiftLeft; if (sp && mz > 0) K.Space = false; K.ShiftLeft = false; drive.call(this, dt, mx, mz > 0 ? mz * 0.4 : mz); K.Space = sp; K.ShiftLeft = sh; if (mz > 0) c.v += c.v * 0.34 * dt; if (c.v > 12) shake = Math.max(shake, 0.05); c.rl *= 0.9; c.pt *= 0.9; c.vy = 0; c.mot = 1; c.man = 0; c.rb = 0; if (c.v > 25 && (sp || p.pit > 0.1)) { c.alt = 0.1; c.pt = 0.05; c.y += 0.1; Snd.play('asa'); this.ev('fly'); }
        const sw = p.y; p.y = sw; this.incl = 0; return;
      }
      if (a === 1) {
        // motor com inércia, perda de sustentação, curva na inclinação e manobras
        const V = c.v, d = Math.atan2(Math.sin(p.yaw - c.yaw), Math.cos(p.yaw - c.yaw)), gi = !!K.KeyC, cai = V < 16; if (c.mot === undefined) c.mot = 0.8; c.mot = clamp(c.mot + (mz > 0 ? 0.7 : mz < 0 && !gi ? -0.6 : 0) * dt, 0.12, 1); c.rb = c.rb === undefined ? c.rl : c.rb;
        if (gi && !c.giC && !c.man) { if (V < 23 || c.alt < 5) toast(V < 23 ? 'Pegue mais velocidade para a manobra' : 'Suba mais para a manobra', 0, 'bad'); else { c.man = mz < 0 ? 'l' : 'g'; c.mt = 0; c.gd = mx > 0 ? -1 : mx < 0 ? 1 : c.rb < 0 ? -1 : 1; c.p0 = c.pt; Snd.play('asa'); } } c.giC = gi;
        const wob = calm ? 0 : (Math.sin(this.t * 1.7) + Math.sin(this.t * 2.9 + 1)) * 0.02 * Math.min(V / 30, 1.3), T = c.man === 'l' ? 3.1 : 1.15; c.v += ((c.mot * 44 - V) * 0.28 - Math.sin(c.pt) * (c.man ? 8 : 11) - Math.abs(Math.sin(c.rb)) * 2.6) * dt; c.v = clamp(c.v, 5, 62);
        if (c.man) { c.mt += dt; const u = Math.min(c.mt / T, 1), e = u * u * (3 - 2 * u); if (c.man === 'l') c.pt = c.p0 * (1 - u) + 6.2832 * e; else c.rl = c.rb + c.gd * 6.2832 * e; if (u >= 1) { const l = c.man === 'l'; if (l) c.pt = 0; else c.rl = c.rb; c.man = 0; const n = l ? 400 : 200; this.score += n; toast(l ? 'Looping!' : 'Giro no ar!', n, 'big'); if (this.gxp) this.gxp(l ? 12 : 6); } }
        else { let alvo = cai ? -0.6 : clamp((K.Space ? 0.5 : 0) + p.pit * 1.05, -1.1, 0.85); if (c.alt < 4 && alvo < 0 && alvo > -0.3 && !cai) alvo = Math.max(alvo, -0.05 - c.alt * 0.05); c.pt += (alvo + wob * 0.6 - c.pt) * (1 - Math.exp(-(0.9 + V * 0.035) * dt)); }
        if (cai) { shake = Math.max(shake, 0.12); if (this.t > (c.avc || 0)) { c.avc = this.t + 4; toast('Perdendo sustentação: aponte para baixo e acelere', 0, 'bad'); Snd.play('crack'); } }
        p.yaw -= mx * 0.95 * dt; const quer = clamp(d * 1.5, -1.15, 1.15) - mx * 0.35; c.rb += (quer + wob - c.rb) * (1 - Math.exp(-2.2 * dt)); if (c.man !== 'g') c.rl = c.rb; c.yaw += (c.man === 'l' ? 0 : Math.sin(c.rb) * 30 / Math.max(V, 18)) * dt;
        const f = Math.cos(c.pt) * c.v; c.vx = -Math.sin(c.yaw) * f; c.vz = -Math.cos(c.yaw) * f; c.vy = Math.sin(c.pt) * c.v * (c.man === 'l' ? 0.8 : 1) - (1 - Math.cos(c.rb)) * 5 - Math.max(18 - c.v, 0) * 0.7;
      } else {
        const up = (K.Space ? 1 : 0) - (K.KeyC || K.ShiftLeft ? 1 : 0), solo = !(c.alt > 0), d = Math.atan2(Math.sin(p.yaw - c.yaw), Math.cos(p.yaw - c.yaw)); if (solo && up <= 0) { c.vx = c.vz = c.vy = 0; c.v = 0; mx = mz = 0; } else { c.yaw += d * (1 - Math.exp(-3.5 * dt)); }
        const e = 1 - Math.exp(-1.5 * dt), V = 24; c.vx += ((-s * mz + k * mx) * V - c.vx) * e; c.vz += ((-k * mz - s * mx) * V - c.vz) * e; c.vy = (c.vy || 0) + (up * 9 + (solo ? 0 : clamp(p.pit, -0.8, 0.8) * mz * 13) - (c.vy || 0)) * (1 - Math.exp(-2.4 * dt)); c.v = -(c.vx * s + c.vz * k); c.pt += (-c.v / V * 0.2 - c.pt) * e * 1.6; c.rl += (-(c.vx * k - c.vz * s) / V * 0.24 - c.rl) * e * 1.6; if (solo && up > 0) { c.alt = 0.1; c.y += 0.06; }
      }
      c.x += c.vx * dt; c.z += c.vz * dt; c.y += c.vy * dt; g = chao(c); const teto = g + (a === 1 ? 230 : 150); if (c.y > teto) c.y = lerp(c.y, teto, 0.08); if (this.choque(c, Math.hypot(c.vx, c.vz))) { c.v *= 0.25; c.vx *= -0.3; c.vz *= -0.3; } if (this.car !== c) return; this.bate(c, c.y);
      if (c.y <= g) { const forte = Math.max(-c.vy - (a === 1 ? 4.5 : 7), 0) + Math.max(-c.pt - 0.25, 0) * 26, vira = a === 1 && (c.man || Math.abs(c.rb || 0) > 0.8); c.y = g; if (vira || c.vy < -(a === 1 ? 9 : 15) || a === 1 && c.pt < -0.4 && c.v > 14) return this.explodeC(c, 40 + Math.abs(c.vy) * 3); if (forte > 2) { shake = 1; this.batC(c, forte * 12); if (this.car !== c) return; this.bite(Math.min(forte * 3, 60), c.x, c.z); if (this.car !== c) return; Snd.play('bump' in Snd ? 'bump' : 'land'); if (a === 1) c.v *= 0.45; } else if (c.alt > 0.5) Snd.play('land'); for (let i = 0; i < 12; i++) puff(c.x + rnd(3), g + 0.2, c.z + rnd(3), rnd(5), 1 + Math.random() * 2, rnd(5), 0.8, 0.9, 0, 4, 0.5); c.alt = 0; c.vy = 0; if (a === 2) c.v = c.vx = c.vz = 0; } else c.alt = c.y - g + 0.01;
      if (a === 2 && c.alt > 0 && c.alt < 9 && Math.random() < 0.7) { const A = Math.random() * 6.283; puff(c.x + Math.sin(A) * 3, g + 0.2, c.z + Math.cos(A) * 3, Math.sin(A) * 7, 0.6, Math.cos(A) * 7, 0.8, 0.8, 0, 2, 0.35); }
      q0.setFromEuler(e0.set(c.pt, c.yaw, c.rl, 'YXZ')); v.set(0, 1.8, a === 1 ? 0.3 : -0.05).applyQuaternion(q0); if (a === 2) v.add(p0.set(-0.45, 0, 0).applyQuaternion(q0)); p.x = c.x + v.x; p.z = c.z + v.z; p.y = c.y + v.y - 1.68; p.vx = c.vx * 0.3; p.vz = c.vz * 0.3; p.air = false; this.incl = (a === 1 ? c.rb || 0 : c.rl) * (calm ? 0.2 : 0.6);
    },
    // sem piloto, desce planando e pousa inteiro
    xstep(dt) {
      xstep.call(this, dt); if (!this.car) this.incl = 0; for (const c of this.cars) { const a = aero(c); if (!a) continue; const lig = c === this.car || c.remoto > 0; c.giro = lerp(c.giro || 0, lig || c.alt > 0 ? 1 : 0, 1 - Math.exp(-1.4 * dt)); c.ang = (c.ang || 0) + c.giro * dt * (a === 1 ? 37 : 23); if (c.remoto > 0) c.remoto -= dt; if (c === this.car || !(c.alt > 0) || c.remoto > 0) continue; const f = a === 1 ? 13 : 2; c.x -= Math.sin(c.yaw) * f * dt; c.z -= Math.cos(c.yaw) * f * dt; c.y -= 6 * dt; c.man = 0; c.pt = lerp(Math.atan2(Math.sin(c.pt || 0), Math.cos(c.pt || 0)), -0.12, 0.03); c.rl = c.rb = Math.atan2(Math.sin(c.rl || 0), Math.cos(c.rl || 0)) * 0.97; const g = chao(c); if (c.y <= g) { c.y = g; c.alt = 0; c.pt = c.rl = c.v = 0; } else c.alt = c.y - g; }
    },
    frame(dt) { if (!this.car || !aero(this.car)) this.incl *= 0.85; return frame.call(this, dt); },
    hud() { hud.call(this); const c = this.car, a = aero(c), e = $('zaer'); if (!e) return; if (e.hidden === !!a) e.hidden = !a; if (a) { const t = Math.round(Math.hypot(c.vx || 0, c.vz || 0, c.alt > 0 ? 0 : c.v) * 3.6 / 5) * 5 + ' km/h, ' + Math.max(Math.round(c.alt || 0), 0) + ' m de altura' + (a === 1 && c.alt > 0 ? ', motor ' + Math.round((c.mot || 0) * 20) * 5 + '%' : a === 1 ? c.v > 25 ? this.touch ? ', olhe para cima e suba' : ', Espaço decola' : ', acelere até 90 km/h' : ''); if (this.ui.aer !== t) e.textContent = this.ui.aer = t; } },
    carro(c, o, put) {
      const a = aero(c); if (!a) return carro.call(this, c, o, put); if (c.alt > 0) { o.position.y = c.y; o.rotation.set(c.pt || 0, c.yaw, c.rl || 0, 'YXZ'); } carro.call(this, c, o, put); p0.copy(o.position); q0.copy(o.quaternion); const poe = (x, y, z, rx, ry, rz, s, k) => { o.position.copy(v.set(x, y, z).applyQuaternion(q0)).add(p0); o.quaternion.copy(q0).multiply(new THREE.Quaternion().setFromEuler(e0.set(rx, ry, rz, 'XYZ'))); o.scale.setScalar(s); put(this.misc[k], k); }, g = c.ang || 0;
      if (a === 1) { poe(0, 1, -2.9, 0, 0, g, 1, 'pa'); if (!(this.t - (c.gunT || -9) < 0.3) && this.misc.cgun) poe(0, -0.15, 2.3, 0, Math.PI, 0, 0.8, 'cgun'); } else { poe(0, 3.15, 0.4, 0, g, 0, 1, 'rot2'); poe(0.38, 2.1, 5.4, g * 1.6, 1.5708, 0, 0.5, 'pa'); } o.scale.setScalar(1); o.position.copy(p0); o.quaternion.copy(q0);
    },
  });
}
