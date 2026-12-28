// Deslize, voo no guará, casas com baú, missões, ícones das armas e sombras em tempo real.
const HW = 3.1, HD = 2.6; // meia largura e meia profundidade da casa

// desenha a arma de lado num canvas, usando a própria malha 3D
function gunIcon(g, w = 220, h = 84) { return PREGUICA.poe(() => gunIconJa(g, w, h)); }
function gunIconJa(g, w, h) {
  const P = g.attributes.position, C = g.attributes.col, N = g.attributes.normal, T = []; let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
  for (let i = 0; i < P.count; i++) { const x = -P.getZ(i), y = P.getY(i); a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); }
  for (let i = 0; i < P.count; i += 3) T.push([P.getX(i) + P.getX(i + 1) + P.getX(i + 2), i]); T.sort((p, q) => p[0] - q[0]);
  const e = document.createElement('canvas'); e.width = w; e.height = h; const x = e.getContext('2d', { willReadFrequently: true }), s = Math.min((w - 8) / (b - a), (h - 8) / (d - c)), X = v => w / 2 + (v - (a + b) / 2) * s, Y = v => h / 2 - (v - (c + d) / 2) * s;
  for (const [, i] of T) { const l = 0.75 + 0.35 * N.getY(i) + 0.3 * Math.max(N.getX(i), 0), f = v => Math.min(255, (v * l + 0.1) * 255) | 0; x.fillStyle = x.strokeStyle = `rgb(${f(C.getX(i))},${f(C.getY(i))},${f(C.getZ(i))})`; x.beginPath(); for (let k = 0; k < 3; k++) x.lineTo(X(-P.getZ(i + k)), Y(P.getY(i + k))); x.closePath(); x.fill(); x.stroke(); }
  return e.toDataURL();
}
const ICON = {};

const MISSIONS = [
  ['chest', 'Entre numa casa e abra um baú', 1], ['kill', 'Mate 15 zumbis', 15], ['slide', 'Deslize 3 vezes', 3], ['fly', 'Voe 150 m agarrado num guará', 150], ['tree', 'Derrube 3 árvores', 3], ['build', 'Construa 8 peças', 8],
  ['board', 'Ande 500 m de prancha', 500], ['pimp', 'Instale uma peça no buggy, na oficina', 1], ['trap', 'Arme 3 armadilhas na base', 3], ['night', 'Sobreviva a 1 noite', 1], ['drop', 'Pegue 1 airdrop', 1],
  ['head', 'Acerte 12 cabeças', 12], ['car', 'Atropele 5 zumbis', 5], ['chest', 'Abra 5 baús', 5], ['boss', 'Derrube o gigante', 1], ['kill', 'Mate 120 zumbis', 120], ['fly', 'Voe 1.000 m', 1000],
];

