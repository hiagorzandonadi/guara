// Picareta, madeira e construção em grade de 3 m. As balas do jogador passam pelas frestas das tábuas.
GUNS.push({ id: 'picareta', n: 'Picareta', t: 'Derruba árvore e casa, e junta madeira.', dmg: 2.2, rate: 0.21, mag: 1, rel: 1, melee: 1, kick: 0, fz: -0.5 });
GM.picareta = () => {
  const S = '#aeb8c4', p = [part(Cyl(0.021, 0.026, 0.95, 9), '#9a6a3a', { p: [0, 0.13, -0.12], r: [-0.45, 0, 0] }), part(Box(0.07, 0.09, 0.09), '#39424d', { p: [0, 0.53, -0.31], r: [-0.45, 0, 0] }), part(Cyl(0.03, 0.03, 0.1, 9), '#e2301c', { p: [0, 0.4, -0.25], r: [-0.45, 0, 0] })];
  p.push(part(new THREE.ConeGeometry(0.035, 0.42, 6), S, { p: [0, 0.6, -0.52], r: [-1.35, 0, 0] }), part(new THREE.ConeGeometry(0.035, 0.36, 6), S, { p: [0, 0.4, -0.12], r: [2.35, 0, 0] })); return merge(p);
};
const WOOD = ['#cf9558', '#b57c46', '#e0a866'];
const PIECE = {
  wall() { const p = []; for (let i = 0; i < 6; i++) p.push(part(Box(0.46, 4.4, 0.12), WOOD[i % 3], { p: [-1.25 + i * 0.5, 0.8, 0] })); for (const y of [0.5, 2.5]) p.push(part(Box(3, 0.2, 0.2), '#7a5230', { p: [0, y, 0] })); return merge(p); },
  door() { const p = []; for (const s of [1, -1]) for (let i = 0; i < 2; i++) p.push(part(Box(0.42, 4.4, 0.12), WOOD[i], { p: [s * (0.85 + i * 0.45), 0.8, 0] })); p.push(part(Box(3, 0.7, 0.14), WOOD[2], { p: [0, 2.65, 0] }), part(Box(0.12, 2.4, 0.2), '#e2301c', { p: [0.66, 1.1, 0] }), part(Box(0.12, 2.4, 0.2), '#e2301c', { p: [-0.66, 1.1, 0] }), part(Box(1.44, 0.14, 0.2), '#e2301c', { p: [0, 2.35, 0] })); return merge(p); },
  floor() { const p = []; for (let i = 0; i < 6; i++) p.push(part(Box(3, 0.14, 0.47), WOOD[i % 3], { p: [0, -0.07, -1.25 + i * 0.5] })); for (const s of [1, -1]) p.push(part(Box(0.18, 0.18, 3), '#7a5230', { p: [s * 1.3, -0.2, 0] })); return merge(p); },
  ramp() { const p = []; for (let i = 0; i < 9; i++) p.push(part(Box(2.9, 0.12, 0.5), WOOD[i % 3], { p: [0, (i + 0.5) / 3, 1.5 - (i + 0.5) / 3], r: [0.78, 0, 0] })); for (const s of [1, -1]) p.push(part(Box(0.16, 0.2, 4.24), '#7a5230', { p: [s * 1.3, 1.38, 0], r: [0.785, 0, 0] })); return merge(p); },
};
// contorno branco em volta da peça que você vai colocar
const outline = g => {
  g.computeBoundingBox(); const { min: a, max: b } = g.boundingBox, y0 = a.y < -1 ? 0.02 : a.y, X = b.x - a.x, Y = b.y - y0, Z0 = b.z - a.z, mx = (a.x + b.x) / 2, my = (y0 + b.y) / 2, mz = (a.z + b.z) / 2, t = 0.055, W = () => ({ x: 9, y: 9, z: 9 }), p = [];
  for (const y of [y0, b.y]) for (const z of [a.z, b.z]) p.push(glowPart(Box(X + t, t, t), W, { p: [mx, y, z] })); for (const x of [a.x, b.x]) for (const z of [a.z, b.z]) p.push(glowPart(Box(t, Y, t), W, { p: [x, my, z] })); for (const x of [a.x, b.x]) for (const y of [y0, b.y]) p.push(glowPart(Box(t, t, Z0), W, { p: [x, y, mz] }));
  const f = merge(p), o = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'col', 'wing']) { const u = g.attributes[k], v = f.attributes[k], A = new Float32Array(u.array.length + v.array.length); A.set(u.array); A.set(v.array, u.array.length); o.setAttribute(k, new THREE.BufferAttribute(A, u.itemSize)); } return o;
};
const PLANS = [['Parede', 'wall', 8], ['Porta', 'door', 8], ['Piso ou teto', 'floor', 6], ['Rampa', 'ramp', 8], ['Casa pronta', 'casa', 60]];
// peça nova herda da peça de base (FAM); PAREDE = fica em pé; ALTURA = parede baixa; CHEIA = parede de cima a baixo; VAO = passagem sempre aberta; PORTA = abre com E
const FAM = {}, fam = k => FAM[k] || k, PAREDE = { wall: 1, door: 1, barri: 1, janela: 1, meia: 1, cerca: 1 }, ALTURA = { barri: 0.95, meia: 1.15, cerca: 1.0 }, CHEIA = { wall: 1, janela: 1 }, VAO = {}, PORTA = { door: 0.66 };
const BHP = { wall: 260, door: 230, floor: 200, ramp: 220 };

