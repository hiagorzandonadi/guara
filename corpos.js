// Corpos esculpidos: um corpo liso com esqueleto de 16 ossos, desenhado em lote.
// Cada pessoa ou zumbi ocupa uma linha de uma textura: ossos, cores, roupa, sujeira, feridas. Um desenho só serve para todos.
const CORPO = { ready: false, L: 64, N: 128, sets: {}, fila: [] };
{
  const { L: TW, N: TH } = CORPO, OS = CORPO.os = new Float32Array(TW * TH * 4);
  // ---------- escultura ----------
  // osso (cápsula que afina) ou ovo (elipsoide): [tipo, osso do esqueleto, x,y,z, x,y,z, r, r, junção, cor]
  const cap = (b, a, c, ra, rb = ra, k = 0.03, cor = 0) => [0, b, ...a, ...c, ra, rb, k, cor], ovo = (b, c, r, k = 0.04, cor = 0) => [1, b, ...c, ...r, 0, 0, k, cor];
  const espelha = p => { const q = [...p]; q[2] = -q[2]; if (!q[0]) q[5] = -q[5]; if (q[1] > 3) q[1] ^= 1; return q; }, par2 = (...L) => L.flatMap(p => [p, espelha(p)]);
  const dist = (P, i, x, y, z) => {
    if (P[i] < 0.5) { const ax = P[i + 2], ay = P[i + 3], az = P[i + 4], dx = P[i + 5] - ax, dy = P[i + 6] - ay, dz = P[i + 7] - az, px = x - ax, py = y - ay, pz = z - az; let t = (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz); t = t < 0 ? 0 : t > 1 ? 1 : t; const u = px - dx * t, v = py - dy * t, w = pz - dz * t; return Math.sqrt(u * u + v * v + w * w) - P[i + 8] - (P[i + 9] - P[i + 8]) * t; }
    const rx = P[i + 5], ry = P[i + 6], rz = P[i + 7], u = (x - P[i + 2]) / rx, v = (y - P[i + 3]) / ry, w = (z - P[i + 4]) / rz, a = Math.sqrt(u * u + v * v + w * w), b = Math.sqrt(u * u / rx / rx + v * v / ry / ry + w * w / rz / rz); return b < 1e-6 ? -Math.min(rx, ry, rz) : a * (a - 1) / b;
  };
  const smin = (a, b, k) => { const h = k - Math.abs(a - b); return h > 0 ? Math.min(a, b) - h * h * 0.25 / k : a < b ? a : b; }, smax = (a, b, k) => -smin(-a, -b, k);
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  // malha lisa com vértice compartilhado; só calcula perto da casca. cores: lista; pinta(x,y,z,nx,ny,nz,cor) troca a cor
  const esculpe = (prims, h, { corte, pinta, cores = [[1, 1, 1]], tipo = 0, B, kw = 0.07, ao = 0.05, sim } = {}) => { // sim: metade esculpida, metade espelhada
    const n0 = prims.length, P = new Float32Array(n0 * 12); prims.forEach((p, i) => P.set(p, i * 12)); const S = n0 * 12;
    if (!B) { B = [9, 9, 9, -9, -9, -9]; for (const p of prims) for (let a = 0; a < 3; a++) { const r = p[0] ? p[5 + a] : Math.max(p[8], p[9]); B[a] = Math.min(B[a], p[2 + a] - r, p[0] ? 9 : p[5 + a] - r); B[a + 3] = Math.max(B[a + 3], p[2 + a] + r, p[0] ? -9 : p[5 + a] + r); } for (let a = 0; a < 3; a++) { B[a] -= h * 2 + 0.012; B[a + 3] += h * 2 + 0.012; } }
    if (sim) { B = [...B]; const m = Math.ceil((B[3] - B[0]) / h); B[0] = -m * h / 2; B[3] = m * h / 2 - 1e-6; }
    const f = (x, y, z) => { let r = 9; for (let i = 0; i < S; i += 12) { const d = dist(P, i, x, y, z); r = r > 8 ? d : smin(r, d, P[i + 10]); } return corte ? corte(r, x, y, z) : r; };
    const nx = Math.ceil((B[3] - B[0]) / h), ny = Math.ceil((B[4] - B[1]) / h), nz = Math.ceil((B[5] - B[2]) / h), X = nx + 1, Y = ny + 1, G = new Float32Array(X * Y * (nz + 1)).fill(1), id = (i, j, k) => i + X * (j + Y * k), Q = 4, lim = h * Q * 1.5 + 0.02;
    for (let k = 0; k <= nz; k += Q) for (let j = 0; j <= ny; j += Q) for (let i = 0; i <= (sim ? nx >> 1 : nx); i += Q) { const c = f(B[0] + (i + 1.5) * h, B[1] + (j + 1.5) * h, B[2] + (k + 1.5) * h), I = Math.min(i + Q, X), J = Math.min(j + Q, Y), K = Math.min(k + Q, nz + 1); if (c > lim) continue; const fora = c < -lim; for (let c2 = k; c2 < K; c2++) for (let b = j; b < J; b++) for (let a = i; a < I; a++) G[id(a, b, c2)] = fora ? -1 : f(B[0] + a * h, B[1] + b * h, B[2] + c2 * h); }
    if (sim) for (let k = 0; k <= nz; k++) for (let j = 0; j <= ny; j++) for (let i = (nx >> 1) + 1; i <= nx; i++) G[id(i, j, k)] = G[id(nx - i, j, k)];
    const V = new Int32Array(G.length).fill(-1), O = [], q = new Float32Array(8), I = [], MI = [];
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let m = 0; for (let c = 0; c < 8; c++) { q[c] = G[id(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; if (q[c] < 0) m |= 1 << c; } if (!m || m === 255) continue; let n = 0, x = 0, y = 0, z = 0; for (const [a, b] of E) if ((q[a] < 0) !== (q[b] < 0)) { const t = q[a] / (q[a] - q[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; } V[id(i, j, k)] = O.length / 3; MI.push(sim && i > nx - 1 - i ? V[id(nx - 1 - i, j, k)] : -1); O.push(B[0] + (i + x / n) * h, B[1] + (j + y / n) * h, B[2] + (k + z / n) * h); }
    const quad = (a, b, c, d, s) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; s ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c); };
    for (let k = 1; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) { const s = G[id(i, j, k)] < 0; if (s !== G[id(i + 1, j, k)] < 0) quad(V[id(i, j - 1, k - 1)], V[id(i, j, k - 1)], V[id(i, j, k)], V[id(i, j - 1, k)], s); if (s !== G[id(i, j + 1, k)] < 0) quad(V[id(i - 1, j, k - 1)], V[id(i - 1, j, k)], V[id(i, j, k)], V[id(i, j, k - 1)], s); if (s !== G[id(i, j, k + 1)] < 0) quad(V[id(i - 1, j - 1, k)], V[id(i, j - 1, k)], V[id(i, j, k)], V[id(i - 1, j, k)], s); }
    const n = O.length / 3, N = new Float32Array(n * 3), W = new Float32Array(n * 4), T = new Float32Array(n * 2), K = new Float32Array(n * 3), db = new Float32Array(16), ds = new Float32Array(n0), pt = new Int32Array(n0), e = Math.max(h * 0.12, 0.0012); let np = 0; const fp = (x, y, z) => { let r = 9; for (let j = 0; j < np; j++) { const i = pt[j], d = dist(P, i, x, y, z); r = r > 8 ? d : smin(r, d, P[i + 10]); } return corte ? corte(r, x, y, z) : r; };
    for (let i = 0; i < n; i++) {
      const mi = MI[i]; if (mi >= 0) { O[i * 3] = -O[mi * 3]; O[i * 3 + 1] = O[mi * 3 + 1]; O[i * 3 + 2] = O[mi * 3 + 2]; N[i * 3] = -N[mi * 3]; N[i * 3 + 1] = N[mi * 3 + 1]; N[i * 3 + 2] = N[mi * 3 + 2]; for (let a = 0; a < 3; a++) K[i * 3 + a] = K[mi * 3 + a]; T[i * 2] = tipo; T[i * 2 + 1] = T[mi * 2 + 1]; for (let a = 0; a < 2; a++) { const b = W[mi * 4 + a]; W[i * 4 + a] = b > 3 && (sim === 1 || b !== 12 && b !== 13) ? b ^ 1 : b; } W[i * 4 + 2] = W[mi * 4 + 2]; continue; }
      let x = O[i * 3], y = O[i * 3 + 1], z = O[i * 3 + 2], dm = 9; for (let u = 0; u < n0; u++) { ds[u] = dist(P, u * 12, x, y, z); if (ds[u] < dm) dm = ds[u]; } np = 0; for (let u = 0; u < n0; u++) if (ds[u] < dm + 0.1) pt[np++] = u * 12;
      const d1 = fp(x + e, y - e, z - e), d2 = fp(x - e, y - e, z + e), d3 = fp(x - e, y + e, z - e), d4 = fp(x + e, y + e, z + e); let a = d1 - d2 - d3 + d4, b = -d1 - d2 + d3 + d4, c = -d1 + d2 - d3 + d4; const l = Math.hypot(a, b, c) || 1; a /= l; b /= l; c /= l; const s = clamp((d1 + d2 + d3 + d4) / 4, -h, h); O[i * 3] = x -= a * s; O[i * 3 + 1] = y -= b * s; O[i * 3 + 2] = z -= c * s; N[i * 3] = a; N[i * 3 + 1] = b; N[i * 3 + 2] = c;
      db.fill(9); let m1 = 9, m2 = 9, c1 = 0, c2 = 0; for (let u = 0; u < S; u += 12) { const d = ds[u / 12], o = P[u + 1]; if (d < db[o]) db[o] = d; if (d < m1) { m2 = m1; c2 = c1; m1 = d; c1 = P[u + 11]; } else if (d < m2) { m2 = d; c2 = P[u + 11]; } }
      let o1 = 0, o2 = 0, v1 = 9, v2 = 9; for (let u = 0; u < 16; u++) if (db[u] < v1) { v2 = v1; o2 = o1; v1 = db[u]; o1 = u; } else if (db[u] < v2) { v2 = db[u]; o2 = u; } const w = v2 > 8 ? 1 : 0.5 + 0.5 * clamp((v2 - v1) / kw, 0, 1); W.set([o1, v2 > 8 ? o1 : o2, w, 0], i * 4);
      const u = 0.5 + 0.5 * clamp((m2 - m1) / 0.02, 0, 1), A = cores[c1] || cores[0], D = m2 > 8 ? A : cores[c2] || cores[0]; let cor = [A[0] * u + D[0] * (1 - u), A[1] * u + D[1] * (1 - u), A[2] * u + D[2] * (1 - u)]; if (pinta) cor = pinta(x, y, z, a, b, c, cor) || cor; K.set(cor, i * 3); T[i * 2] = tipo; T[i * 2 + 1] = clamp(f(x + a * ao, y + b * ao, z + c * ao) / ao, 0, 1) * 0.7 + 0.3;
    }
    return { p: new Float32Array(O), n: N, w: W, t: T, c: K, i: I };
  };
  // peças feitas de sólidos simples, presas a um osso. tipo 3 = cor própria, 4 = cor da camisa, 5 = cor da calça, 2 = cabelo
  const solido = (parts, osso, tipo = 3) => { const g = merge(parts.filter(Boolean)), n = g.attributes.position.count, W = new Float32Array(n * 4), T = new Float32Array(n * 2), P = g.attributes.position.array; for (let i = 0; i < n; i++) { W.set(typeof osso === 'function' ? osso(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]) : [osso, osso, 1, 0], i * 4); T[i * 2] = tipo; T[i * 2 + 1] = 1; } return { p: P, n: g.attributes.normal.array, w: W, t: T, c: g.attributes.col.array, i: [...Array(n).keys()] }; };
  const une = (...L) => { L = L.filter(Boolean); const n = L.reduce((a, g) => a + g.p.length / 3, 0), o = { p: new Float32Array(n * 3), n: new Float32Array(n * 3), w: new Float32Array(n * 4), t: new Float32Array(n * 2), c: new Float32Array(n * 3), i: [] }; let k = 0; for (const g of L) { o.p.set(g.p, k * 3); o.n.set(g.n, k * 3); o.w.set(g.w, k * 4); o.t.set(g.t, k * 2); o.c.set(g.c, k * 3); for (const v of g.i) o.i.push(v + k); k += g.p.length / 3; } return o; };
  const move = (g, fn) => { for (let i = 0; i < g.p.length; i += 3) { const a = fn(g.p[i], g.p[i + 1], g.p[i + 2], 1), b = fn(g.n[i], g.n[i + 1], g.n[i + 2], 0); g.p.set(a, i); g.n.set(b, i); } return g; };
  Object.assign(CORPO, { cap, ovo, par2, espelha, esculpe, solido, une, move, smin, smax });

  // ---------- esqueleto de gente em repouso: braços a 45 graus, olhando para +z ----------
  const R7 = Math.SQRT1_2, RE = CORPO.rest = { bacia: [0, 0.98, 0], peito: [0, 1.16, -0.01], cab: [0, 1.53, 0], queixo: [0, 1.662, 0.012], omb: [0.185, 1.45, -0.01], cot: [0.185 + 0.285 * R7, 1.45 - 0.285 * R7, -0.01], pul: [0.185 + 0.55 * R7, 1.45 - 0.55 * R7, -0.01], qua: [0.095, 0.94, 0], joe: [0.108, 0.51, 0.012], tor: [0.112, 0.085, -0.02] };
  const corpo = h => {
    const { omb: O, cot: C, pul: P, qua: Q, joe: J, tor: T } = RE, ar = (t, z = 0) => [O[0] + t * R7, O[1] - t * R7, O[2] + z];
    return esculpe([
      ovo(1, [0, 1.33, 0.002], [0.158, 0.185, 0.112], 0.05), ovo(0, [0, 1.09, 0.004], [0.138, 0.17, 0.098], 0.07), ovo(0, [0, 0.965, -0.004], [0.163, 0.11, 0.112], 0.06), cap(1, [0, 1.46, -0.018], [0, 1.6, -0.004], 0.064, 0.054, 0.07),
      ...par2(cap(1, [0.03, 1.462, -0.018], [0.15, 1.446, -0.012], 0.058, 0.06, 0.05), ovo(1, [0.07, 1.36, 0.075], [0.078, 0.062, 0.042], 0.05), ovo(1, [0.08, 1.36, -0.075], [0.07, 0.09, 0.035], 0.05), ovo(0, [0.07, 0.93, -0.07], [0.082, 0.09, 0.066], 0.05),
        cap(4, ar(0.01), ar(0.09), 0.061, 0.05, 0.04), cap(4, ar(0.05), C, 0.048, 0.038, 0.04), cap(6, C, ar(0.4), 0.04, 0.0365, 0.03), cap(6, ar(0.36), P, 0.037, 0.027, 0.03),
        cap(10, [0.092, 0.92, 0.004], J, 0.083, 0.054, 0.05), cap(10, [0.1, 0.8, 0.018], [0.105, 0.62, 0.022], 0.067, 0.051, 0.04), cap(12, J, T, 0.056, 0.041, 0.04), cap(12, [0.112, 0.4, -0.022], [0.112, 0.27, -0.022], 0.05, 0.042, 0.05), ovo(12, [0.108, 0.505, 0.032], [0.042, 0.052, 0.036], 0.03),
        cap(14, [0.112, 0.055, -0.052], [0.118, 0.045, 0.1], 0.047, 0.043, 0.04), cap(14, [0.113, 0.1, -0.022], [0.117, 0.055, 0.06], 0.042, 0.036, 0.04), cap(14, [0.12, 0.034, 0.1], [0.123, 0.03, 0.148], 0.036, 0.03, 0.03)),
    ], h, { kw: 0.075, sim: 1, corte: (d, x, y, z) => { d = smax(d, 0.004 - y, 0.012); return d + (y < 1.5 && y > 1.3 && z < 0 ? 0.008 * Math.exp(-x * x * 900) : 0); } });
  };
  // mão com dedos em garra, feita de pé e girada para a ponta do braço
  const mao = h => {
    const F = [[0.034, 0.0095, 0.98], [0.012, 0.0105, 1.08], [-0.011, 0.0102, 1.02], [-0.032, 0.0088, 0.84]], L = [ovo(8, [0, -0.045, 0.004], [0.019, 0.052, 0.043], 0.02), cap(8, [0, 0.03, 0], [0, -0.03, 0.002], 0.028, 0.026, 0.02)];
    for (const [z, r, l] of F) { const a = [-0.002, -0.082, z], b = [-0.012, -0.082 - 0.036 * l, z * 1.12], c = [-0.032, -0.082 - 0.062 * l, z * 1.16], d = [-0.05, -0.082 - 0.07 * l, z * 1.16]; L.push(cap(8, [0, -0.04, z * 0.7], a, 0.012, r * 1.12, 0.012), cap(8, a, b, r * 1.08, r, 0.006), cap(8, b, c, r * 1.05, r * 0.92, 0.005), cap(8, c, d, r * 0.92, r * 0.6, 0.005, 1)); }
    L.push(cap(8, [0, -0.018, 0.026], [-0.016, -0.052, 0.058], 0.0165, 0.0125, 0.016), cap(8, [-0.016, -0.052, 0.058], [-0.032, -0.082, 0.062], 0.0125, 0.0085, 0.006, 1));
    const g = esculpe(L, h, { tipo: 1, cores: [[1, 0.94, 0.92], [0.62, 0.5, 0.46]], ao: 0.02 }), Pp = RE.pul, vira = (x, y, z, t) => { x = -x; const a = [x * R7 - y * R7, x * R7 + y * R7, z]; return t ? [a[0] + Pp[0], a[1] + Pp[1], a[2] + Pp[2]] : a; };
    // o dorso olha para fora; os dedos dobram para dentro
    const e = move({ p: g.p.slice(), n: g.n.slice() }, (x, y, z, t) => { const a = [x * R7 - y * R7, x * R7 + y * R7, z]; return t ? [a[0] + Pp[0], a[1] + Pp[1], a[2] + Pp[2]] : a; }); const E1 = { ...g, p: e.p, n: e.n }, D = { ...g, p: e.p.slice(), n: e.n.slice(), w: g.w.slice(), i: [] }; for (let i = 0; i < D.p.length; i += 3) { D.p[i] *= -1; D.n[i] *= -1; } for (let i = 0; i < D.w.length; i += 4) D.w[i] = D.w[i + 1] = 9; for (let i = 0; i < g.i.length; i += 3) D.i.push(g.i[i], g.i[i + 2], g.i[i + 1]); return une(E1, D);
  };
  // cabeça: caveira por baixo da pele. v = 1 gente viva, 0 zumbi
  const cabeca = (h, v) => {
    const M = 1.664, prims = [ovo(2, [0, 1.752, -0.01], [0.077, 0.094, 0.097], 0.03), ovo(2, [0, 1.71, 0.034], [0.062, 0.075, 0.06], 0.04), cap(2, [-0.036, 1.752, 0.077], [0.036, 1.752, 0.077], v ? 0.015 : 0.0235, undefined, 0.022), cap(2, [0, 1.742, 0.086], [0, 1.702, v ? 0.112 : 0.1], 0.008, v ? 0.0135 : 0.011, 0.014), cap(2, [0, 1.52, -0.018], [0, 1.65, -0.026], 0.056, 0.053, 0.04), cap(2, [-0.02, 1.684, 0.084], [0.02, 1.684, 0.084], 0.014, undefined, 0.018),
      cap(3, [-0.018, 1.622, 0.076], [0.018, 1.622, 0.076], 0.02, undefined, 0.022), ovo(3, [0, 1.642, 0.045], [0.048, 0.026, 0.046], 0.02), ...par2(ovo(2, [0.05, 1.708, 0.056], [0.021, 0.018, 0.026], 0.025), cap(3, [0.062, 1.678, 0.004], [0.026, 1.624, 0.066], 0.016, 0.017, 0.022), ovo(2, [0.081, 1.712, -0.012], [0.009, 0.031, 0.02], 0.008), v ? cap(2, [0.012, 1.699, 0.102], [0.014, 1.699, 0.1], 0.0085, undefined, 0.008) : ovo(2, [0.03, 1.7, 0.08], [0.01, 0.01, 0.01], 0.02))];
    const corte = (d, x, y, z) => { const a = Math.abs(x); d = smax(d, (v ? 0.0185 : 0.0245) - Math.hypot((a - 0.0325) * 0.95, (y - 1.728) * (v ? 1.95 : 1.08), z - 0.098), 0.012); if (!v) { d = smax(d, 0.02 - Math.hypot(a - 0.064, (y - 1.668) * 0.8, (z - 0.05)), 0.016); d = smax(d, 0.011 - Math.hypot(a - 0.006, (y - 1.703) * 0.8, z - 0.108), 0.006); d = smax(d, 0.017 - Math.hypot(Math.max(Math.abs(y - 1.75) - 0.02, 0), z - 0.03, a - 0.092), 0.014); }
      const c = Math.hypot(Math.max(a - (v ? 0.012 : 0.016), 0), (y - M) * (v ? 7 : 1.7), (z - 0.094) * 0.62); return smax(d, (v ? 0.0105 : 0.0165) - c, 0.004); };
    const pinta = (x, y, z, nx, ny, nz) => {
      const a = Math.abs(x), olho = Math.hypot(a - 0.0325, (y - 1.728) * 1.1, z - 0.092), bo = Math.hypot(Math.max(a - 0.016, 0), (y - M) * 1.6, Math.max(0.088 - z, 0)), t = (k0, k1, q) => clamp((k1 - q) / (k1 - k0), 0, 1); let c = [1, 0.97, 0.95]; const mix = (d, k) => { c = c.map((q, i) => q + (d[i] - q) * k); };
      if (v) { mix([1.02, 0.86, 0.8], t(0.0, 0.03, Math.hypot(a - 0.045, y - 1.695, z - 0.07)) * 0.6); mix([0.62, 0.5, 0.48], t(0.016, 0.026, olho) * 0.45); mix([0.8, 0.5, 0.46], t(0.006, 0.014, Math.hypot(Math.max(a - 0.014, 0), (y - M) * 1.25, Math.max(0.088 - z, 0)))); if (Math.abs(y - M) < 0.0022 && bo < 0.012) c = [0.34, 0.16, 0.14]; if (y > 1.744 && y < 1.76 && a > 0.012 && a < 0.055 && z > 0.05) mix([0.28, 0.22, 0.2], t(0.0045, 0.0085, Math.abs(y - 1.752 - 0.004 * Math.sin((a - 0.012) * 60)))); return c; }
      mix([0.5, 0.36, 0.38], t(0.018, 0.034, olho) * 0.95); mix([0.5, 0.2, 0.19], t(0.006, 0.026, bo)); if (z > 0.02 && bo < 0.0075 || z < 0.082 && bo < 0.02 && ny * (y > M ? -1 : 1) > 0.3 && z > 0.02) c = [0.2, 0.035, 0.04]; mix([0.42, 0.1, 0.1], t(0.009, 0.015, Math.hypot(a - 0.006, y - 1.703, z - 0.1))); return c;
    };
    const g = esculpe(prims, h, { corte, pinta, tipo: 1, kw: 0.012, ao: 0.03, sim: 1, B: [-0.105, 1.5, -0.125, 0.105, 1.86, 0.135] });
    for (let i = 0; i < g.w.length; i += 4) { const x = g.p[i / 4 * 3], y = g.p[i / 4 * 3 + 1], z = g.p[i / 4 * 3 + 2], k = clamp((z + 0.012) / 0.045, 0, 1) * (1 - clamp((y - (M - 0.006)) / 0.012, 0, 1)) * (y > 1.585 ? 1 : clamp((y - 1.55) / 0.035, 0, 1)), nec = clamp((1.6 - y) / 0.09, 0, 1); if (nec > 0 && k < 0.02) g.w.set([2, 1, 1 - nec * 0.75, 0], i); else g.w.set([2, 3, 1 - k, 0], i); }
    const D = [], q = (y, r, n, bo, W, H, c) => { for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) / n * 1.75; D.push(solido([part(new THREE.ConeGeometry(W * (1 + (i * 7 % 3) * 0.12), H * (0.8 + (i * 5 % 4) * 0.13), 5), c[i % c.length], { p: [Math.sin(a) * r, y, 0.054 + Math.cos(a) * r * 0.98], r: [bo === 2 ? 3.14 : 0, a, 0], s: [1, 1, 0.55] })], bo)); } }, od = ['#d9cba0', '#c9b57e', '#e3d9b6', '#a98d55']; if (!v) { q(1.671, 0.037, 8, 2, 0.0062, 0.021, od); q(1.652, 0.034, 7, 3, 0.0058, 0.018, od); } 
    const det = h < 0.012 ? [14, 10] : [8, 6]; for (const s of [1, -1]) { const x = s * 0.0325, z = v ? 0.0745 : 0.0695; D.push(solido([part(Sph(0.0165, ...det), v ? '#efeae2' : '#a59c76', { p: [x, 1.728, z] }), part(Sph(v ? 0.0092 : 0.0074, 9, 7), v ? '#3a2214' : '#4c3a26', { p: [x, 1.728, z + 0.0112], s: [1, 1, 0.8] }), v ? part(Sph(0.0042, 7, 5), '#050303', { p: [x, 1.728, z + 0.0162], s: [1, 1, 0.4] }) : glowPart(Sph(0.0027, 7, 5), GLOW(1.5, 0.36, 0.1), { p: [x, 1.728, z + 0.0168], s: [1, 1, 0.5] })], 2)); } return une(g, ...D);
  };
  // cabelo: casca em volta da cabeça com mechas
  const cabelo = (k, h) => {
    const n = (x, y, z) => Math.sin(x * 95 + y * 20) * Math.sin(z * 88 - y * 17) * 0.5 + Math.sin(x * 210 + z * 190) * 0.25, frente = (x, y, z, f, a) => smax(-9, Math.min(z - f, a - y), 0.03), base = ovo(2, [0, 1.758, -0.016], [0.088, 0.104, 0.106], 0.02);
    if (k === 'curto') return esculpe([base], h, { tipo: 2, corte: (d, x, y, z) => smax(d + n(x, y, z) * 0.006, Math.max(1.71 - y + Math.max(z, -0.05) * 0.5 - Math.abs(x) * 0.1, z - 0.062 - (y - 1.79) * 0.5), 0.008) });
    if (k === 'ralo') return esculpe([base], h, { tipo: 2, corte: (d, x, y, z) => smax(smax(d + 0.004 + n(x, y, z) * 0.012, 1.70 - y + z * 0.4, 0.008), Math.min(z + 0.0, 0.075 - Math.hypot(x, z + 0.02)) * (y > 1.79 ? 1 : 0) + (n(x * 0.7, y, z * 0.7) - 0.25) * 0.02, 0.01) });
    if (k === 'black') return esculpe([ovo(2, [0, 1.79, -0.03], [0.128, 0.122, 0.125], 0.02)], h * 1.4, { tipo: 2, corte: (d, x, y, z) => smax(d + n(x * 1.3, y * 5, z) * 0.014, Math.max(1.70 - y, z - 0.052 - (y - 1.79) * 0.65), 0.012) });
    if (k === 'coque') return esculpe([base, ovo(2, [0, 1.83, -0.1], [0.046, 0.044, 0.044], 0.012)], h, { tipo: 2, corte: (d, x, y, z) => smax(d + n(x, y * 0.4, z) * 0.004, Math.max(1.70 - y + z * 0.5, z - 0.066 - (y - 1.79) * 0.4), 0.008) });
    const c = k === 'grito' ? 1.12 : 1.36, g = esculpe([base, ...par2(cap(2, [0.07, 1.74, -0.03], [0.095, 1.5, -0.035], 0.034, 0.036, 0.03), cap(2, [0.09, 1.52, -0.04], [0.085 + (k === 'grito' ? 0.02 : 0), c, k === 'grito' ? 0.06 : -0.04], 0.034, 0.016, 0.02)), cap(2, [0, 1.75, -0.08], [0, c + 0.02, -0.105], 0.055, 0.03, 0.04)], h, { tipo: 2, corte: (d, x, y, z) => smax(d + (Math.sin(x * 160 + z * 70) * Math.sin(z * 150 + y * 9) * 0.5 + Math.sin(x * 330 + y * 14) * 0.3) * 0.011, Math.min(z - 0.05 - (y - 1.78) * 0.5, 0.055 + (1.76 - y) * 0.12 - Math.abs(x)) * (z > -0.05 ? 1 : 0) - (z > -0.05 ? 0 : 1), 0.01) });
    for (let i = 0; i < g.w.length; i += 4) { const y = g.p[i / 4 * 3 + 1], w = clamp((1.56 - y) / 0.14, 0, 1); g.w.set([2, 1, 1 - w * 0.8, 0], i); } return g;
  };
  // saia: pano que segue as coxas
  const saia = (y0, y1, r0, r1, tipo = 4, n = 40) => { const m = 12, P = [], I = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const t = j / m, a = i / n * 6.28319, dob = 1 + Math.sin(a * 9 + Math.sin(a * 2) * 1.5) * 0.07 * t * t, r = lerp(r0, r1, t ** 0.8) * dob; P.push(Math.sin(a) * r, lerp(y0, y1, t) + (t > 0.95 ? Math.sin(a * 13) * 0.012 : 0), Math.cos(a) * r * lerp(0.72, 0.86, t)); if (i && j) { const q = j * (n + 1) + i, p = q - n - 1; I.push(p - 1, q, p, p - 1, q - 1, q); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const c = P.length / 3, w = new Float32Array(c * 4), t = new Float32Array(c * 2), K = new Float32Array(c * 3).fill(1); for (let i = 0; i < c; i++) { const x = P[i * 3], y = P[i * 3 + 1], k = clamp((0.93 - y) / 0.2, 0, 1); w.set([x > 0 ? 10 : 11, 0, k * (0.5 + 0.35 * clamp(Math.abs(x) / 0.1, 0, 1)), 0], i * 4); t.set([tipo, lerp(1, 0.75, k)], i * 2); } return { p: new Float32Array(P), n: g.attributes.normal.array, w, t, c: K, i: I }; };
  const torno = (L, n = 24) => new THREE.LatheGeometry(L.map(v => new THREE.Vector2(...v)), n);

  // ---------- peças ----------
  const VM = '#a8201b', BR = '#e6e2d8', OU = '#c9a23a', PT = '#17130f', ST = '#454d55', DK = '#1d2126', OSSO = '#d8cba2', CARNE = '#6a1614';
  const y0 = 1.835;
  const PECA = {
    curto: h => cabelo('curto', h), ralo: h => cabelo('ralo', h), black: h => cabelo('black', h), coque: h => cabelo('coque', h), longo: h => cabelo('longo', h), grito: h => cabelo('grito', h),
    bone: () => solido([part(torno([[0.097, 0], [0.098, 0.03], [0.09, 0.066], [0.066, 0.094], [0.03, 0.107], [0, 0.109]]), '#ffffff', { p: [0, 1.773, -0.012], r: [-0.06, 0, 0], s: [0.92, 1, 1.09] }), part(Sph(0.085, 18, 8), '#dddddd', { p: [0, 1.772, 0.108], r: [0.16, 0, 0], s: [0.86, 0.1, 0.92] }), part(Sph(0.01, 8, 6), '#dddddd', { p: [0, 1.885, -0.015] })], 2, 8),
    palha: () => solido([part(torno([[0, 0.12], [0.06, 0.118], [0.088, 0.095], [0.098, 0.01], [0.13, -0.004], [0.2, -0.012], [0.228, 0.006], [0.2, -0.016], [0.1, -0.006]], 30), '#b8934e', { p: [0, 1.79, -0.008], r: [-0.08, 0, 0.05] }), part(torno([[0.1, 0], [0.1, 0.028]], 26), '#5a2a1c', { p: [0, 1.797, -0.008], r: [-0.08, 0, 0.05] })], 2),
    obra: () => solido([part(torno([[0.128, -0.004], [0.106, 0.002], [0.103, 0.03], [0.09, 0.075], [0.055, 0.106], [0, 0.116]], 26), '#d9a019', { p: [0, 1.782, -0.006], r: [-0.05, 0, 0], s: [0.93, 1, 1.12] }), part(Box(0.022, 0.018, 0.19), '#c08a12', { p: [0, 1.893, -0.01], r: [-0.05, 0, 0] })], 2),
    capacete: () => solido([part(torno([[0.1, -0.075], [0.118, -0.05], [0.122, 0.0], [0.11, 0.06], [0.07, 0.105], [0, 0.12]], 26), ST, { p: [0, 1.772, -0.016], s: [0.92, 1, 1.02] }), part(new THREE.CylinderGeometry(0.128, 0.12, 0.13, 22, 1, true, -1.05, 2.1), '#28343c', { p: [0, 1.715, 0.0], s: [0.94, 1, 1.08] }), part(new THREE.CylinderGeometry(0.131, 0.131, 0.018, 22, 1, true, -1.12, 2.24), DK, { p: [0, 1.782, 0.0], s: [0.94, 1, 1.08] }), part(Box(0.02, 0.09, 0.05), DK, { p: [0.104, 1.68, 0.01] }), part(Box(0.02, 0.09, 0.05), DK, { p: [-0.104, 1.68, 0.01] })], 2),
    quepe: () => solido([part(torno([[0.096, 0], [0.098, 0.035], [0.132, 0.066], [0.128, 0.082], [0, 0.09]], 28), '#3c4a2c', { p: [0, 1.79, -0.006], r: [-0.1, 0, 0], s: [0.94, 1, 1.08] }), part(torno([[0.0985, 0.0], [0.1, 0.03]], 28), PT, { p: [0, 1.79, -0.006], r: [-0.1, 0, 0], s: [0.945, 1, 1.085] }), part(Sph(0.08, 18, 8), PT, { p: [0, 1.79, 0.095], r: [0.32, 0, 0], s: [0.95, 0.08, 0.8] }), part(Sph(0.02, 12, 9), OU, { p: [0, 1.838, 0.118], s: [1, 1.2, 0.5] }), ...[1, -1].map(s => part(Box(0.045, 0.012, 0.008), OU, { p: [s * 0.03, 1.834, 0.118], r: [0, 0, s * 0.35] }))], 2),
    gorro: () => solido([part(torno([[0.094, 0], [0.108, 0.004], [0.112, 0.02], [0.106, 0.036], [0.092, 0.04]], 26), BR, { p: [0, 1.79, -0.008], r: [-0.08, 0, 0], s: [0.96, 1, 1.08] }), ...[0, 1, 2, 3, 4, 5].map(i => { const t = i / 6; return part(Sph(0.092 * (1 - t * 0.72), 16, 10), VM, { p: [t * t * 0.13, 1.845 + t * 0.115 - t * t * 0.03, -0.012 - t * 0.09], s: [1, 0.72, 1.05] }); }), part(Sph(0.034, 12, 9), BR, { p: [0.15, 1.915, -0.115] })], 2),
    barba: h => esculpe([ovo(3, [0, 1.60, 0.066], [0.068, 0.062, 0.048], 0.02), cap(3, [0, 1.58, 0.07], [0, 1.45, 0.085], 0.052, 0.018, 0.03), ...par2(cap(2, [0.074, 1.71, 0.02], [0.056, 1.63, 0.056], 0.018, 0.026, 0.02), cap(2, [0.012, 1.682, 0.112], [0.052, 1.668, 0.09], 0.013, 0.007, 0.01))], h, { tipo: 3, cores: [[0.86, 0.84, 0.79]], pinta: (x, y, z) => { const s = 0.72 + 0.28 * Math.sin(x * 230 + Math.sin(y * 60) * 2); return Math.hypot(x, (y - 1.655) * 1.8, z - 0.115) < 0.024 ? [0.24, 0.03, 0.03] : [0.82 * s, 0.79 * s, 0.72 * s]; }, corte: (d, x, y, z) => smax(d + Math.sin(x * 190 + Math.sin(y * 60) * 2) * 0.005, 0.017 - Math.hypot(x * 0.75, y - 1.66, (z - 0.115) * 0.5), 0.006) }),
    orelhas: () => solido([1, -1].map(s => part(new THREE.ConeGeometry(0.032, 0.17, 7), '#8f9c66', { p: [s * 0.135, 1.75, -0.02], r: [0, 0, -s * 1.2], s: [1, 1, 0.4] })), 2),
    noel: h => une(solido([part(torno([[0.1, 0.0], [0.17, -0.02], [0.186, -0.05], [0.16, -0.075]], 26), BR, { p: [0, 1.515, 0], s: [1, 1, 0.82] }), part(torno([[0.105, 0.03], [0.14, 0], [0.105, -0.03]], 20), BR, { p: [0, 0, 0] }) && null, ...[0, 1, 2, 3, 4, 5].map(i => part(Box(0.06, 0.062, 0.03), BR, { p: [0, 1.13 + i * 0.058, 0.118 + (i > 1 ? 0.008 : 0)] }))], 1, 9), solido([part(torno([[0.168, -0.035], [0.18, -0.03], [0.18, 0.03], [0.168, 0.035]], 30), PT, { p: [0, 1.055, 0.004], s: [1, 1, 0.78] }), part(Box(0.09, 0.08, 0.02), OU, { p: [0, 1.055, 0.148] }), part(Box(0.05, 0.04, 0.02), PT, { p: [0, 1.055, 0.152] })], 0, 9), solido([part(torno([[0.17, 0.02], [0.19, 0], [0.19, -0.05], [0.17, -0.07]], 30), BR, { p: [0, 0.9, 0], s: [1, 1, 0.82] })], 0, 9), esculpe([ovo(1, [0.04, 1.3, -0.26], [0.17, 0.22, 0.13], 0.03), cap(1, [0.05, 1.5, -0.22], [0.1, 1.6, -0.15], 0.05, 0.02, 0.04)], h * 1.4, { tipo: 3, cores: [[0.3, 0.2, 0.12]] })),
    colete: h => une(esculpe([ovo(1, [0, 1.32, 0.02], [0.178, 0.155, 0.128], 0.03), ovo(1, [0, 1.17, 0.02], [0.165, 0.12, 0.122], 0.05), ...par2(cap(1, [0.1, 1.42, 0.02], [0.105, 1.5, -0.015], 0.032, 0.03, 0.03))], h, { tipo: 3, cores: [[0.115, 0.13, 0.145]], corte: (d, x, y, z) => smax(d, 1.055 - y, 0.01) }), solido([part(Box(0.24, 0.05, 0.02), '#2c333a', { p: [0, 1.36, 0.147] }), ...[-0.085, 0, 0.085].map(x => part(Box(0.066, 0.085, 0.036), '#23292f', { p: [x, 1.2, 0.147] })), ...[-0.085, 0, 0.085].map(x => part(Box(0.07, 0.022, 0.04), '#343c44', { p: [x, 1.236, 0.149] })), part(Box(0.24, 0.24, 0.03), '#23292f', { p: [0, 1.3, -0.125] })], 1), ...[1, -1].map(s => solido([part(Sph(0.085, 14, 10), ST, { p: [s * 0.215, 1.44, -0.01], s: [0.95, 0.8, 1], r: [0, 0, s * 0.75] })], s > 0 ? 4 : 5)), ...[1, -1].map(s => solido([part(Sph(0.06, 12, 9), ST, { p: [s * 0.108, 0.52, 0.042], s: [0.9, 1.25, 0.7] })], s > 0 ? 12 : 13))),
    farda: () => une(solido([...[0, 1, 2, 3].map(i => part(Box(0.022, 0.032, 0.008), ['#c9a23a', '#a03024', '#cfc8a8', '#3a6a9a'][i], { p: [0.045 + i * 0.026, 1.4, 0.128 - i * 0.004] })), ...[0, 1, 2].map(i => part(Sph(0.012, 9, 7), OU, { p: [0.06 + i * 0.028, 1.365, 0.128 - i * 0.004] })), part(Box(0.055, 0.3, 0.012), '#5a3a20', { p: [-0.03, 1.33, 0.128], r: [-0.05, 0, 0.62] }), ...[1, -1].flatMap(s => [part(Box(0.105, 0.018, 0.075), OU, { p: [s * 0.15, 1.517, -0.012], r: [0, 0, -s * 0.18] }), ...[-1, 0, 1].map(i => part(Cyl(0.007, 0.004, 0.05, 6), OU, { p: [s * 0.21, 1.482, -0.012 + i * 0.025] }))])], 1), solido([part(torno([[0.166, -0.022], [0.176, -0.02], [0.176, 0.02], [0.166, 0.022]], 28), '#3d2614', { p: [0, 1.03, 0.004], s: [1, 1, 0.74] }), part(Box(0.045, 0.04, 0.015), OU, { p: [0, 1.03, 0.135] })], 0)),
    sacos: () => { const v = GLOW(1.25, 1.8, 0.3), s = (b, x, y, z, r) => solido([part(Sph(r, 14, 10), '#7f9a3e', { p: [x, y, z] }), ...[[0.5, 0.4], [-0.45, 0.2], [0.1, -0.5]].map(([a, c]) => glowPart(Sph(r * 0.2, 8, 6), v, { p: [x + r * a, y + r * c, z + Math.sign(z) * r * 0.78] }))], b); return une(s(3, 0, 1.6, 0.075, 0.062), s(2, 0.052, 1.575, 0.03, 0.045), s(2, -0.054, 1.585, 0.025, 0.04), s(1, 0.08, 1.4, 0.112, 0.055), s(1, -0.09, 1.3, 0.105, 0.045), s(1, 0.05, 1.44, -0.115, 0.085), s(1, -0.08, 1.33, -0.12, 0.07), s(1, 0.07, 1.25, -0.11, 0.05)); },
    pustulas: () => une(...[[1, 0.13, 1.3, 0.16], [0, -0.15, 1.13, 0.2], [0, 0.03, 0.99, 0.255], [1, -0.17, 1.33, 0.1], [0, 0.19, 1.07, 0.17], [0, 0.06, 1.2, 0.235], [1, 0.1, 1.38, -0.14], [1, -0.1, 1.3, -0.17]].map(([b, x, y, z], i) => solido([part(Sph(0.045 + i % 3 * 0.01, 12, 9), '#9a5a44', { p: [x, y, z] }), glowPart(Sph(0.024 + i % 3 * 0.006, 9, 7), GLOW(2.2, 0.75, 0.16), { p: [x * 1.13, y, z * 1.13] })], b))),
    // costelas à mostra num rasgo do lado
    costela: h => { const g = esculpe([ovo(1, [0.088, 1.262, 0.078], [0.076, 0.088, 0.035], 0.02)], h, { tipo: 3, cores: [[0.2, 0.03, 0.03]], corte: (d, x, y, z) => { const a = Math.hypot((x - 0.088) / 0.07, (y - 1.262) / 0.085); return Math.max(d + 0.006 * Math.sin(x * 90 + y * 70), a - 1.0 - 0.12 * Math.sin(Math.atan2(y - 1.262, x - 0.088) * 7)); }, pinta: (x, y) => { const a = Math.hypot((x - 0.088) / 0.07, (y - 1.262) / 0.085); return a > 0.82 ? [0.36, 0.09, 0.08] : [0.13, 0.015, 0.02]; } }); return une(g, solido([0, 1, 2, 3].map(i => part(new THREE.TorusGeometry(0.078, 0.0078, 6, 12, 1.5), OSSO, { p: [0.052, 1.318 - i * 0.034, 0.036], r: [1.45, 0, -0.1], s: [1.05, 1, 1] })), 1)); },
    lenco: () => solido([part(torno([[0.06, 0.02], [0.082, 0], [0.09, -0.03], [0.07, -0.04]], 18), '#ffffff', { p: [0, 1.53, 0], s: [1, 1, 0.9] })], 1, 4),
    mochila: () => solido([part(Sph(0.16, 18, 14), '#4a4030', { p: [0, 1.3, -0.17], s: [0.95, 1.2, 0.6] }), part(Sph(0.1, 14, 10), '#3d3527', { p: [0, 1.22, -0.25], s: [1, 0.8, 0.5] }), part(Cyl(0.05, 0.05, 0.32, 14), '#7d7258', { p: [0, 1.5, -0.16], r: [0, 0, 1.5708] }), ...[1, -1].map(s => part(new THREE.TorusGeometry(0.13, 0.014, 6, 16, 3.4), '#33291b', { p: [s * 0.1, 1.36, -0.02], r: [0, 1.5708, 0.1], s: [1, 1.05, 1] }))], 1),
    fones: () => solido([part(new THREE.TorusGeometry(0.1, 0.009, 7, 20, 3.1416), DK, { p: [0, 1.75, -0.01] }), ...[1, -1].map(s => part(Cyl(0.032, 0.032, 0.03, 14), DK, { p: [s * 0.096, 1.715, -0.01], r: [0, 0, 1.5708] })), log([0.095, 1.69, 0.02], [0.03, 1.655, 0.12], 0.0045, DK), part(Sph(0.009, 8, 6), DK, { p: [0.028, 1.655, 0.122] })], 2),
    oculos: () => solido([1, -1].flatMap(s => [part(new THREE.TorusGeometry(0.0215, 0.0028, 6, 18), OU, { p: [s * 0.0335, 1.727, 0.104] }), log([s * 0.055, 1.729, 0.1], [s * 0.084, 1.725, -0.01], 0.0022, OU)]).concat(log([-0.012, 1.73, 0.106], [0.012, 1.73, 0.106], 0.0024, OU)), 2),
    bigode: h => esculpe(par2(cap(2, [0.004, 1.684, 0.103], [0.034, 1.676, 0.088], 0.0085, 0.004, 0.006)), Math.min(h, 0.006), { tipo: 2 }),
    jaleco: () => saia(1.0, 0.56, 0.172, 0.215, 4),
    saia: () => saia(1.05, 0.5, 0.155, 0.255, 4), saiote: () => saia(1.0, 0.7, 0.17, 0.24, 5),
    // toco de membro: carne e osso
    cotoB: () => coto(4, RE.cot, [R7, -R7, 0], 0.05), cotoD: () => coto(5, [-RE.cot[0], RE.cot[1], RE.cot[2]], [-R7, -R7, 0], 0.05), cotoP: () => coto(10, RE.joe, [0, -1, 0], 0.064), cotoQ: () => coto(11, [-RE.joe[0], RE.joe[1], RE.joe[2]], [0, -1, 0], 0.064), cotoC: () => coto(1, [0, 1.53, -0.01], [0, 1, 0.05], 0.056),
  };
  const coto = (b, p, d, r) => { const D = V3(...d).normalize(), q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), D)), at = k => [p[0] + D.x * k, p[1] + D.y * k, p[2] + D.z * k], L = [part(Sph(r, 12, 8), CARNE, { p: at(-0.01), r: [q.x, q.y, q.z], s: [1.02, 0.55, 1.02] }), part(Cyl(r * 0.26, r * 0.34, 0.07, 7), OSSO, { p: at(0.03), r: [q.x, q.y, q.z] })]; for (let i = 0; i < 6; i++) { const a = i * 1.047; L.push(part(new THREE.ConeGeometry(r * 0.26, 0.035 + i % 3 * 0.014, 5), i % 2 ? '#4c0d0d' : '#7c211c', { p: V3(Math.cos(a) * r * 0.72, 0.018, Math.sin(a) * r * 0.72).applyEuler(q).add(V3(...p)).toArray(), r: [q.x, q.y, q.z] })); } return solido(L, b); };

  // ---------- material: o do jogo, com esqueleto e pintura por linha ----------
  const LE = `uniform sampler2D uOs; float zDi(vec2 p,vec2 a,vec2 b){vec2 d=b-a,q=p-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
  // 0 pele, 1 camisa, 2 calça, 3 calçado
  float zona(vec3 p,vec4 C,vec4 D,vec4 S,vec4 F,float sd){
    float s=abs(p.x),br=(s-.2-(1.4-p.y)*.35)*step(.95,p.y),la=((s-.185)+(1.45-p.y))*.7071/.55,ll=(.94-p.y)/.855,tr=F.w>.5?0.:1.,ra=(noise(p.xz*31.+p.y*9.+sd)-.5)*tr;
    float o=ll<F.z+ra*.05&&p.y<1.06?2.:0.;
    if(S.w>.5&&p.y<(S.w>2.5?.25:.092)){ o=3.; if(S.w<1.5){float q=min(zDi(vec2(s,p.z),vec2(.12,.11),vec2(.085,.03)),zDi(vec2(s,p.z),vec2(.12,.11),vec2(.155,.03))); o=p.y<.02||q<.011&&p.y>.045?3.:0.;} }
    else if(p.y>D.w&&C.w>-.5&&abs(p.y)<1.6){ if(br>0.)o=la<C.w+ra*.07&&C.w>.02?1.:0.; else { float g=length(vec2(p.x*1.05,(p.y-1.535)*(p.z>0.?.8:1.25))),v=C.w<.02?length(vec2(max(.185-s,0.)*1.25,(p.y-1.46)*.8)):9.; o=g<.088||v<.105?0.:1.; } }
    return o; }`;
  const VS = `attribute vec4 osso; attribute vec2 tipo; attribute float linha; varying float zTi,zAo,zLi; ${LE}
  vec3 zP,zN,zR; vec4 zp(float k){return texture2D(uOs,vec2((k+.5)/${TW}.,(linha+.5)/${TH}.));}
  void ossos(){
    vec3 p=position,m=normal; zTi=tipo.x; zAo=tipo.y; zLi=linha; zR=p;
    if(tipo.x<.5||tipo.x>3.5&&tipo.x<5.5||tipo.x>8.5){ vec4 G=zp(54.); float s=abs(p.x),mid=step(s,.24); float e=0.;
      float ba=exp(-pow((p.y-1.1)/.17,2.))*mid,bx=G.x*ba*(.03+.07*smoothstep(-.08,.1,p.z)); p.xz+=normalize(m.xz+vec2(0.,1e-4))*bx*(1.-.75*abs(m.y)); m=normalize(m-vec3(0.,-2.*(p.y-1.1)/.0289*bx,0.)); e+=G.x*.013*(p.y>.12?1.:0.); e+=G.y*(.007+.013*exp(-pow((p.y-1.4)/.13,2.))+.009*mid*smoothstep(0.,.1,p.z)*exp(-pow((p.y-1.36)/.07,2.)))*step(.12,p.y);
      e+=G.z*(-.024*exp(-pow((p.y-1.13)/.07,2.))*mid+.014*exp(-pow((p.y-.93)/.09,2.))*mid+.05*exp(-(pow((s-.068)/.05,2.)+pow((p.y-1.335)/.055,2.)))*smoothstep(.02,.09,p.z));
      if(tipo.x<.5){ float z=zona(p,zp(50.),zp(49.),zp(53.),vec4(0.,0.,zp(51.).w,1.),0.); e+=z<.5?0.:z<1.5?.0125+.006*sin(p.y*46.+p.x*21.)*sin(p.x*37.+p.z*30.):z<2.5?.008+.011*smoothstep(.6,.2,p.y)*(1.-smoothstep(.2,.09,p.y))+.004*sin(p.y*70.+p.z*35.):.005; }
      p+=m*e; }
    vec4 q=vec4(p,1.); float b=osso.x*3.,c=osso.y*3.; vec4 a0=zp(b),a1=zp(b+1.),a2=zp(b+2.); vec3 P=vec3(dot(a0,q),dot(a1,q),dot(a2,q)),N=vec3(dot(a0.xyz,m),dot(a1.xyz,m),dot(a2.xyz,m));
    if(osso.z<.999){ a0=zp(c);a1=zp(c+1.);a2=zp(c+2.); P=mix(vec3(dot(a0,q),dot(a1,q),dot(a2,q)),P,osso.z); N=mix(vec3(dot(a0.xyz,m),dot(a1.xyz,m),dot(a2.xyz,m)),N,osso.z); }
    zP=P; zN=N;
  }
  #define position zP
  #define normal zN
  void main(){ossos();`;
  const FS = `varying float zTi,zAo,zLi; ${LE}
  vec4 zp(float k){return texture2D(uOs,vec2((k+.5)/${TW}.,(floor(zLi+.5)+.5)/${TH}.));}
  float zdig(vec2 p,float n){ // número da camisa em sete traços
    float a=step(abs(p.x),.5)*step(abs(p.y),1.); vec2 q=abs(p); float L=.17; float t=step(1.-L,p.y),m=step(q.y,L*.6),b=step(p.y,-1.+L),l=step(p.x,-.5+L),r=step(.5-L,p.x),u=step(0.,p.y),d=1.-u;
    float o=0.; if(n<.5)o=max(max(t,b),max(l,r)); else if(n<1.5)o=r; else if(n<2.5)o=max(max(t,m),max(b,max(r*u,l*d))); else if(n<3.5)o=max(max(t,m),max(b,r)); else if(n<4.5)o=max(m,max(r,l*u)); else if(n<5.5)o=max(max(t,m),max(b,max(l*u,r*d))); else if(n<6.5)o=max(max(t,m),max(b,max(l,r*d))); else if(n<7.5)o=max(t,r); else if(n<8.5)o=max(max(t,m),max(b,max(l,r))); else o=max(max(t,m),max(b,max(r,l*u))); return o*a; }
  vec3 zN; vec3 zC; float zG=1.;
  void pinta(){
    vec3 p=lp,c; zN=normalize(n); zG=.35; vec4 A=zp(48.); float ti=floor(zTi+.5),sd=A.w,fio=0.,cl=0.; vec4 G=zp(55.);
    if(G.x>0.){float d=noise(p.xy*24.+p.z*19.+sd)*.7+noise(p.zy*60.+p.x*50.)*.3; if(d<G.x*1.02)discard;}
    if(ti>2.5&&ti<3.5){zC=vc*(vc.r>1.2?1.:zAo);if(vc.r<1.2&&G.y>0.)zC=mix(zC,vec3(.12,.02,.018),smoothstep(.62,.72,noise(p.xy*26.+p.z*21.+sd))*G.y*.8);return;}
    if(ti>5.5&&ti<6.5){float f=noise(vec2(p.x*160.+p.y*40.,p.z*34.+p.y*22.))*.6+noise(p.zy*vec2(210.,70.)+p.x*90.)*.4;zC=pow(vc,vec3(.86))*(.8+.75*f)*zAo;fio=f*.006;zG=.12;if(G.y>0.)zC=mix(zC,vec3(.1,.014,.012),smoothstep(.6,.7,noise(p.zy*13.+p.x*9.+sd))*G.y);}
    else{
      vec4 C1=zp(49.),C2=zp(50.),Ca=zp(51.),H=zp(52.),S=zp(53.),F=zp(54.); vec3 pele=A.rgb; float vivo=G.w;
      float nv=noise(p.xy*7.+sd)*.6+noise(p.zy*19.+p.x*13.+sd)*.4,vr=1.-abs(noise(p.xy*13.+p.z*11.+sd*2.)-noise(p.yz*13.+p.x*9.+7.))*9.;
      pele*=mix(.72+.56*nv,.94+.12*nv,vivo); pele=mix(pele,pele*vec3(.62,.5,.72),smoothstep(.55,.95,vr)*(1.-vivo)*.55); pele=mix(pele,pele*vec3(.75,.42,.45),smoothstep(.6,.8,noise(p.xy*5.+sd*3.+p.z*4.))*(1.-vivo)*.8);
      if(ti>1.5&&ti<2.5){float f=noise(vec2(p.x*240.+p.z*190.,p.y*16.))*.7+noise(p.xz*90.)*.3;zC=H.rgb*(.45+.9*f)*zAo;fio=f*.004;}
      else{
        float z=ti<.5?zona(p,C2,C1,S,vec4(0.,0.,Ca.w,vivo),sd):ti<1.5?0.:ti<4.5?1.:ti>7.5?9.:2.; vec3 ca=C1.rgb,cb=C2.rgb; float pd=C1.w,PA=floor(H.w),lx=p.x; if(ti>3.5||z>.5)cl=1.;
        c=pele*(ti>.5&&ti<1.5?vc:vec3(1.));
        if(z>.5&&z<1.5){ float s=abs(p.x),br=step(0.,s-.2-(1.4-p.y)*.35);
          if(PA<.5)c=ca; else if(PA<1.5)c=mix(ca,cb,step(.5,fract(p.y*8.))); else if(PA<2.5)c=mix(ca,cb,step(.5,fract(p.x*7.+.25)));
          else if(PA<3.5){float a=step(.55,fract(p.x*11.)),b=step(.55,fract(p.y*11.));c=mix(ca,cb,(a+b)*.42);c*=1.-.35*step(.93,fract(p.x*11.+.2))-.35*step(.93,fract(p.y*11.+.2));}
          else if(PA<4.5){float a=noise(p.xy*13.+p.z*8.+3.),b=noise(p.xy*17.+p.z*9.+30.);c=mix(ca,cb,step(.5,a));c=mix(c,ca*.35,step(.62,b));}
          else if(PA<5.5){vec2 q=fract(p.xy*13.+vec2(0.,floor(p.x*13.)*.5))-.5;float r=length(q),a=atan(q.y,q.x);c=mix(ca,cb,step(r,.2+.12*cos(a*5.)));c=mix(c,vec3(.8,.62,.15),step(r,.08));}
          else if(PA<6.5)c=mix(ca,cb,step(0.,dot(p.xy-vec2(0.,1.28),vec2(.707))+.05)*step(dot(p.xy-vec2(0.,1.28),vec2(.707)),.05));
          else c=mix(ca,cb,step(1.27,p.y));
          if(PA>.5&&PA<2.5||PA>5.5&&PA<6.5){ if(p.z<-.02&&br<.5){float n1=floor(mod(sd*7.,9.))+1.,n2=floor(mod(sd*13.,10.));vec2 q=(vec2(-p.x,p.y-1.31))/vec2(.052,.072);float k=max(zdig(q+vec2(.62,0.),n1),zdig(q-vec2(.62,0.),n2));float bx=step(abs(q.x),1.5)*step(abs(q.y),1.35);c=mix(c,ca,bx*step(1.5,PA+.0)*step(PA,2.5));c=mix(c,dot(ca,vec3(.33))>.45?vec3(.05):vec3(.86),k);} float gl=length(vec2(p.x*1.05,(p.y-1.535)*(p.z>0.?.8:1.25)));c=mix(c,cb,step(gl,.1)); }
          if((PA<.5||PA>2.5&&PA<3.5||PA>6.5)&&ti<.5&&fract(H.w)>.05&&fract(H.w)<.15){ c*=1.-.45*step(abs(p.x),.0035)*step(0.,p.z); vec2 q=vec2(p.x,fract(p.y*11.)/11.-.045);c=mix(c,vec3(.75),step(length(q),.008)*step(0.,p.z)); vec2 r=abs(vec2(s-.075,p.y-1.375)); c*=1.-.4*step(.0,p.z)*step(max(r.x-.035,r.y-.038),.0)*step(-.005,max(r.x-.035,r.y-.038)); }
          float he=abs(p.y-D(C1.w)); }
        else if(z>1.5&&z<2.5){c=Ca.rgb;c*=1.-.35*step(abs(abs(p.x)-.165),.0035)*step(.55,p.y)-.4*step(abs(p.x),.003)*step(.9,p.y)*step(0.,p.z);c=mix(c,vec3(.09,.06,.04),step(1.005,p.y)*step(p.y,1.045)*step(ti,.5));c*=.86+.28*noise(p.xy*70.+p.z*50.);c=mix(c,c*1.35+.03,smoothstep(.09,.0,length(vec2(abs(p.x)-.108,(p.y-.52)*.7)))*step(0.,p.z)*.5);}
        else if(z>8.5)c=ti>8.5?vc:zp(59.).rgb*vc; else if(z>2.5){c=p.y<.022?S.rgb*.35:S.rgb*(.8+.4*noise(p.xz*40.));if(S.w>1.5&&S.w<2.5)c=mix(c,vec3(.8),step(p.y,.03)*.8+step(abs(fract(p.z*32.)-.5),.16)*step(.055,p.y)*step(.0,p.z)*step(p.z,.09)*step(abs(abs(p.x)-.116),.02));}
        else if(ti<.5&&vivo<.5&&p.y<.06&&p.z>.1)c*=.6;
        zG=ti<.5&&p.y<.25&&z>2.5&&z<3.5?.7:cl>.5?.04:mix(.42,.12,vivo); if(cl>.5){ // pano: trama, dobra e gasto
          float d=noise(vec2(p.x*9.+p.y*5.,p.y*4.-p.x*3.)+sd)+.5*noise(vec2(p.x*21.,p.y*13.+p.z*17.)+sd); fio=d*.016; c*=.62+.42*d; c*=.93+.14*sin(p.x*900.)*sin(p.y*900.)*exp(-length(wp-cameraPosition)*.7);
          c=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.,.95,.86),(1.-vivo)*.25); }
        else fio=(nv*.5+max(vr,0.)*.08*(1.-vivo))*.0045*(1.-vivo*.75);
        // terra embaixo, sangue seco, boca e mãos
        float mu=G.z*(smoothstep(.75,.05,p.y+noise(p.xz*9.+sd)*.35)*.9+smoothstep(.56,.78,noise(p.xy*4.5+p.z*4.+sd*5.))*.75); c=mix(c,vec3(.17,.115,.07)*(.7+.6*nv),clamp(mu,0.,.85));
        if(G.y>0.){ float b=noise(p.xy*6.5+p.z*5.+sd*9.)*.62+noise(p.xy*23.+p.z*19.+sd)*.38, bo=exp(-(pow(p.x/.05,2.)+pow((p.y-1.6)/.06,2.)))*step(0.,p.z)*.3+exp(-(pow(p.x/.08,2.)+pow((p.y-1.38)/.13,2.)))*step(0.,p.z)*.1+step(.55,abs(p.x))*.17; float k=smoothstep(.75,.80,b+bo+(G.y-.6)*.36); c=mix(c,vec3(.15,.017,.014)*(.6+.9*nv),k*.92); zG=mix(zG,.6,k); fio+=k*.003; }
        for(int i=0;i<3;i++){vec4 w=zp(56.+float(i)); if(w.w<=0.)continue; vec3 q=p-w.xyz; float d=length(q)*(1.+.5*(noise(p.xy*70.+p.z*60.)-.5)); float ex=smoothstep(.016+noise(vec2(p.x*90.+sd,float(i)))*.02,0.,abs(q.x)+abs(q.z)*.4)*step(q.y,0.)*smoothstep(-.3,-.02,q.y)*(1.-vivo); c=mix(c,vec3(.24,.02,.016),max(smoothstep(w.w*2.3,w.w*1.2,d),ex*.85)); c=mix(c,vec3(.035,.004,.005),smoothstep(w.w,w.w*.6,d));}
        if(ti<.5&&p.y>1.5)c*=smoothstep(1.62,1.54,p.y)*.5+.5; zC=c*mix(zAo,1.,.25*vivo)*1.18;
      }
    }
    vec3 px=dFdx(wp),py=dFdy(wp),r1=cross(py,zN),r2=cross(zN,px); float dt=dot(px,r1); vec3 g=sign(dt)*(dFdx(fio)*r1+dFdy(fio)*r2); vec3 b=abs(dt)*zN-g*exp(-length(wp-cameraPosition)/14.); if(dot(b,b)>0.)zN=normalize(b);
  }
  #define vc zC
  #define n zN
  void main(){pinta();`.replace('float he=abs(p.y-D(C1.w));', '');
  const troca = (s, novo) => { const i = s.lastIndexOf('void main(){'); return s.slice(0, i) + novo + s.slice(i + 12); };
  // ---------- montagem ----------
  Object.assign(CORPO, {
    tex: null, mat: null,
    init() {
      if (this.tex) return; const t = this.tex = new THREE.DataTexture(OS, TW, TH, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true;
      const v = troca(M.obj.vertexShader, VS), k = v.lastIndexOf('}'); this.mat = new THREE.ShaderMaterial({ uniforms: Object.assign({ uOs: { value: t } }, M.obj.uniforms), vertexShader: v.slice(0, k) + 'lp=zR;}', fragmentShader: troca(M.obj.fragmentShader, FS).replace(/float gl=(1\.-smoothstep\(.*?\)),fo=/, 'float gl=($1)*zG,fo='), side: THREE.DoubleSide }); this.mat.extensions = { derivatives: true };
    },
    // a sombra usa um material só para tudo: ensina os ossos a ele (malha sem linha fica igual)
    sombra(m) { if (!m || m.ossos) return; m.ossos = 1; m.uniforms.uOs = { value: this.tex }; const a = `attribute vec4 osso; attribute float linha; uniform sampler2D uOs; vec3 zP; vec4 zp(float k){return texture2D(uOs,vec2((k+.5)/${TW}.,(linha+.5)/${TH}.));}
  void ossos(){ zP=position; if(linha<.5)return; vec4 q=vec4(position,1.); float b=osso.x*3.,c=osso.y*3.; zP=vec3(dot(zp(b),q),dot(zp(b+1.),q),dot(zp(b+2.),q)); if(osso.z<.999)zP=mix(vec3(dot(zp(c),q),dot(zp(c+1.),q),dot(zp(c+2.),q)),zP,osso.z); }
  #define position zP
  void main(){ossos();`; m.vertexShader = troca(m.vertexShader, a); m.needsUpdate = true; },
    malha(k, g, n) { this.crua = g; const G = new THREE.BufferGeometry(); for (const [a, q, s] of [['position', 'p', 3], ['normal', 'n', 3], ['osso', 'w', 4], ['tipo', 't', 2], ['col', 'c', 3]]) G.setAttribute(a, new THREE.BufferAttribute(g[q] instanceof Float32Array ? g[q] : new Float32Array(g[q]), s)); G.setIndex(g.i); const l = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); l.setUsage(THREE.DynamicDrawUsage); G.setAttribute('linha', l); const m = new THREE.InstancedMesh(G, this.mat, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; m.visible = false; m.layers.enable(1); scene.add(m); m.linha = l; this.sets[k] = m; return m; },
    solta(k) { const m = this.sets[k]; if (!m) return; scene.remove(m); m.geometry.dispose(); delete this.sets[k]; },
    gente(leve) { // corpo inteiro em três detalhes, zumbi e gente viva
      const H = leve ? [[0.024, 0.011, 0.012], [0.04, 0.017, 0.02], [0.062, 0.028, 0.03]] : [[0.0195, 0.008, 0.0082], [0.032, 0.014, 0.0155], [0.058, 0.026, 0.028]]; H.forEach(([a, b, c], i) => { const T = corpo(a), D = mao(c); this.malha('z' + i, une(T, cabeca(b, 0), D), 64); this.malha('v' + i, une(T, cabeca(b, 1), D), 8); for (const t of ['z', 'v']) this.sets[t + i].layers.set(0); if (i > 1) this.malha('sombra', this.crua, 80).layers.set(1); }); // a sombra de todos sai da malha mais simples
      for (const k in PECA) this.malha(k, PECA[k](leve ? 0.015 : 0.0105), 64);
    },
    pecas: PECA, cabecaV: cabeca,
    zera() { for (const k in this.sets) this.sets[k].count = 0; this.nl = 1; },
    poe(k, mat4, linha) { const m = this.sets[k]; if (!m || m.count >= m.linha.count) return; mat4.toArray(m.instanceMatrix.array, m.count * 16); m.linha.array[m.count++] = linha; if (k.length === 2 && (k[0] === 'z' || k[0] === 'v')) this.poe('sombra', mat4, linha); },
    envia() { for (const k in this.sets) { const m = this.sets[k]; m.visible = m.count > 0; if (m.count) m.instanceMatrix.needsUpdate = m.linha.needsUpdate = true; } this.tex.needsUpdate = true; },
  });
}