const Sh = {
  init() {
    const n = 2048; this.rt = new THREE.WebGLRenderTarget(n, n, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.rt.depthTexture = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); this.cam = new THREE.OrthographicCamera(-60, 60, 26, -26, 1, 260); this.cam.layers.set(1);
    this.mat = new THREE.ShaderMaterial({ uniforms: { uT: U.uT, uWet: U.uWet }, side: THREE.DoubleSide, vertexShader: `uniform float uT,uWet; attribute float wing; void main(){vec3 q=position; mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m=modelMatrix*instanceMatrix;
#endif
float ph=m[3].x*.7+m[3].y*.3; if(wing>0.)q.y+=wing*wing*.75*sin(uT*9.+ph)+wing*.12; if(wing<-5.&&wing>-50.){float s=-wing-10.,w=1.+uWet*1.3,pz=m[3].x*.21+m[3].z*.17; q.x+=s*s*w*(.2*sin(uT*1.15+pz)+.09*sin(uT*2.3+pz*1.7)+.05)+s*w*.035*sin(uT*5.3+position.x*4.+position.y*3.); q.z+=s*s*w*.11*sin(uT*.9+pz*1.3)+s*w*.03*sin(uT*4.6+position.z*4.+position.y*2.);} else if(wing<0.&&wing>-50.)q.x+=wing*wing*.35*sin(uT*1.6+m[3].z);
gl_Position=projectionMatrix*viewMatrix*m*vec4(q,1.);}`, fragmentShader: 'void main(){gl_FragColor=vec4(1.);}' });
    scene.traverse(o => { if (o.material === M.obj) o.layers.enable(1); }); Z.gun.traverse(o => o.layers.set(0)); Z.nh.traverse(o => o.layers.set(0)); for (const k of ['beam', 'flag', 'tracer', 'dot', 'mark', 'slug']) Z.misc[k].layers.set(0); U.uSh.value = this.rt.depthTexture;
  },
  render(p) {
    if (!this.rt) this.init(); const c = this.cam, s = U.uSun.value, x = p.x - Math.sin(p.yaw) * 24, z = p.z - Math.cos(p.yaw) * 24, r = post.r;
    c.position.set(x + s.x * 130, p.y + 2 + s.y * 130, z + s.z * 130); c.lookAt(x, p.y + 2, z); c.updateMatrixWorld(); U.uShM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    U.uShO.value = 0; U.uSh.value = null; scene.overrideMaterial = this.mat; r.setRenderTarget(this.rt); r.clear(); r.render(scene, c); scene.overrideMaterial = null; U.uSh.value = this.rt.depthTexture; U.uShO.value = 1;
  },
};

