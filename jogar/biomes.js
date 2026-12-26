// Biomas (cidade, floresta, neve), mapa grande, prancha no mundo aberto e números de dano.
const WOODY = { palm: 1, tree: 1, pine: 1, spine: 1 }, BLD = { bld1: 13, bld2: 22, bld3: 34 };
const BIO = [[1, 310, 130, 175], [0, -340, 100, 215], [2, 30, 520, 230], [1, -480, -470, 210], [2, 430, -440, 220], [0, 0, -430, 190]]; // tipo, x, d, raio
Object.assign(Terrain, {
  bw(d, x) {
    const w = [0, 0, 0]; if (!this.arena) return w; const wr = v => ((v + 800) % 1600 + 1600) % 1600 - 800, X = wr(x), Y = wr(d - 300), n = (this.n2(x / 40 + 70, d / 40) - 0.5) * 36;
    for (const [k, a, b, r] of BIO) { const p = X - a, q = Y - b; if (Math.abs(p) > r + 45 || Math.abs(q) > r + 45) continue; const v = 1 - sstep(r - 30, r + 25, Math.hypot(p, q) + n); if (v > w[k]) w[k] = v; } return w;
  },
  bh(v, d, x) { const [g, c, s] = this.bw(d, x); if (g) v = lerp(v, 2.6 + Math.max(v, -1) * 0.55, g); if (s) v = lerp(v, 5 + Math.max(v, 0) * 0.8 + 16 * this.n2(x / 58 + 5, d / 58) ** 2, s); if (c) v = lerp(v, 2.6, c); return v; },
});