Object.assign(Z, {
  binit(im) {
    this.pm = {}; this.gh = {}; for (const k in PIECE) { this.pm[k] = im(PIECE[k](), 160); this.gh[k] = im(outline(PIECE[k]()), 20, M.ghost); this.gh[k].renderOrder = 5; }
  },
  breset() { this.builds = []; this.falls = []; this.build = false; this.plan = 0; this.p.wood = 30; this.p.sw = 0; if (!this.demo) this.guns.push({ g: GUNS[5], a: 32 }); },
  // direções: 0 = -z, 1 = -x, 2 = +z, 3 = +x (mesma convenção do giro da câmera)
  face() { return ((Math.round(this.p.yaw / 1.5708) % 4) + 4) % 4; }, dirv: r => [[0, -1], [-1, 0], [0, 1], [1, 0]][r],
  ghosts() {
    const p = this.p, r = this.face(), [dx, dz] = this.dirv(r), k = PLANS[this.plan][1], cx = Math.round(p.x / 3) * 3, cz = Math.round(p.z / 3) * 3; let by = null, m = 5.5;
    if (TRAP[k]) { const x = p.x - Math.sin(p.yaw) * 3, z = p.z - Math.cos(p.yaw) * 3, y = this.floorY(x, z, p.y + 0.6); return [{ k, cx: x, cz: z, by: y, y, r, x, z, hp: BHP[k], max: BHP[k] }]; }
    for (const b of this.builds) { if (TRAP[b.k]) continue; const l = Math.hypot(b.cx - cx, b.cz - cz); if (l < m) { m = l; by = b.by; } }
    if (by === null) by = this.g(cx, cz) + 0.12; const lv = Math.max(Math.round((p.y - by) / 3), 0), y = by + lv * 3, mk = (k, cx, cz, r, y) => { const [a, c] = this.dirv(r), w = k === 'wall' || k === 'door' || k === 'barri'; return { k, cx, cz, by, y, r, x: cx + (w ? a * 1.5 : 0), z: cz + (w ? c * 1.5 : 0), hp: BHP[k], max: BHP[k] }; };
    if (k === 'wall' || k === 'door' || k === 'barri') return [mk(k, cx, cz, r, y)]; if (k === 'floor') return p.pit > 0.35 ? [mk(k, cx, cz, r, y + 3)] : [mk(k, cx + (p.pit < -0.75 ? 0 : dx * 3), cz + (p.pit < -0.75 ? 0 : dz * 3), r, y)]; if (k === 'ramp') return [mk(k, cx + dx * 3, cz + dz * 3, r, y)];
    const out = [], ox = cx + dx * 6, oz = cz + dz * 6, sx = -dz, sz = dx; let mx = y; for (const a of [0, 1]) for (const b of [0, 1]) mx = Math.max(mx, this.g(ox + dx * a * 3 + sx * b * 3, oz + dz * a * 3 + sz * b * 3) + 0.1);
    for (const a of [0, 1]) for (const b of [0, 1]) { const x = ox + dx * a * 3 + sx * b * 3, z = oz + dz * a * 3 + sz * b * 3, sr = this.dirv(1)[0] * sx + 0, side = [0, 1, 2, 3].find(q => this.dirv(q)[0] === (b ? sx : -sx) + 0 && this.dirv(q)[1] === (b ? sz : -sz) + 0); out.push(mk('floor', x, z, r, mx), mk('floor', x, z, r, mx + 3), mk(!a && !b ? 'door' : 'wall', x, z, a ? r : (r + 2) % 4, mx), mk('wall', x, z, side, mx)); }
    out.forEach(q => q.by = mx); return out;
  },
  place() {
    const p = this.p, [n, kd, c, mt = 0] = PLANS[this.plan]; p.cd = 0.24; if (p.wood < c || p.metal < mt) { toast(`Falta ${p.wood < c ? 'madeira' : 'sucata'} para ${n.toLowerCase()}`, 0, 'bad'); p.cd = 0.8; return; }
    const g = this.ghosts().filter(q => !this.builds.some(b => b.k === q.k && Math.hypot(b.x - q.x, b.z - q.z) < 0.4 && Math.abs(b.y - q.y) < 0.4)); if (!g.length) return; if (this.builds.length + g.length > 150) { toast('Limite de construção', 0, 'bad'); p.cd = 0.8; return; }
    p.wood -= c; p.metal -= mt; if (TRAP[kd] && kd !== 'bau' && !(MOVEIS[kd] && kd !== 'farpa')) this.ev('trap'); for (const q of g) { this.builds.push(q); for (let i = 0; i < 5; i++) puff(q.x + rnd(3), q.y + Math.random() * 2, q.z + rnd(3), rnd(3), 1, rnd(3), 0.6, 0.5); } Snd.play('build'); this.ev('build', g.length);
  },
  // chão do jogador: areia, pisos e rampas
  floorY(x, z, y) {
    let g = Math.max(this.g(x, z), this.hfl(x, z, y)); for (const b of this.builds) { const fk = fam(b.k); if (fk !== 'floor' && fk !== 'ramp') continue; const a = x - b.cx, c = z - b.cz; if (Math.abs(a) > 1.6 || Math.abs(c) > 1.6) continue; let h = b.y; if (fk === 'ramp') { const [dx, dz] = this.dirv(b.r); h = b.y + clamp(a * dx + c * dz + 1.5, 0, 3) + 0.05; } if (h > g && y >= h - 0.75) g = h; } return g;
  },
  side(b, x, z) { const [dx, dz] = this.dirv(b.r); return [(x - b.x) * dx + (z - b.z) * dz, (x - b.x) * dz - (z - b.z) * dx]; },
  walls(o, r, y0, y1, zombie) { // empurra para fora das paredes e devolve a que encostou
    let hit = null; for (const b of this.builds) { if (b.k === 'floor' || b.k === 'ramp' || TRAP[b.k]) continue; if (y1 < b.y - 0.5 || y0 > b.y + (b.k === 'barri' ? 0.95 : 2.7)) continue; const [n, t] = this.side(b, o.x, o.z); if (Math.abs(n) > r || Math.abs(t) > 1.5 + r * 0.5) continue; if (b.k === 'door' && !zombie && Math.abs(t) < 0.62) continue; const [dx, dz] = this.dirv(b.r), f = (n >= 0 ? r : -r) - n; o.x += dx * f; o.z += dz * f; hit = b; } return hit;
  },
  blocked(ax, az, bx, bz, y) { for (const b of this.builds) { if (b.k === 'floor' || b.k === 'ramp' || b.k === 'barri' || TRAP[b.k] || Math.abs(b.y - y) > 2.5) continue; const [n, t] = this.side(b, ax, az), [m, u] = this.side(b, bx, bz); if (n * m < 0) { const s = t + (u - t) * (n / (n - m)); if (Math.abs(s) < 1.6) return b; } } return null; },
  chew(b, d) { b.hp -= d; if (Math.random() < 0.12) puff(b.x + rnd(2), b.y + Math.random() * 2, b.z + rnd(2), rnd(3), 1.5, rnd(3), 0.35, 0.5); if (b.hp > 0) return; this.builds = this.builds.filter(q => q !== b); for (let i = 0; i < 16; i++) puff(b.x + rnd(2.6), b.y + Math.random() * 2.6, b.z + rnd(2.6), rnd(6), Math.random() * 5, rnd(6), 0.7, 0.8); if (!this.demo) Snd.play('chop', 1); },
  target() { const p = this.p, s = -Math.sin(p.yaw), c = -Math.cos(p.yaw); let b = null, m = 1e9; for (const o of this.obs) { const a = o.x - p.x, d = o.z - p.z, l = Math.hypot(a, d); if (o.home && this.hin(p.x, p.z) === o) continue; if (l - o.r < 2.5 && (a * s + d * c) / l > 0.72 && l - o.r < m) { m = l - o.r; b = o; } } return b; },
  swing() {
    const p = this.p, G = this.G; p.cd = 1 / (p.rate * G.rate); p.sw = 1; if (!this.demo) Snd.play(G.id === 'karambit' ? 'knife' : 'flip');
    setTimeout(() => {
      if (!this.on || mode !== 'zplay') return; const s = -Math.sin(p.yaw), c = -Math.cos(p.yaw); let any = 0; for (const q of [...this.zs]) { const a = q.x - p.x, d = q.z - p.z, l = Math.hypot(a, d) || 1; if (!q.dead && q.rise < 0.5 && l < 2.6 + q.s * 0.4 && (a * s + d * c) / l > 0.7) { this.hurt(q, p.dmg * G.dmg, false, s * 6, c * 6); any = 1; } } if (any) { this.mark = 1; Snd.play('hit'); }
      const kar = G.id === 'karambit', o = (kar || G.id === 'picareta') && this.target(); if (!o || (kar && !WOODY[o.e.t])) return; if (o.e.t === 'barrel') { this.pop(o); return; } if (o.e.t === 'tower' || o.e.t === 'lamp') { Snd.play('chop'); return; } o.e.hp = (o.e.hp || { palm: 3, tree: 3, pine: 3, spine: 3, house: 7, house2: 7 }[o.e.t] || 4) - (kar ? 0.61 : 1); if (o.e.t === 'wreck') p.metal += 4; else p.wood += kar ? 3 : 5; Snd.play('chop'); shake = Math.max(shake, 0.18); for (let i = 0; i < 9; i++) puff(o.x - s * o.r, p.y + 1.2 + rnd(0.6), o.z - c * o.r, rnd(5) - s * 3, 1 + Math.random() * 3, rnd(5) - c * 3, 0.16, 0.6, 3, 12, 1); if (o.e.hp <= 0) this.fell(o, s, c);
    }, 130);
  },
  fell(o, s, c) { if (o.e.gone) return; const e = o.e; this.mem.gone.add(ekey(e)); const w = { palm: 15, tree: 18, pine: 18, spine: 18, boat: 15, house: 40, house2: 40 }[e.t] || 0, m = e.t === 'wreck' ? 14 : e.t[0] === 'h' ? 10 : 0; e.gone = 1; this.obs = this.obs.filter(q => q !== o); this.hs = this.homes(); if (WOODY[e.t]) this.ev('tree'); this.p.wood += w; this.p.metal += m; toast([w && `+${w} de madeira`, m && `+${m} de sucata`].filter(Boolean).join(', '), 0, 'good'); if (WOODY[e.t]) this.falls.push({ e, t: 0, r: Math.atan2(s, c) }); else for (let i = 0; i < 40; i++) puff(o.x + rnd(6), o.y + Math.random() * 4, o.z + rnd(6), rnd(6), Math.random() * 4, rnd(6), 1.4, 1.1); if (!this.demo) Snd.play('chop', 1); },
  bstep(dt) { this.p.sw = Math.max(this.p.sw - dt * 2.6, 0); for (const f of this.falls) { const a = f.t; f.t += dt; if (a < 1.05 && f.t >= 1.05) { const e = f.e, s = Math.sin(f.r), c = Math.cos(f.r); for (let i = 0; i < 26; i++) { const k = Math.random() * 8 * e.s; puff(e.x + s * k + rnd(1.5), this.g(e.x + s * k, -e.d + c * k) + 0.3, -e.d + c * k + rnd(1.5), rnd(4), Math.random() * 3, rnd(4), 1, 0.8); } shake = Math.max(shake, 0.25); Snd.play('land'); } } this.falls = this.falls.filter(f => f.t < 2.6); },
  bdraw(o, put) {
    for (const b of this.builds) { o.position.set(b.x, b.y, b.z); o.rotation.set(b.hp < b.max * 0.45 ? 0.06 : 0, b.yaw !== undefined ? b.yaw : b.r * 1.5708, b.hp < b.max * 0.45 ? 0.04 : 0); o.scale.setScalar(this.popS(b)); put(this.pm[b.k], 'b' + b.k); }
    const G = this.build && mode === 'zplay' ? this.ghosts() : [], [, , c, mt = 0] = PLANS[this.plan]; M.ghost.uniforms.uBad.value = this.p.wood < c || this.p.metal < mt || G.every(q => this.builds.some(b => b.k === q.k && Math.hypot(b.x - q.x, b.z - q.z) < 0.4 && Math.abs(b.y - q.y) < 0.4)) ? 1 : 0; for (const b of G) { o.position.set(b.x, b.y, b.z); o.rotation.set(0, b.r * 1.5708, 0); o.scale.setScalar(1.012); put(this.gh[b.k], 'g' + b.k); } o.scale.setScalar(1);
  },
  toggle(v = !this.build) { this.build = v; this.fire = this.aim = false; this.ui.gk = -1; Snd.play('swap'); },
});
