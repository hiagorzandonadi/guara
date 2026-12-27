// Mundo: dunas infinitas geradas por função, lagoas, objetos e modelos.
// Coordenadas: d = distância percorrida (z do mundo = -d), x = lateral, y = altura.
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const Terrain = {
  seed: 1,
  h1(i) { let n = Math.imul(i ^ this.seed * 7919, 374761393); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; },
  n1(v) { const i = Math.floor(v), f = v - i, u = f * f * (3 - 2 * f); return lerp(this.h1(i), this.h1(i + 1), u); },
  n2(x, y) {
    const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), w = g * g * (3 - 2 * g), k = i * 5701 + j;
    return lerp(lerp(this.h1(k), this.h1(k + 5701), u), lerp(this.h1(k + 1), this.h1(k + 5702), u), w);
  },
  // mundo aberto do modo zumbi: ondulado, sem fim, com lagoas nas baixadas e dunas altas
  h(d, x) {
    if (!this.arena) return this.dune(d, x);
    const b = this.n2(x / 190 + 9, d / 190), v = -2.6 + 7.4 * this.n2(x / 85, d / 85) + 26 * b * b * b + 1.8 * this.n2(x / 27 + 40, d / 27), r = Math.hypot(d - 300, x);
    return r < 45 ? lerp(Math.max(v, 2.2), v, sstep(20, 45, r)) : this.bh(v, d, x);
  },
  // altura da areia
  dune(d, x) {
    const p = d + 22 * Math.sin(x * 0.017 + d * 0.0021) + 9 * Math.sin(x * 0.041 + 1.3);
    const w = 6.28318 * (p / 142 + 0.45 * Math.sin(p / 420)) + 1.2;
    let A = 10.5 + 5 * this.n1(p / 260) + Math.min(Math.max(d, 0) / 4000, 1) * 2.5;
    A *= 0.8 + 0.4 * this.n2(x / 60, d / 150);
    const s = Math.sin(w) - 0.13 * Math.sin(2 * w);
    let y = A * (s + 0.68 + 0.55 * this.n1(p / 330 + 50));
    const ax = Math.abs(x);
    if (ax > 70) y += sstep(70, 300, ax) * (10 + 34 * this.n2(x / 130 + 9, d / 170));
    return y;
  },
  // superfície em que se desliza: areia ou lâmina d'água
  g(d, x) { const h = this.h(d, x), k = clamp(0.5 + h / 1.6, 0, 1); return h * k + 0.4 * k * (1 - k) + 0.05; },
  slope(d, x) { return (this.g(d + 0.6, x) - this.g(d - 0.6, x)) / 1.2; },
};

// --- malhas de terreno, recicladas conforme o jogador avança ---
const CL = 60, NZ = 20, CHUNKS = 16;
const XS = []; { let x = 0, s = 2.6; const r = [0]; while (x < 760) { x += s; if (x > 70) s *= 1.13; r.push(x); } for (let i = r.length - 1; i > 0; i--) XS.push(-r[i]); XS.push(...r); }
const NX = XS.length;
class Chunk {
  constructor(scene) {
    const n = NX * (NZ + 1), idx = [];
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i; idx.push(a, a + 1, a + NX, a + 1, a + NX + 1, a + NX); }
    const mk = (names) => { const g = new THREE.BufferGeometry(); g.setIndex(idx); for (const [k, s] of names) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * s), s)); return g; };
    this.sg = mk([['position', 3], ['normal', 3], ['sh', 1], ['bi', 3]]); this.wg = mk([['position', 3], ['dep', 1]]);
    this.s = new THREE.Mesh(this.sg, M.sand); this.w = new THREE.Mesh(this.wg, M.water); this.w.renderOrder = 2;
    this.s.frustumCulled = this.w.frustumCulled = false; scene.add(this.s, this.w); this.i = null;
  }
  build(i, ox = 0) {
    this.i = i; this.ox = ox; const T = Terrain, P = this.sg.attributes.position.array, N = this.sg.attributes.normal.array, S = this.sg.attributes.sh.array, B = this.sg.attributes.bi.array, W = this.wg.attributes.position.array, D = this.wg.attributes.dep.array;
    const sun = U.uSun.value, hl = Math.hypot(sun.x, sun.z), sx = sun.x / hl, sd = -sun.z / hl, tn = sun.y / hl;
    let k = 0, wet = false;
    for (let j = 0; j <= NZ; j++) {
      const d = i * CL + j / NZ * CL;
      for (let q = 0; q < NX; q++, k++) {
        const x = XS[q] + ox, y = T.h(d, x), e = 0.9, a = y - T.h(d, x + e), b = y - T.h(d + e, x), l = Math.hypot(a, e, b);
        P[k * 3] = x; P[k * 3 + 1] = y; P[k * 3 + 2] = -d; N[k * 3] = a / l; N[k * 3 + 1] = e / l; N[k * 3 + 2] = -b / l;
        let o = 0; if (!T.arena) for (const t of [7, 16, 30, 50, 78]) { const r = (T.h(d + sd * t, x + sx * t) - y - tn * t) / (1 + t * 0.07); if (r > o) o = r; }
        S[k] = clamp(o, 0, 1); B.set(T.bw(d, x), k * 3); W[k * 3] = x; W[k * 3 + 1] = 0; W[k * 3 + 2] = -d; D[k] = -y; if (y < 0) wet = true;
      }
    }
    for (const g of [this.sg, this.wg]) for (const a in g.attributes) g.attributes[a].needsUpdate = true;
    this.w.visible = wet;
  }
}

