// Dia e noite, sucata, armadilhas, oficina do buggy, karambit, granada com mira, explosões e mundo salvo.
GUNS.push({ id: 'karambit', n: 'Karambit', t: 'Lâmina curva. Com ela na mão você corre mais.', dmg: 2.8, rate: 0.32, mag: 1, rel: 1, melee: 1, kick: 0, fz: -0.4 });
GM.karambit = () => {
  const s = new THREE.Shape(); s.moveTo(0, 0.026); s.quadraticCurveTo(0.17, 0.075, 0.27, -0.085); s.quadraticCurveTo(0.15, 0.012, 0, -0.03); const g = new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 14 }); g.rotateY(1.5708);
  const b = part(g, '#c4d0dc', { p: [0, -0.04, 0.02] }); b.c = v => { const k = clamp(-v[2] / 0.27, 0, 1); return V3(lerp(0.8, 0.1, k), lerp(0.85, 0.62, k), lerp(0.9, 0.62, k)); };
  return merge([b, part(Cyl(0.02, 0.024, 0.17, 12), '#20262e', { p: [0, -0.05, 0.1], r: [1.45, 0, 0], s: [0.8, 1, 1.25] }), part(Box(0.045, 0.07, 0.014), '#d9a441', { p: [0, -0.04, 0.018] }), part(new THREE.TorusGeometry(0.03, 0.008, 9, 22), '#c4d0dc', { p: [0, -0.066, 0.215], r: [0, 1.5708, 0] })]);
};

const K0 = '#30363d', RU = '#7b4a30', log = (a, b, r, c) => { const A = V3(...a), B = V3(...b), d = B.clone().sub(A), g = Cyl(r * 0.85, r, d.length(), 9); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()))); return part(g, c, { p: A.add(B).multiplyScalar(0.5).toArray() }); };
PIECE.barri = () => { const p = [log([-1.5, 0.75, 0], [1.5, 0.75, 0], 0.1, WOOD[1])]; for (let i = 0; i < 6; i++) { const x = -1.25 + i * 0.5; p.push(log([x, -0.2, 0.55], [x, 1.45, -0.55], 0.07, WOOD[i % 3]), log([x + 0.12, -0.2, -0.55], [x + 0.12, 1.45, 0.55], 0.07, WOOD[(i + 1) % 3]), part(new THREE.ConeGeometry(0.07, 0.25, 8), '#e3d6bd', { p: [x, 1.56, -0.62], r: [-0.58, 0, 0] }), part(new THREE.ConeGeometry(0.07, 0.25, 8), '#e3d6bd', { p: [x + 0.12, 1.56, 0.62], r: [0.58, 0, 0] })); } return merge(p); };
PIECE.spike = () => { const p = [part(Box(2.4, 0.1, 2.4), WOOD[1], { p: [0, 0.05, 0] })]; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) p.push(part(new THREE.ConeGeometry(0.06, 0.55 + (i + j) % 2 * 0.15, 8), '#aeb8c4', { p: [-0.95 + i * 0.475, 0.38, -0.95 + j * 0.475], r: [((i * 7 + j) % 3 - 1) * 0.12, 0, ((j * 5 + i) % 3 - 1) * 0.12] })); return merge(p); };
PIECE.turret = () => { const p = []; for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; p.push(log([Math.sin(a) * 0.6, 0, Math.cos(a) * 0.6], [0, 1, 0], 0.045, K0)); } p.push(part(Box(0.42, 0.36, 0.62), '#56613f', { p: [0, 1.22, 0] }), part(Box(0.5, 0.42, 0.06), K0, { p: [0, 1.24, -0.32] }), part(Box(0.2, 0.26, 0.3), RU, { p: [0.32, 1.18, 0.05] }), glowPart(Sph(0.035, 8, 6), GLOW(2.4, 0.3, 0.15), { p: [0, 1.45, -0.2] })); for (const s of [1, -1]) p.push(part(Cyl(0.03, 0.03, 0.75, 10), K0, { p: [s * 0.1, 1.24, -0.65], r: [1.5708, 0, 0] })); return merge(p); };
PIECE.mine = () => merge([part(Cyl(0.42, 0.5, 0.18, 18), '#56613f', { p: [0, 0.09, 0] }), part(Cyl(0.2, 0.24, 0.1, 14), K0, { p: [0, 0.2, 0] }), glowPart(Sph(0.06, 8, 6), GLOW(2.6, 0.25, 0.12), { p: [0, 0.27, 0] })]);
PLANS.splice(4, 0, ['Barricada', 'barri', 6, 0], ['Espinhos', 'spike', 14, 8], ['Torreta', 'turret', 120, 110], ['Mina', 'mine', 6, 14]);
Object.assign(BHP, { barri: 420, spike: 260, turret: 200, mine: 20 });
const TRAP = { spike: 1, turret: 1, mine: 1 };

