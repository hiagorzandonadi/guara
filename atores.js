// Atores: pose, passo, golpe, queda e roupa de todo corpo de gente (zumbis, amigos do online, personagens). A malha está em corpos.js.
const ATOR = {};
{
  const { L: TW, N: TH, os: OS, rest: RE } = CORPO, sen = Math.sin, cos = Math.cos, hyp = Math.hypot, giro = a => Math.atan2(sen(a), cos(a)), liso = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }, acaso = () => Math.random();
  const kf = (u, K) => { for (let i = 1; i < K.length; i++) if (u <= K[i][0]) return lerp(K[i - 1][1], K[i][1], liso((u - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
  // ---------- contas com vetores e giros, sem criar objetos ----------
  const eul = (o, x, y, z) => { const a = cos(y), b = sen(y), c = cos(x), d = sen(x), e = cos(z), f = sen(z); o[0] = a * e + b * d * f; o[1] = b * d * e - a * f; o[2] = b * c; o[3] = c * f; o[4] = c * e; o[5] = -d; o[6] = a * d * f - b * e; o[7] = b * f + a * d * e; o[8] = a * c; return o; };
  const mul = (o, a, b) => { for (let i = 0; i < 9; i += 3) { const x = a[i], y = a[i + 1], z = a[i + 2]; o[i] = x * b[0] + y * b[3] + z * b[6]; o[i + 1] = x * b[1] + y * b[4] + z * b[7]; o[i + 2] = x * b[2] + y * b[5] + z * b[8]; } return o; };
  const uni = v => { const l = hyp(v[0], v[1], v[2]) || 1; v[0] /= l; v[1] /= l; v[2] /= l; return v; }, crz = (o, a, b) => { const x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0]; o[0] = x; o[1] = y; o[2] = z; return o; };
  const V = () => new Float64Array(3), R9 = () => new Float64Array(9), F = [...Array(16)].map(() => ({ R: R9(), t: V() })), T1 = R9(), T2 = R9(), v1 = V(), v2 = V(), v3 = V(), v4 = V(), v5 = V();
  const poe = (f, rest, at) => { const R = f.R; for (let i = 0; i < 3; i++) f.t[i] = at[i] - R[i * 3] * rest[0] - R[i * 3 + 1] * rest[1] - R[i * 3 + 2] * rest[2]; }, leva = (o, f, p) => { const R = f.R, x = p[0], y = p[1], z = p[2]; for (let i = 0; i < 3; i++) o[i] = R[i * 3] * x + R[i * 3 + 1] * y + R[i * 3 + 2] * z + f.t[i]; return o; };
  // base de repouso de um osso comprido: direção, dobradiça, e a terceira
  const baseR = (d, h) => { d = uni(Float64Array.from(d)); h = Float64Array.from(h); const k = d[0] * h[0] + d[1] * h[1] + d[2] * h[2]; for (let i = 0; i < 3; i++) h[i] -= d[i] * k; uni(h); const f = crz(V(), d, h); return [d, h, f]; };
  const osso = (f, B, d, h, rest, at, k = 1) => { crz(v5, d, h); const R = f.R; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R[i * 3 + j] = (d[i] * B[0][j] + h[i] * B[1][j] + v5[i] * B[2][j]) * k; poe(f, rest, at); };
  const esp = p => [-p[0], p[1], p[2]], O2 = [RE.omb, esp(RE.omb)], C2 = [RE.cot, esp(RE.cot)], P2 = [RE.pul, esp(RE.pul)], Q2 = [RE.qua, esp(RE.qua)], J2 = [RE.joe, esp(RE.joe)], T2r = [RE.tor, esp(RE.tor)], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], tam = (a, b) => hyp(...sub(a, b));
  const BB = [0, 1].map(i => baseR(sub(C2[i], O2[i]), i ? [-1, 1, 0] : [-1, -1, 0])), BC = [0, 1].map(i => baseR(sub(J2[i], Q2[i]), [1, 0, 0])), BT = [0, 1].map(i => baseR(sub(T2r[i], J2[i]), [1, 0, 0])), BP = baseR([0, 0, 1], [1, 0, 0]), LB = tam(RE.cot, RE.omb), LA = tam(RE.pul, RE.cot), LC = tam(RE.joe, RE.qua), LT = tam(RE.tor, RE.joe);
  // junta do meio: a ponta quer ir ao alvo e o cotovelo (ou joelho) aponta para o lado pedido. Devolve direções em v1, v2 e dobradiça em v3; a junta fica em v4
  const dobra = (a, alvo, l1, l2, polo) => {
    v1[0] = alvo[0] - a[0]; v1[1] = alvo[1] - a[1]; v1[2] = alvo[2] - a[2]; let d = hyp(v1[0], v1[1], v1[2]) || 1e-4; const n = v1; n[0] /= d; n[1] /= d; n[2] /= d; d = clamp(d, Math.abs(l1 - l2) + 0.09, (l1 + l2) * 0.9985); const x = (d * d + l1 * l1 - l2 * l2) / (2 * d), h = Math.sqrt(Math.max(l1 * l1 - x * x, 0)), k = polo[0] * n[0] + polo[1] * n[1] + polo[2] * n[2];
    v2[0] = polo[0] - n[0] * k; v2[1] = polo[1] - n[1] * k; v2[2] = polo[2] - n[2] * k; uni(v2); crz(v3, v2, n); uni(v3); const ex = n[0] * d, ey = n[1] * d, ez = n[2] * d, ux = n[0] * x + v2[0] * h, uy = n[1] * x + v2[1] * h, uz = n[2] * x + v2[2] * h; v4[0] = a[0] + ux; v4[1] = a[1] + uy; v4[2] = a[2] + uz; v1[0] = ux / l1; v1[1] = uy / l1; v1[2] = uz / l1; v2[0] = (ex - ux) / l2; v2[1] = (ey - uy) / l2; v2[2] = (ez - uz) / l2;
  };
  // ---------- pose do corpo olhando para +z ----------
  const P = ATOR.P = { b: V(), br: V(), pr: V(), cr: V(), jaw: 0, mao: [V(), V()], cot: [V(), V()], ma: [0, 0], mt: [0, 0], pe: [V(), V()], pp: [0, 0], py: [0, 0], jo: [V(), V()], omb: [0, 0] };
  const JN = 16, J = new Float64Array(JN * 3); // 0 bacia 1 pescoço 2 cabeça 3/4 ombro 5/6 cotovelo 7/8 punho 9/10 quadril 11/12 joelho 13/14 tornozelo 15 peito
  const guarda = (i, v) => { J[i * 3] = v[0]; J[i * 3 + 1] = v[1]; J[i * 3 + 2] = v[2]; }, a0 = V(), a1 = V(), a2 = V(), CAB = [0, 1.735, 0.012];
  const some = (f, at) => { f.R.fill(0); f.t.set(at); };
  const monta = c => {
    const E = c.esc || {}, fal = c.falta || 0; eul(F[0].R, P.br[0], P.br[1], P.br[2]); poe(F[0], RE.bacia, P.b); guarda(0, P.b); eul(T1, P.pr[0], P.pr[1], P.pr[2]); mul(F[1].R, F[0].R, T1); leva(a0, F[0], RE.peito); poe(F[1], RE.peito, a0); guarda(15, a0); leva(a0, F[1], RE.cab); guarda(1, a0); const ck = (E.cab || 1) * 1.06;
    eul(T1, P.cr[0], P.cr[1], P.cr[2]); mul(F[2].R, F[1].R, T1); for (let i = 0; i < 9; i++) F[2].R[i] *= ck; poe(F[2], RE.cab, a0); eul(T1, P.jaw, 0, c.jt || 0); mul(F[3].R, F[2].R, T1); leva(a1, F[2], RE.queixo); poe(F[3], RE.queixo, a1); leva(a1, F[2], CAB); guarda(2, a1); if (fal & 1) { some(F[2], a0); some(F[3], a0); }
    for (let i = 0; i < 2; i++) {
      leva(a0, F[1], O2[i]); if (P.omb[i]) { const R = F[1].R, k = P.omb[i]; a0[0] += R[1] * k; a0[1] += R[4] * k; a0[2] += R[7] * k; } guarda(3 + i, a0); dobra(a0, P.mao[i], LB, LA, P.cot[i]); osso(F[4 + i], BB[i], v1, v3, O2[i], a0); a1.set(v4); guarda(5 + i, a1); osso(F[6 + i], BB[i], v2, v3, C2[i], a1); a2[0] = a1[0] + v2[0] * LA; a2[1] = a1[1] + v2[1] * LA; a2[2] = a1[2] + v2[2] * LA; guarda(7 + i, a2);
      // mão: dobra do punho e giro da palma
      const b = P.ma[i], cb = cos(b), sb = sen(b), t = P.mt[i], ct = cos(t), st = sen(t); crz(v5, v2, v3); const hx = v3[0] * ct + v5[0] * st, hy = v3[1] * ct + v5[1] * st, hz = v3[2] * ct + v5[2] * st, dx = v2[0] * cb + hx * sb, dy = v2[1] * cb + hy * sb, dz = v2[2] * cb + hz * sb; v3[0] = hx * cb - v2[0] * sb; v3[1] = hy * cb - v2[1] * sb; v3[2] = hz * cb - v2[2] * sb; v2[0] = dx; v2[1] = dy; v2[2] = dz; osso(F[8 + i], BB[i], v2, v3, P2[i], a2, E.mao || 1); if (fal & (2 << i)) { some(F[6 + i], a1); some(F[8 + i], a1); }
      leva(a0, F[0], Q2[i]); guarda(9 + i, a0); dobra(a0, P.pe[i], LC, LT, P.jo[i]); osso(F[10 + i], BC[i], v1, v3, Q2[i], a0); a1.set(v4); guarda(11 + i, a1); osso(F[12 + i], BT[i], v2, v3, J2[i], a1); a2[0] = a1[0] + v2[0] * LT; a2[1] = a1[1] + v2[1] * LT; a2[2] = a1[2] + v2[2] * LT; guarda(13 + i, a2); const y = P.py[i] + (i ? -0.12 : 0.12), p = P.pp[i]; eul(F[14 + i].R, p, y, 0); if (E.pe) for (let j = 0; j < 9; j++) F[14 + i].R[j] *= E.pe; poe(F[14 + i], T2r[i], a2); if (fal & (8 << i)) { some(F[12 + i], a1); some(F[14 + i], a1); }
    }
  };
  // grava os ossos na linha da textura, já girados para o lado que a pessoa olha
  const grava = (row, yaw) => { const c = cos(yaw), s = sen(yaw); let o = row * TW * 4; for (let b = 0; b < 16; b++) { const R = F[b].R, t = F[b].t; for (let k = 0; k < 3; k++, o += 4) { if (k === 1) { OS[o] = R[3]; OS[o + 1] = R[4]; OS[o + 2] = R[5]; OS[o + 3] = t[1]; } else { const u = k ? -s : c, w = k ? c : s; OS[o] = u * R[0] + w * R[6]; OS[o + 1] = u * R[1] + w * R[7]; OS[o + 2] = u * R[2] + w * R[8]; OS[o + 3] = u * t[0] + w * t[2]; } } } };
  const giraJ = (c, yaw) => { const a = cos(yaw), s = sen(yaw), o = c.J || (c.J = new Float32Array(JN * 3)); for (let i = 0; i < JN * 3; i += 3) { o[i] = a * J[i] + s * J[i + 2]; o[i + 1] = J[i + 1]; o[i + 2] = a * J[i + 2] - s * J[i]; } };
  const tx = (row, k, a, b, c, d) => { const o = (row * TW + k) * 4; OS[o] = a; OS[o + 1] = b; OS[o + 2] = c; OS[o + 3] = d; };
  const livre = []; for (let i = TH - 1; i > 0; i--) livre.push(i);
  const pega = () => livre.pop() || 0, solta = c => { if (c && c.row) { livre.push(c.row); c.row = 0; } };
  Object.assign(ATOR, { vs: [v1, v2, v3, v4], F, J, monta, grava, giraJ, pega, solta, tx, eul, kf, liso, giro, dobra, osso, baseR, poe, leva, mul, uni, crz, livre });

  // ---------- roupa ----------
  const cor = h => { const v = rgb(h); return [v.x, v.y, v.z]; }, um = L => L[acaso() * L.length | 0];
  const PELE = ['#8f9576', '#7f8263', '#9d9a80', '#76694f', '#5f5140', '#93937f', '#867a66', '#6a7156', '#a59a88', '#544636'], CAB_ = ['#17120f', '#241a12', '#2e2118', '#3a2a1a', '#4a3a2a', '#6a6258', '#8d877a'], JEANS = ['#2f4058', '#3d5068', '#28323f', '#55606b', '#4a4436', '#5b4a35', '#2c2a2a', '#6b6a5e'];
  const TIME = [['#1f6b3a', '#e6e2d4', 1], ['#a3201c', '#1b1817', 1], ['#1d3f86', '#e6e2d4', 2], ['#d9b52a', '#1d6a3c', 7], ['#e2ded0', '#1b1a1a', 2], ['#6a1c2e', '#e0d8c4', 6], ['#e2ded0', '#a3201c', 6], ['#d0661c', '#1b1a1a', 1], ['#1c1b1d', '#d0b030', 2], ['#3f8fb8', '#ece8da', 1]];
  const base = () => ({ pele: um(PELE), cam: '#7d7160', cam2: '#4a4338', pad: 0, manga: 0.42, barra: 0.96, cal: um(JEANS), perna: 1, cab: um(CAB_), pe: '#2a211a', cal0: 0, gordo: Math.max(0, acaso() * 1.9 - 0.8), forte: acaso() * 0.7 - 0.45, mulher: 0, vivo: 0, sangue: 0.05 + acaso() * 0.55, terra: 0.35 + acaso() * 0.5, pc: [] });
  // cada roupa muda a base; pc = peças por cima
  const ROUPA = {
    time(v) { const t = um(TIME); v.cam = t[0]; v.cam2 = t[1]; v.pad = t[2]; v.manga = 0.45; v.barra = 0.9; v.cal = acaso() < 0.6 ? t[1] : um(JEANS); v.perna = acaso() < 0.65 ? 0.44 : 1; v.cal0 = um([0, 1, 1, 2]); v.pe = um(['#e0dccf', '#20242c', '#8a2a22', '#2f62a0']); },
    regata(v) { v.cam = um(['#cfc9b8', '#b9b6aa', '#3a4048', '#8c3a2e', '#46603f']); v.manga = 0; v.barra = 0.93; v.perna = um([0.42, 0.5, 1]); v.cal0 = 1; v.pe = um(['#1d2a4c', '#1c1c1e', '#a5302a']); v.forte += 0.5; },
    social(v) { v.cam = um(['#c6c8c4', '#9fb2c2', '#c2b590', '#7f95a8', '#b08a80']); v.pad = 0.1; v.manga = um([0.45, 1.0, 0.95]); v.barra = um([0.88, 1.03]); v.cal = um(['#2a2a2e', '#3b3a36', '#2c3442']); v.cal0 = 3; v.pe = '#1b1613'; },
    xadrez(v) { const t = um([['#8f2f26', '#221d1e'], ['#2f5a78', '#d5cdb8'], ['#4a6a3a', '#d8cfa8'], ['#b98a3a', '#3a2a22']]); v.cam = t[0]; v.cam2 = t[1]; v.pad = 3.1; v.manga = um([0.5, 0.98]); v.barra = 0.88; v.cal0 = um([1, 3]); v.pe = '#33241a'; if (acaso() < 0.6) v.pc.push('palha'); },
    praia(v) { const t = um([['#c8502e', '#ecdcae'], ['#1f7f86', '#e6d6a0'], ['#d6a82a', '#a8322a'], ['#3a4f8c', '#e3dcc6']]); v.cam = t[0]; v.cam2 = t[1]; v.pad = 5; v.manga = 0.5; v.barra = 0.87; v.perna = 0.45; v.cal = um(['#b7ab8c', '#4b5a48', '#39434e']); v.cal0 = 1; v.pe = '#1d2a4c'; },
    obra(v) { v.cam = '#c8641e'; v.cam2 = '#c9c7a4'; v.pad = 7; v.manga = 0.98; v.barra = 0.9; v.cal = '#3a4452'; v.cal0 = 3; v.pe = '#2a2018'; v.pc.push(acaso() < 0.7 ? 'obra' : 'bone'); v.bon = '#c8641e'; v.terra = 0.9; },
    farda(v) { v.cam = '#5b6040'; v.cam2 = '#3b4030'; v.pad = 4; v.manga = 1; v.barra = 0.9; v.cal = '#474c34'; v.cal0 = 3; v.pe = '#15120f'; if (acaso() < 0.4) v.pc.push('mochila'); },
    vestido(v) { const t = um([['#a8432e', '#e6d5a5'], ['#5a4f8a', '#dcd6c2'], ['#c99a3a', '#8a2f26'], ['#3f7a6a', '#e6dcc0'], ['#b56a7a', '#ece2d2']]); v.cam = t[0]; v.cam2 = t[1]; v.pad = um([5, 5, 0]); v.manga = um([0, 0.25]); v.barra = 1.0; v.perna = 0.16; v.cal = '#3a3030'; v.mulher = 1; v.cal0 = um([0, 0, 1]); v.pe = '#5a2a2a'; v.pc.push('saia'); },
    blusa(v) { v.mulher = 1; v.cam = um(['#a34a5a', '#d0c6b4', '#4a7a8a', '#c78a3a', '#5d4a72']); v.pad = um([0, 0, 1, 5]); v.cam2 = '#e2d8c2'; v.manga = um([0, 0.3, 0.45]); v.barra = 1.0; v.perna = um([1, 1, 0.3]); v.cal0 = um([1, 2]); v.pe = um(['#d8d2c4', '#7a2a30']); if (acaso() < 0.3) { v.pc.push('saiote'); v.perna = 0.2; } },
    nu(v) { v.manga = -1; v.barra = 1.05; v.perna = um([0.42, 1]); v.cal0 = um([0, 1]); v.forte = acaso(); v.sangue += 0.15; },
    gari(v) { v.cam = '#c9661c'; v.cam2 = '#d6d3b8'; v.pad = 1; v.manga = 0.45; v.barra = 0.88; v.cal = '#c0601c'; v.cal0 = 3; v.pe = '#201a16'; v.pc.push('bone'); v.bon = '#c9661c'; },
    jaleco(v) { v.cam = '#d9d8d0'; v.pad = 0.1; v.manga = 1; v.barra = 0.95; v.cal = '#5d7480'; v.cal0 = 2; v.pe = '#cfcabd'; v.pc.push('jaleco'); v.terra *= 0.5; v.sangue += 0.25; },
  };
  const MISTO = ['time', 'time', 'time', 'regata', 'regata', 'social', 'xadrez', 'xadrez', 'praia', 'obra', 'farda', 'vestido', 'vestido', 'blusa', 'blusa', 'nu', 'gari', 'jaleco'];
  const cabeca = v => { const h = v.pc.find(k => /bone|palha|obra|capacete|quepe|gorro/.test(k)); v.pc.push(v.mulher ? (h ? 'longo' : um(['longo', 'longo', 'coque', 'black', 'ralo'])) : h ? 'ralo' : um(['curto', 'curto', 'ralo', 'ralo', 'black', '', 'curto'])); if (!h && !v.mulher && acaso() < 0.22) v.pc.push('bone'); if (!v.mulher && acaso() < 0.2) v.pc.push('bigode'); v.pc = v.pc.filter(Boolean); if (v.pc.includes('bone') && !v.bon) v.bon = um(['#a3201c', '#1d3f86', '#20242a', '#d5d0c0', '#2c6a3c']); };
  const TIPO = {
    walk: v => { ROUPA[um(MISTO)](v); cabeca(v); if (acaso() < 0.3 && v.manga > -1) { v.pc.push('costela'); v.sangue += 0.2; } },
    run: v => { ROUPA[um(['time', 'regata', 'nu', 'time', 'blusa', 'praia'])](v); v.gordo = 0; v.forte = 0.3 + acaso() * 0.4; v.perna = Math.min(v.perna, acaso() < 0.7 ? 0.45 : 1); cabeca(v); v.pc = v.pc.filter(k => k !== 'bone' && k !== 'saia' && k !== 'saiote'); v.sangue += 0.2; },
    brute: v => { ROUPA[um(['regata', 'nu', 'obra', 'regata'])](v); v.forte = 3.4; v.gordo = 0.7 + acaso() * 0.6; v.pc = v.pc.filter(k => k !== 'bone'); v.pc.push(um(['ralo', 'curto']), 'costela'); v.esc = { mao: 1.32, pe: 1.12 }; v.pele = um(['#77836a', '#7a6f58', '#6d7a66']); },
    boss: v => { ROUPA.nu(v); v.forte = 4.2; v.gordo = 1; v.perna = 0.7; v.cal = '#2b2529'; v.cal0 = 0; v.pele = '#7c8462'; v.pc.push('ralo', 'costela', 'sacos'); v.sangue = 0.8; v.esc = { mao: 1.45, pe: 1.2, cab: 0.9 }; },
    spit: v => { v.cam = '#55603a'; v.cam2 = '#2f3528'; v.manga = 0.3; v.barra = 1.12; v.cal = '#2f3528'; v.perna = 0.9; v.gordo = 0.8; v.pele = '#87a052'; v.pc.push('sacos', 'ralo'); v.cal0 = 0; },
    scream: v => { v.pele = '#cdc8b8'; v.cam = '#c2bcac'; v.manga = 0; v.barra = 1; v.perna = 0; v.mulher = 0.6; v.gordo = 0; v.forte = -0.7; v.cab = '#100d0c'; v.pc.push('grito', 'saia'); v.sangue = 0.55; v.esc = { mao: 1.18 }; },
    bomb: v => { v.pele = um(['#a87f6a', '#9a806a', '#a08a76']); v.cam = um(['#7a5a4a', '#66707a', '#8a7a50']); v.pad = um([0, 1]); v.cam2 = '#cfc4a8'; v.manga = 0.35; v.barra = 1.2; v.gordo = 2.1; v.forte = 1.2; v.perna = um([0.5, 1]); v.pc.push('pustulas', um(['ralo', 'curto'])); },
    armor: v => { v.cam = '#262b31'; v.manga = 1; v.barra = 0.94; v.cal = '#22262b'; v.cal0 = 3; v.pe = '#0e0d0d'; v.forte = 1.4; v.gordo = 0.1; v.pc.push('colete', 'capacete'); v.sangue *= 0.6; },
    coronel: v => { v.pele = '#93866a'; v.cam = '#4a5a36'; v.pad = 0.1; v.manga = 1; v.barra = 0.9; v.cal = '#39422c'; v.cal0 = 3; v.pe = '#15100c'; v.forte = 2; v.gordo = 0.9; v.cab = '#3a332a'; v.pc.push('quepe', 'farda', 'bigode', 'ralo'); v.sangue = 0.4; },
    noel: v => { v.pele = '#8d9a72'; v.cam = '#a8201b'; v.cam2 = '#e6e2d8'; v.manga = 0.97; v.barra = 0.84; v.cal = '#8f1a17'; v.cal0 = 3; v.pe = '#17130f'; v.gordo = 2.3; v.forte = 1; v.pc.push('noel', 'gorro', 'barba'); v.terra = 0.3; v.sangue = 0.62; v.esc = { mao: 1.2 }; },
    duende: v => { v.pele = '#8f9c66'; v.cam = '#2c6a35'; v.cam2 = '#a8201b'; v.pad = 1; v.manga = 0.95; v.barra = 0.9; v.cal = '#7c1f1a'; v.cal0 = 3; v.pe = '#2c6a35'; v.gordo = 0.4; v.forte = -0.4; v.pc.push('gorro', 'orelhas'); v.bon = '#2c6a35'; v.esc = { cab: 1.42, mao: 1.35, pe: 1.3 }; },
  };
  const pinta = (c, v) => { // escreve a aparência na linha
    const r = c.row, P1 = cor(v.pele), A = cor(v.cam), B = cor(v.cam2), C = cor(v.cal), H = cor(v.cab), S = cor(v.pe); c.v = v; tx(r, 48, ...P1, c.sd); tx(r, 49, ...A, v.barra); tx(r, 50, ...B, v.manga); tx(r, 51, ...C, v.perna); tx(r, 52, ...H, v.pad); tx(r, 53, ...S, v.cal0); tx(r, 54, v.gordo, v.forte, v.mulher, v.vivo); tx(r, 55, c.some || 0, v.sangue, v.terra, 0); for (let i = 0; i < 3; i++) { const w = c.fer && c.fer[i]; w ? tx(r, 56 + i, ...w) : tx(r, 56 + i, 0, 0, 0, 0); } c.pc = v.pc; c.esc = v.esc;
  };
  const novo = (v, q = {}) => { const c = { row: pega(), sd: acaso() * 9 + 0.1, ph: acaso(), v: null, vel: 0, falta: 0, fer: [], t: acaso() * 50, m: { x: 0, y: 0, vx: 0, vy: 0, cx: 0, cv: 0, oy: 0 }, est: acaso() * 4 | 0, lado: acaso() < 0.5 ? 0 : 1, manca: acaso() < 0.55 ? 0.35 + acaso() * 0.65 : 0, torto: rnd(0.36), curva: 0.12 + acaso() * 0.3, pend: rnd(0.6), trop: 0, tr: 3 + acaso() * 8, lk: [0, 0], q }; pinta(c, v); return c; };
  Object.assign(ATOR, { base, ROUPA, TIPO, pinta, novo, cor });
  const LK = V();

  // ---------- pose de zumbi ----------
  const DESC = [0.24, 0.93, 0.16];
  ATOR.zumbi = (Z, q, c, dt, perto) => {
    const s = q.s, T = c.t += dt, i0 = c.lado, run = q.k === 'run' || q.k === 'duende' || q.rage > 0, big = s > 1.3, m = c.m; let mx = q.x - (c.lx === undefined ? q.x : c.lx), mz = q.z - (c.lz === undefined ? q.z : c.lz), d = hyp(mx, mz); c.lx = q.x; c.lz = q.z; if (d > 1.5) d = 0; const vi = dt > 0 ? Math.min(d / dt / s, 9) : c.vel, k = 1 - Math.exp(-9 * dt); c.vel += (vi - c.vel) * k; const v = c.vel;
    // molas das reações ao tiro
    const mola = (a, b, w, z) => { m[b] += (-w * w * m[a] - 2 * z * w * m[b]) * dt; m[a] += m[b] * dt; }; mola('x', 'vx', 11, 0.42); mola('y', 'vy', 10, 0.4); mola('cx', 'cv', 14, 0.34); m.oy *= Math.exp(-3.5 * dt);
    const an = liso(v / 1.1), D = clamp(0.62 - (v - 0.8) * 0.085, 0.3, 0.62), CL = clamp(0.92 + v * 0.34, 1, 3.3), corre = liso((v - 3) / 2.2), man = run ? c.manca * 0.35 : Math.max(c.manca, c.mc || 0); if (v > 0.05) c.ph = (c.ph + d / s / CL * (0.4 + 0.6 * an) + (an < 0.4 ? dt * 0.1 : 0)) % 1; const ph = c.ph, f2 = 6.28319 * ph;
    const p = q.alvo_ || (Z.foe && Z.foe(q)) || Z.p, dx = p.x - q.x, dz = p.z - q.z, l = hyp(dx, dz) || 1;
    if (c.trop > 0) c.trop -= dt; else if (v > 1.2 && !q.atk && (c.tr -= dt * (run ? 0.6 : 1)) < 0) { c.tr = 6 + acaso() * 12; c.trop = 0.75; } const tp = c.trop > 0 ? sen((1 - c.trop / 0.75) * Math.PI) : 0;
    let hy = 0.985 - 0.05 * an - corre * 0.045 - c.curva * 0.09, ln = c.curva * 0.55 + an * 0.07 + corre * 0.3 + tp * 0.5, cl2 = c.curva * 0.7 + tp * 0.25; const apoio = cos(f2 - D * 3.1416), st = q.st > 0 ? Math.min(q.st * 2, 1) : 0;
    P.b[0] = apoio * 0.042 * an + sen(T * 0.9) * 0.02 * (1 - an) + (i0 ? -1 : 1) * man * 0.02; P.b[1] = hy + cos(2 * f2 - 2 * D * 3.1416 + (corre > 0.5 ? 3.14 : 0)) * (0.018 + corre * 0.03) * an - tp * 0.13 - man * 0.035 * (1 + sen(f2 + i0 * 3.14)) * an; P.b[2] = -c.curva * 0.06 - m.x * 0.12;
    P.br[0] = ln * 0.55 + m.x * 0.35; P.br[1] = sen(f2 + 1.2) * (0.13 + corre * 0.12) * an; P.br[2] = -apoio * 0.055 * an + (i0 ? 1 : -1) * man * 0.07 * sen(f2) * an; P.pr[0] = ln * 0.6 + cl2 * 0.6 + sen(T * 1.7) * 0.025 + m.x * 0.8; P.pr[1] = -P.br[1] * 1.7 + m.y; P.pr[2] = c.torto * 0.6 + apoio * 0.07 * an + sen(T * 0.7 + c.sd) * 0.04;
    // cabeça procura o jogador
    let ly = clamp(giro(Math.atan2(dx, dz) - q.yaw) - P.pr[1] - P.br[1], -1.1, 1.1), lp = clamp(-Math.atan2((p.y + 1.55 - q.y) / s - 1.6, l / s), -0.7, 0.9); c.lk[0] += (ly - c.lk[0]) * (1 - Math.exp(-7 * dt)); c.lk[1] += (lp - c.lk[1]) * (1 - Math.exp(-7 * dt)); P.cr[0] = c.lk[1] - (P.br[0] + P.pr[0]) * 0.85 + 0.08 + sen(T * 2.3 + c.sd) * 0.05 + m.cx; P.cr[1] = c.lk[0] + sen(T * 0.8 + c.sd) * 0.14; P.cr[2] = c.pend * (0.6 + 0.4 * sen(T * 0.5)) + m.y * 0.35; P.jaw = 0.16 + 0.1 * sen(T * 2.1 + c.sd) + (run ? 0.18 : 0) + Math.abs(m.cx) * 0.4;
    // pés
    for (let i = 0; i < 2; i++) {
      const g = i ? -1 : 1, u = (ph + i * 0.5) % 1, me = man * (i === i0 ? 1 : 0), L = CL * D, ab = 0.1 + man * 0.025 + (big ? 0.05 : 0); let z, y = 0.085, pt = 0;
      if (u < D) { const w = u / D; z = (0.5 - w) * L; pt = w < 0.18 ? -(0.18 - w) * 1.9 * (1 - me) * an : w > 0.6 ? (w - 0.6) * (1.7 + corre) * an : 0; if (pt > 0) y += sen(pt) * 0.125; } else { const w = (u - D) / (1 - D), e = w * w * (3 - 2 * w); z = (e - 0.5) * L; y += sen(w * Math.PI) * (0.075 + corre * 0.24) * (1 - me * 0.8) + (1 - w) ** 2 * 0.08 * an; pt = (lerp(0.7 + corre * 0.5, -0.3, e) + me * 0.5) * an; }
      const e = P.pe[i]; e[0] = g * ab + P.b[0] * 0.25; e[1] = lerp(0.085, y, an); e[2] = z * an + (1 - an) * (i === i0 ? 0.1 : -0.09) - 0.02 + corre * -0.05; P.pp[i] = pt * an; P.py[i] = g * (0.1 + me * 0.55 + (big ? 0.2 : 0)); P.jo[i][0] = g * (0.16 + me * 0.3 + (big ? 0.2 : 0)); P.jo[i][1] = 0; P.jo[i][2] = 1;
      if (perto) { const wx = q.x + (cos(q.yaw) * e[0] + sen(q.yaw) * e[2]) * s, wz = q.z + (cos(q.yaw) * e[2] - sen(q.yaw) * e[0]) * s, h = (Z.g(wx, wz) - c.gy) / s; if (c.solo && Math.abs(h) < 0.4) e[1] += h; }
    }
    // braços: soltos, um esticado ou os dois quando está perto
    const quer = clamp((13 - l) / 7, 0, 1), jeito = c.est; for (let i = 0; i < 2; i++) {
      const g = i ? -1 : 1, bal = sen(f2 + (i ? 0 : 3.1416)) * an, h = P.mao[i], fr = corre > 0.4 ? corre : 0, est = big ? 0.1 : clamp((jeito === 3 ? 0.9 : jeito === 1 && i === i0 ? 0.95 : 0.12) + quer * (jeito === 0 ? 0.45 : 0.75), 0, 1) * (1 - fr * 0.45), tr = sen(T * 3.1 + i * 2 + c.sd) * 0.03; let x = g * (0.29 + (big ? 0.16 : 0)), y = P.b[1] - 0.16 + tr * 0.5, z = 0.12 + P.pr[0] * 0.42 + bal * (0.17 + corre * 0.16);
      if (fr) { x = lerp(x, g * 0.3, fr); y = lerp(y, 1.02 + bal * 0.17, fr); z = lerp(z, 0.2 + bal * 0.34, fr); } x = lerp(x, g * (0.17 + 0.05 * sen(T * 1.3 + i * 3)), est); y = lerp(y, 1.33 + tr + c.torto * 0.3 * g + bal * 0.03 - (jeito === 0 ? 0.12 : 0), est); z = lerp(z, 0.56 + tr + bal * 0.05 + ln * 0.25, est); h[0] = x; h[1] = y - tp * 0.35; h[2] = z + tp * 0.25; const o = P.cot[i]; o[0] = g * lerp(0.45, 0.8, est); o[1] = lerp(-0.2, -0.65, est) - fr * 0.3; o[2] = -0.8; P.ma[i] = lerp(0.15, -0.35, est) + tr; P.mt[i] = lerp(0, 0.5, est) * -g; P.omb[i] = 0;
      if (big) { h[1] += 0.04; h[2] += 0.1; }
    }
    // reação: o ombro atingido vai para trás
    if (m.oy) { const i = c.obr || 0, h = P.mao[i]; h[2] -= m.oy * 0.5; h[1] += m.oy * 0.25; h[0] += (i ? -1 : 1) * m.oy * 0.3; }
    if (q.fuse > 0 || q.gri > 0) { const w = sen(T * 46); P.b[0] += w * 0.012; P.pr[0] = -0.25 + w * 0.05; P.cr[0] = -0.65 + w * 0.06; P.jaw = 1.05; for (let i = 0; i < 2; i++) { const h = P.mao[i], g = i ? -1 : 1; h[0] = g * 0.52; h[1] = 1.02 + w * 0.02; h[2] = -0.1; P.ma[i] = -0.6; } }
    if (q.atk > 0) golpe(q, c, big);
    if (q.k === 'scream') P.jaw = Math.max(P.jaw, 0.5); if (q.k === 'noel' || q.k === 'bomb') { P.pr[0] -= 0.12; for (let i = 0; i < 2; i++) { P.mao[i][0] += (i ? -1 : 1) * 0.13; P.pe[i][0] += (i ? -1 : 1) * 0.05; } }
    if (q.crawl) rasteja(q, c, T, dt); if (q.rise > 0) nasce(q, c); if (Z.agar && Z.agar.q === q) prende(Z, q, c, T);
    c.yaw = q.yaw + (q.crawl ? sen(c.ph * 6.28) * 0.14 : 0);
  };
  // golpe: recolhe com o corpo todo, solta e passa do ponto. B = instante em que machuca, E = fim
  const TAPA = [[0, [0.27, 1.1, 0.34]], [0.62, [0.66, 1.6, -0.22]], [0.84, [0.64, 1.62, -0.2]], [1, [-0.06, 1.42, 0.62]], [1.22, [-0.4, 1.2, 0.36]], [2, [0.25, 1.05, 0.32]]], SOCO = [[0, [0.27, 1.15, 0.34]], [0.62, [0.32, 1.98, -0.2]], [0.84, [0.3, 1.98, -0.16]], [1, [0.05, 1.36, 0.64]], [1.25, [0.1, 0.9, 0.5]], [2, [0.25, 1.05, 0.32]]], GARRA = [[0, [0.25, 1.2, 0.4]], [0.6, [0.6, 1.52, 0.1]], [0.82, [0.6, 1.5, 0.08]], [1, [0.12, 1.4, 0.66]], [1.5, [0.09, 1.36, 0.5]], [2, [0.2, 1.2, 0.42]]];
  const k3 = (o, u, K, g) => { for (let i = 1; i < K.length; i++) if (u <= K[i][0] || i === K.length - 1) { const a = K[i - 1][1], b = K[i][1], t = liso((u - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); o[0] = g * lerp(a[0], b[0], t); o[1] = lerp(a[1], b[1], t); o[2] = lerp(a[2], b[2], t); return; } };
  ATOR.tempo = q => { const K = KIND[q.k] || {}; return [q.atkB || K.atkB || 0.42, q.atkF || K.atkF || 0.85]; };
  const golpe = (q, c, big) => {
    const [B, E] = ATOR.tempo(q), a = q.atk, u = a < B ? a / B : 1 + Math.min((a - B) / (E - B), 1), gp = q.gp === undefined ? 0 : q.gp, i = (q.gm || 1) > 0 ? 0 : 1, g = i ? -1 : 1, e = Math.min(u / 0.3, 1) * Math.min((2 - u) / 0.4, 1), arma = u < 0.84 ? liso(u / 0.62) : 1 - liso((u - 0.84) / 0.16), solta1 = u < 0.84 ? 0 : u < 1 ? liso((u - 0.84) / 0.16) : 1 - liso((u - 1.1) / 0.9), H = V.t || (V.t = V());
    P.b[1] -= arma * 0.07 + solta1 * 0.05; P.b[2] += -arma * 0.07 + solta1 * 0.2; P.br[0] += solta1 * 0.18 - arma * 0.08; P.cr[0] += -arma * 0.35 - solta1 * 0.15; P.jaw += arma * 0.55 + solta1 * 0.35; const ad = P.pe[i ? 0 : 1]; ad[2] = lerp(ad[2], 0.34, solta1 * 0.8);
    const mv = (n, K, s) => { k3(H, u, K, s); const h = P.mao[n]; for (let j = 0; j < 3; j++) h[j] = lerp(h[j], H[j] + (j === 2 ? P.b[2] : 0), e); P.cot[n][0] = s * lerp(0.7, 1, arma); P.cot[n][1] = -0.35; P.cot[n][2] = -0.55; P.ma[n] = lerp(P.ma[n], arma * -0.7 + solta1 * 0.3, e); };
    if (gp === 2) { P.pr[0] += -arma * 0.42 + solta1 * 0.42; mv(0, GARRA, 1); mv(1, GARRA, -1); P.cr[0] -= solta1 * 0.2; }
    else if (gp === 1) { P.pr[0] += -arma * 0.3 + solta1 * 0.5; P.pr[1] += g * (arma * 0.35 - solta1 * 0.3); mv(i, SOCO, g); if (big) mv(1 - i, SOCO, -g); }
    else { P.pr[1] += g * (arma * 0.75 - solta1 * 0.75); P.pr[0] += -arma * 0.12 + solta1 * 0.25; mv(i, TAPA, g); }
    if (big) for (let n = 0; n < 2; n++) P.mao[n][0] *= 1.12;
  };
  const rasteja = (q, c, T, dt) => {
    const f = c.ph * 6.28319 * 1, ae = q.atk > 0 ? sen(Math.min(q.atk / 0.85, 1) * Math.PI) : 0; P.b[0] = sen(f) * 0.05; P.b[1] = 0.15 + Math.max(sen(2 * f), 0) * 0.015; P.b[2] = -0.35; P.br[0] = 1.42; P.br[1] = 0; P.br[2] = sen(f) * 0.16; P.pr[0] = -0.22 - ae * 0.3; P.pr[1] = 0; P.pr[2] = -sen(f) * 0.24; P.cr[0] = -0.95 + sen(T * 2) * 0.06; P.cr[1] = sen(f) * 0.2; P.cr[2] = c.pend * 0.4; P.jaw = 0.35 + ae * 0.5;
    for (let i = 0; i < 2; i++) { const g = i ? -1 : 1, w = (c.ph + i * 0.5) % 1, h = P.mao[i], ap = w < 0.6; h[0] = g * (0.3 - (ap ? w * 0.12 : 0)); h[1] = 0.04 + (ap ? 0 : sen((w - 0.6) / 0.4 * Math.PI) * 0.16); h[2] = ap ? lerp(0.82, 0.28, w / 0.6) : lerp(0.28, 0.82, liso((w - 0.6) / 0.4)); if (ae && i === c.lado) { h[1] = 0.1 + ae * 0.55; h[2] = 0.62 + ae * 0.2; } P.cot[i][0] = g; P.cot[i][1] = 0.55; P.cot[i][2] = -0.2; P.ma[i] = 0.1; P.mt[i] = 0; const e = P.pe[i], rui = i === c.lado; e[0] = g * (0.13 + (rui ? 0.12 : 0)); e[1] = 0.07; e[2] = -1.18 + (rui ? 0.04 : sen(f) * 0.12 + 0.1); P.pp[i] = 1.45; P.py[i] = g * (rui ? 1.1 : 0.3); P.jo[i][0] = g * 0.8; P.jo[i][1] = -0.1; P.jo[i][2] = 0.3; }
  };
  const nasce = (q, c) => { // sai da terra: mão, cabeça, tronco, joelho
    const r = q.rise, u = 1 - r, a = liso(u / 0.65), b = liso((u - 0.6) / 0.4), des = 1.75 * (1 - a) ** 1.15; P.b[1] = lerp(0.62, P.b[1], b) - des; P.br[0] = lerp(0.5, P.br[0], b); P.pr[0] = lerp(0.35 + sen(u * 9) * 0.15, P.pr[0], b); P.cr[0] = lerp(-0.7, P.cr[0], b); P.jaw = lerp(0.7, P.jaw, b);
    for (let i = 0; i < 2; i++) { const g = i ? -1 : 1, h = P.mao[i], w = sen(u * 15 + i * 2.6), y = Math.max(0.05, Math.min(0.12 + w * 0.2, 1.95 - des)); h[0] = lerp(g * 0.34, h[0], b); h[1] = lerp(Math.min(y, P.b[1] + 0.98), h[1], b); h[2] = lerp(0.34 + w * 0.09, h[2], b); P.cot[i][1] = lerp(0.6, P.cot[i][1], b); P.cot[i][0] = g; const e = P.pe[i]; e[1] = lerp(e[1] - des + (i === c.lado ? 0 : 0.05), e[1], b); e[2] = lerp(i === c.lado ? 0.22 : -0.42, e[2], b); if (i !== c.lado) P.pp[i] = lerp(1.1, P.pp[i], b); }
  };
  const prende = (Z, q, c, T) => { // em cima de quem caiu
    const p = Z.p, s = q.s, l = hyp(p.x - q.x, p.z - q.z) / s, f = Z.queda || 0, e = (Z.agar.e || 0), w = sen(T * 11) * 0.03, mord = Math.max(0, sen(T * 4.4)), Lp = (a, b) => lerp(a, b, liso(f)); const z = l - 1.12 - e * 0.12; P.b[0] = Lp(P.b[0], w); P.b[1] = Lp(P.b[1], 0.62 + e * 0.08); P.b[2] = Lp(P.b[2], z); P.br[0] = Lp(P.br[0], 0.72); P.br[1] = w; P.br[2] = w; P.pr[0] = Lp(P.pr[0], 0.32 - e * 0.35 + mord * 0.1); P.pr[1] = w * 3; P.pr[2] = w * 2; P.cr[0] = Lp(P.cr[0], -0.3 - mord * 0.22); P.cr[1] = sen(T * 3.1) * 0.2; P.cr[2] = sen(T * 2.2) * 0.25; P.jaw = 0.25 + mord * 0.75;
    for (let i = 0; i < 2; i++) { const g = i ? -1 : 1, h = P.mao[i], o = P.pe[i]; h[0] = Lp(h[0], g * 0.21); h[1] = Lp(h[1], 0.42 + w); h[2] = Lp(h[2], l - 0.36 - e * 0.1); P.cot[i][0] = g; P.cot[i][1] = 0.1; P.cot[i][2] = -0.4; P.ma[i] = -0.2; o[0] = Lp(o[0], g * 0.24); o[1] = Lp(o[1], 0.1); o[2] = Lp(o[2], z - 0.42); P.pp[i] = Lp(P.pp[i], 1.2); P.jo[i][0] = g * 0.5; P.jo[i][1] = -0.6; P.jo[i][2] = 0.8; }
  };

  // ---------- queda: 15 pontos ligados, com chão ----------
  const RP = [RE.bacia, RE.cab, CAB, ...O2, ...C2, ...P2, ...Q2, ...J2, ...T2r], RAIO = [0.12, 0.08, 0.105, 0.075, 0.075, 0.05, 0.05, 0.04, 0.04, 0.09, 0.09, 0.062, 0.062, 0.05, 0.05], MS = [3, 2.5, 1.4, 1.6, 1.6, 0.8, 0.8, 0.5, 0.5, 2, 2, 1.2, 1.2, 0.7, 0.7];
  const LIG = [[0, 1], [1, 2], [1, 3], [1, 4], [3, 4], [0, 3], [0, 4], [0, 9], [0, 10], [9, 10], [9, 1], [10, 1], [9, 3], [10, 4], [9, 4], [10, 3], [3, 5], [4, 6], [5, 7], [6, 8], [9, 11], [10, 12], [11, 13], [12, 14]].map(([a, b], i) => [a, b, tam(RP[a], RP[b]), i > 9 && i < 16 ? 0.35 : i === 0 ? 0.7 : 1]), MIN = [[3, 7, 0.24], [4, 8, 0.24], [9, 13, 0.56], [10, 14, 0.5], [13, 1, 0.92], [14, 1, 0.86], [11, 12, 0.15], [13, 14, 0.13], [2, 0, 0.6], [2, 3, 0.21], [2, 4, 0.21], [7, 0, 0.17], [8, 0, 0.17], [11, 1, 0.58], [12, 1, 0.52], [5, 0, 0.24], [6, 0, 0.24], [2, 11, 0.36], [2, 12, 0.36]];
  ATOR.cai = (Z, q, c) => { // começa da última pose, com o empurrão do tiro
    const N = 15, X = c.X = new Float64Array(N * 3), O = c.O = new Float64Array(N * 3), I = c.imp || { x: Math.sin(q.yaw) * -1, z: Math.cos(q.yaw) * -1, f: 1, p: 15, y: 0 }, s = q.s; for (let i = 0; i < N * 3; i++) X[i] = c.J[i]; c.ox = q.x; c.oy = q.y; c.oz = q.z; c.s = s; c.tq = 0; c.dorme = 0; const h = 1 / 90, vz = c.vel * 0.8, sy = sen(q.yaw), cy = cos(q.yaw), gx = rnd(0.7), gz = rnd(0.7);
    const alvo = { 2: [2, 1], 15: [1, 3, 4], 3: [3, 5], 4: [4, 6], 9: [9, 11], 10: [10, 12], 0: [0, 9, 10] }[I.p] || [1, 0], F0 = I.f / Math.sqrt(s);
    for (let i = 0; i < N; i++) { const alto = X[i * 3 + 1], w = alvo.includes(i) ? 2.6 : I.f > 3 ? 0.95 : 0.4 + alto * 0.12, vx = sy * vz + I.x * F0 * w + gx * alto * 0.5 + rnd(0.5), vy = I.y * (0.75 + acaso() * 0.4) + (I.f > 3 ? 0 : -0.3), vw = cy * vz + I.z * F0 * w + gz * alto * 0.5 + rnd(0.5); O[i * 3] = X[i * 3] - vx * h; O[i * 3 + 1] = alto - vy * h; O[i * 3 + 2] = X[i * 3 + 2] - vw * h; }
    c.dob = 0.16; c.bateu = 0;
  };
  const passo = (Z, c, dt) => {
    const X = c.X, O = c.O, N = 15, h = 1 / 90, s = c.s; c.ac = Math.min((c.ac || 0) + dt, 0.05); if (c.ac < h) return; const px = c.ox + X[0] * s, pz = c.oz + X[2] * s, piso = Math.max(Z.g(px, pz), Z.hfl ? Z.hfl(px, pz, c.oy + X[1] * s + 0.4) : -99), pl = piso > Z.g(px, pz) + 0.02, e = 0.5, g0 = (piso - c.oy) / s, gx = pl ? 0 : (Z.g(px + e, pz) - Z.g(px - e, pz)) / (2 * e), gz = pl ? 0 : (Z.g(px, pz + e) - Z.g(px, pz - e)) / (2 * e), G = 13.5 / Math.sqrt(s);
    while (c.ac >= h) {
      c.ac -= h; c.tq += h; let en = 0; for (let i = 0; i < N * 3; i += 3) for (let a = 0; a < 3; a++) { const x = X[i + a], v = (x - O[i + a]) * 0.993; O[i + a] = x; X[i + a] = x + v - (a === 1 ? G * h * h : 0); en += v * v; }
      for (let r = 0; r < 7; r++) {
        for (const [a, b, L, k] of LIG) { const i = a * 3, j = b * 3; let x = X[j] - X[i], y = X[j + 1] - X[i + 1], z = X[j + 2] - X[i + 2]; const d = hyp(x, y, z) || 1e-5, w = (d - L) / d * k / (MS[a] + MS[b]), u = w * MS[b], t = w * MS[a]; X[i] += x * u; X[i + 1] += y * u; X[i + 2] += z * u; X[j] -= x * t; X[j + 1] -= y * t; X[j + 2] -= z * t; }
        if (r % 2 === 0) for (const [a, b, L] of MIN) { const i = a * 3, j = b * 3, x = X[j] - X[i], y = X[j + 1] - X[i + 1], z = X[j + 2] - X[i + 2], d = hyp(x, y, z) || 1e-5; if (d >= L) continue; const w = (d - L) / d * 0.5; X[i] += x * w; X[i + 1] += y * w; X[i + 2] += z * w; X[j] -= x * w; X[j + 1] -= y * w; X[j + 2] -= z * w; }
        for (let i = 0; i < N; i++) { const k = i * 3, g = g0 + (X[k] - X[0]) * gx + (X[k + 2] - X[2]) * gz + RAIO[i] * c.gr; if (X[k + 1] < g) { if (!c.bateu && i < 5 && c.tq > 0.12) c.bateu = 1; X[k + 1] = g; const at = r ? 0.12 : 0.34; O[k] += (X[k] - O[k]) * at; O[k + 2] += (X[k + 2] - O[k + 2]) * at; if (O[k + 1] < g - 0.02) O[k + 1] = g; } }
      }
      c.dorme = en < 2.2e-5 ? c.dorme + 1 : 0; if (c.dorme > 16 || c.tq > 6) { c.parado = 1; break; }
    }
  };
  const W = (o, X, a, b) => { o[0] = X[b * 3] - X[a * 3]; o[1] = X[b * 3 + 1] - X[a * 3 + 1]; o[2] = X[b * 3 + 2] - X[a * 3 + 2]; return o; }, qd = [V(), V(), V(), V(), V()];
  ATOR.jogado = (Z, c, dt) => {
    const X = c.X, fal = c.falta || 0, [xd, yd, zd, u, w] = qd; if (!c.parado) passo(Z, c, dt); else if (c.pronto) return false; c.pronto = c.parado; const at = i => { a0[0] = X[i * 3]; a0[1] = X[i * 3 + 1]; a0[2] = X[i * 3 + 2]; return a0; };
    const quadro = (f, a, b, y, rest, i, k = 1) => { W(xd, X, a, b); const d = xd[0] * y[0] + xd[1] * y[1] + xd[2] * y[2]; for (let j = 0; j < 3; j++) xd[j] -= y[j] * d; uni(xd); crz(zd, xd, y); for (let j = 0; j < 3; j++) { f.R[j * 3] = xd[j] * k; f.R[j * 3 + 1] = y[j] * k; f.R[j * 3 + 2] = zd[j] * k; } poe(f, rest, at(i)); };
    uni(W(yd, X, 0, 1)); quadro(F[0], 10, 9, yd, RE.bacia, 0); quadro(F[1], 4, 3, yd, RE.cab, 1); const zp = [zd[0], zd[1], zd[2]], xp = [xd[0], xd[1], xd[2]]; uni(W(yd, X, 1, 2)); quadro(F[2], 4, 3, yd, RE.cab, 1, (c.esc && c.esc.cab || 1) * 1.06); eul(T1, 0.42, 0, c.jt || 0); mul(F[3].R, F[2].R, T1); leva(a1, F[2], RE.queixo); poe(F[3], RE.queixo, a1); if (fal & 1) { some(F[2], at(1)); some(F[3], a0); }
    for (let i = 0; i < 2; i++) for (let k = 0; k < 2; k++) { // braço e perna
      const A = k ? 9 + i : 3 + i, M1 = A + 2, E1 = A + 4, B1 = k ? BC[i] : BB[i], B2 = k ? BT[i] : BB[i]; uni(W(u, X, A, M1)); uni(W(w, X, M1, E1)); crz(v3, u, w); const L = hyp(v3[0], v3[1], v3[2]), g = k ? 1 : -1; crz(v1, [zp[0] * g, zp[1] * g, zp[2] * g], u); uni(v1); const K = Math.max(0.22 - L, 0) * 3; for (let j = 0; j < 3; j++) v3[j] += v1[j] * K; if (v3[0] * v1[0] + v3[1] * v1[1] + v3[2] * v1[2] < 0) for (let j = 0; j < 3; j++) v3[j] = v1[j] * 0.6 + v3[j] * -0.4; const ort = d => { const q = v3[0] * d[0] + v3[1] * d[1] + v3[2] * d[2]; v4[0] = v3[0] - d[0] * q; v4[1] = v3[1] - d[1] * q; v4[2] = v3[2] - d[2] * q; return uni(v4); };
      osso(F[(k ? 10 : 4) + i], B1, u, ort(u), k ? Q2[i] : O2[i], at(A)); osso(F[(k ? 12 : 6) + i], B2, w, ort(w), k ? J2[i] : C2[i], at(M1)); at(E1); if (!k) { const b = 0.35; crz(v5, w, v4); v1[0] = w[0] * cos(b) + v4[0] * sen(b); v1[1] = w[1] * cos(b) + v4[1] * sen(b); v1[2] = w[2] * cos(b) + v4[2] * sen(b); ort(v1); osso(F[8 + i], BB[i], v1, v4, P2[i], a0, (c.esc && c.esc.mao) || 1); } else { crz(v5, v4, w); const b = -0.55; for (let j = 0; j < 3; j++) v1[j] = v5[j] * -cos(b) * -1 + w[j] * -sen(b); if (v1[0] * zp[0] + v1[1] * zp[1] + v1[2] * zp[2] < -0.75 && 0) v1[0] *= -1; uni(v1); ort(v1); osso(F[14 + i], BP, v1, v4, T2r[i], a0, (c.esc && c.esc.pe) || 1); }
      if (fal & ((k ? 8 : 2) << i)) { at(M1); some(F[(k ? 12 : 6) + i], a0); some(F[(k ? 14 : 8) + i], a0); }
    }
    grava(c.row, 0); return true;
  };
}
