// Escavadeira que cava o chão de verdade, e sprays em pixel (Juan, Hiagor, guará e zumbi).
const COV = { m: new Map(), L: [], R: 4.4, T: 8 };
{
  const { xreset, xstep, xdraw, xinit, xbind, keep, shoot, fxY, stop, step } = Z, h0 = Terrain.h, R = COV.R, T = COV.T, ch = (a, b) => a + ',' + b;
  // buraco: tira altura do chão em volta do ponto; guardado por quadrado de 8 m para a conta ficar barata
  Terrain.h = function (d, x) { const y = h0.call(this, d, x); if (!COV.L.length || !this.arena) return y; const L = COV.m.get(ch(Math.floor(d / T), Math.floor(x / T))); if (!L) return y; let c = 0, m = 0; for (const q of L) { const l = Math.hypot(q.d - d, q.x - x), r = q.r || R; if (l < r) { const v = q.p * (1 - sstep(r * 0.42, r, l)); if (v > c) c = v; else if (v < m) m = v; } } return y - c - m; };
  const poe = q => { COV.L.push(q); for (let i = Math.floor((q.d - R) / T); i <= Math.floor((q.d + R) / T); i++) for (let j = Math.floor((q.x - R) / T); j <= Math.floor((q.x + R) / T); j++) { const k = ch(i, j); if (!COV.m.has(k)) COV.m.set(k, []); COV.m.get(k).push(q); } };
  const refaz = (d, x) => { for (const c of World.chunks) if (c.i !== null && d > c.i * CL - R - 1 && d < (c.i + 1) * CL + R + 1 && Math.abs(x - (c.ox || 0)) < 400) c.build(c.i, c.ox); };
  COV.poe = poe; COV.refaz = refaz; COV.tira = q => { COV.L.splice(COV.L.indexOf(q), 1); for (const L of COV.m.values()) { const i = L.indexOf(q); if (i >= 0) L.splice(i, 1); } };
  const AM = '#e0a21c', PR = '#23272c', CZ = '#8a9299';
  CARROS.push({ n: 'Escavadeira', t: 'Cava o chão. Só na bancada', esc: 1, ac: 0.42, gr: 0.9, at: 2, pr: 0.32, w: 9999, m: 9999, f: 2.3, top: 2.75, mz: 0.35, r: [[1.02, -1.15, 0.5], [1.02, 1.15, 0.5]], mk: () => {
    const p = [cx3(1.7, 0.5, 3.1, PR, 0, 0.75, 0), cx3(1.6, 0.75, 1.3, AM, 0, 1.3, 1.05), cx3(1.5, 0.12, 1.5, AM, 0, 2.72, 0.05), ...banco(0, 0.35, 1.0), cx3(0.3, 0.35, 0.3, PR, 0.45, 1.85, 1.2), part(Cyl(0.06, 0.06, 0.7, 10), CZ, { p: [0.5, 2.1, 1.3] }), ...farois(0.55, 1.0, -1.6, 0.1)];
    for (const s of [1, -1]) { p.push(cx3(0.34, 0.95, 3.7, PR, s * 1.02, 0.52, 0), cx3(0.38, 0.2, 2.9, CZ, s * 1.02, 0.52, 0), cx3(0.09, 1.7, 0.09, PR, s * 0.68, 1.9, -0.6), cx3(0.09, 1.7, 0.09, PR, s * 0.68, 1.9, 0.72)); for (let i = 0; i < 9; i++) p.push(cx3(0.4, 0.05, 0.12, CZ, s * 1.02, 1.0, -1.6 + i * 0.4)); }
    p.push(cx3(0.32, 0.36, 2.6, AM, 0, 2.0, -2.35, [0.55, 0, 0]), cx3(0.26, 0.3, 2.0, AM, 0, 1.75, -4.0, [-1.05, 0, 0]), part(Cyl(0.07, 0.07, 1.8, 10), CZ, { p: [0, 1.55, -2.1], r: [1.5708 - 0.75, 0, 0] }), cx3(1.05, 0.62, 0.1, PR, 0, 0.72, -4.75, [0.25, 0, 0]), cx3(1.05, 0.1, 0.62, PR, 0, 0.42, -4.5));
    for (const s of [1, -1]) p.push(cx3(0.08, 0.6, 0.6, PR, s * 0.5, 0.7, -4.45)); for (let i = 0; i < 4; i++) p.push(cx3(0.13, 0.1, 0.26, CZ, -0.39 + i * 0.26, 0.4, -4.12)); return p;
  } });
  const EI = CARROS.length - 1;
  RECEITAS.push({ id: 'esc', n: 'Escavadeira', a: 'Veículos', g: 'HBHCNCOHO', ic: 'H', t: 'Cava trincheira, fosso e buraco para achar peças. Pede também 250 de sucata.', ok: Z => Z.p.metal < 250 ? 'Junte 250 de sucata' : Z.net ? 'Só no jogo sozinho' : '', f: Z => { const p = Z.p; p.metal -= 250; const x = p.x + Math.cos(p.yaw) * 5, z = p.z - Math.sin(p.yaw) * 5, c = { id: 'meu' + (x | 0) + ',' + (z | 0), m: EI, p: 0, x, z, y: Z.g(x, z), yaw: p.yaw, v: 0, gas: 100 }; if (Z.meu) Z.cars = Z.cars.filter(q => q !== Z.meu); Z.meu = c; Z.cars.push(c); toast('Entre nela: os comandos aparecem na tela', 0, 'good'); } });

  // ---------- sprays ----------
  const SPR = ['Juan', 'Hiagor', 'Guará', 'Zumbi'], TX = [], MT = [], ZB = ['....111111......', '...1111111111...', '..111111111111..', '..122221112222..', '..12222221222221', '.122222222222221', '.12444222244421.', '.12453222245321.', '.12444222244421.', '.122222662222221', '..12222662222221', '..1223333333221.', '..12235353532221', '...12333333321..', '....1222222211..', '.....11111111...'], ZC = { 1: '#1d2b1a', 2: '#7fae5a', 3: '#7a1414', 4: '#f4e9b0', 5: '#fff', 6: '#4f7a38' };
  const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, acaba = (i, c) => { const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; TX[i] = c; MT[i] = new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); };
  const pixel = (im, sx, sy, sw, sh) => { const c = tela(40, 40), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, sx, sy, sw, sh, 0, 0, 40, 40); const D = x.getImageData(0, 0, 40, 40), a = D.data; for (let i = 0; i < a.length; i += 4) { for (let j = 0; j < 3; j++) a[i + j] = Math.round(a[i + j] / 36) * 36; a[i + 3] = a[i + 3] > 110 ? 255 : 0; } x.putImageData(D, 0, 0); return c; };
  let prontas = 0; const prepara = () => {
    if (prontas) return; prontas = 1; const z = tela(16, 16), x = z.getContext('2d'); ZB.forEach((l, j) => l.split('').forEach((k, i) => { if (ZC[k]) { x.fillStyle = ZC[k]; x.fillRect(i, j, 1, 1); } })); acaba(3, z);
    ['capaJ', 'capaH'].forEach((n, i) => { try { const im = new Image(); im.onload = () => acaba(i, pixel(im, 0, 0, im.width, im.height)); im.src = ATOR.retrato(ATOR.GENTEV[n]()); } catch (e) { } }); const g = new Image(); g.onload = () => acaba(2, pixel(g, 0, 0, g.width, g.height)); try { g.src = FOTO.tirar([{ g: Models.bird(), m: M.obj }], 160, 160, 0.9); } catch (e) { }
  };
  const PG = new THREE.PlaneGeometry(1.5, 1.5), FZ = new THREE.Vector3(0, 0, 1), nv = new THREE.Vector3();

  Object.assign(Z, {
    sprays: [],
    xinit(im) { this.misc.pente = im(merge([part(Box(0.045, 0.19, 0.085), '#23272c', { p: [0, -0.04, 0], r: [0.12, 0, 0] }), part(Box(0.05, 0.03, 0.095), '#4a4f57', { p: [0, -0.135, -0.012], r: [0.12, 0, 0] })]), 12); xinit.call(this, im); setTimeout(prepara, 2500); },
    xreset() { xreset.call(this); COV.m.clear(); COV.L.length = 0; const W = this.load; if (W && Array.isArray(W.cov) && !this.x1) for (const q of W.cov.slice(0, 500)) poe({ d: +q[0] || 0, x: +q[1] || 0, p: clamp(+q[2] || 0, -4, 6), r: +q[3] === 3.2 ? 3.2 : 0 }); for (const s of this.sprays) if (s.parent) s.parent.remove(s); this.sprays = []; this.spN = save.spray || 0; this.spT = -9; this.cavT = 0; this.covA = COV.L.length ? 1 : 0; },
    keep() { keep.call(this); if (!this.demo && save.world && !this.net) { save.world.cov = COV.L.map(q => [Math.round(q.d * 10) / 10, Math.round(q.x * 10) / 10, Math.round(q.p * 10) / 10, q.r || 0]); store(); } },
    shoot() { if (this.car && CARROS[this.car.m] && CARROS[this.car.m].esc) return; return shoot.call(this); },
    cava(x, z) {
      const d = -z; if (COV.L.length >= 500) return toast('Já tem buraco demais neste mundo', 0, 'bad'); if (Math.hypot(x - PICO.x, d - PICO.d) < PICO.r || Math.hypot(x - ACP[0], d - ACP[1]) < 55 || this.hs.some(o => Math.hypot(o.x - x, o.z - z) < (o.r || 6) + 5) || LUGS.some(D => { const P = this.lpl && this.lpl(D.id); return P && Math.hypot(P.x - x, P.z - z) < P.R + 5; })) return toast('Aqui o chão é duro demais', 0, 'bad'); if (this.viz(x, z, 6).some(b => Math.hypot(b.x - x, b.z - z) < 5)) return toast('Perto demais da construção', 0, 'bad');
      let q = COV.L.find(q => Math.hypot(q.d - d, q.x - x) < 1.7); if (q) { if (q.p >= 6) return toast('Não dá para cavar mais fundo aqui', 0, 'bad'); q.p = Math.min(q.p + 1, 6); } else poe(q = { d, x, p: 1.2 }); refaz(d, x); const y = this.g(x, z); for (let i = 0; i < 12; i++) puff(x + rnd(2.4), y + 0.6, z + rnd(2.4), rnd(4), 3 + Math.random() * 3, rnd(4), 0.4, 0.9, 6, 9); Snd.play('chop'); shake = Math.max(shake, 0.18);
      const p = this.p; p.metal += 1; if (Math.random() < 0.1) this.daPc(this.pcSorte(Math.hypot(x, z)));
    },
    // parede feita pelo jogador também segura raio (o hray do jogo só conhece casa e lugar)
    hrayB(ox, oy, oz, dx, dy, dz, end) {
      for (const b of this.viz(ox + dx * end / 2, oz + dz * end / 2, end / 2 + 3)) {
        if (fam(b.k) === 'floor') { if (Math.abs(dy) < 1e-5) continue; const q = (b.y - oy) / dy; if (q > 0.02 && q < end && Math.abs(ox + dx * q - b.cx) < 1.52 && Math.abs(oz + dz * q - b.cz) < 1.52) end = q; continue; }
        if (!PAREDE[b.k]) continue; const [n, t] = this.side(b, ox, oz), [m, u] = this.side(b, ox + dx, oz + dz), v = m - n; if (Math.abs(v) < 1e-5) continue;
        for (const e of [0.14, -0.14]) { const q = (e - n) / v, y = oy + dy * q - b.y, s = Math.abs(t + (u - t) * q); if (q < 0.02 || q > end || s > 1.55 || y < -0.2 || y > (ALTURA[b.k] || 2.95) || s < (VAO[b.k] || 0) || b.ab && s < (PORTA[b.k] || 0) && y < 2.3) continue; end = q; }
      } return end;
    },
    // granada, molotov e foguete não atravessam parede: param onde bateram
    bateG(n, x, y, z) {
      const a = n.x - x, b = n.y - y, c = n.z - z, L = Math.hypot(a, b, c); if (L < 1e-4 || L > 9) return 0; const R = (i, j, m, e) => this.hrayB(x, y, z, i, j, m, this.hray(x, y, z, i, j, m, e)), e = R(a / L, b / L, c / L, L + 0.1); if (e >= L + 0.09) return 0;
      const s = Math.max(e - 0.14, 0); n.x = x + a / L * s; n.y = y + b / L * s; n.z = z + c / L * s; const h = (i, j, m) => { const l = Math.hypot(i, j, m); return l > 1e-3 && R(i / l, j / l, m / l, 0.6) < 0.59; }, X = h(a, 0, 0), Y = h(0, b, 0), Q = h(0, 0, c); if (!X && !Y && !Q) { n.vx *= -0.14; n.vz *= -0.14; } else { n.vx *= X ? -0.14 : 0.7; n.vz *= Q ? -0.14 : 0.7; if (Y) n.vy *= -0.3; } return 1;
    },
    step(dt) {
      const p = this.p, G = this.demo ? [] : [...this.nd, ...(this.mls || [])]; for (const n of G) if (n.ox === undefined) { const l = Math.hypot(n.x - p.x, n.z - p.z) < 2 && !n.px; n.ox = l ? p.x : n.x; n.oy = l ? p.y + 1.45 : n.y; n.oz = l ? p.z : n.z; }
      for (const n of G) { if (n.ox === n.x && n.oy === n.y && n.oz === n.z) continue; if (this.bateG(n, n.ox, n.oy, n.oz) && n.rk) { n.l = 0; this.blast(n.x, n.y, n.z, 7.5, p.dmg * 11); } n.ox = n.x; n.oy = n.y; n.oz = n.z; } if (G.some(n => n.l <= 0)) this.nd = this.nd.filter(n => n.l > 0);
      step.call(this, dt); for (const n of G) { if (!(n.l > 0)) continue; if (this.bateG(n, n.ox, n.oy, n.oz)) { if (n.rk) { n.l = 0; this.blast(n.x, n.y, n.z, 7.5, p.dmg * 11); } else if (this.mls.includes(n)) n.vx = n.vz = 0; else Snd.play('pin'); } n.ox = n.x; n.oy = n.y; n.oz = n.z; } if (G.some(n => n.l <= 0)) this.nd = this.nd.filter(n => n.l > 0);
    },
    spray() {
      if (this.demo || mode !== 'zplay' || this.car || this.fly || this.build) return; prepara(); const p = this.p; if (this.t - this.spT < 0.35) return; if (this.t - this.spT < 1.6 && this.sprays.length) { const u = this.sprays.pop(); if (u.parent) u.parent.remove(u); this.spN = (this.spN + 1) % 4; save.spray = this.spN; store(); } this.spT = this.t;
      const ey = p.y + this.eh, cp = Math.cos(p.pit), dx = -Math.sin(p.yaw) * cp, dy = Math.sin(p.pit), dz = -Math.cos(p.yaw) * cp, f = (a, b) => { const X = Math.cos(p.yaw) * a, Q = -Math.sin(p.yaw) * a; return this.hrayB(p.x + X, ey + b, p.z + Q, dx, dy, dz, this.hray(p.x + X, ey + b, p.z + Q, dx, dy, dz, 6)); }; let l = f(0, 0), n = null, x, y, z; let c = 7; for (let t = 0.5; t < 6; t += 0.15) if (ey + dy * t < this.g(p.x + dx * t, p.z + dz * t)) { c = t; break; }
      if (l < 5.9 && l < c) { const a = f(0.12, 0), b = f(0, 0.12); x = p.x + dx * l; y = ey + dy * l; z = p.z + dz * l; if (a < 5.95 && b < 5.95) { const A = [Math.cos(p.yaw) * 0.12 + dx * (a - l), dy * (a - l), -Math.sin(p.yaw) * 0.12 + dz * (a - l)], B = [dx * (b - l), 0.12 + dy * (b - l), dz * (b - l)]; nv.set(A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]).normalize(); if (nv.x * dx + nv.y * dy + nv.z * dz > 0) nv.negate(); } else nv.set(-dx, 0, -dz).normalize(); n = [nv.x, nv.y, nv.z]; }
      else if (c < 6) { x = p.x + dx * c; z = p.z + dz * c; y = this.g(x, z); const e = 0.5, a = this.g(x - e, z) - this.g(x + e, z), b = this.g(x, z - e) - this.g(x, z + e); nv.set(a, 2 * e, b).normalize(); n = [nv.x, nv.y, nv.z]; } if (!n) return toast('Chegue mais perto de uma parede ou do chão', 0, 'bad');
      this.sprayPoe(this.spN, x, y, z, n, p.yaw); Snd.play('flip'); toast('Spray: ' + SPR[this.spN] + '. Aperte de novo para trocar', 0, ''); if (this.net && this.RN) this.RN.fx('Sp', this.spN, ...[x, y, z, ...n, p.yaw].map(v => Math.round(v * 100) / 100));
    },
    sprayPoe(i, x, y, z, n, yaw) {
      if (!MT[i]) { prepara(); return setTimeout(() => MT[i] && this.on && this.sprayPoe(i, x, y, z, n, yaw), 700); } const m = new THREE.Mesh(PG, MT[i]); nv.set(...n); m.position.set(x + n[0] * 0.03, y + n[1] * 0.03, z + n[2] * 0.03); if (n[1] > 0.7) { m.quaternion.setFromUnitVectors(FZ, nv); m.rotateZ(0); m.up.set(0, 1, 0); m.lookAt(x + n[0] * 5, y + n[1] * 5, z + n[2] * 5); m.rotateZ(yaw || 0); } else m.lookAt(x + n[0] * 5, y + n[1] * 5, z + n[2] * 5);
      m.layers.enableAll(); World.chunks[0].s.parent.add(m); this.sprays.push(m); if (this.sprays.length > 40) { const v = this.sprays.shift(); if (v.parent) v.parent.remove(v); }
    },
    fxY(q, t, n) {
      const N = v => typeof v === 'number' && isFinite(v) ? clamp(v, -1e5, 1e5) : 0; if (t === 'Sp' && !this.x1) { const e = n.slice(4, 7).map(N); if (n[0] >= 0 && n[0] < 4 && Math.hypot(...e) > 0.5) this.sprayPoe(n[0] | 0, N(n[1]), N(n[2]), N(n[3]), e, N(n[7])); return true; } return fxY.call(this, q, t, n);
    },
    xstep(dt) {
      xstep.call(this, dt); if (this.demo) return; if (this.covA) { this.covA = 0; for (const c of World.chunks) if (c.i !== null && COV.L.some(q => q.d > c.i * CL - 6 && q.d < (c.i + 1) * CL + 6)) c.build(c.i, c.ox); }
      if (COV.L.length) for (const q of this.zs) { if (q.dead || q.voa) continue; const f = COV.m.get(ch(Math.floor(-q.z / T), Math.floor(q.x / T))); if (f && q.cvx !== undefined && f.some(b => b.p > 1.6 && Math.hypot(b.d + q.z, b.x - q.x) < R * 0.8)) { q.x = lerp(q.x, q.cvx, 0.6); q.z = lerp(q.z, q.cvz, 0.6); } q.cvx = q.x; q.cvz = q.z; }
    },
    xdraw(o, put, F) { xdraw.call(this, o, put, F); if (this.demo || !this.sprays.length) return; const s = Math.max(Math.min(U.uSun.value.y * 2.2, 1), 0) * 0.75 + 0.2; for (const m of MT) if (m) m.color.setScalar(s); },
    stop() { stop.call(this); for (const s of this.sprays) if (s.parent) s.parent.remove(s); this.sprays = []; },
    xbind() { xbind.call(this); addEventListener('keydown', e => { if (e.code === 'Digit0' && !this.build && this.on && !this.demo && mode === 'zplay' && !e.repeat && !/INPUT|TEXTAREA/.test(e.target.tagName)) this.spray(); }); const b = document.createElement('button'); b.textContent = 'Spray'; b.id = 'zsprb'; $('zkit').before(b); b.onclick = () => { $('zinvx').click(); setTimeout(() => this.spray(), 250); }; },
  });
}