Models.garage = () => {
  const p = []; for (const x of [-3.4, 3.4]) for (const z of [-2.6, 2.6]) p.push(log([x, -3, z], [x, 3.3, z], 0.13, RU)); for (let i = 0; i < 9; i++) p.push(part(Box(0.84, 0.07, 6), i % 2 ? '#8b9298' : '#7a6257', { p: [-3.36 + i * 0.84, 3.4 - Math.abs(i - 4) * 0.04, 0], r: [0.05, 0, 0] }));
  p.push(part(Box(7, 2.6, 0.1), '#6f7a80', { p: [0, 1.2, -2.6] }), part(Box(4.6, 0.95, 0.12), '#b8352a', { p: [0, 3.9, 2.75] })); // letreiro com chave inglesa
  p.push(part(Box(2.4, 0.16, 0.05), '#f0e6d2', { p: [0, 3.9, 2.83] }), part(new THREE.TorusGeometry(0.24, 0.08, 7, 14, 4.4), '#f0e6d2', { p: [1.35, 3.9, 2.83], r: [0, 0, 0.95] }), part(new THREE.TorusGeometry(0.2, 0.07, 7, 16), '#f0e6d2', { p: [-1.35, 3.9, 2.83] }));
  p.push(part(Box(2.6, 0.1, 0.8), '#6b4a30', { p: [-1.6, 0.95, -2] }), part(Box(0.1, 0.9, 0.7), '#6b4a30', { p: [-2.8, 0.45, -2] }), part(Box(0.1, 0.9, 0.7), '#6b4a30', { p: [-0.4, 0.45, -2] }), part(Box(0.7, 0.4, 0.4), '#b8352a', { p: [-1.9, 1.2, -2] })); for (let i = 0; i < 3; i++) p.push(part(new THREE.TorusGeometry(0.4, 0.17, 9, 18), '#22262b', { p: [2.4, 0.2 + i * 0.32, -1.7], r: [1.5708, 0, 0] })); p.push(glowPart(Sph(0.12, 10, 8), GLOW(2.2, 1.7, 0.9), { p: [0, 3.05, 0] })); return merge(p);
};
const PARTS = [['spk', 'Espinhos na frente', 'Atropela com o triplo do dano e não perde velocidade', 10, 10], ['turbo', 'Motor turbo', 'Acelera 45% mais', 10, 25], ['arm', 'Blindagem', 'Você leva um quarto do dano dentro do buggy', 20, 20], ['gun', 'Torreta no teto', 'Atira sozinha nos zumbis perto', 20, 40]];
const PAINT = [['Vermelho', '#b8281c', '#d9a441'], ['Preto', '#1b1e22', '#c4d0dc'], ['Azul', '#1f5f8f', '#e8e2d4'], ['Mato', '#56613f', '#2c3322']];
const KEEP = ['x', 'z', 'yaw', 'hp', 'max', 'dmg', 'rate', 'mag', 'ammo', 'rel', 'spd', 'pierce', 'boom', 'leech', 'nades', 'nwave', 'birds', 'head', 'kits', 'w', 'wood', 'metal', 'pwn'];
const ekey = e => e.t + Math.round(e.d) + ',' + Math.round(e.x);

