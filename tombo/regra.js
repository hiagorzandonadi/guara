// Regras do Tombo: uma ilha equilibrada na ponta de uma pedra. O peso de cada bicho inclina a ilha de verdade, e quem perde o pé cai no mar.
// Time 0 mora em +z, time 1 em -z. Posições são no chão da ilha (x, z); inc é a inclinação, em radianos. Não desenha nada.
const RG = (() => {
  const { hypot, abs, min, max, sin, cos, exp, sign, atan2 } = Math, lim = (x, a, b) => x < a ? a : x > b ? b : x, G = 19, R0 = 10, CASA = 5.4, TEMPO = 120, PONTOS = 3, ANEIS = [10, 8.8, 7.6, 6.4], QUEDA = [40, 70, 100];
  // c energia, m peso, r tamanho, v pressa, g firmeza no chão, f empurrão, t tempo que fica
  const CARTAS = {
    capivara: { n: 'Capivara', c: 3, m: 5, r: 0.95, v: 1.7, g: 0.37, f: 9, t: 24, d: 'Pesada e firme. Quase não escorrega.' },
    onca: { n: 'Onça', c: 4, m: 3, r: 0.85, v: 3.6, g: 0.27, f: 21, t: 20, d: 'Corre e dá o empurrão mais forte.' },
    tatu: { n: 'Tatu-bola', c: 2, m: 1.6, r: 0.62, v: 8, g: 0.5, f: 15, t: 6, d: 'Rola reto e atropela quem estiver na frente.' },
    anta: { n: 'Anta', c: 5, m: 9, r: 1.25, v: 1.1, g: 0.3, f: 12, t: 24, slam: 3.4, d: 'A mais pesada. Cai fazendo a ilha pular.' },
    muriqui: { n: 'Muriqui', c: 3, m: 1.5, r: 0.6, v: 4.3, g: 0.33, f: 3, t: 15, d: 'O macaco de Caratinga. Agarra o galo e puxa para a beira.' },
    sapo: { n: 'Sapo', c: 2, m: 1.3, r: 0.6, v: 4.6, g: 0.3, f: 6, t: 16, d: 'Pula por cima de todos e empurra onde cai.' },
    jacare: { n: 'Jacaré', c: 3, m: 4, r: 1.1, v: 1.5, g: 0.55, f: 11, t: 22, d: 'Vira muro no meio da ilha. Não sai do lugar.' },
    guara: { n: 'Guará', c: 4, m: 0, r: 0.6, v: 7, g: 0, f: 0, t: 8, voa: 1, d: 'Voa até o galo e sopra tudo para fora com as asas.' },
    coco: { n: 'Coco', c: 2, m: 2, r: 0.5, truque: 1, d: 'Cai onde você quiser e espalha quem está perto.' },
    quiabo: { n: 'Quiabo', c: 2, truque: 1, raio: 3.1, d: 'Baba no chão: ninguém para em pé em cima.' },
    onda: { n: 'Onda', c: 4, truque: 1, todo: 1, d: 'O mar varre a ilha e empurra os rivais.' },
    raiz: { n: 'Raiz', c: 2, truque: 1, todo: 1, d: 'Prende o seu galo no chão por seis segundos.' }
  }, GALO = { n: 'Galo', m: 4, r: 0.8, v: 3.4, g: 0.38, f: 5 }, FB = 0.36, FE = 0.4;
  const INICIAL = ['capivara', 'onca', 'tatu', 'anta', 'sapo', 'jacare', 'coco', 'quiabo'], ORDEM = Object.keys(CARTAS), info = k => CARTAS[k] || GALO;

  const jogador = (time, i, nome, deck, ia) => ({ i, time, nome, ia, deck: deck.slice(), mao: [], fila: [], en: 4, mx: 0, mz: 0, ax: null, az: 0, usou: 0, der: 0 });
  // gente: [{ time, nome, deck, ia }]
  const mundo = (gente, op = {}) => { const W = { op: { g: 1, ...op }, P: [], u: [], z: [], ondas: [], inc: { x: 0, z: 0 }, vi: { x: 0, z: 0 }, R: R0, anel: 0, t: 0, pts: [0, 0], ev: [], id: 1, fim: 0, pausa: 0 }; gente.forEach((g, i) => { const p = jogador(g.time, i, g.nome, g.deck || INICIAL, g.ia); p.fila = p.deck.slice().sort(() => Math.random() - 0.5); p.mao = p.fila.splice(0, 4); W.P.push(p); }); for (const p of W.P) chefe(W, p, 0); return W; };
  const casa = (W, p) => { const L = W.P.filter(q => q.time === p.time), k = L.indexOf(p); return [L.length > 1 ? (k ? 2.4 : -2.4) : 0, (p.time ? -1 : 1) * min(CASA, W.R - 2.4)]; };
  const chefe = (W, p, y) => { const [x, z] = casa(W, p); p.ax = null; const u = { id: W.id++, k: 'galo', o: p.i, time: p.time, x, z, y, vx: 0, vy: 0, vz: 0, ang: p.time ? 0 : Math.PI, cd: 0, chao: y <= 0, prot: 2.6, t: 1e9 }; W.u.push(u); return u; };
  const galoDe = (W, p) => W.u.find(u => u.k === 'galo' && u.o === p.i);
  const pode = (W, p, k, x, z) => { const C = CARTAS[k]; if (!C || W.fim || p.en < C.c || !p.mao.includes(k)) return false; if (C.todo) return true; if (hypot(x, z) > W.R - 0.5) return false; return !!C.truque || z * (p.time ? -1 : 1) > -0.3; };
  const joga = (W, p, k, x, z) => {
    if (!pode(W, p, k, x, z)) return false; const C = CARTAS[k], s = p.time ? 1 : -1; p.en -= C.c; p.usou++; const i = p.mao.indexOf(k); p.fila.push(k); p.mao[i] = p.fila.shift(); W.ev.push({ k: 'joga', c: k, o: p.i, x, z });
    if (k === 'quiabo') W.z.push({ x, z, r: C.raio, t: 7 }); else if (k === 'onda') W.ondas.push({ time: p.time, z: -s * (W.R + 2), s, ja: [] }); else if (k === 'raiz') { for (const u of W.u) if (u.k === 'galo' && u.o === p.i) u.raiz = 6; }
    else W.u.push({ id: W.id++, k, o: p.i, time: p.time, x, z, y: C.voa ? 6 : 9, vx: 0, vy: C.voa ? 0 : -9, vz: 0, ang: p.time ? 0 : Math.PI, cd: 0.4, chao: false, novo: 1, t: C.t || 9 }); return true;
  };
  const empurra = (W, x, z, raio, f, time, menos) => { for (const u of W.u) { if (u === menos || u.time === time || u.cai || u.y > 2 || u.prot > 0) continue; const dx = u.x - x, dz = u.z - z, d = hypot(dx, dz) || 0.01, r = info(u.k).r; if (d > raio + r) continue; const k = f * FE * (1 - 0.6 * d / (raio + r)) / (info(u.k).m * 0.5 + 1); u.vx += dx / d * k; u.vz += dz / d * k; if (u.chao) { u.vy = min(4, k * 0.45); u.chao = false; u.y = 0.01; } } };
  const pousa = (W, u, C) => {
    const v = -u.vy; u.y = 0; u.vy = 0; u.chao = true; const peso = C.m || 1; if (u.novo || u.k === 'sapo') { const k = u.novo ? 0.0052 : 0.004; W.vi.x += u.x * peso * k; W.vi.z += u.z * peso * k; W.ev.push({ k: 'baque', c: u.k, x: u.x, z: u.z, f: peso, o: u.o }); }
    if (u.novo) { u.novo = 0; empurra(W, u.x, u.z, C.slam || (u.k === 'coco' ? 2.3 : 1.5), C.slam ? 34 : u.k === 'coco' ? 27 : 6 + peso * 1.5, u.time, u); if (u.k === 'coco') u.fora = 1; if (u.k === 'tatu') { const g = alvo(W, u); u.ang = g ? atan2(g.x - u.x, g.z - u.z) : u.time ? 0 : Math.PI; } } else if (u.k === 'sapo') empurra(W, u.x, u.z, 1.5, 11, u.time, u); return v;
  };
  const alvo = (W, u) => { let m = 1e9, b = null; for (const q of W.u) if (q.k === 'galo' && q.time !== u.time && !q.cai) { const d = hypot(q.x - u.x, q.z - u.z); if (d < m) { m = d; b = q; } } return b; };
  const perto = (W, u, raio) => { let m = raio, b = null; for (const q of W.u) if (q.time !== u.time && !q.cai && !info(q.k).voa && q.y < 1.5) { const d = hypot(q.x - u.x, q.z - u.z); if (d < m) { m = d; b = q; } } return b; };

  const passo = (W, dt) => {
    if (W.fim) return; W.t += dt; const rapido = W.t > 60 ? 1.7 : 1; for (const p of W.P) p.en = min(10, p.en + dt / 2.1 * rapido);
    while (W.anel < 3 && W.t > QUEDA[W.anel]) { W.anel++; W.R = ANEIS[W.anel]; W.ev.push({ k: 'racha', a: W.anel }); }
    let tx = 0, tz = 0; for (const u of W.u) if (u.chao && !u.cai) { const m = info(u.k).m; tx += u.x * m; tz += u.z * m; }
    const I = W.inc, vi = W.vi; vi.x += (0.0235 * tx - 5.6 * I.x - 2.5 * vi.x) * dt; vi.z += (0.0235 * tz - 5.6 * I.z - 2.5 * vi.z) * dt; I.x += vi.x * dt; I.z += vi.z * dt; const mi = hypot(I.x, I.z); if (mi > 0.43) { I.x *= 0.43 / mi; I.z *= 0.43 / mi; vi.x *= 0.5; vi.z *= 0.5; }
    for (const z of W.z) z.t -= dt; W.z = W.z.filter(z => z.t > 0);
    for (const o of W.ondas) { o.z += o.s * 13 * dt; for (const u of W.u) if (u.time !== o.time && !o.ja.includes(u.id) && !u.cai && !info(u.k).voa && (u.z - o.z) * o.s < 0.6 && u.y < 2.5) { o.ja.push(u.id); if (!(u.prot > 0)) { u.vz += o.s * 19 / (info(u.k).m * 0.5 + 2.6); if (u.chao) { u.chao = false; u.y = 0.01; u.vy = 1.8; } } } } if (W.ondas.length) W.ondas = W.ondas.filter(o => abs(o.z) < W.R + 4 || o.z * o.s < 0);
    const ix = G * W.op.g * sin(I.x), iz = G * W.op.g * sin(I.z);
    for (const u of W.u) {
      const C = info(u.k); u.t -= dt; u.cd -= dt; if (u.prot > 0) u.prot -= dt; if (u.raiz > 0) u.raiz -= dt; if (u.preso > 0) u.preso -= dt;
      if (u.cai) { u.vy -= G * dt; u.y += u.vy * dt; u.x += u.vx * dt; u.z += u.vz * dt; if (u.y < -11) { u.fora = 1; W.ev.push({ k: 'agua', c: u.k, x: u.x, z: u.z, o: u.o }); if (u.k === 'galo') W.caiu = (W.caiu || []).concat(u); } continue; }
      if (C.voa) { const g = alvo(W, u); u.y += (2.7 - u.y) * 2 * dt; if (u.t < 1.2) { u.y += 7 * dt; if (u.t <= 0) u.fora = 1; continue; } if (g) { const h = hypot(g.x, g.z) || 1, gx = g.x - g.x / h * 2.6, gz = g.z - g.z / h * 2.6, dx = gx - u.x, dz = gz - u.z, d = hypot(dx, dz); u.x += dx / (d || 1) * min(d, C.v * dt); u.z += dz / (d || 1) * min(d, C.v * dt); u.ang = atan2(g.x - u.x, g.z - u.z); u.sopra = d < 1.6; if (u.sopra) for (const q of W.u) if (q.time !== u.time && !q.cai && !(q.prot > 0) && !info(q.k).voa) { const e = hypot(q.x - u.x, q.z - u.z); if (e < 4.4) { const k = 21 / (info(q.k).m * 0.55 + 2.2) * (q.raiz > 0 ? 0.2 : 1) * dt; q.vx += (q.x - u.x) / (e || 1) * k; q.vz += (q.z - u.z) / (e || 1) * k; } } } continue; }
      if (!u.chao) { u.vy -= G * 1.15 * dt; u.y += u.vy * dt; if (u.y <= 0 && hypot(u.x, u.z) <= W.R + 0.15) pousa(W, u, C); }
      let qx = 0, qz = 0, firme = C.g;
      if (u.k === 'galo') { const p = W.P[u.o]; if (hypot(p.mx, p.mz) > 0.08) { qx = p.mx * C.v; qz = p.mz * C.v; p.ax = null; } else if (p.ax !== null) { const dx = p.ax - u.x, dz = p.az - u.z, d = hypot(dx, dz); if (d < 0.3) p.ax = null; else { qx = dx / d * C.v; qz = dz / d * C.v; } } if (u.raiz > 0) { firme = 1.6; qx = qz = 0; } }
      else if (u.k === 'tatu') { qx = sin(u.ang) * C.v; qz = cos(u.ang) * C.v; if (hypot(u.x, u.z) > W.R - 0.8) firme = 0.05; }
      else if (u.t <= 0) { const h = hypot(u.x, u.z) || 1; qx = u.x / h * 5; qz = u.z / h * 5; firme = 0.8; u.sai = 1; }
      else {
        const g = alvo(W, u), n = u.k === 'muriqui' ? null : perto(W, u, 3.2), a = n || g; if (a) {
          const dx = a.x - u.x, dz = a.z - u.z, d = hypot(dx, dz) || 1, s = u.time ? 1 : -1; let w = C.v; if (u.k === 'jacare' && u.z * s > 1.5 && !n) w = 0;
          if (u.k === 'sapo') { w = 0; if (u.chao && u.cd <= 0) { u.cd = 1.15; u.chao = false; u.vy = 7.4; u.y = 0.01; const l = min(C.v, d / 0.68); u.vx = dx / d * l; u.vz = dz / d * l; u.ang = atan2(dx, dz); W.ev.push({ k: 'pulo', x: u.x, z: u.z }); } }
          if (u.k === 'muriqui' && a.k === 'galo' && d < C.r + info(a.k).r + 0.3 && u.y < 1) { if (!(a.prot > 0)) { u.garra = a.id; a.preso = 0.2; const h = hypot(a.x, a.z) || 1; qx = a.x / h * 1.6; qz = a.z / h * 1.6; a.vx += a.x / h * 4.2 * dt * (a.raiz > 0 ? 0 : 1); a.vz += a.z / h * 4.2 * dt * (a.raiz > 0 ? 0 : 1); firme = 0.6; w = 0; } } else u.garra = 0;
          if (w) { qx = dx / d * w; qz = dz / d * w; }
          if (w || n) { let da = atan2(dx, dz) - u.ang; da = atan2(sin(da), cos(da)); u.ang += da * min(1, 7 * dt); }
        }
      }
      if (u.k === 'galo') { const w = hypot(qx, qz) > 0.4 ? atan2(qx, qz) : u.time ? 0 : Math.PI; let da = w - u.ang; da = atan2(sin(da), cos(da)); u.ang += da * min(1, 8 * dt); }
      if (u.chao) {
        for (const z of W.z) if (hypot(u.x - z.x, u.z - z.z) < z.r) { firme *= u.raiz > 0 ? 0.8 : 0.12; u.baba = 0.3; } if (u.preso > 0) firme *= 0.6; if (u.prot > 0) firme = 2;
        let ax = (qx - u.vx) * 9 - ix, az = (qz - u.vz) * 9 - iz; const m = hypot(ax, az), lim1 = firme * G; if (m > lim1) { ax *= lim1 / m; az *= lim1 / m; } u.vx += (ix + ax) * dt; u.vz += (iz + az) * dt; u.esc = m > lim1 && hypot(u.vx, u.vz) > 1;
      } else { u.vx *= exp(-0.4 * dt); u.vz *= exp(-0.4 * dt); }
      if (u.baba > 0) u.baba -= dt; u.x += u.vx * dt; u.z += u.vz * dt;
      if (hypot(u.x, u.z) > W.R + 0.1 && u.y < 1.2) { if (u.prot > 0) { const h = hypot(u.x, u.z); u.x *= W.R / h; u.z *= W.R / h; } else if (u.k === 'galo' && !u.asa) { u.asa = 1; const h = hypot(u.x, u.z); u.x *= (W.R - 0.1) / h; u.z *= (W.R - 0.1) / h; u.vx = -u.x / h * 5; u.vz = -u.z / h * 5; u.vy = 6; u.y = 0.02; u.chao = false; u.garra = 0; W.ev.push({ k: 'asa', o: u.o, x: u.x, z: u.z }); } // uma vez por vida o galo bate asa e volta
        else { u.cai = 1; u.chao = false; u.vy = max(u.vy, 1.5); W.ev.push({ k: 'cai', c: u.k, o: u.o, x: u.x, z: u.z }); } }
    }
    const U = W.u; for (let i = 0; i < U.length; i++) for (let j = i + 1; j < U.length; j++) {
      const a = U[i], b = U[j], A = info(a.k), B = info(b.k); if (a.cai || b.cai || A.voa || B.voa || abs(a.y - b.y) > 1.1) continue; const dx = b.x - a.x, dz = b.z - a.z, d = hypot(dx, dz) || 0.01, s = A.r + B.r; if (d > s + 0.12) continue; const nx = dx / d, nz = dz / d;
      if (d < s) { const e = s - d, k = B.m / (A.m + B.m); a.x -= nx * e * k * 0.6; a.z -= nz * e * k * 0.6; b.x += nx * e * (1 - k) * 0.6; b.z += nz * e * (1 - k) * 0.6; const rv = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz; if (rv < 0) { a.vx += nx * rv * k * 1.1; a.vz += nz * rv * k * 1.1; b.vx -= nx * rv * (1 - k) * 1.1; b.vz -= nz * rv * (1 - k) * 1.1; } }
      if (a.time !== b.time) for (const [p, P, q, Q, z] of [[a, A, b, B, 1], [b, B, a, A, -1]]) if (p.cd <= 0 && p.chao && !(q.prot > 0) && p.k !== 'sapo' && P.f) { p.cd = p.k === 'tatu' ? 0.35 : 0.95; const f = P.f * FB / (Q.m * 0.5 + 1) * (q.raiz > 0 ? 0.25 : 1); q.vx += nx * z * f; q.vz += nz * z * f; if (q.chao && f > 1.6) { q.chao = false; q.y = 0.01; q.vy = min(3.4, 1 + f * 0.3); } p.bate = 0.25; W.ev.push({ k: 'bate', x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, f, c: p.k }); }
    }
    for (const u of U) if (u.bate > 0) u.bate -= dt; W.u = U.filter(u => !u.fora);
    // galo no mar: ponto para o outro lado e a ilha recomeça a balançar do meio
    if (W.caiu) { for (const u of W.caiu) { const p = W.P[u.o], g = 1 - p.time; W.pts[g]++; W.ev.push({ k: 'ponto', time: g, o: u.o, x: u.x, z: u.z }); if (W.pts[g] >= PONTOS) { W.fim = g + 1; W.ev.push({ k: 'fim' }); break; } const n = chefe(W, p, 8); n.vy = 0; W.vi.x *= 0.2; W.vi.z *= 0.2; } W.caiu = null; }
    if (!W.fim && W.t >= TEMPO + 30 && W.pts[0] !== W.pts[1]) { W.fim = W.pts[0] > W.pts[1] ? 1 : 2; W.ev.push({ k: 'fim' }); } if (!W.fim && W.t >= TEMPO + 30 && W.R > 3.6) W.R -= dt * 0.09;
  };

  // robô: n de 0 (calmo) a 4 (craque)
  const robo = (W, p, dt) => {
    const M = p.ia, n = M.n, s = p.time ? 1 : -1, g = galoDe(W, p), a = { x: W.inc.x, z: W.inc.z }; if (!g || W.fim) return; M.p = (M.p === undefined ? 1.5 : M.p) - dt; M.a = (M.a || 0) - dt;
    if (M.a <= 0) { M.a = 0.5 - n * 0.09; const k = [1, 4, 8, 10, 11][n], q = [0, 0.3, 1, 2, 3][n]; let x = -a.x * k, z = casa(W, p)[1] * [1.05, 0.8, 0.5, 0.5, 0.5][n] - a.z * k; for (const u of W.u) if (u.time !== p.time && !u.cai && !info(u.k).voa) { const dx = g.x - u.x, dz = g.z - u.z, d = hypot(dx, dz) || 1; if (d < 3.4) { x += dx / d * q * (3.4 - d); z += dz / d * q * (3.4 - d); } } const h = hypot(x, z), l = W.R - 3; if (h > l) { x *= l / h; z *= l / h; } p.ax = x; p.az = z; }
    if (M.p > 0) return; M.p = [5.5, 3, 1.1, 0.65, 0.4][n] * (0.7 + Math.random() * 0.6); const mao = p.mao.filter(k => CARTAS[k].c <= p.en), tem = k => mao.includes(k), rival = alvo(W, g); if (!mao.length || !rival) return;
    const perigo = -a.z * s, beira = hypot(g.x, g.z) > W.R - 2.1, ruim = perto(W, g, 3), erro = () => (Math.random() - 0.5) * [7, 4, 2, 1, 0.4][n], pp = (k, x, z) => { const h = hypot(x, z), l = W.R - 0.9; if (h > l) { x *= l / h; z *= l / h; } if (!CARTAS[k].truque && z * -s < 0) z = 0; return joga(W, p, k, x, z); };
    if (n > 0 && (beira || perigo > 0.17 || ruim && ruim.k === 'muriqui')) { if (tem('raiz') && (beira || perigo > 0.2)) return pp('raiz', 0, 0); if (ruim) { if (tem('coco')) { const d = hypot(ruim.x - g.x, ruim.z - g.z) || 1; return pp('coco', ruim.x + erro() * 0.2, ruim.z + erro() * 0.2); } if (tem('onda')) return pp('onda', 0, 0); if (tem('onca')) return pp('onca', g.x * 0.6, g.z * 0.7); } for (const k of ['anta', 'capivara', 'jacare']) if (tem(k)) return pp(k, -g.x * 0.4 + erro() * 0.5, 0); }
    const bom = a.z * s; if (n > 1 && bom > 0.13) { if (tem('quiabo')) return pp('quiabo', rival.x, rival.z + s * 0.6); if (tem('guara')) return pp('guara', rival.x * 0.5, 0); if (tem('onda')) return pp('onda', 0, 0); } if (hypot(rival.x, rival.z) > W.R - 2.6 && tem('coco') && n > 0) return pp('coco', rival.x * 0.8, rival.z * 0.8);
    if (p.en < [5, 6, 6.5, 7, 7][n] && Math.random() < 0.8) return; const L = mao.filter(k => !['raiz', 'onda'].includes(k) && (k !== 'quiabo' || n === 0)); if (!L.length) return; L.sort((x, y) => CARTAS[y].c - CARTAS[x].c); const k = n > 1 && Math.random() < 0.6 ? L[0] : L[Math.random() * L.length | 0]; if (CARTAS[k].truque) return pp(k, rival.x + erro(), rival.z + erro());
    // peso do lado para onde o galo rival já está escorregando
    pp(k, lim(rival.x * 0.8 + (n > 2 ? sign(rival.x || a.x) * 1 : 0) + erro(), -7, 7), k === 'tatu' ? -s * 3 : -s * (0.4 + Math.random() * (4 - n)));
  };
  return { CARTAS, GALO, INICIAL, ORDEM, TEMPO, PONTOS, R0, ANEIS, G, info, mundo, passo, joga, pode, robo, galoDe, casa, lim, jogador };
})();
if (typeof module !== 'undefined') module.exports = RG;