// --- modelos: primitivas unidas numa malha só, com cor por vértice ---
const C3 = c => rgb(c);
function part(g, color, m = {}, wing) {
  g = g.index ? g.toNonIndexed() : g; const o = new THREE.Object3D();
  o.position.set(...(m.p || [0, 0, 0])); o.rotation.set(...(m.r || [0, 0, 0])); const s = m.s || 1; Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s);
  o.updateMatrix(); g.applyMatrix4(o.matrix); if (m.flat) g.computeVertexNormals();
  return { g, c: C3(color), wing };
}
function merge(parts) {
  let n = 0; for (const p of parts) n += p.g.attributes.position.count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), W = new Float32Array(n); let k = 0;
  for (const { g, c, wing } of parts) {
    const a = g.attributes.position, b = g.attributes.normal;
    for (let i = 0; i < a.count; i++, k++) {
      const v = [a.getX(i), a.getY(i), a.getZ(i)]; P.set(v, k * 3); N.set([b.getX(i), b.getY(i), b.getZ(i)], k * 3);
      const cc = typeof c === 'function' ? c(v) : c; C.set([cc.x, cc.y, cc.z], k * 3); W[k] = wing ? wing(v) : 0;
    }
  }
  const g = new THREE.BufferGeometry();
  for (const [q, arr, s] of [['position', P, 3], ['normal', N, 3], ['col', C, 3], ['wing', W, 1]]) g.setAttribute(q, new THREE.BufferAttribute(arr, s));
  return g;
}
const tri = pts => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); g.computeVertexNormals(); return g; };
const Sph = (r, a = 12, b = 9) => new THREE.SphereGeometry(r, a, b), Cyl = (a, b, h, n = 10, op = false) => new THREE.CylinderGeometry(a, b, h, n, 1, op), Box = (a, b, c) => new THREE.BoxGeometry(a, b, c);