{
  const xinit = Z.xinit, xreset = Z.xreset, xstep = Z.xstep, xdraw = Z.xdraw, xbind = Z.xbind;
  Object.assign(Z, {
    gside: 0, pull: 0, spin: 0, thr: 0,
    xinit(im) {
      xinit.call(this, im); const S = '#aeb8c4', sp = [part(Box(1.7, 0.2, 0.16), K0, { p: [0, 0.62, -2.02] })]; for (let i = 0; i < 7; i++) sp.push(part(new THREE.ConeGeometry(0.075, 0.75, 9), S, { p: [-0.75 + i * 0.25, 0.64, -2.4], r: [-1.5708, 0, 0] })); for (const s of [1, -1]) for (const z of [-0.4, 0.4]) sp.push(part(new THREE.ConeGeometry(0.07, 0.5, 9), S, { p: [s * 1.05, 0.62, z], r: [0, 0, -s * 1.5708] }));
      const ar = []; for (const s of [1, -1]) ar.push(part(Box(0.06, 0.75, 1.7), '#6f7a80', { p: [s * 0.86, 1.05, 0.35] }), part(Box(0.08, 0.1, 1.7), RU, { p: [s * 0.87, 1.42, 0.35] })); ar.push(part(Box(1.5, 0.06, 1.1), '#6f7a80', { p: [0, 2.42, 0.62] }));
      this.misc.cspk = im(merge(sp), 12); this.misc.carm = im(merge(ar), 12); const tg = PIECE.turret(), a = tg.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, a.getY(i) < 0.95 ? 2.4 : a.getY(i) + 1.5); this.misc.cgun = im(tg, 12);
      
      this.misc.dot = im(merge([glowPart(Sph(0.085, 8, 6), GLOW(2.4, 0.35, 0.12))]), 60); this.misc.mark = im(merge([glowPart(new THREE.TorusGeometry(1, 0.08, 6, 40), GLOW(2.4, 0.3, 0.1), { r: [1.5708, 0, 0] }), glowPart(new THREE.ConeGeometry(0.3, 0.6, 12), GLOW(2.4, 0.5, 0.2), { p: [0, 1.5, 0], r: [Math.PI, 0, 0] }), glowPart(Cyl(0.1, 0.1, 0.8, 9), GLOW(2.4, 0.5, 0.2), { p: [0, 2.1, 0] })]), 2); this.misc.ring = im(new THREE.PlaneGeometry(2, 2).rotateX(-1.5708), 8, M.ring); this.misc.ring.renderOrder = 4;
      this.nh = new THREE.Group(); const n = new THREE.Mesh(ZM.nade(), M.obj); n.scale.setScalar(0.42); n.position.set(0.01, 0.07, -0.07); this.nh.add(new THREE.Mesh(ZM.hand(1), M.obj), n); this.nh.visible = false; this.nh.traverse(o => o.frustumCulled = false); scene.add(this.nh);
    },
    xreset() {
      xreset.call(this); this.p.metal = 10; this.pull = this.thr = 0; this.aimN = this.dash = false; this.rings = []; this.garages = []; this.mem = { gone: new Set(), open: new Set() }; this.strayT = 3; this.shotT = 0; if (!save.car) save.car = { paint: 0 }; if (!this.demo) this.guns.push({ g: GUNS[6], a: 32 });
      const W = this.load; this.load = null; if (!W) return; for (const k of KEEP) if (W.p[k] !== undefined) this.p[k] = W.p[k]; this.guns = W.guns.map(([id, a]) => ({ g: GUNS.find(g => g.id === id), a })).filter(q => q.g); this.p.w = Math.min(this.p.w, this.guns.length - 1); this.wave = W.wave - 1; this.score = W.score; this.kills = W.kills; this.heads = W.heads; this.opened = W.opened; this.builds = W.builds; this.mem = { gone: new Set(W.gone), open: new Set(W.open) }; this.hour = 5 * (W.wave - 1) + 0.6;
      World.open(-this.p.z, this.p.x, true); this.cars = []; this.drops = []; this.region(); this.p.y = this.floorY(this.p.x, this.p.z, 1e9); if (!this.cars.length) this.cars.push({ id: 'casa', x: this.p.x + 6, z: this.p.z, y: 0, yaw: 0, v: 0 }); this.p.nades = Math.max(this.p.nades - this.p.nwave, 0);
    },
    // ---------- mundo salvo ----------
    keep() {
      if (this.demo || this.p.hp <= 0) return; const p = {}; for (const k of KEEP) p[k] = this.p[k]; this.guns[this.p.w].a = this.p.ammo;
      save.world = { seed: this.seed, wave: this.wave, p, guns: this.guns.map(q => [q.g.id, q.a]), score: this.score, kills: this.kills, heads: this.heads, opened: this.opened, builds: this.builds.map(b => { const o = Object.assign({}, b); for (const k of ['x', 'y', 'z', 'by', 'hp']) o[k] = Math.round(o[k] * 100) / 100; return o; }), gone: [...this.mem.gone], open: [...this.mem.open] }; store();
    },
    resume() { if (save.world) { this.load = save.world; this.play(); } },
    // ---------- dia e noite ----------
    day() { return 300; },
    sunAt() { const w = 5 * (this.wave - 1); return this.demo ? 2 : this.prep ? w + lerp(0.5, 2.25, clamp(1 - this.spawnT / this.day(), 0, 1)) : w + 3; },
    hurtable(b) { return b.k === 'turret' || b.k === 'mine'; },
    xstep(dt) {
      xstep.call(this, dt); const p = this.p; this.spin = Math.max(this.spin - dt / 0.8, 0); this.thr = Math.max(this.thr - dt / 0.3, 0); this.pull += ((this.aimN ? 1 : 0) - this.pull) * (1 - Math.exp(-13 * dt)); if (!this.keys.KeyW && !this.joy) this.dash = false; if (this.demo) return;
      // de dia não aparece zumbi nenhum
      for (const r of this.rings) r.t += dt * 2.6; this.rings = this.rings.filter(r => r.t < 1); this.shotT -= dt; if (this.car && save.car.gun && this.shotT < 0 && this.sentry(this.car.x, this.car.y + 2.7, this.car.z, 30, p.dmg)) this.shotT = 0.22;
      if (this.guest) return; for (const b of [...this.builds]) {
        if (b.k === 'bau' || (!TRAP[b.k] && b.k !== 'barri')) continue; b.t = (b.t || 0) - dt; if (b.t > 0) continue; if (b.k === 'turret') { if (b.am === undefined) b.am = 40; if (b.am <= 0) { b.t = 1; if (!b.avs) { b.avs = 1; if (this.t > (this.avMun || 0)) { this.avMun = this.t + 12; toast('Torreta sem munição: chegue perto e abasteça', 0, 'bad'); } } continue; } const q = this.sentry(b.x, b.y + 1.24, b.z, 23, 15 + this.wave * 2.6); b.t = q ? 0.28 : 0.4; if (q && !(Math.random() < this.temPoder('torr') * 0.2)) b.am--; if (q && (b.qt = (b.qt || 0) + 1) > 16) { b.qt = 0; b.t = 4.5; for (let i = 0; i < 5; i++) puff(b.x + rnd(0.3), b.y + 1.5, b.z + rnd(0.3), rnd(0.4), 1.4, rnd(0.4), 0.35, 1.3, 6, -0.4, 0.5); } if (q) b.yaw = Math.atan2(b.x - q.x, b.z - q.z); continue; }
        for (const q of [...this.zs]) { if (q.dead || q.rise > 0.4 || Math.abs(q.y - b.y) > 2.5) continue; const l = Math.hypot(q.x - b.x, q.z - b.z); if (b.k === 'mine' && l < 1.6) { this.builds = this.builds.filter(e => e !== b); this.blast(b.x, b.y + 0.4, b.z, 7, 420 + this.wave * 30); break; } if (b.k !== 'mine' && l < 1.55 + q.s * 0.2) { b.t = 0.45; this.hurt(q, b.k === 'spike' ? 34 + this.wave * 7 : 9 + this.wave * 2, false, 0, 0, true); q.st = Math.max(q.st, 0.3); if (b.k === 'spike') this.chew(b, 4); } }
      }
    },
    sentry(x, y, z, r, d) { let b = null, m = r; for (const q of this.zs) { if (q.dead || q.rise > 0.4) continue; const l = Math.hypot(q.x - x, q.z - z); if (l < m) { m = l; b = q; } } if (!b) return null; const a = V3(x, y, z); this.tr.push({ a, d: V3(b.x, b.y + 1.3 * b.s, b.z).sub(a), l: 0.07 }); if (this.tr.length > 24) this.tr.shift(); this.hurt(b, d, false, (b.x - x) / m, (b.z - z) / m, true); Snd.play('turret', Math.hypot(x - this.p.x, z - this.p.z)); return b; },
    // ---------- granada: segura, escolhe o ponto, solta ----------
    nv() { const p = this.p, c = Math.cos(p.pit) * 20; return { x: p.x, y: p.y + this.eh - 0.1, z: p.z, vx: -Math.sin(p.yaw) * c, vy: Math.sin(p.pit) * 20 + 3.5, vz: -Math.cos(p.yaw) * c }; },
    ground(x, z, y) { return Math.max(this.g(x, z), this.hfl(x, z, y)); },
    toss() { if (!this.aimN) return; this.aimN = false; this.thr = 1; this.nade(); this.ev('nade'); },
    cook() { if (this.p.nades > 0 && mode === 'zplay' && !this.build) { this.aimN = true; Snd.play('pin'); } else if (this.p.nades <= 0) toast('Sem granadas', 0, 'bad'); },
    xdraw(o, put, F) {
      xdraw.call(this, o, put, F); const p = this.p; o.scale.setScalar(1);
      if (this.aimN) { const n = this.nv(); for (let i = 0; i < 130; i++) { n.vy -= 17 * 0.03; n.x += n.vx * 0.03; n.y += n.vy * 0.03; n.z += n.vz * 0.03; if (n.y < this.ground(n.x, n.z, n.y + 1) + 0.12) break; if (i > 4 && i % 3 === 0) { o.position.set(n.x, n.y, n.z); o.rotation.set(0, 0, 0); put(this.misc.dot, 'dot'); } } o.position.set(n.x, this.ground(n.x, n.z, n.y + 1) + 0.25, n.z); o.rotation.set(0, time * 2, 0); o.scale.setScalar(1 + Math.sin(time * 7) * 0.08); put(this.misc.mark, 'mark'); o.scale.setScalar(1); }
      for (const r of this.rings) { o.position.set(r.x, r.y, r.z); o.rotation.set(0, 0, 0); o.scale.set(r.r * (0.2 + r.t * 1.3), 1 - r.t, r.r * (0.2 + r.t * 1.3)); put(this.misc.ring, 'ring'); } o.scale.setScalar(1);
      const u = Math.max(this.pull, this.thr); this.nh.visible = u > 0.02 && mode !== 'zover'; if (this.nh.visible) { const t = this.thr ? 1 - this.thr : 0; this.nh.position.set(-0.2 + t * 0.12, lerp(-0.8, -0.2, u) + Math.sin(t * 3.14) * 0.2, -0.52 - Math.sin(t * 3.14) * 0.35); this.nh.rotation.set(lerp(-1.2, 0.15, u) - t * 1.3, 0.2, 0.15); if (this.gesto && t) { const a = Math.sin(t * 3.14); this.nh.position.set(-0.2 + t * 0.16, -0.2 + a * 0.1 - t * t * 0.62, -0.52 - a * 0.3); this.nh.rotation.set(0.15 - a * 0.6, 0.2, 0.15 - a * 0.35); } this.nh.children[1].visible = !this.thr; this.nh.updateMatrix(); this.nh.matrix.premultiply(cam.matrixWorld); this.nh.matrix.decompose(this.nh.position, this.nh.quaternion, this.nh.scale); this.nh.updateMatrixWorld(true); }
    },
    // bola de fogo, faíscas, areia jogada, onda de choque e só depois a fumaça escura
    fireball(x, y, z, r, k) {
      const n = (a, f) => { for (let i = 0; i < a * k; i++) f(rnd(2), rnd(2), Math.random()); }; this.rings.push({ x, y: this.ground(x, z, y + 1) + 0.25, z, r, t: 0 }); if (this.rings.length > 8) this.rings.shift();
      n(14, (a, b, c) => puff(x + a * r * 0.12, y + c * r * 0.2, z + b * r * 0.12, a * r * 0.35, 0.5 + c * r * 0.2, b * r * 0.35, r * 0.34, 1.5 + c * 1.3, 6, -0.7, 0.62)); n(20, (a, b, c) => puff(x + a * r * 0.1, y + c, z + b * r * 0.1, a * r * 0.95, c * r * 0.85, b * r * 0.95, r * (0.26 + c * 0.2), 0.35 + c * 0.35, 5, 1, 1)); n(3, (a, b) => puff(x, y + 0.3, z, a, 2, b, r * 0.7, 0.16, 7, 0, 1));
      n(26, (a, b, c) => puff(x, y, z, a * r * 3.4, 3 + c * r * 2.8, b * r * 3.4, 0.1 + c * 0.1, 0.6 + c * 0.7, 5, 17, 1)); n(12, (a, b, c) => puff(x + a, y, z + b, a * r * 1.4, 3 + c * r * 1.6, b * r * 1.4, 0.35, 0.8, 0, 16, 0.5));
    },
    // ---------- oficina ----------
    shop(v) { if (v && mode === 'zplay') { mode = 'zshop'; this.free(); this.parts(); show('zshop'); } else if (!v && mode === 'zshop') { mode = 'zplay'; show(null); this.grab(); } },
    parts() { const p = this.p, C = save.car; $('zparts').innerHTML = PARTS.map(([k, n, t, w, m], i) => `<button id="part-${k}" data-i="${i}" class="${C[k] ? 'use' : ''}" ${!C[k] && (p.wood < w || p.metal < m) ? 'disabled' : ''}><strong>${n}</strong><span>${t}</span><em>${C[k] ? 'Instalado' : `${w} madeira, ${m} sucata`}</em></button>`).join(''); $('zpaint').innerHTML = PAINT.map((c, i) => `<button id="paint-${i}" data-i="${i}" class="${(C.paint || 0) === i ? 'use' : ''}"><i style="background:${c[1]}"></i>${c[0]}</button>`).join(''); $('zstock').textContent = `${p.wood} madeira, ${p.metal} sucata`; },
    fit(i) { const [k, n, , w, m] = PARTS[i], p = this.p; if (save.car[k] || p.wood < w || p.metal < m) return; p.wood -= w; p.metal -= m; save.car[k] = 1; store(); Snd.play('build'); this.ev('pimp'); this.parts(); },
    xbind() {
      xbind.call(this); const pl = () => mode === 'zplay';
      addEventListener('keydown', e => {
        if (mode === 'zshop' && !e.repeat && /^(Escape|KeyE)$/.test(e.code)) return this.shop(false); if (!pl()) return; if (e.ctrlKey || /^(Control|CapsLock)/.test(e.code)) e.preventDefault(); if (e.repeat) return;
        if (e.code === 'CapsLock') this.dash = true; if (e.code === 'KeyW') { if (performance.now() - (this.wT || 0) < 260) this.dash = true; this.wT = performance.now(); } if (e.code === 'KeyV') { this.toggle(false); const i = this.guns.findIndex(q => q.g.id === 'karambit'); if (i === this.p.w) this.spin = 1; else this.equip(i); } if (e.code === 'KeyG') this.cook();
      });
      addEventListener('keyup', e => { if (e.code === 'KeyG') this.toss(); });
      for (const t of ['mousedown', 'mouseup', 'auxclick']) addEventListener(t, e => { if (e.button < 3 || !Z.on || Z.demo) return; e.preventDefault(); if (t === 'mousedown' && pl()) { const s = e.button === 3 ? -1 : 1; this.gside = this.gside === s ? 0 : s; } });
      addEventListener('beforeunload', e => { if (this.on && !this.demo && mode[0] === 'z' && mode !== 'zover') { this.keep(); e.preventDefault(); e.returnValue = ''; } });
      const b = $('zbn'); b.onclick = null; b.addEventListener('pointerdown', () => this.cook()); for (const t of ['pointerup', 'pointercancel']) b.addEventListener(t, () => this.toss());
      $('zparts').onclick = e => { const q = e.target.closest('[data-i]'); if (q) this.fit(+q.dataset.i); }; $('zpaint').onclick = e => { const q = e.target.closest('[data-i]'); if (q) { save.car.paint = +q.dataset.i; store(); this.parts(); } }; $('zshopx').onclick = () => this.shop(false); $('cont').onclick = $('zcont').onclick = () => this.resume();
    },
  });
}
