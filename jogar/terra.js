// Chão que as máquinas mudam: cavar, amontoar, aplainar e alisar. A altura mora numa grade fina de 75 cm,
// e só os quadrados mexidos ganham malha fina, então o resto do mapa continua leve como era.
const TER = { m: new Map(), nT: 0, fila: [], gr: 0 };
{
  const h0 = Terrain.h, E = 0.75, N = 16, LADO = E * N, SUB = 6, MAXT = 900, LIM = 7, PX = 2.6, PZ = CL / NZ, MEIO = (NX - 1) / 2, QX = 27, S1 = SUB + 1, S3 = SUB + 3;
  let b0 = 1e9, b1 = -1e9, c0 = 1e9, c1 = -1e9; const ch = (i, j) => (i + 32768) * 65536 + (j + 32768);
  const no = (i, j) => { const t = TER.m.get(ch(i >> 4, j >> 4)); return t ? t.a[(i & 15) * N + (j & 15)] : 0; };
  // quanto o chão mudou neste ponto
  TER.d = (d, x) => { if (d < b0 || d > b1 || x < c0 || x > c1) return 0; const u = d / E, v = x / E, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j; return (no(i, j) * (1 - g) + no(i, j + 1) * g) * (1 - f) + (no(i + 1, j) * (1 - g) + no(i + 1, j + 1) * g) * f; };
  Terrain.h = function (d, x) { const y = h0.call(this, d, x); return TER.nT && this.arena ? y + TER.d(d, x) : y; };
  const tile = (i, j) => { const k = ch(i, j); let t = TER.m.get(k); if (t) return t; if (TER.m.size >= MAXT) return null; t = { i, j, a: new Float32Array(N * N), s: null }; TER.m.set(k, t); TER.nT = TER.m.size; b0 = Math.min(b0, i * LADO - E); b1 = Math.max(b1, (i + 1) * LADO + E); c0 = Math.min(c0, j * LADO - E); c1 = Math.max(c1, (j + 1) * LADO + E); return t; };
  TER.zera = () => { TER.m.clear(); TER.nT = 0; TER.fila.length = 0; TER.suj = null; b0 = c0 = 1e9; b1 = c1 = -1e9; };
  // tipo: c cava, m amontoa, p deixa na altura Y, s alisa. Devolve quanta terra saiu ou entrou
  TER.op = (t, d, x, r, q, Y) => {
    const i0 = Math.ceil((d - r) / E), i1 = Math.floor((d + r) / E), j0 = Math.ceil((x - r) / E), j1 = Math.floor((x + r) / E), W = j1 - j0 + 3; let sai = 0, entra = 0, H = null;
    if (t === 's') { H = new Float32Array((i1 - i0 + 3) * W); for (let i = i0 - 1, n = 0; i <= i1 + 1; i++) for (let j = j0 - 1; j <= j1 + 1; j++) H[n++] = h0.call(Terrain, i * E, j * E) + no(i, j); }
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const l = Math.hypot(i * E - d, j * E - x); if (l >= r) continue; const T = tile(i >> 4, j >> 4); if (!T) continue; const n = (i & 15) * N + (j & 15), v = T.a[n]; let w = 1 - sstep(r * (t === 'p' ? 0.72 : 0.25), r, l), e = v;
      if (t === 'c') e = v - q * w; else if (t === 'm') e = v + q * w; else if (t === 'p') e = v + clamp((Y - h0.call(Terrain, i * E, j * E) - v) * w, -q, q); else { const m = (i - i0 + 1) * W + j - j0 + 1, M = (H[m - 1] + H[m + 1] + H[m - W] + H[m + W] + H[m]) / 5; e = v + (M - H[m]) * w * q; }
      e = clamp(e, -LIM, LIM); T.a[n] = e; T.s = null; if (e < v) sai += v - e; else entra += e - v;
    }
    const S = TER.suj; if (!S) TER.suj = [d - r, d + r, x - r, x + r]; else { S[0] = Math.min(S[0], d - r); S[1] = Math.max(S[1], d + r); S[2] = Math.min(S[2], x - r); S[3] = Math.max(S[3], x + r); } TER.gr = 1;
    for (const e of World.ents) if (!e.lg && Math.hypot(e.d - d, e.x - x) < r + 0.5) { const y = Terrain.h(e.d, e.x); if (e.ty0 === undefined) e.ty0 = e.y - (y - TER.d(e.d, e.x)); e.y = e.ty0 + y; } return [sai * E * E, entra * E * E];
  };
  // a mexida entra em pedacinhos, para a terra descer e subir na frente dos olhos
  TER.faz = (t, d, x, r, q, Y) => { if (t === 'c' || t === 'm') { if (TER.fila.length < 60) TER.fila.push([t, d, x, r, q / 5, Y, 5]); else TER.op(t, d, x, r, q, Y); return null; } return TER.op(t, d, x, r, q, Y); };

  // ---------- malha fina ----------
  const celula = (c, j, q) => { // null quando o quadrado grande já dá conta
    const D = c.i * CL + j * PZ, X = XS[q] + c.ox, H = new Float32Array(S3 * S3); if (TER.d(D, X) === 0 && TER.d(D + PZ, X) === 0 && TER.d(D, X + PX) === 0 && TER.d(D + PZ, X + PX) === 0 && TER.d(D + PZ / 2, X + PX / 2) === 0) return null;
    for (let a = 0, n = 0; a < S3; a++) for (let b = 0; b < S3; b++) H[n++] = Terrain.h(D + (a - 1) / SUB * PZ, X + (b - 1) / SUB * PX); const at = (a, b) => H[(a + 1) * S3 + b + 1], h00 = at(0, 0), h01 = at(0, SUB), h10 = at(SUB, 0), h11 = at(SUB, SUB); let m = 0;
    for (let a = 0; a <= SUB; a++) for (let b = 0; b <= SUB; b++) { const u = a / SUB, v = b / SUB; m = Math.max(m, Math.abs(at(a, b) - ((h00 * (1 - v) + h01 * v) * (1 - u) + (h10 * (1 - v) + h11 * v) * u))); } return m > 0.045 ? H : null;
  };
  const tem = (c, j, q) => { let i = c.i; if (j < 0) { i--; j = NZ - 1; } else if (j >= NZ) { i++; j = 0; } const o = i === c.i ? c : World.chunks.find(e => e.i === i && e.ox === c.ox); return !!(o && o.fc && o.fc.has(j * NX + q)); };
  const monta = c => { // junta os quadrados finos deste pedaço numa malha só
    const F = c.fc, n = F ? F.size : 0; if (!n) { if (c.fm) c.fm.visible = false; return; }
    if (!c.fm || c.fcap < n) { if (c.fm) { c.fm.parent && c.fm.parent.remove(c.fm); c.fm.geometry.dispose(); } const cap = c.fcap = Math.max(24, Math.ceil(n * 1.6)), g = new THREE.BufferGeometry(), I = new Uint32Array(cap * SUB * SUB * 6); let k = 0; for (let e = 0; e < cap; e++) for (let a = 0; a < SUB; a++) for (let b = 0; b < SUB; b++) { const v = e * S1 * S1 + a * S1 + b; I[k++] = v; I[k++] = v + 1; I[k++] = v + S1; I[k++] = v + 1; I[k++] = v + S1 + 1; I[k++] = v + S1; } g.setIndex(new THREE.BufferAttribute(I, 1)); for (const [a, s] of [['position', 3], ['normal', 3], ['sh', 1], ['bi', 3]]) g.setAttribute(a, new THREE.BufferAttribute(new Float32Array(cap * S1 * S1 * s), s)); c.fm = new THREE.Mesh(g, c.s.material); c.fm.frustumCulled = false; (c.s.parent || scene).add(c.fm); }
    const g = c.fm.geometry, P = g.attributes.position.array, Nn = g.attributes.normal.array, S = g.attributes.sh.array, B = g.attributes.bi.array, sh = c.sg.attributes.sh.array, bi = c.sg.attributes.bi.array; let v = 0; c.fm.material = c.s.material; c.fm.layers.mask = c.s.layers.mask; c.fm.visible = c.s.visible;
    for (const [k, H] of F) {
      const j = Math.floor(k / NX), q = k % NX, D = c.i * CL + j * PZ, X = XS[q] + c.ox, at = (a, b) => H[(a + 1) * S3 + b + 1], cz0 = !tem(c, j - 1, q), cz1 = !tem(c, j + 1, q), cx0 = !tem(c, j, q - 1), cx1 = !tem(c, j, q + 1), A = [j * NX + q, j * NX + q + 1, (j + 1) * NX + q, (j + 1) * NX + q + 1], L = (y0, y1, t) => y0 + (y1 - y0) * t;
      for (let a = 0; a <= SUB; a++) for (let b = 0; b <= SUB; b++, v++) {
        const f = a / SUB, e = b / SUB; let y = at(a, b); if (!a && cz0) y = L(at(0, 0), at(0, SUB), e); else if (a === SUB && cz1) y = L(at(SUB, 0), at(SUB, SUB), e); else if (!b && cx0) y = L(at(0, 0), at(SUB, 0), f); else if (b === SUB && cx1) y = L(at(0, SUB), at(SUB, SUB), f);
        P[v * 3] = X + e * PX; P[v * 3 + 1] = y; P[v * 3 + 2] = -(D + f * PZ); const gx = (at(a, b - 1) - at(a, b + 1)) / (2 * PX / SUB), gz = (at(a - 1, b) - at(a + 1, b)) / (2 * PZ / SUB), l = Math.hypot(gx, 1, gz); Nn[v * 3] = gx / l; Nn[v * 3 + 1] = 1 / l; Nn[v * 3 + 2] = -gz / l;
        const w0 = (1 - f) * (1 - e), w1 = (1 - f) * e, w2 = f * (1 - e), w3 = f * e; S[v] = sh[A[0]] * w0 + sh[A[1]] * w1 + sh[A[2]] * w2 + sh[A[3]] * w3; for (let o = 0; o < 3; o++) B[v * 3 + o] = bi[A[0] * 3 + o] * w0 + bi[A[1] * 3 + o] * w1 + bi[A[2] * 3 + o] * w2 + bi[A[3] * 3 + o] * w3;
      }
    }
    g.setDrawRange(0, n * SUB * SUB * 6); for (const a in g.attributes) { const t = g.attributes[a]; t.updateRange.offset = 0; t.updateRange.count = n * S1 * S1 * t.itemSize; t.needsUpdate = true; }
  };
  const olha = (c, j0, j1, q0, q1) => { // decide quais quadrados ficam finos e apaga o grande por baixo
    const F = c.fc || (c.fc = new Map()), I = c.sg.index; let mudou = 0; j0 = Math.max(j0, 0); j1 = Math.min(j1, NZ - 1); q0 = Math.max(q0, MEIO - QX + 1); q1 = Math.min(q1, MEIO + QX - 2);
    for (let j = j0; j <= j1; j++) for (let q = q0; q <= q1; q++) { const k = j * NX + q, H = celula(c, j, q), o = (j * (NX - 1) + q) * 6, V = F.has(k); if (H) F.set(k, H); else if (V) F.delete(k); else continue; if (!!H !== V) { mudou = 1; if (H) for (let e = 0; e < 6; e++) I.array[o + e] = 0; else I.array.set([k, k + 1, k + NX, k + 1, k + NX + 1, k + NX], o); } } if (mudou) I.needsUpdate = true;
  };
  const build = Chunk.prototype.build; Chunk.prototype.build = function (i, ox = 0) {
    if (this.fc && this.fc.size) { const I = this.sg.index; for (const k of this.fc.keys()) { const j = Math.floor(k / NX), q = k % NX; I.array.set([k, k + 1, k + NX, k + 1, k + NX + 1, k + NX], (j * (NX - 1) + q) * 6); } I.needsUpdate = true; this.fc.clear(); }
    for (const a in this.sg.attributes) this.sg.attributes[a].updateRange.count = -1; for (const a in this.wg.attributes) this.wg.attributes[a].updateRange.count = -1; build.call(this, i, ox); if (this.fm) this.fm.visible = false; if (!TER.nT || !Terrain.arena || b1 < i * CL || b0 > (i + 1) * CL) return;
    for (const t of TER.m.values()) { const d = t.i * LADO, x = t.j * LADO; if (d + LADO < i * CL || d > (i + 1) * CL || Math.abs(x + LADO / 2 - ox) > 80) continue; olha(this, Math.floor((d - i * CL) / PZ) - 1, Math.floor((d + LADO - i * CL) / PZ), MEIO + Math.floor((x - ox) / PX) - 1, MEIO + Math.floor((x + LADO - ox) / PX)); } monta(this);
  };
  // refaz só o pedaço mexido
  TER.pinta = (d0, d1, x0, x1) => {
    const L = []; for (const c of World.chunks) {
      if (c.i === null) continue; const D = c.i * CL; if (d1 < D - PZ || d0 > D + CL + PZ || x1 < c.ox - 760 || x0 > c.ox + 760) continue; let q0 = 0, q1 = NX - 1; while (q0 < NX - 1 && XS[q0 + 1] + c.ox < x0 - 1) q0++; while (q1 > 0 && XS[q1 - 1] + c.ox > x1 + 1) q1--; const j0 = clamp(Math.floor((d0 - 1 - D) / PZ), 0, NZ), j1 = clamp(Math.ceil((d1 + 1 - D) / PZ), 0, NZ), P = c.sg.attributes.position.array, n = c.sg.attributes.normal.array, W = c.wg.attributes.dep.array;
      for (let j = j0; j <= j1; j++) for (let q = q0; q <= q1; q++) { const k = j * NX + q, d = D + j * PZ, x = XS[q] + c.ox, y = Terrain.h(d, x), e = 0.9, a = y - Terrain.h(d, x + e), b = y - Terrain.h(d + e, x), l = Math.hypot(a, e, b); P[k * 3 + 1] = y; n[k * 3] = a / l; n[k * 3 + 1] = e / l; n[k * 3 + 2] = -b / l; W[k] = -y; if (y < 0) c.w.visible = true; }
      for (const t of [c.sg.attributes.position, c.sg.attributes.normal, c.wg.attributes.dep]) { t.updateRange.offset = j0 * NX * t.itemSize; t.updateRange.count = (j1 - j0 + 1) * NX * t.itemSize; t.needsUpdate = true; }
      olha(c, Math.floor((d0 - D) / PZ) - 1, Math.floor((d1 - D) / PZ) + 1, MEIO + Math.floor((x0 - c.ox) / PX) - 1, MEIO + Math.floor((x1 - c.ox) / PX) + 1); L.push(c);
    } L.forEach(monta);
  };
  // ---------- guardar ----------
  TER.txt = t => { if (t.s) return t.s; let s = ''; for (let i = 0; i < N * N; i++) s += String.fromCharCode(Math.round(t.a[i] / LIM * 127) + 128); return t.s = btoa(s); };
  TER.poe = (i, j, s) => { if (typeof s !== 'string' || s.length > 400 || !Number.isInteger(i) || !Number.isInteger(j) || Math.abs(i) > 3e4 || Math.abs(j) > 3e4) return; let b; try { b = atob(s); } catch (e) { return; } if (b.length !== N * N) return; const t = tile(i, j); if (!t) return; for (let e = 0; e < N * N; e++) t.a[e] = clamp((b.charCodeAt(e) - 128) / 127 * LIM, -LIM, LIM); t.s = s; const S = TER.suj, d = i * LADO, x = j * LADO; TER.suj = S ? [Math.min(S[0], d), Math.max(S[1], d + LADO), Math.min(S[2], x), Math.max(S[3], x + LADO)] : [d, d + LADO, x, x + LADO]; };
  TER.guarda = () => { const o = []; for (const t of TER.m.values()) if (t.a.some(v => Math.abs(v) > 0.03)) o.push([t.i, t.j, TER.txt(t)]); return o; };
  const { xreset, keep, xstep, grama } = Z, mexido = (x, z) => Math.abs(TER.d(-z, x)) > 0.12;
  Object.assign(Z, {
    xreset() { xreset.call(this); const tinha = TER.nT; TER.zera(); const W = this.load; if (!this.demo && W && Array.isArray(W.ter) && !this.x1) for (const q of W.ter.slice(0, MAXT)) if (Array.isArray(q)) TER.poe(q[0], q[1], q[2]); TER.suj = null; if (tinha || TER.nT) World.chunks.forEach(c => { if (c.i !== null) TER.refaz = 1; }); },
    keep() { keep.call(this); if (this.demo || this.guest || this.x1 || this.tst || !TER.nT) return; const w = this.net ? save.online : save.world; if (w) { w.ter = TER.guarda(); store(); } },
    grama() { if (!TER.nT) return grama.call(this); const H = this.hs, h = this.hin; this.hin = (x, z) => H.length && h.call(this, x, z) || mexido(x, z); if (!H.length) this.hs = [0]; try { grama.call(this); } finally { this.hs = H; this.hin = h; } },
    xstep(dt) {
      if (TER.refaz) { TER.refaz = 0; for (const c of World.chunks) if (c.i !== null) c.build(c.i, c.ox); } xstep.call(this, dt); if (this.demo || !(dt > 0)) return;
      TER.rel = (TER.rel || 0) - dt; if (TER.rel <= 0 && (TER.fila.length || TER.suj)) { TER.rel = 0.05; for (const f of TER.fila) { TER.op(f[0], f[1], f[2], f[3], f[4], f[5]); f[6]--; } TER.fila = TER.fila.filter(f => f[6] > 0); if (TER.suj) { const S = TER.suj; TER.suj = null; TER.pinta(S[0], S[1], S[2], S[3]); } }
      if (TER.gr && (TER.gm = (TER.gm || 0) - dt) <= 0) { TER.gr = 0; TER.gm = 0.7; this.gk = ''; Miudo.k = ''; }
      // zumbi não atravessa vala funda
      if (TER.nT) for (const q of this.zs) { if (q.dead || q.voa) continue; const v = TER.d(-q.z, q.x); if (v < -1.6 && q.tvv !== undefined && q.tvv >= -1.6) { q.x = q.tvx; q.z = q.tvz; } else { q.tvx = q.x; q.tvz = q.z; q.tvv = v; } }
    },
  });
}