const Models = {
  // guará: corpo vermelho, pontas das asas pretas, bico curvo; voa para -z
  bird() {
    const R = '#f0301f', K = '#241019', w = v => Math.abs(v[0]) > 0.12 ? Math.abs(v[0]) : 0;
    const wing = s => [
      part(tri([[0.1 * s, 0, -0.3], [0.9 * s, 0.04, -0.34], [0.1 * s, 0, 0.32], [0.9 * s, 0.04, -0.34], [0.9 * s, 0, 0.22], [0.1 * s, 0, 0.32]]), R, {}, w),
      part(tri([[0.9 * s, 0.04, -0.34], [1.35 * s, 0, -0.12], [0.9 * s, 0, 0.22]]), R, {}, w),
      part(tri([[1.35 * s, 0, -0.12], [1.62 * s, 0, 0.16], [0.9 * s, 0, 0.22]]), K, {}, w)];
    const beak = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V3(0, 0.2, -0.98), V3(0, 0.2, -1.25), V3(0, 0.02, -1.42)), 6, 0.032, 5);
    return merge([part(Sph(0.2), R, { s: [0.85, 0.8, 2.1] }), part(Cyl(0.05, 0.1, 0.55, 7), R, { p: [0, 0.11, -0.6], r: [-1.2, 0, 0] }), part(Sph(0.1, 8, 6), R, { p: [0, 0.2, -0.88] }), part(beak, '#3a2024'),
      part(tri([[-0.12, 0, 0.35], [0.12, 0, 0.35], [0, 0, 0.75]]), R), part(Cyl(0.015, 0.015, 0.6, 4), '#d98a86', { p: [0.05, -0.05, 0.75], r: [1.5, 0, 0] }), part(Cyl(0.015, 0.015, 0.6, 4), '#d98a86', { p: [-0.05, -0.05, 0.75], r: [1.5, 0, 0] }), ...wing(1), ...wing(-1)]);
  },
  feather() {
    const g = []; const N = 7;
    for (const s of [1, -1]) for (let i = 0; i < N; i++) { const y0 = -0.55 + i / N * 1.3, y1 = -0.55 + (i + 1) / N * 1.3, f = y => 0.3 * Math.sin(Math.PI * clamp((y + 0.6) / 1.4, 0, 1)) ** 0.7; g.push([0, y0, 0.03], [s * f(y0), y0 + 0.08, -0.05], [0, y1, 0.03], [0, y1, 0.03], [s * f(y0), y0 + 0.08, -0.05], [s * f(y1), y1 + 0.08, -0.05]); }
    return merge([part(tri(g), '#ff4a2e'), part(Cyl(0.02, 0.035, 1.6, 5), '#ffe9cf', { p: [0, -0.1, 0.03] })]);
  },
  palm() {
    const p = [], bend = v => v[1] > 6 ? -(Math.min(v[1], 9) - 5) * 0.12 : 0;
    p.push(part(Cyl(0.2, 0.36, 7.6, 8), '#8a6448', { p: [0, 3.7, 0] }), part(Sph(0.42, 8, 6), '#6d8a3a', { p: [0, 7.5, 0] }));
    for (let i = 0; i < 11; i++) {
      const a = i / 11 * 6.283 + (i % 2) * 0.2, up = i % 2 ? 0.9 : 0.25, L = 3.1, pts = [], at = t => [Math.cos(a) * L * t, 7.5 + up * 3 * t - 3.3 * t * t, Math.sin(a) * L * t], ox = -Math.sin(a), oz = Math.cos(a);
      for (let k = 0; k < 5; k++) { const A = at(k / 5), B = at((k + 1) / 5), w0 = 0.55 * Math.sin(Math.PI * (k / 5 * 0.85 + 0.12)), w1 = 0.55 * Math.sin(Math.PI * ((k + 1) / 5 * 0.85 + 0.12)); for (const s of [1, -1]) { const e = (P, w) => [P[0] + ox * w * s, P[1] - w * 0.55, P[2] + oz * w * s]; pts.push(A, e(A, w0), B, B, e(A, w0), e(B, w1)); } }
      p.push(part(tri(pts), i % 3 ? '#3f8f4a' : '#6aa84f', {}, bend));
    }
    for (let i = 0; i < 5; i++) p.push(part(Sph(0.17, 7, 5), '#c4502c', { p: [Math.cos(i * 1.3) * 0.42, 7.05, Math.sin(i * 1.3) * 0.42] }));
    return merge(p);
  },
  // casa oca de laje: porta, três janelas, rampa e mobília; o lado de dentro é mais claro
  house(c = '#c9a86a', d = '#3f6f8f') {
    const W = 3.1, D = 2.6, H = 3.2, p = [], add = (g, col, m) => { const q = part(g, col, m), k = q.c; q.c = v => Math.abs(v[0]) < W - 0.05 && Math.abs(v[2]) < D - 0.05 && v[1] < H ? V3(Math.min(k.x * 1.18, 1.1), Math.min(k.y * 1.15, 1.08), Math.min(k.z * 1.1, 1.05)) : k; p.push(q); };
    const wall = (ax, s, L, P) => { for (const [a, b, y0, y1] of P) add(ax ? Box(0.2, y1 - y0, b - a) : Box(b - a, y1 - y0, 0.2), c, { p: ax ? [s * W, (y0 + y1) / 2, (a + b) / 2] : [(a + b) / 2, (y0 + y1) / 2, s * D] }); }, win = L => [[-L, L, -4, 1.1], [-L, L, 2.2, H], [-L, -0.65, 1.1, 2.2], [0.65, L, 1.1, 2.2]];
    wall(0, 1, W, [[-W, -0.85, -4, H], [0.85, W, -4, H], [-0.85, 0.85, 2.4, H], [-0.85, 0.85, -4, 0]]); wall(0, -1, W, win(W)); wall(1, 1, D, win(D)); wall(1, -1, D, win(D));
    const fr = (ax, s, w, y0, y1) => { const q = (a, y, l, h) => p.push(part(ax ? Box(0.28, h, l) : Box(l, h, 0.28), d, { p: ax ? [s * W, y, a] : [a, y, s * D] })); q(w, (y0 + y1) / 2, 0.1, y1 - y0); q(-w, (y0 + y1) / 2, 0.1, y1 - y0); q(0, y1, w * 2 + 0.1, 0.1); if (y0 > 0.5) q(0, y0, w * 2 + 0.24, 0.1); }; fr(0, 1, 0.85, 0, 2.4); fr(0, -1, 0.65, 1.1, 2.2); fr(1, 1, 0.65, 1.1, 2.2); fr(1, -1, 0.65, 1.1, 2.2);
    p.push(part(Box(W * 2 + 0.5, 0.25, D * 2 + 0.5), '#8d8478', { p: [0, 3.34, 0] })); for (const s of [1, -1]) p.push(part(Box(W * 2 + 0.5, 0.3, 0.14), c, { p: [0, 3.6, s * (D + 0.18)] }), part(Box(0.14, 0.3, D * 2 + 0.5), c, { p: [s * (W + 0.18), 3.6, 0] }), part(Box(W * 2 + 0.24, 0.5, 0.03), '#7d5f45', { p: [0, 0.3, -D - 0.11] }));
    p.push(part(Cyl(0.55, 0.6, 0.9, 14), '#3f6d92', { p: [1.8, 3.9, -1.3] }), part(Box(1.7, 0.12, 3.42), '#8d8478', { p: [0, -0.78, D + 1.5], r: [0.503, 0, 0] }));
    add(Box(W * 2 - 0.1, 0.2, D * 2 - 0.1), '#8a6f56', { p: [0, 0, 0] }); add(Box(2.3, 0.02, 1.6), '#8f2f26', { p: [0, 0.115, 0.2] }); add(Box(1.9, 0.02, 1.2), '#c98f4a', { p: [0, 0.12, 0.2] });
    add(Box(1.1, 0.35, 2), '#6b4a30', { p: [2.35, 0.3, 0.9] }); add(Box(1.05, 0.16, 1.95), '#b9b2a4', { p: [2.35, 0.54, 0.9] }); add(Box(1.07, 0.18, 1.2), '#46607a', { p: [2.35, 0.55, 1.25] }); add(Box(0.8, 0.14, 0.4), '#d8d2c4', { p: [2.35, 0.67, 0.15] });
    add(Box(1.5, 0.07, 0.75), '#7a5230', { p: [1.6, 0.85, -2] }); for (const a of [0.95, 2.25]) for (const b of [-2.3, -1.7]) add(Box(0.07, 0.75, 0.07), '#5d3e25', { p: [a, 0.47, b] }); add(Cyl(0.05, 0.06, 0.28, 9), '#3f7a52', { p: [1.3, 1.02, -2] }); add(Box(0.3, 0.2, 0.22), '#8f8f8a', { p: [1.9, 0.98, -2.05] });
    add(Box(0.35, 1.9, 1), '#5d3e25', { p: [-2.75, 1.05, 1.5] }); p.push(part(Cyl(0.008, 0.008, 0.6, 5), '#20262e', { p: [0, 2.9, 0] }), glowPart(Sph(0.09, 10, 8), () => ({ x: 1.9, y: 1.4, z: 0.7 }), { p: [0, 2.58, 0] })); return merge(p);
  },
  houseold(c = '#f2c14e', d = '#1f7fc0') {
    const p = [part(Box(5.4, 6, 4.4), c, { p: [0, 0, 0] }), part(Box(5.5, 0.5, 4.5), '#fff3dc', { p: [0, 0.35, 0] }), part(new THREE.ConeGeometry(4.6, 2.5, 4), '#a9814a', { p: [0, 4.1, 0], r: [0, 0.785, 0], s: [1.08, 1, 0.92], flat: true }), part(Box(1.15, 2.2, 0.12), d, { p: [-0.9, 1.2, 2.2] })];
    for (const [x, z] of [[1.25, 2.21], [1.25, -2.21], [-1.25, -2.21]]) p.push(part(Box(1.25, 1.1, 0.1), '#fff3dc', { p: [x, 1.7, z] }), glowPart(Box(1, 0.85, 0.12), () => ({ x: 1.7, y: 0.95, z: 0.35 }), { p: [x, 1.7, z] }), part(Box(0.07, 0.9, 0.16), d, { p: [x, 1.7, z] })); return merge(p);
  },
  house2() { return Models.house('#b5735c', '#4d6b52'); },
  tower() { const p = []; for (let i = 0; i < 6; i++) p.push(part(Cyl(2.5 - (i + 1) * 0.2, 2.5 - i * 0.2, 3.4, 18), i % 2 ? '#e2301c' : '#fff3dc', { p: [0, i * 3.4 + 1, 0] })); p.push(part(Cyl(2.1, 2.1, 0.3, 18), '#33414f', { p: [0, 19.8, 0] }), glowPart(Cyl(0.95, 0.95, 1.7, 14), () => ({ x: 2.4, y: 2, z: 1 }), { p: [0, 20.8, 0] }), part(new THREE.ConeGeometry(1.5, 1.3, 14), '#e2301c', { p: [0, 22.2, 0] })); return merge(p); },
  barrel() { return merge([part(Cyl(0.42, 0.42, 1.2, 14), '#d8281a', { p: [0, 0.7, 0] }), part(Cyl(0.45, 0.45, 0.07, 14), '#7a1a12', { p: [0, 0.45, 0] }), part(Cyl(0.45, 0.45, 0.07, 14), '#7a1a12', { p: [0, 0.98, 0] }), glowPart(Cyl(0.43, 0.43, 0.24, 14), () => ({ x: 1.9, y: 1.3, z: 0.2 }), { p: [0, 0.71, 0] })]); },
  buggy(R = '#b8281c', Y = '#d9a441', nu) {
    const K = '#1d232b', p = [part(Box(1.5, 0.22, 3), K, { p: [0, 0.55, 0] }), part(Box(1.25, 0.34, 1.15), R, { p: [0, 0.8, -1.25], r: [0.12, 0, 0] }), part(Box(0.22, 0.36, 1.17), Y, { p: [0, 0.81, -1.25], r: [0.12, 0, 0] }), part(Box(1.3, 0.5, 0.8), K, { p: [0, 0.9, 1.2] }), part(Box(1.7, 0.12, 0.2), '#c9ced6', { p: [0, 0.6, -1.95] })];
    const bar = (a, b) => { const A = V3(...a), B = V3(...b), d = B.clone().sub(A), g = Cyl(0.045, 0.045, d.length(), 7); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()))); const m = A.add(B).multiplyScalar(0.5); p.push(part(g, R, { p: [m.x, m.y, m.z] })); };
    for (const s of [1, -1]) { bar([s * 0.78, 0.6, -0.65], [s * 0.72, 2.35, 0.25]); bar([s * 0.72, 2.35, 0.25], [s * 0.72, 2.35, 1]); bar([s * 0.72, 2.35, 1], [s * 0.78, 0.6, 1.7]); p.push(glowPart(Cyl(0.13, 0.13, 0.08, 10), () => ({ x: 2.6, y: 2.3, z: 1.5 }), { p: [s * 0.45, 0.88, -1.86], r: [1.57, 0, 0] })); if (!nu) for (const z of [-1.25, 1.2]) p.push(part(Cyl(0.5, 0.5, 0.38, 14), K, { p: [s * 1, 0.5, z], r: [0, 0, 1.57] }), part(Cyl(0.24, 0.24, 0.4, 10), Y, { p: [s * 1, 0.5, z], r: [0, 0, 1.57] })); }
    bar([-0.72, 2.35, 1], [0.72, 2.35, 1]); bar([-0.72, 2.35, 0.25], [0.72, 2.35, 0.25]); return merge(p);
  },
  rock() {
    const mk = (r, p, s, c) => { const g = new THREE.IcosahedronGeometry(r, 1), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), k = 1 + 0.16 * Math.sin(x * 4.1 + y * 3) * Math.cos(z * 3.7 + x); a.setXYZ(i, x * k, y * k, z * k); } return part(g, c, { p, s, flat: true }); };
    return merge([mk(1.7, [0, 0.7, 0], [1.2, 1.15, 0.9], '#b0563c'), mk(1.1, [1.7, 0.3, 0.4], [1, 0.9, 1.1], '#96452f'), mk(0.8, [-1.7, 0.2, -0.3], [1.1, 1, 1], '#c26a4a')]);
  },
  boat() {
    const L = [], sec = z => { const t = z / 3, w = 0.95 * (1 - Math.abs(t) ** 2.6), y = 0.55 + 0.75 * t * t; return { w, y }; };
    for (let i = 0; i < 12; i++) { const a = -3 + i * 0.5, b = a + 0.5, A = sec(a), B = sec(b); for (const s of [1, -1]) L.push([0, -0.2, a * 0.9], [A.w * s, A.y, a], [0, -0.2, b * 0.9], [0, -0.2, b * 0.9], [A.w * s, A.y, a], [B.w * s, B.y, b]); }
    return merge([part(tri(L), '#1f7fc0'), part(Box(1.7, 0.08, 0.4), '#ffd23f', { p: [0, 0.42, 0.9] }), part(Box(1.7, 0.08, 0.4), '#ffd23f', { p: [0, 0.42, -0.9] }), part(Cyl(0.06, 0.08, 4.6, 6), '#7a5238', { p: [0, 2.3, -0.3] }),
      part(tri([[0, 4.5, -0.3], [0, 0.9, -0.3], [0.25, 1, 2.6]]), '#fff3dc'), part(tri([[0, 4.2, -0.4], [0, 0.9, -0.4], [-0.2, 0.9, -2.3]]), '#ff5a3c')]);
  },
  // pipa: alvo aéreo que dá impulso
  kite() {
    const c = ['#ffd23f', '#ff4a2e', '#18b5a8', '#2a62d8'], a = [0, 1.5, 0], b = [1.15, 0.2, 0.12], e = [0, -1.5, 0], f = [-1.15, 0.2, 0.12], o = [0, 0.2, -0.12], p = [part(tri([a, o, b]), c[0]), part(tri([b, o, e]), c[1]), part(tri([e, o, f]), c[2]), part(tri([f, o, a]), c[3])];
    for (let i = 0; i < 6; i++) { const y = -1.8 - i * 0.55, x = Math.sin(i * 1.1) * 0.25; p.push(part(tri([[x, y, 0], [x - 0.3, y + 0.16, 0], [x - 0.3, y - 0.16, 0], [x, y, 0], [x + 0.3, y + 0.16, 0], [x + 0.3, y - 0.16, 0]]), c[i % 4])); }
    return merge(p);
  },
  board(b) {
    const g = new THREE.BoxGeometry(0.62, 0.07, 2.5, 4, 1, 14), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) { const z = a.getZ(i) / 1.25, w = Math.sqrt(Math.max(1 - Math.abs(z) ** 5, 0.02)); a.setXYZ(i, a.getX(i) * w, a.getY(i) + Math.max(Math.abs(z) - 0.62, 0) ** 2 * 2.1, a.getZ(i)); }
    g.computeVertexNormals(); const p = part(g, b.c[0]), c0 = rgb(b.c[0]), c1 = rgb(b.c[1]); p.c = v => Math.abs(v[2]) > 0.95 || Math.abs(v[2]) < 0.16 ? c1 : c0; return merge([p]);
  },
  // corpo sentido na prancha: poncho, chapéu de palha, pernas flexionadas
  rider(b) {
    const skin = '#8a5230', straw = '#f2cf7c', p = [];
    const hat = new THREE.LatheGeometry([[0, 0.34], [0.12, 0.34], [0.2, 0.28], [0.23, 0.08], [0.3, 0.04], [0.52, 0], [0.56, 0.03]].map(v => new THREE.Vector2(...v)), 18);
    const pon = new THREE.LatheGeometry([[0.1, 0.62], [0.2, 0.56], [0.33, 0.3], [0.44, 0.02], [0.5, -0.16]].map(v => new THREE.Vector2(...v)), 16);
    const pp = part(pon, b.c[0], { p: [0, 0.98, 0], s: [0.85, 1, 1.15] }), c0 = rgb(b.c[2]), c1 = rgb(b.c[1]); pp.c = v => v[1] < 0.93 || (v[1] > 1.12 && v[1] < 1.22) ? c1 : c0;
    p.push(pp, part(Sph(0.19), skin, { p: [0, 1.78, 0] }), part(hat, straw, { p: [0, 1.84, 0], r: [-0.12, 0, 0] }), part(Cyl(0.235, 0.245, 0.07, 14), b.c[1], { p: [0, 1.95, -0.01], r: [-0.12, 0, 0] }));
    for (const s of [1, -1]) { p.push(part(Cyl(0.1, 0.09, 0.5, 8), '#3b4a6b', { p: [0.1, 0.66, s * 0.3], r: [s * -0.75, 0, -0.35] }), part(Cyl(0.08, 0.07, 0.46, 8), '#3b4a6b', { p: [0.08, 0.29, s * 0.48], r: [s * 0.12, 0, 0.35] }), part(Sph(0.1, 8, 6), '#f4efe4', { p: [0.03, 0.1, s * 0.5], s: [1.6, 0.8, 1] })); }
    return merge(p);
  },
  arm(b, s) { return merge([part(Cyl(0.065, 0.055, 0.62, 7), b.c[2], { p: [0, 0, s * 0.31], r: [1.57, 0, 0] }), part(Sph(0.075, 8, 6), '#8a5230', { p: [0, 0, s * 0.66] })]); },
};