// vento: a copa balança mais que o tronco (abaixo de -10 o shader entende que é árvore)
const VENTO = v => -10 - Math.max((v[1] - 0.8) / 5.2, 0) ** 1.2;
Object.assign(Models, {
  tree() {
    const p = [part(new THREE.CylinderGeometry(0.16, 0.34, 4.4, 9, 6), '#5b4634', { p: [0, 2, 0] }, VENTO)], leaf = (x, y, z, r, c) => { const g = new THREE.IcosahedronGeometry(r, 2), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const X = a.getX(i), Y = a.getY(i), Z = a.getZ(i), k = 1 + 0.17 * Math.sin(X * 5.1 + Y * 3.3 + x) * Math.cos(Z * 4.7 + y); a.setXYZ(i, X * k, Y * k * 0.8, Z * k); } p.push(part(g, c, { p: [x, y, z], flat: true }, VENTO)); };
    leaf(0, 5.4, 0, 1.7, '#47602c'); leaf(1.2, 4.6, 0.5, 1.15, '#3c5226'); leaf(-1, 4.7, -0.7, 1.25, '#526b30'); leaf(-0.3, 4.4, 1.2, 1.05, '#415a29'); leaf(0.5, 6.4, -0.3, 1.05, '#5a7436'); return merge(p);
  },
  pine(snow) { const p = [part(new THREE.CylinderGeometry(0.12, 0.3, 3, 9, 4), '#4c3a2c', { p: [0, 1.3, 0] }, VENTO)]; for (let i = 0; i < 6; i++) { const r = 1.95 - i * 0.29, y = 2 + i * 1.02; p.push(part(new THREE.ConeGeometry(r, 1.75, 11, 1), i % 2 ? '#2f4630' : '#385138', { p: [Math.sin(i * 2) * 0.05, y, 0], r: [0.04, i, 0.03] }, VENTO)); if (snow) p.push(part(new THREE.ConeGeometry(r * 0.74, 1.2, 11, 1), '#e8eef4', { p: [Math.sin(i * 2) * 0.05, y + 0.32, 0], r: [0.04, i, 0.03] }, VENTO)); } return merge(p); },
  spine() { return Models.pine(1); },
  bld(H, wall, trim, seed) {
    const R = mulberry(seed), p = [part(Box(15, H + 3, 15), wall, { p: [0, (H - 3) / 2, 0] }), part(Box(15.6, 0.7, 15.6), trim, { p: [0, H, 0] }), part(Box(15.3, 3.4, 15.3), trim, { p: [0, 1.5, 0] }), part(Box(3.4, 2.4, 3.4), trim, { p: [2.5, H + 1.2, -2] }), part(Cyl(0.9, 1, 1.8, 12), '#6b7f8c', { p: [-3.5, H + 1.2, 3] }), part(Cyl(0.04, 0.05, 4.5, 6), '#30363d', { p: [3, H + 4, -2] })];
    for (let s = 0; s < 4; s++) { const c = Math.cos(s * 1.5708), n = Math.sin(s * 1.5708), at = (u, y, o, w, h, col, glow) => { const m = { p: [c * u + n * o, y, -n * u + c * o], r: [0, s * 1.5708, 0] }; p.push(glow ? glowPart(Box(w, h, 0.08), GLOW(1.5, 0.95, 0.45), m) : part(Box(w, h, 0.08), col, m)); };
      for (let y = 5; y < H - 1; y += 3.3) for (let i = 0; i < 5; i++) { const u = -5.6 + i * 2.8, r = R(); at(u, y, 7.52, 1.75, 1.95, trim); at(u, y, 7.56, 1.5, 1.7, r < 0.2 ? '#0b0d10' : '#33424d', r > 0.95); if (r > 0.72 && r < 0.86) at(u, y - 0.1, 7.6, 1.6, 0.35, '#7a5a3c'); if (i % 2 && y < H - 4) at(u, y - 1.25, 7.9, 2.2, 0.14, '#4a4f55'); }
      for (let i = 0; i < 3; i++) at(-4.6 + i * 4.6, 1.5, 7.68, 3.4, 2.3, ['#4b5a60', '#6f3b30', '#39424a'][(i + s) % 3]); } return merge(p);
  },
  bld1() { return Models.bld(BLD.bld1, '#a08d77', '#6e6358', 7); }, bld2() { return Models.bld(BLD.bld2, '#8a8f92', '#575d63', 21); }, bld3() { return Models.bld(BLD.bld3, '#7c6a62', '#4b4644', 33); },
  lamp() { return merge([part(Cyl(0.06, 0.1, 6, 9), '#3b4147', { p: [0, 3, 0] }), part(Box(0.08, 0.08, 1.8), '#3b4147', { p: [0, 6, 0.8] }), glowPart(Box(0.24, 0.07, 0.55), GLOW(1.9, 1.5, 0.9), { p: [0, 5.93, 1.5] })]); },
  wreck() { const p = [part(Box(1.75, 0.55, 4.1), '#6d5344', { p: [0, 0.68, 0] }), part(Box(1.55, 0.55, 2), '#5d4a40', { p: [0, 1.2, 0.15] }), part(Box(1.58, 0.38, 1.7), '#14181c', { p: [0, 1.2, 0.15] }), part(Box(1.4, 0.38, 2.03), '#14181c', { p: [0, 1.2, 0.15] }), part(Box(1.3, 0.05, 0.9), '#7b4a30', { p: [0.1, 1.2, -1.5], r: [0.7, 0, 0.05] })]; for (const s of [1, -1]) for (const z of [-1.3, 1.3]) p.push(part(Cyl(0.34, 0.34, 0.24, 14), '#1a1c1f', { p: [s * 0.82, 0.3, z], r: [0, 0, 1.5708] })); return merge(p); },
});

// cidade: quarteirões de 60 m com ruas nas bordas
World.bcell = function (ci, cj, R, out, put) {
  const d = ci * 60 + 30, x = cj * 60 + 30, w = Terrain.bw(d, x), k = w.findIndex(v => v > 0.55); if (k < 0) return false; const at = () => [d - 30 + R() * 60, x - 30 + R() * 60];
  if (k === 1) {
    if (Math.min(Terrain.bw(d - 28, x)[1], Terrain.bw(d + 28, x)[1], Terrain.bw(d, x - 28)[1], Terrain.bw(d, x + 28)[1]) < 0.98) { for (let i = 0; i < 3; i++) put('wreck', ...at(), 6); put('house', d, x, 8); return true; }
    const g = R() < 0.12; for (const a of [-11, 11]) for (const b of [-11, 11]) { const q = R(); if (g && a < 0) continue; if (q < 0.28) out.push({ t: q < 0.14 ? 'house' : 'house2', d: d + a, x: x + b, y: 2.62, r: b < 0 ? -1.5708 : 1.5708, s: 1 }); else if (q < 0.93) out.push({ t: q < 0.55 ? 'bld1' : q < 0.78 ? 'bld2' : 'bld3', d: d + a, x: x + b, y: 2.6, r: 0, s: 1 }); else { put('wreck', d + a, x + b, 4); put('barrel', d + a + 4, x + b + 3, 2); } }
    if (g) out.push({ t: 'garage', d: d - 11, x, y: 2.55, r: 0, s: 1 }); for (const a of [-22, 0, 22]) { out.push({ t: 'lamp', d: d + a, x: x - 23.5, y: 2.6, r: -1.5708, s: 1 }); } if (R() < 0.7) put('wreck', d + (R() - 0.5) * 50, x - 30 + (R() - 0.5) * 6, 5); if (R() < 0.15) out.push({ t: 'car', d: d - 27, x: x + 10, y: 0, s: 1 }); return true;
  }
  const q = R(); if (q < 0.22) put(R() < 0.5 ? 'house' : 'house2', d, x, 8); else if (q < 0.27) out.push({ t: 'car', d, x, y: 0, s: 1 }); const n = k === 0 ? 11 : 6; for (let i = 0; i < n; i++) put(k === 0 ? (R() < 0.7 ? 'tree' : 'pine') : 'spine', ...at(), 4.6, { s: 0.85 + R() * 0.75 }); if (R() < 0.3) put('barrel', ...at(), 4); return true;
};