Object.assign(Z, {
  eh: 1.68,
  xinit(im) {
    for (const k in this.gm) ICON[k] = gunIcon(this.gm[k].geometry);
    const W = '#7a4a26', Y = '#d9a441', body = [part(Box(1, 0.5, 0.62), W, { p: [0, 0.25, 0] }), part(Box(0.09, 0.54, 0.66), Y, { p: [0.36, 0.26, 0] }), part(Box(0.09, 0.54, 0.66), Y, { p: [-0.36, 0.26, 0] })], lid = (y, z, r) => [part(Cyl(0.31, 0.31, 1, 14), W, { p: [0, y, z], r: [r, 0, 1.5708], s: [0.75, 1, 1] }), part(Box(0.16, 0.2, 0.06), Y, { p: [0, y, z + 0.31] })];
    this.misc.chest = im(merge([...body, ...lid(0.5, 0, 0), glowPart(Box(0.94, 0.03, 0.64), GLOW(2.6, 1.7, 0.4), { p: [0, 0.5, 0] })]), 40);
    this.misc.chesto = im(merge([...body, part(Box(1, 0.5, 0.12), W, { p: [0, 0.78, -0.36], r: [-0.25, 0, 0] }), part(Box(0.86, 0.02, 0.5), '#140d08', { p: [0, 0.505, 0] })]), 40);
  },
  xreset() { this.fly = null; this.wild = []; this.eh = 1.68; this.hits = null; this.opened = 0; Object.assign(this.p, { slide: 0, duck: 0, scd: 0 }); if (!save.zq) save.zq = { lv: 0, n: {}, ok: {} }; this.ui.mis = null; },

  // ---------- casas ----------
  homes() { return this.obs.filter(o => o.home && !o.e.gone); },
  loc(o, x, z) { const a = x - o.x, b = z - o.z, c = Math.cos(o.e.r), s = Math.sin(o.e.r); return [a * c - b * s, a * s + b * c]; },
  wor(o, x, z) { const c = Math.cos(o.e.r), s = Math.sin(o.e.r); return [o.x + x * c + z * s, o.z - x * s + z * c]; },
  hin(x, z) { for (const o of this.hs) { if (Math.abs(x - o.x) > 5 || Math.abs(z - o.z) > 5) continue; const [a, b] = this.loc(o, x, z); if (Math.abs(a) < HW && Math.abs(b) < HD) return o; } return null; },
  // piso, rampa da porta e laje
  hfl(x, z, y = 1e9) {
    let g = -99; for (const o of this.hs) { if (Math.abs(x - o.x) > 7 || Math.abs(z - o.z) > 7) continue; const [a, b] = this.loc(o, x, z); let h = -99; if (Math.abs(a) < HW + 0.25 && Math.abs(b) < HD + 0.25) { h = o.y + 0.1; if (y < 1e8 && y > o.y + 2.75) h = o.y + 3.47; } else if (Math.abs(a) < 0.95 && b >= HD && b < HD + 3.1) h = o.y + 0.1 - (b - HD) * 0.55; if (h > g && y >= h - 0.75) g = h; } return g;
  },
  hwalls(q, r) {
    let hit = null; for (const o of this.hs) {
      if (Math.abs(q.x - o.x) > 6 || Math.abs(q.z - o.z) > 6 || q.y > o.y + 2.75 || q.y < o.y - 4) continue; let [a, b] = this.loc(o, q.x, q.z), t = 0; const door = Math.abs(a) < Math.max(0.86 - r * 0.7, 0.3);
      for (const s of [1, -1]) { if (Math.abs(b - s * HD) < r && Math.abs(a) < HW + r * 0.7 && !(s > 0 && door)) { b = s * HD + (b >= s * HD ? r : -r); t = 1; } if (Math.abs(a - s * HW) < r && Math.abs(b) < HD + r * 0.7) { a = s * HW + (a >= s * HW ? r : -r); t = 1; } }
      if (t) { [q.x, q.z] = this.wor(o, a, b); hit = o; }
    } return hit;
  },
  // bala contra as paredes; passa pela porta e pelas janelas
  hray(ox, oy, oz, dx, dy, dz, end) {
    for (const o of this.hs) {
      const [a, b] = this.loc(o, ox, oz), [c, d] = this.loc(o, ox + dx, oz + dz), u = c - a, v = d - b, y0 = oy - o.y;
      for (const s of [1, -1]) {
        if (Math.abs(v) > 1e-5) { const t = (s * HD - b) / v, x = a + u * t, y = y0 + dy * t; if (t > 0.05 && t < end && Math.abs(x) < HW && y < 3.4 && y > -4 && !(s > 0 ? Math.abs(x) < 0.85 && y < 2.4 : Math.abs(x) < 0.65 && y > 1.1 && y < 2.2)) end = t; }
        if (Math.abs(u) > 1e-5) { const t = (s * HW - a) / u, z = b + v * t, y = y0 + dy * t; if (t > 0.05 && t < end && Math.abs(z) < HD && y < 3.4 && y > -4 && !(Math.abs(z) < 0.65 && y > 1.1 && y < 2.2)) end = t; }
      }
      if (Math.abs(dy) > 1e-4) for (const h of [0.1, 3.4]) { const t = (h - y0) / dy; if (t > 0.05 && t < end && Math.abs(a + u * t) < HW && Math.abs(b + v * t) < HD) end = t; }
    } return end;
  },
  hblock(q, p) { if (!this.hs.length) return false; const a = p.x - q.x, b = p.z - q.z, l = Math.hypot(a, b) || 1; return this.hray(q.x, q.y + 1.3, q.z, a / l, 0, b / l, l) < l; },
  // zumbi dá a volta e entra pela porta; se você está na laje, ele escala
  // contorna a casa que estiver no caminho
  round(q, p) {
    const W = HW + 0.45, D = HD + 0.45, cut = (a, b, c, d) => { let t0 = 0.001, t1 = 1; for (const [o, e, h] of [[a, c - a, W], [b, d - b, D]]) { if (Math.abs(e) < 1e-6) { if (Math.abs(o) >= h) return false; continue; } const u = (-h - o) / e, v = (h - o) / e; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } return t0 < t1 - 0.002; };
    for (const o of this.hs) {
      if (Math.abs(q.x - o.x) > 8 || Math.abs(q.z - o.z) > 8 || q.y > o.y + 2.75) continue; let [a, b] = this.loc(o, q.x, q.z); const [c, d] = this.loc(o, p.x, p.z); if (!cut(a, b, c, d)) continue; if (Math.abs(a) < W && Math.abs(b) < D) { if (D - Math.abs(b) < W - Math.abs(a)) b = Math.sign(b) * (D + 0.01); else a = Math.sign(a) * (W + 0.01); }
      let best = null, m = 1e9; for (const s of [1, -1]) for (const e of [1, -1]) { const x = s * (W + 0.5), y = e * (D + 0.5), l = Math.hypot(x - a, y - b); if (l < 0.6 || cut(a, b, x, y)) continue; const v = l + Math.hypot(x - c, y - d) + (cut(x, y, c, d) ? 6 : 0); if (v < m) { m = v; best = [x, y]; } } if (best) return [...this.wor(o, ...best), 1];
    } return [p.x, p.z, 0];
  },
  path(q, p) {
    const hp = this.hin(p.x, p.z), hq = q.y < 1e8 ? this.hin(q.x, q.z) : null; if (hp === hq || (hp && p.y > hp.y + 2.75)) return hq || hp ? [p.x, p.z, 0] : this.round(q, p); let o = hq || hp, [a, b] = this.loc(o, q.x, q.z), t;
    if (hq) { if (q.y > hq.y + 2.75) return [p.x, p.z, 0]; t = Math.abs(a) < 0.45 && b > 0.8 ? [0, HD + 1.6] : [0, HD - 1]; } else if (Math.abs(a) < 0.5 && b > 0) t = [0, HD - 1.2]; else if (b > HD + 0.7) t = [0, HD + 0.9]; else { const s = Math.sign(a) || 1; t = Math.abs(a) < HW + 0.9 ? [s * (HW + 1.4), b] : [s * (HW + 1.4), HD + 1.6]; }
    return [...this.wor(o, ...t), 1];
  },
  openChest(o) {
    const p = this.p; o.e.open = 1; this.mem.open.add(ekey(o.e)); this.opened++; const mt = 8 + (Math.random() * 5 | 0) * 2; p.metal += mt; this.score += 250; const [x, z] = this.wor(o, -2.3, -1.85); for (let i = 0; i < 26; i++) puff(x, o.y + 0.8, z, rnd(3), 1.5 + Math.random() * 3.5, rnd(3), 0.16, 1, 3, 5, 1); Snd.play('fly'); this.ev('chest');
    const r = Math.random(); if ((this.opened === 1 || r < 0.45) && this.gain()) {} else if (r < 0.62) { const c = CARDS[Math.random() * CARDS.length | 0]; c[2](p); toast(c[0], 0, 'big'); toast(c[1], 0, 'good'); } else if (r < 0.8) { p.kits += 2; toast('2 kits de vida', 0, 'big'); } else { p.nades += 4; toast('4 granadas', 0, 'big'); }
    const w = 15 + (Math.random() * 4 | 0) * 5, f = 5 + (Math.random() * 10 | 0); p.wood += w; save.feathers += f; store(); toast(`+${w} madeira, +${mt} sucata, +${f} penas`, 0, 'good'); p.ammo = this.mg(); p.relT = 0;
  },

  // ---------- usar (E) ----------
  near() {
    const p = this.p; if (this.fly) return { k: 'drop', b: 'Soltar', t: this.touch ? 'Olhe para onde quer voar' : 'Olhe para onde quer voar, W acelera, E solta' }; if (this.car) return { k: 'car', b: 'Sair', t: this.touch ? 'Dirija com o lado esquerdo e atropele' : 'WASD dirige, atropele os zumbis, E sai' };
    const h = this.hin(p.x, p.z); if (h && !h.e.open && p.y < h.y + 2.5) { const [x, z] = this.wor(h, -2.3, -1.85); if (Math.hypot(x - p.x, z - p.z) < 3.4) return { k: 'chest', o: h, b: 'Abrir', t: 'abrir o baú' }; }
    const w = this.wild.find(b => Math.hypot(b.x - p.x, b.z - p.z) < 5.5 && b.y - p.y < 7); if (w) return { k: 'bird', o: w, b: 'Agarrar', t: 'se agarrar no guará' };
    if (this.cars.some(c => Math.hypot(c.x - p.x, c.z - p.z) < 3.6)) return { k: 'car', b: 'Buggy', t: 'dirigir o buggy' }; if (this.garages.some(g => Math.hypot(g.x - p.x, -g.d - p.z) < 5)) return { k: 'shop', b: 'Oficina', t: 'abrir a oficina' }; return null;
  },
  use() {
    const n = this.near(), p = this.p; if (!n) return; if (n.k === 'car') this.ride(); if (n.k === 'chest') this.openChest(n.o); if (n.k === 'drop') this.letgo(); if (n.k === 'shop') this.shop(true);
    if (n.k === 'bird') { this.fly = n.o; this.wild = this.wild.filter(b => b !== n.o); this.flyT = 14; p.air = true; p.slide = 0; p.vy = 6; this.toggle(false); Snd.play('kite'); toast('Voando no guará', 0, 'big'); }
  },
  letgo() { const p = this.p, b = this.fly; this.fly = null; p.air = true; b.cx = p.x; b.cz = p.z; b.a = 0; b.y = p.y + 4; this.wild.push(b); if (!this.demo) Snd.play('flip'); },
  flystep(dt, mx, mz) {
    const p = this.p, c = Math.cos(p.pit), s = Math.sin(p.yaw), k = Math.cos(p.yaw), v = 14 + mz * 6, q = 1 - Math.exp(-3 * dt), tired = this.flyT <= 0; this.flyT -= dt; p.vx += (-s * c * v + k * mx * 6 - p.vx) * q; p.vz += (-k * c * v - s * mx * 6 - p.vz) * q; p.vy += ((tired ? -5 : Math.sin(p.pit) * v * 0.85 + 1.2 + (this.keys.Space ? 7 : 0)) - p.vy) * q;
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const g = this.floorY(p.x, p.z, p.y); if (p.y < g + 0.05) { p.y = g; p.vy = Math.max(p.vy, 0); if (tired) { this.letgo(); return; } } p.y = Math.min(p.y, this.g(p.x, p.z) + 48); this.ev('fly', Math.hypot(p.vx, p.vz) * dt);
  },
  slideGo() {
    const p = this.p, v = Math.hypot(p.vx, p.vz); if (p.air || this.car || this.fly || p.scd > 0 || v < 4.5) return; const k = 15.5 * Math.min(p.spd, 1.4) / v; p.vx *= k; p.vz *= k; p.slide = 0.95; p.scd = 1.25; this.hits = new Set(); this.ev('slide'); if (!this.demo) Snd.play('land');
  },
  xstep(dt) {
    const p = this.p; p.scd -= dt; const low = p.slide > 0 || ((this.keys.KeyC || this.keys.ShiftLeft) && !p.air && !this.car && !this.fly); p.duck += ((low ? 1 : 0) - p.duck) * (1 - Math.exp(-14 * dt)); this.eh = 1.68 - p.duck * 0.85;
    if (p.slide > 0) { // carrinho: derruba quem estiver na frente
      p.slide -= dt; const s = (this.g(p.x + 0.5, p.z) - this.g(p.x - 0.5, p.z)) * 12, c = (this.g(p.x, p.z + 0.5) - this.g(p.x, p.z - 0.5)) * 12; p.vx -= s * dt; p.vz -= c * dt; const f = Math.exp(-0.75 * dt); p.vx *= f; p.vz *= f; puff(p.x + rnd(0.6), p.y + 0.15, p.z + rnd(0.6), rnd(3) - p.vx * 0.2, 1 + Math.random() * 2, rnd(3) - p.vz * 0.2, 0.7, 0.6);
      for (const q of [...this.zs]) if (!q.dead && q.rise < 0.5 && !this.hits.has(q) && Math.hypot(q.x - p.x, q.z - p.z) < 1.3 + q.s * 0.3) { this.hits.add(q); this.hurt(q, p.dmg * 2, false, p.vx, p.vz); q.st = 0.8; shake = Math.max(shake, 0.25); Snd.play('hit'); } if (p.air || Math.hypot(p.vx, p.vz) < 4) p.slide = 0;
    }
    const PL = [p, ...(this.net && !this.guest ? this.alguem() : [])]; while (!this.guest && this.wild.length < 1 + PL.length - (this.aveM ? this.aveM.length : 0)) { const a = Math.random() * 6.283, r = 45 + Math.random() * 40, q = PL[Math.random() * PL.length | 0]; this.wild.push({ cx: q.x + Math.sin(a) * r, cz: q.z + Math.cos(a) * r, a: Math.random() * 6, x: 0, y: 0, z: 0, s: 1.7 }); }
    for (const b of this.wild) { b.a += dt * 0.5; b.x = b.cx + Math.cos(b.a) * 8; b.z = b.cz + Math.sin(b.a) * 8; const y = Math.max(this.g(b.x, b.z), 0) + 3.3 + Math.sin(b.a * 3) * 0.5; b.y = b.y ? b.y + (y - b.y) * (1 - Math.exp(-1.5 * dt)) : y; b.ry = Math.atan2(Math.sin(b.a), -Math.cos(b.a)); b.rz = 0.25; } if (!this.guest) this.wild = this.wild.filter(b => PL.some(q => Math.hypot(b.cx - q.x, b.cz - q.z) < 100));
  },
  xdraw(o, put, F) {
    const p = this.p; for (const h of this.hs) { const [x, z] = this.wor(h, -2.3, -1.85); o.position.set(x, h.y + 0.1, z); o.rotation.set(0, h.e.r + 0.35, 0); o.scale.setScalar(1); const k = h.e.open ? 'chesto' : 'chest'; put(this.misc[k], k); }
    F.push(...this.wild); if (this.fly) F.push({ x: p.x - Math.sin(p.yaw) * 1.5, y: p.y + this.eh + 1.45, z: p.z - Math.cos(p.yaw) * 1.5, ry: p.yaw, rx: clamp(p.vy * 0.03, -0.4, 0.4), s: 1.7 });
  },

  // ---------- missões ----------
  goal(i) { return Math.round(MISSIONS[i][2] * (1 + save.zq.lv * 0.6)); },
  act() { return MISSIONS.map((m, i) => i).filter(i => !save.zq.ok[i]).slice(0, 3); },
  text(i) { const m = MISSIONS[i], n = this.goal(i); return save.zq.lv ? m[1].replace(/\bum baú\b/, n + ' baús').replace(/[\d.]+/, fmt(n)) : m[1]; },
  ev(k, n = 1) {
    if (this.demo || mode === 'zover' || this.naCamp && this.naCamp()) return; const q = save.zq; for (const i of this.act()) { if (MISSIONS[i][0] !== k) continue; q.n[i] = (q.n[i] || 0) + n; if (q.n[i] >= this.goal(i)) { q.ok[i] = 1; const f = 20 + q.lv * 10; save.feathers += f; this.p.kits++; this.score += 1500; toast('Missão cumprida', 1500, 'big'); toast(`+${f} penas, +1 kit de vida`, 0, 'good'); Snd.play('fly'); store(); } }
    if (MISSIONS.every((m, i) => q.ok[i])) save.zq = { lv: q.lv + 1, n: {}, ok: {} };
  },
  mhtml() { return this.act().map(i => `<li><span>${this.text(i)}</span><b>${fmt(Math.floor(save.zq.n[i] || 0))}/${fmt(this.goal(i))}</b></li>`).join(''); },
  sens(v) { save.sens = clamp(Math.round(v), 20, 300); store(); document.querySelectorAll('.zsens').forEach(e => e.value = save.sens); document.querySelectorAll('.zsensv').forEach(e => e.textContent = save.sens + '%'); },
  xbind() {
    addEventListener('keydown', e => { if (mode !== 'zplay' || e.repeat) return; if (e.code === 'KeyC') this.fly ? this.letgo() : this.slideGo(); if (e.code === 'Minus' || e.code === 'Equal') { this.sens((save.sens || 100) + (e.code === 'Equal' ? 10 : -10)); toast('Sensibilidade ' + save.sens + '%', 0, 'good'); } });
    document.querySelectorAll('.zsens').forEach(e => e.oninput = () => this.sens(+e.value)); this.sens(save.sens || 100); $('zbc').onclick = () => this.fly ? this.letgo() : this.slideGo();
  },
});