// --- objetos espalhados pelo caminho ---
const World = {
  ents: [], chunks: [], next: 0, inst: {}, back: 45,
  init(scene) {
    this.scene = scene; for (let i = 0; i < CHUNKS; i++) this.chunks.push(new Chunk(scene));
    for (const [k, n] of [['feather', 220], ['palm', 330], ['rock', 60], ['boat', 50], ['house', 90], ['house2', 90], ['tree', 700], ['pine', 420], ['spine', 420], ['bld1', 90], ['bld2', 70], ['bld3', 60], ['lamp', 260], ['wreck', 140], ['tower', 12], ['barrel', 130], ['kite', 20], ['garage', 8], ['cabana', 14], ['bird', 40]]) { const m = new THREE.InstancedMesh(Models[k](), M.obj, n); m.frustumCulled = false; m.count = 0; m.max = n; this.inst[k] = m; scene.add(m); }
  },
  reset(seed) { Terrain.seed = seed % 100000 + 1; this.rng = mulberry(seed); this.ents = []; this.chunks.forEach(c => c.i = null); this.next = 0; this.update(0, true); },
  update(d, all) {
    const first = Math.floor((d - this.back) / CL); let built = 0;
    for (let i = first; i < first + CHUNKS; i++) {
      if (this.chunks.some(c => c.i === i)) continue;
      const c = this.chunks.find(c => c.i === null || c.i < first || c.i >= first + CHUNKS); c.build(i); if (!all && ++built >= 1) break;
    }
    while (this.next < first + CHUNKS) this.spawn(this.next++);
    const gu = this.guarda || 40; if (this.ents.length && this.ents[0].d < d - gu) this.ents = this.ents.filter(e => e.d > d - gu);
  },
  arena(seed, C) {
    Terrain.seed = seed % 100000 + 1; this.oseed = seed; this.rng = mulberry(seed); this.next = Infinity; this.back = 480; this.chunks.forEach(c => c.i = null); this.cells = new Map(); this.key = ''; this.open(C.d, 0, true);
  },
  // mantém terreno e objetos em volta do jogador, em qualquer direção
  open(d, x, all) {
    const first = Math.floor((d - this.back) / CL), ox = Math.round(x / 26) * 26; let best = null, bd = 1e9;
    for (let i = first; i < first + CHUNKS; i++) { const c = this.chunks.find(c => c.i === i); if (c && c.ox === ox) continue; const t = c || this.chunks.find(c => c.i === null || c.i < first || c.i >= first + CHUNKS); if (all) { t.build(i, ox); continue; } const e = Math.abs((i + 0.5) * CL - d); if (e < bd) { bd = e; best = [t, i]; } }
    if (best) best[0].build(best[1], ox);
    const ci = Math.floor(d / 60), cj = Math.floor(x / 60), key = ci + ',' + cj; if (key === this.key) return false; this.key = key; this.ents = [];
    for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const k = (ci + a) + ',' + (cj + b); if (!this.cells.has(k)) this.cells.set(k, this.cell(ci + a, cj + b)); this.ents.push(...this.cells.get(k).filter(e => !e.gone)); }
    if (this.cells.size > 700) this.cells = new Map([...this.cells].slice(-400)); return true;
  },
  cell(ci, cj) {
    const R = mulberry(this.oseed ^ Math.imul(ci, 73856093) ^ Math.imul(cj, 19349663)), out = [], start = ci === 5 && cj === 0, first = ci === 6 && cj === 0, q = R();
    const put = (t, d, x, r, o = {}) => { const h = Terrain.h(d, x); if (t !== 'boat' && h < 0.5) return; if (Math.hypot(d - 300, x) < 7 || out.some(e => Math.hypot(e.d - d, e.x - x) < r)) return; if (t[0] === 'h') { let m = h; for (const a of [-3.4, 0, 3.4]) for (const b of [-3.4, 0, 3.4]) m = Math.max(m, Terrain.g(d + a, x + b)); o.y = m + 0.02; } out.push(Object.assign({ t, d, x, y: t === 'boat' ? Math.max(h, 0) - 0.15 : h - 0.15, r: R() * 6.28, s: 1 }, o)); };
    const d0 = ci * 60, x0 = cj * 60, any = () => [d0 + R() * 60, x0 + R() * 60];
    if (!start && !first && this.bcell(ci, cj, R, out, put)) return out;
    if (first || (q < 0.1 && !start)) { const a0 = R() * 6; for (let i = 0; i < 5; i++) { const a = a0 + i * 1.2566, d = d0 + 30 + Math.cos(a) * 17, x = x0 + 30 + Math.sin(a) * 17; put(R() < 0.5 ? 'house' : 'house2', d, x, 9, { r: -a + 1.57 + 1.57 }); } out.push({ t: 'loot', d: d0 + 30, x: x0 + 30, y: 0, s: 1 }); for (let i = 0; i < 4; i++) put('barrel', d0 + 30 + (R() - 0.5) * 26, x0 + 30 + (R() - 0.5) * 26, 5); }
    else if (q > 0.4 && q < 0.5 && !start) put(q < 0.45 ? 'house' : 'house2', ...any(), 8);
    else if (q > 0.965 && !start) put('tower', d0 + 30, x0 + 30, 8);
    if (q > 0.55) for (let i = 0; i < 2; i++) put('barrel', ...any(), 3);
    if (start || (q > 0.3 && q < 0.36)) out.push({ t: 'car', d: start ? 309 : d0 + 30, x: start ? 7 : x0 + 30, y: 0, s: 1 });
    if (start) out.push({ t: 'garage', d: 318, x: 17, y: Terrain.h(318, 17) - 0.1, r: 0, s: 1 }); else if (q > 0.5 && q < 0.53) out.push({ t: 'garage', d: d0 + 30, x: x0 + 30, y: Terrain.h(d0 + 30, x0 + 30) - 0.1, r: 0, s: 1 });
    const n = 2 + R() * 4 | 0; for (let i = 0; i < n; i++) put('palm', ...any(), 5, { s: 0.85 + R() * 0.5 });
    if (R() < 0.5) { const [d, x] = any(), h = Terrain.h(d, x); if (h < -0.4) put('boat', d, x, 5, { s: 1.25 }); } return out;
  },
  add(t, d, x, y, o) { this.ents.push(Object.assign({ t, d, x, y, r: this.rng() * 6.28, s: 1, id: Math.random() }, o)); },
  spawn(i) {
    const R = this.rng, T = Terrain, d0 = i * CL, dif = clamp(d0 / 5000, 0, 1);
    if (i > 0 && R() < 0.62) { // fileira de penas
      const x0 = (R() - 0.5) * 60, sway = (R() - 0.5) * 16, air = R() < 0.4, n = 9, a = d0 + R() * 20, gy = T.g(a, x0);
      for (let k = 0; k < n; k++) { const t = k / (n - 1), d = a + k * 5, x = x0 + Math.sin(t * 3.14) * sway, g = T.g(d, x) + 1.1; this.add('feather', d, x, air ? Math.max(g, gy + 2 + Math.sin(t * 3.14) * 8) : g); }
    }
    if (i > 3) {
      const n = Math.floor(1 + dif * 4 + R() * 2);
      for (let k = 0; k < n; k++) { const d = d0 + R() * CL, x = (R() - 0.5) * 84, h = T.h(d, x); if (h < -0.9) this.add('boat', d, x, -0.15, { s: 1.25 }); else if (h > 0.5) R() < 0.55 ? this.add('palm', d, x, h - 0.2, { s: 0.85 + R() * 0.4 }) : this.add('rock', d, x, h - 0.1, { s: 0.8 + R() * 0.5 }); }
      if (R() < 0.34) { const d = d0 + R() * CL, x = (R() - 0.5) * 50; this.add('kite', d, x, T.g(d, x) + 8 + R() * 5); }
    }
    for (let k = 0; k < 5; k++) { const s = R() < 0.5 ? -1 : 1, x = s * (62 + R() * 80), d = d0 + R() * CL, h = T.h(d, x); if (h > 0.4) this.add('palm', d, x, h - 0.2, { s: 0.9 + R() * 0.6, deco: 1 }); }
  },
  o: new THREE.Object3D(), q: new THREE.Quaternion(), ax: new THREE.Vector3(),
  draw(flock, time) {
    const o = this.o, n = {}; for (const k in this.inst) n[k] = 0;
    const put = k => { const m = this.inst[k]; if (n[k] < m.max) { o.updateMatrix(); m.setMatrixAt(n[k]++, o.matrix); } };
    for (const e of this.ents) {
      if (e.gone || !this.inst[e.t] || GR.corta && Math.abs(e.x - cam.position.x) + Math.abs(e.d + cam.position.z) > GR.corta * 1.3) continue; o.position.set(e.x, e.y, -e.d); o.scale.setScalar(e.s);
      if (e.t === 'feather') { o.rotation.set(0.15, time * 2.6 + e.d * 0.12, 0.35); o.position.y += Math.sin(time * 3 + e.d) * 0.12; }
      else if (e.t === 'kite') { o.rotation.set(0.25, Math.sin(time + e.r) * 0.4, Math.sin(time * 1.7 + e.r) * 0.2); o.position.y += Math.sin(time * 1.3 + e.r) * 0.5; }
      else if (e.t === 'boat') { o.rotation.set(Math.sin(time * 1.1 + e.r) * 0.05, e.r, Math.sin(time * 1.4 + e.r) * 0.07); }
      else o.rotation.set(0, e.r, 0); if (e.tilt || e.wob) o.quaternion.premultiply(this.q.setFromAxisAngle(this.ax.set(Math.cos(e.dir), 0, -Math.sin(e.dir)), e.tilt || e.wob));
      put(e.l || e.t);
    }
    for (const b of flock) { o.position.set(b.x, b.y, b.z); o.rotation.set(b.rx || 0, b.ry || 0, b.rz || 0); o.scale.setScalar(b.s || 1.05); put('bird'); }
    for (const k in this.inst) { this.inst[k].count = n[k]; this.inst[k].instanceMatrix.needsUpdate = true; }
  },
};