GUNS.push({ id: 'prancha', n: 'Prancha', t: 'Desça as dunas e atropele no caminho.', dmg: 2, rate: 0.16, mag: 1, rel: 1, melee: 1, board: 1, kick: 0, fz: -0.4 });
const myBoard = () => { try { return BOARDS.find(b => b.id === save.board) || BOARDS[0]; } catch (e) { return { c: ['#e2301c', '#ffd23f', '#fff3dc'] }; } };
GM.prancha = () => Models.board(myBoard()).clone().rotateZ(1.5708);

{
  const xinit = Z.xinit, xreset = Z.xreset, xstep = Z.xstep, xdraw = Z.xdraw, hwalls = Z.hwalls, hray = Z.hray, hfl = Z.hfl, hin = Z.hin;
  Object.assign(Z, {
    bx: [], slugs: [],
    // ---------- bala da sniper: voa, cai e deixa rastro ----------
    slug(G) {
      const p = this.p, sp = p.ads > 0.6 ? 0 : (1 - p.duck * 0.6) * 0.025, yaw = p.yaw + rnd(sp * 2), pit = p.pit + p.rec + rnd(sp * 2), c = Math.cos(pit) * 150; if (this.slugs.length > 11) this.slugs.shift();
      this.slugs.push({ x: p.x, y: p.y + this.eh, z: p.z, vx: -Math.sin(yaw) * c, vy: Math.sin(pit) * 150, vz: -Math.cos(yaw) * c, n: p.pierce + 1 + (G.pierce || 0), dmg: p.dmg * G.dmg, l: 5, hit: new Set(), tr: [] }); return 0;
    },
    slugstep(dt) {
      const p = this.p; for (const s of this.slugs) {
        if (s.off) { s.off -= dt; continue; } s.l -= dt; s.vy -= 10 * dt; const v = Math.hypot(s.vx, s.vy, s.vz), dx = s.vx / v, dy = s.vy / v, dz = s.vz / v, L = v * dt, r = this.ray(s.x, s.y, s.z, dx, dy, dz);
        for (const h of r.hits) { if (h.t > L || s.hit.has(h.q)) continue; s.hit.add(h.q); const a = s.x + dx * h.t, b = s.y + dy * h.t, c = s.z + dz * h.t; for (let i = 0; i < (h.head ? 12 : 7); i++) puff(a, b, c, dx * 5 + rnd(5), 1 + rnd(5), dz * 5 + rnd(5), h.head ? 0.32 : 0.24, 0.5, 4, 13, 0.95); this.hurt(h.q, s.dmg * (h.head ? p.head : 1), h.head, dx, dz); this.mark = h.head ? 2 : 1; Snd.play(h.head ? 'headshot' : 'hit'); if (--s.n <= 0) { s.off = 0.5; break; } }
        const end = !s.off && r.end <= L, m = end ? r.end : L; s.tr.push([s.x, s.y, s.z]); if (s.tr.length > 26) s.tr.shift(); s.x += dx * m; s.y += dy * m; s.z += dz * m;
        if (end) { s.off = 0.5; if (r.ob && r.ob.e.t === 'barrel') this.pop(r.ob); else for (let i = 0; i < 12; i++) puff(s.x, s.y + 0.1, s.z, rnd(3), 2 + Math.random() * 6, rnd(3), 0.6, 0.8); } if (s.l <= 0) s.off = s.off || 0.01;
      } this.slugs = this.slugs.filter(s => s.off === undefined || s.off > 0);
    },
    xinit(im) { xinit.call(this, im); this.misc.board = im(Models.board(myBoard()), 5); this.misc.slug = im(merge([glowPart(Box(0.05, 0.05, 1), GLOW(2.6, 0.55, 0.12))]), 180); },
    xreset() { xreset.call(this); this.slugs = []; this.btilt = 0; if (!this.demo && !this.guns.some(q => q.g.board)) this.guns.push({ g: GUNS.find(g => g.board), a: 32 }); },
    // ---------- prédios: caixas retas ----------
    hwalls(q, r) {
      let hit = hwalls.call(this, q, r); for (const b of this.bx) { const a = q.x - b.x, c = q.z - b.z, h = 7.6 + r; if (Math.abs(a) >= h || Math.abs(c) >= h || q.y > b.y + b.h - 0.8) continue; const p = this.p, zb = q.k; if (h - Math.abs(a) < h - Math.abs(c)) { q.x = b.x + (a < 0 ? -h : h); if (zb) { const t = p.z - q.z; q.z += (Math.abs(t) > 1 ? Math.sign(t) : Math.sign(q.side) || 1) * q.sp * 0.013; } } else { q.z = b.z + (c < 0 ? -h : h); if (zb) { const t = p.x - q.x; q.x += (Math.abs(t) > 1 ? Math.sign(t) : Math.sign(q.side) || 1) * q.sp * 0.013; } } if (!zb) hit = b; } return hit;
    },
    hray(ox, oy, oz, dx, dy, dz, end) {
      const L = Math.hypot(dx, dz) || 1e-6, hs = this.hs; this.hs = hs.filter(o => { const a = o.x - ox, b = o.z - oz, t = (a * dx + b * dz) / L; return t > -5 && t < end * L + 5 && Math.abs(a * dz - b * dx) / L < 5; }); end = hray.call(this, ox, oy, oz, dx, dy, dz, end); this.hs = hs;
      for (const b of this.bx) { let t0 = 0.05, t1 = end; for (const [o, d, lo, hi] of [[ox, dx, b.x - 7.5, b.x + 7.5], [oz, dz, b.z - 7.5, b.z + 7.5], [oy, dy, b.y - 3, b.y + b.h]]) { if (Math.abs(d) < 1e-7) { if (o < lo || o > hi) t1 = -1; continue; } const u = (lo - o) / d, v = (hi - o) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } if (t0 < t1) end = t0; } return end;
    },
    hfl(x, z, y = 1e9) { let g = hfl.call(this, x, z, y); if (y < 1e8) for (const b of this.bx) if (Math.abs(x - b.x) < 7.8 && Math.abs(z - b.z) < 7.8 && y > b.y + b.h - 0.75) g = Math.max(g, b.y + b.h + 0.35); return g; },
    // ---------- prancha ----------
    boardstep(dt, mx, mz) {
      const p = this.p, s = Math.sin(p.yaw), c = Math.cos(p.yaw), gx = (this.g(p.x + 0.8, p.z) - this.g(p.x - 0.8, p.z)) / 1.6, gz = (this.g(p.x, p.z + 0.8) - this.g(p.x, p.z - 0.8)) / 1.6; let v = Math.hypot(p.vx, p.vz);
      if (!p.air) { const down = (s * gx + c * gz) * 24; v += (down + (mz > 0 && v < 11 ? 12 : 0) - (mz < 0 ? 16 : 0) - v * v * 0.006 - 0.6) * dt; v = clamp(v, 0, 36 * Math.min(p.spd, 1.3)); const k = 1 - Math.exp(-5 * dt), l = Math.hypot(p.vx, p.vz); let a = l > 0.5 ? p.vx / l : -s, b = l > 0.5 ? p.vz / l : -c; a += (-s - a) * k; b += (-c - b) * k; const n = Math.hypot(a, b) || 1; p.vx = a / n * v; p.vz = b / n * v; if (v > 5) puff(p.x + s * 0.8 + rnd(0.7), p.y + 0.1, p.z + c * 0.8 + rnd(0.7), rnd(3), 1 + Math.random() * v * 0.12, rnd(3), 0.6, 0.6, Terrain.h(-p.z, p.x) < 0 ? 1 : 0, 12, 0.45); }
      p.yaw -= mx * 1.6 * dt; this.btilt += (mx * 0.16 - this.btilt) * (1 - Math.exp(-6 * dt)); p.x += p.vx * dt; p.z += p.vz * dt; this.hwalls(p, 0.5); for (const o of this.obs) { if (o.home) continue; const a = p.x - o.x, b = p.z - o.z, l = Math.hypot(a, b), r = o.r + 0.5; if (l < r && l > 0 && p.y < o.y + o.h) { p.x = o.x + a / l * r; p.z = o.z + b / l * r; p.vx *= 0.5; p.vz *= 0.5; } } this.walls(p, 0.5, p.y, p.y + 1.7);
      const g = this.floorY(p.x, p.z, p.y), py = p.y; if (this.keys.Space && !p.air) { p.air = true; p.vy = 8 + v * 0.12; } if (!p.air) { const vy = (g - py) / dt; if (this.bvy !== undefined && vy < this.bvy - 7 && v > 10) { p.air = true; p.vy = Math.max(this.bvy, 0); } this.bvy = lerp(this.bvy || 0, vy, 0.4); if (!p.air) p.y = g; } if (p.air) { p.vy -= 17 * dt; p.y += p.vy * dt; if (p.y <= g) { p.y = g; p.air = false; this.bvy = 0; Snd.play('land'); } }
      this.ev('board', v * dt); if (v > 7) for (const q of [...this.zs]) if (!q.dead && q.rise < 0.5 && (q.bh || 0) < this.t && Math.hypot(q.x - p.x, q.z - p.z) < 1.2 + q.s * 0.3 && Math.abs(q.y - p.y) < 1.5) { q.bh = this.t + 0.8; this.hurt(q, v * 14, false, p.vx, p.vz); shake = Math.max(shake, 0.3); Snd.play('hit'); }
    },
    xdraw(o, put, F) {
      const hs = this.hs, p = this.p;
      for (const s of this.slugs) { const n = s.tr.length; for (let i = Math.max(n - 14, 1); i <= n; i++) { const a = s.tr[i - 1], b = s.tr[i] || [s.x, s.y, s.z], d = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); if (L < 0.01) continue; const k = (i - n + 14) / 14 * (s.off ? s.off * 2 : 1), far = 1 + Math.hypot(a[0] - p.x, a[2] - p.z) * 0.02; if (Math.hypot(a[0] - p.x, a[2] - p.z) < 3) continue; o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.quaternion.setFromUnitVectors(V3(0, 0, 1), d.divideScalar(L)); o.scale.set(k * far * 1.5, k * far * 1.5, L); put(this.misc.slug, 'slug'); } } o.scale.setScalar(1); o.rotation.set(0, 0, 0);
      if (this.G.zoom || this.G.lens) $('zscope').style.setProperty('--k', 1.111 / (2 * Math.tan(cam.fov * 0.00872665)) + 'vh');
      this.hs = hs.filter(h => Math.hypot(h.x - p.x, h.z - p.z) < 45).slice(0, 38); xdraw.call(this, o, put, F); this.hs = hs;
      if (this.G.board && !this.car && !this.fly && mode !== 'zover') { const s = Math.sin(p.yaw), c = Math.cos(p.yaw), f = p.air ? 0 : Math.atan2(this.g(p.x - s, p.z - c) - this.g(p.x + s, p.z + c), 2); o.position.set(p.x - s * 1.1, p.y + 0.28 + Math.max(f, 0) * 1.1, p.z - c * 1.1); o.rotation.set(f + (p.air ? 0.15 : 0), p.yaw, this.btilt * 1.6, 'YXZ'); o.scale.setScalar(1); put(this.misc.board, 'board'); o.rotation.order = 'XYZ'; }
    },
    // ---------- números de dano ----------
    dmgs() {
      for (const q of this.zs) { if (!q.dn) continue; const v = V3(q.x, q.y + 2.1 * q.s, q.z).project(cam); if (v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1.1) { const e = document.createElement('b'); e.textContent = Math.round(q.dn); e.className = q.dh ? 'h' : ''; e.style.left = (v.x * 50 + 50 + rnd(2)) + '%'; e.style.top = (50 - v.y * 50) + '%'; $('zdmg').append(e); while ($('zdmg').children.length > 14) $('zdmg').firstChild.remove(); setTimeout(() => e.remove(), 700); } q.dn = q.dh = 0; }
    },
    // ---------- mapa ----------
    map(v) { if (v && mode === 'zplay') { mode = 'zmap'; this.free(); this.paintMap(); show('zmap'); } else if (!v && mode === 'zmap') { mode = 'zplay'; show(null); this.grab(); } },
    paintMap() {
      const c = $('zmapc'), x = c.getContext('2d'), N = 150, S = 640, R = 620, p = this.p, im = x.createImageData(N, N), t = document.createElement('canvas'); t.width = t.height = N; const col = [[66, 88, 42], [92, 93, 97], [176, 186, 200]];
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const X = p.x + (i / N - 0.5) * 2 * R, D = -p.z - (j / N - 0.5) * 2 * R, h = Terrain.h(D, X), w = Terrain.bw(D, X); let k = [164, 124, 78]; w.forEach((a, n) => k = k.map((v, m) => lerp(v, col[n][m], a))); if (h < 0) k = [38, 104, 124]; const l = clamp(1 + (h - Terrain.h(D - 8, X + 8)) * 0.07, 0.75, 1.25), o = (j * N + i) * 4; for (let m = 0; m < 3; m++) im.data[o + m] = k[m] * l; im.data[o + 3] = 255; }
      t.getContext('2d').putImageData(im, 0, 0); x.imageSmoothingEnabled = true; x.drawImage(t, 0, 0, S, S); const P = (a, b) => [S / 2 + (a - p.x) / R * S / 2, S / 2 + (b - p.z) / R * S / 2], dot = (a, b, r, k) => { const [u, v] = P(a, b); if (u < 6 || v < 6 || u > S - 6 || v > S - 6) return; x.fillStyle = k; x.strokeStyle = '#16283c'; x.lineWidth = 1.5; x.beginPath(); x.arc(u, v, r, 0, 7); x.fill(); x.stroke(); }, tag = (s, a, b) => { const [u, v] = P(a, b); if (u < 30 || v < 14 || u > S - 30 || v > S - 14) return; x.font = '800 19px Figtree,sans-serif'; x.textAlign = 'center'; x.lineWidth = 4; x.strokeStyle = 'rgba(16,28,46,.85)'; x.strokeText(s, u, v); x.fillStyle = '#fff'; x.fillText(s, u, v); };
      for (const b of this.bx) { const [u, v] = P(b.x, b.z); x.fillStyle = '#24272c'; x.fillRect(u - 3.6, v - 3.6, 7.2, 7.2); } for (const h of this.hs) dot(h.x, h.z, h.e.open ? 2.5 : 4, h.e.open ? '#8a8378' : '#ffb03a'); for (const b of this.cars) dot(b.x, b.z, 5, '#5fd0ff'); for (const b of this.garages) { dot(b.x, -b.d, 7, '#fff'); tag('Oficina', b.x, -b.d - 14); } if (this.sup) { dot(this.sup.x, this.sup.z, 8, '#ffd23f'); tag('Airdrop', this.sup.x, this.sup.z - 14); }
      if (this.builds.length) { const n = this.builds.length, a = this.builds.reduce((s, b) => s + b.x, 0) / n, b = this.builds.reduce((s, q) => s + q.z, 0) / n; dot(a, b, 8, '#e2301c'); tag('Sua base', a, b + 46); }
      for (const [k, a, b] of BIO) for (const i of [-1600, 0, 1600]) for (const j of [-1600, 0, 1600]) { const X = a + i + Math.round(p.x / 1600) * 1600, D = b + 300 + j + Math.round((-p.z - 300) / 1600) * 1600; tag(['Floresta', 'Cidade', 'Neve'][k], X, -D); }
      x.save(); x.translate(S / 2, S / 2); x.rotate(-p.yaw); x.fillStyle = '#e2301c'; x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, -15); x.lineTo(10, 11); x.lineTo(0, 5); x.lineTo(-10, 11); x.closePath(); x.stroke(); x.fill(); x.restore();
    },
  });
  Z.xstep = function (dt) { xstep.call(this, dt); this.slugstep(dt); };
  const xbind = Z.xbind; Z.xbind = function () { xbind.call(this); addEventListener('keydown', e => { if (e.code === 'KeyM' && !e.repeat && Z.on && !Z.demo) this.map(mode === 'zplay'); else if (mode === 'zmap' && e.code === 'Escape') this.map(false); else if (mode === 'zplay' && e.code === 'KeyX' && !e.repeat) this.board(); }); $('zmapx').onclick = () => this.map(false); $('zradar').onclick = () => this.map(true); };
}
