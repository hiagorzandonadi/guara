// Som do jogo, todo feito de conta: cada efeito é desenhado amostra por amostra uma vez, guardado e tocado com lado, distância e eco do lugar.
// Snd.toca(nome, {v, pan, d, r, t, eco}) toca no ouvido. Snd.em(nome, x, z, {...}) toca num ponto do mapa. Snd.mesa(ctx) monta a mesa de som.
{
  const SR = 32000, R = Math.random, TAU = Math.PI * 2, novo = s => new Float32Array(Math.ceil(SR * s));
  const leve = () => typeof Z !== 'undefined' && Z.touch || typeof save !== 'undefined' && GR.n < 2;

  // ---------- ferramentas de desenho ----------
  // filtro que anda de f0 até f1 enquanto o som corre
  const FIL = (x, tipo, f0, f1 = f0, q = 0.8, sr = SR) => {
    let a = 0, b = 0, c = 0, d = 0, e = 0, x1 = 0, x2 = 0, y1 = 0, y2 = 0; const n = x.length, k = f1 / f0;
    for (let i = 0; i < n; i++) {
      if (!(i & 63)) { const w = TAU * Math.min(f0 * k ** (i / n), sr * 0.46) / sr, s = Math.sin(w), o = Math.cos(w), al = s / (2 * q), g = 1 / (1 + al); d = -2 * o * g; e = (1 - al) * g; if (tipo === 'lp') { a = c = (1 - o) * 0.5 * g; b = (1 - o) * g; } else if (tipo === 'hp') { a = c = (1 + o) * 0.5 * g; b = -(1 + o) * g; } else { a = al * g; b = 0; c = -a; } }
      const v = x[i], y = a * v + b * x1 + c * x2 - d * y1 - e * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; x[i] = y;
    }
    return x;
  };
  const env = (u, i, a, k) => Math.min(i / a, 1) * Math.exp(-k * u) * Math.min((1 - u) * 8, 1);
  // sopro: ruído filtrado que nasce em t e morre em t+d
  const N = (b, t, d, v, tipo, f0, f1, q, a = 0.0006, k = 5) => { const n = Math.min(SR * d | 0, b.length - (SR * t | 0)), o = SR * t | 0; if (n < 8) return b; const x = new Float32Array(n), A = Math.max(a * SR, 1); for (let i = 0; i < n; i++) x[i] = R() * 2 - 1; FIL(x, tipo, f0, f1, q); for (let i = 0; i < n; i++) b[o + i] += x[i] * v * env(i / n, i, A, k); return b; };
  // tom que escorrega de f0 para f1. w: s seno, t triângulo, q quadrada, z serra
  const T = (b, t, d, v, f0, f1 = f0, w = 's', a = 0.001, k = 5, c = 6) => { const n = Math.min(SR * d | 0, b.length - (SR * t | 0)), o = SR * t | 0, A = Math.max(a * SR, 1); let p = 0; for (let i = 0; i < n; i++) { const u = i / n; p += (f1 + (f0 - f1) * Math.exp(-u * c)) / SR; const h = p - Math.floor(p), s = w === 's' ? Math.sin(p * TAU) : w === 't' ? 4 * Math.abs(h - 0.5) - 1 : w === 'q' ? (h < 0.5 ? 0.7 : -0.7) : 1 - 2 * h; b[o + i] += s * v * env(u, i, A, k); } return b; };
  // batida em corpo duro: cada modo é uma ressonância [frequência, segundos, força]
  const MD = (b, t, v, L) => { const o = SR * t | 0; for (const [f, d, a] of L) { const n = Math.min(SR * d * 5 | 0, b.length - o), w = TAU * f / SR, p = R() * 0.6, g = Math.exp(-1 / (SR * d)); let e = v * a; for (let i = 0; i < n; i++) { b[o + i] += Math.sin(w * i + p) * e * Math.min(i / 12, 1); e *= g; } } return b; };
  const metal = (f, d, n = 6, br = 1) => { const L = [], q = [1, 1.47, 2.09, 2.56, 3.39, 4.08, 5.43, 6.79]; for (let i = 0; i < n; i++) L.push([Math.min(f * q[i] * (0.985 + R() * 0.03), 14500), d / (1 + i * 0.5), br ** i / (1 + i * 0.35)]); return L; };
  const pau = (f, d) => [[f, d, 1], [f * 1.72, d * 0.7, 0.6], [f * 2.61, d * 0.5, 0.42], [f * 3.9, d * 0.3, 0.25], [f * 5.6, d * 0.2, 0.14]];
  const clique = (b, t, v, f, d = 0.012) => { N(b, t, 0.012, v, 'bp', f * 1.5, f, 1.1, 0.0002, 6); MD(b, t, v * 0.34, metal(f, d, 4)); return b; };
  const SAT = (b, g) => { const m = Math.tanh(g); for (let i = 0; i < b.length; i++) b[i] = Math.tanh(b[i] * g) / m; return b; };
  const PICO = (b, p = 0.9) => { let m = 0; for (let i = 0; i < b.length; i++) { const a = Math.abs(b[i]); if (a > m) m = a; } const k = m > 1e-6 ? p / m : 0, n = Math.min(b.length, 160); for (let i = 0; i < b.length; i++) b[i] *= k; for (let i = 0; i < n; i++) b[b.length - 1 - i] *= i / n; return b; };
  const V = (a, b) => a + R() * (b - a);
  // volta sem emenda: o fim se mistura com o começo
  const VOLTA = (s, f, x = 0.7) => { const g = novo(s + x), m = SR * x | 0, n = g.length - m; f(g); const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = g[i]; for (let i = 0; i < m; i++) { const u = i / m; o[i] = g[i] * Math.sqrt(u) + g[n + i] * Math.sqrt(1 - u); } return o; };
  const RUI = (n, tipo, f, q) => { const x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = R() * 2 - 1; return FIL(x, tipo, f, f, q); };

  // ---------- tiro: estalo da bala, sopro do cano, corpo que bate no peito, peça batendo e rabo ----------
  const TIRO = { // f corpo, d corpo, sopro, brilho, saturação, grave, mecânica[tempo, tom], rabo, volume, eco
    pistola: [205, 0.13, 0.085, 5200, 3.2, 0.7, [[0.034, 2600], [0.062, 1900]], 0.3, 0.62, 0.34], revolver: [150, 0.2, 0.13, 4300, 4.4, 1, [], 0.5, 0.82, 0.55], fuzil: [168, 0.15, 0.1, 4700, 4.2, 0.95, [[0.036, 2100], [0.07, 1500]], 0.36, 0.74, 0.42],
    metranca: [225, 0.1, 0.07, 5600, 3.4, 0.62, [[0.026, 2900], [0.05, 2100]], 0.24, 0.56, 0.28], thompson: [182, 0.13, 0.09, 3900, 3.8, 0.9, [[0.03, 1700], [0.066, 1250]], 0.32, 0.68, 0.36], carabina: [158, 0.18, 0.12, 5000, 4.4, 1, [[0.05, 2000], [0.092, 1600]], 0.46, 0.8, 0.56],
    ak: [152, 0.17, 0.115, 4100, 4.8, 1.05, [[0.04, 1800], [0.078, 1250]], 0.42, 0.8, 0.48], fal: [138, 0.22, 0.14, 5200, 5, 1.12, [[0.05, 1900], [0.095, 1400]], 0.6, 0.88, 0.7], dupla: [104, 0.33, 0.28, 2900, 5.8, 1.35, [], 0.7, 1, 0.66], pistolao: [128, 0.24, 0.15, 4000, 5, 1.15, [[0.05, 1700], [0.09, 1300]], 0.55, 0.9, 0.6], mini: [246, 0.075, 0.055, 6200, 3.1, 0.55, [[0.02, 3300], [0.04, 2500]], 0.18, 0.5, 0.24], tatico: [170, 0.09, 0.06, 2600, 2.6, 0.5, [[0.03, 1900], [0.06, 1500]], 0.14, 0.45, 0.2], bull: [214, 0.09, 0.065, 5800, 3.4, 0.62, [[0.024, 3000], [0.046, 2300]], 0.24, 0.55, 0.28], pesada: [140, 0.2, 0.13, 4800, 4.8, 1.08, [[0.045, 1700], [0.085, 1300]], 0.55, 0.85, 0.62], autoesc: [110, 0.27, 0.2, 3200, 5.2, 1.2, [[0.06, 1500], [0.11, 1150]], 0.55, 0.92, 0.58], rajada: [230, 0.08, 0.06, 6000, 3.2, 0.58, [[0.022, 3200], [0.042, 2400]], 0.2, 0.5, 0.25],
    giratoria: [150, 0.085, 0.07, 4300, 4.6, 0.85, [[0.02, 1500]], 0.2, 0.6, 0.24], escopeta: [118, 0.3, 0.24, 3400, 5.4, 1.25, [], 0.62, 0.95, 0.62], sniper: [108, 0.34, 0.2, 5600, 6, 1.3, [], 0.9, 1, 0.95],
  };
  const tiro = id => { const [f, d, s, br, st, gr, mec, rb] = TIRO[id], b = novo(Math.max(rb + 0.12, d * 1.6)), j = V(0.95, 1.05);
    for (let i = 0; i < 26; i++) b[i] += (i < 9 ? 1 : -0.7) * (1 - i / 26) * 1.5; N(b, 0, 0.011, 1.3, 'hp', br * 1.1 * j, br * 0.7, 0.7, 0.0001, 4); // estalo
    N(b, 0.0008, s, 1.5, 'lp', br * j, 520, 0.7, 0.0003, 4.2); N(b, 0.001, s * 0.55, 0.8, 'bp', 1500 * j, 700, 0.6, 0.0003, 3.5); // sopro
    T(b, 0, d, 1.25 * gr, f * j, f * 0.27, 's', 0.0006, 4, 9); T(b, 0, d * 1.5, 0.75 * gr, f * 0.5 * j, f * 0.19, 't', 0.001, 4.5, 7); SAT(b, st);
    N(b, 0.012, rb, 0.17, 'lp', 1700, 240, 0.6, 0.012, 4); N(b, 0.05, rb * 0.8, 0.06, 'bp', 900, 420, 0.5, 0.03, 3.5); for (const [t, q] of mec) clique(b, t, 0.2, q * j, 0.016); return PICO(b, 0.94); };

  // ---------- garganta: pregas que falham, ar, boca que abre e fecha, gorgolejo ----------
  const boca = (k, tp, i) => {
    const [L, , a, m, z, f0, f1] = Snd.VZ[k], [gp, gm, gd, ga, gt] = GOELA[tp] || GOELA.walk, calmo = k === 'groan', du = L * [1, 0.84, 1.18][i % 3], b = novo(du + 0.05), n = SR * du | 0, base = 92 * gp; let p = 0, ci = 0, amp = 1, jit = 1, tr = 1, trv = 0, l1 = 0; const FS = [1, 2.2 + V(-0.15, 0.2), 4.4, 6.8].map((x, j) => ({ x, q: [6, 8, 9, 10][j], g: [1.5, 1.15, 0.6, 0.32][j], y1: 0, y2: 0, r: 0, c: 0, k: 0 })), aber = V(0.3, 0.48), vib = V(4.2, 6.5), t2 = V(0.55, 0.75);
    for (let s = 0; s < n; s++) {
      const u = s / n, c = u < aber ? a + (m - a) * (u / aber) : m * (z / m) ** ((u - aber) / (1 - aber)); p += base * c * jit * (1 + 0.025 * Math.sin(TAU * vib * u * du)) / SR;
      if (p >= 1) { p -= 1; ci++; jit = 1 + (R() - 0.5) * (calmo ? 0.12 : 0.3); amp = (ci & 1 ? 1 : calmo ? 0.5 : 0.72) * V(0.7, 1); }
      if (!(s & 63)) { trv += (V(0.25, 1.1) - trv) * Math.min(gt * 64 / SR * 1.6, 1); tr = trv; const mo = f0 + (f1 - f0) * Math.sin(Math.PI * Math.min(u / aber * 0.5, 0.5 + (u - aber) / (1 - aber) * 0.5)); for (const F of FS) { const fr = Math.min(mo * F.x * gm, 9000), bw = fr / F.q; F.r = Math.exp(-Math.PI * bw / SR); F.c = 2 * F.r * Math.cos(TAU * fr / SR); F.k = (1 - F.r) * 1.6; } }
      const ab = p < 0.62 ? Math.sin(Math.PI * p / 0.62) ** 2 : 0, pul = p < 0.62 ? ab * 1.1 : -1.5 * Math.exp(-(p - 0.62) * 26), rn = R() * 2 - 1; let x = (pul * amp * (0.45 + 0.65 * tr) + rn * ga * (0.12 + 0.5 * ab)) * (calmo ? 0.9 : 1.2), y = rn * ga * 0.03; for (const F of FS) { const v = F.k * x + F.c * F.y1 - F.r * F.r * F.y2; F.y2 = F.y1; F.y1 = v; y += v * F.g; }
      l1 += (y - l1) * 0.72; const e = Math.min(u / (calmo ? 0.2 : 0.045), 1) * (u < t2 ? 1 : ((1 - u) / (1 - t2)) ** 1.6); b[s] = Math.tanh(l1 * gd * (calmo ? 0.5 : 0.95)) * e;
    }
    if (calmo || k === 'die') for (let g = 0; g < 6 + R() * 7; g++) T(b, V(0.1, du * 0.8), V(0.02, 0.06), V(0.05, 0.16), V(260, 520), V(600, 1200), 's', 0.004, 3, -2); return PICO(FIL(b, 'hp', 70 * gp, 70 * gp, 0.7), 0.9);
  };

  // ---------- receitas: [variações, função] ----------
  const P = {
    // armas
    trava: [2, () => PICO(clique(clique(novo(0.09), 0, 1, V(2900, 3300)), 0.018, 0.5, 1900), 0.7)],
    pente_sai: [2, () => { const b = novo(0.24); clique(b, 0, 0.7, 2300); N(b, 0.012, 0.15, 0.55, 'bp', 1300, 2600, 1.6, 0.03, 2); clique(b, 0.13, 0.45, 1500); T(b, 0.13, 0.05, 0.3, 240, 140); return PICO(b, 0.7); }],
    pente_entra: [2, () => { const b = novo(0.3); N(b, 0, 0.08, 0.35, 'bp', 1100, 2100, 1.4, 0.02, 1.5); T(b, 0.075, 0.1, 1, 210, 75, 't', 0.0006, 5); N(b, 0.075, 0.03, 0.8, 'lp', 2600, 900, 0.8, 0.0003, 4); clique(b, 0.077, 0.9, V(1900, 2200), 0.03); clique(b, 0.102, 0.5, 3000, 0.02); return PICO(b, 0.86); }],
    pente_cai: [2, () => { const b = novo(0.5); let t = 0; for (let i = 0; i < 3; i++) { const v = 0.5 ** i; T(b, t, 0.06, 0.7 * v, 260, 130, 't', 0.0006, 5); MD(b, t, 0.55 * v, metal(V(900, 1250), 0.03, 5)); N(b, t, 0.03, 0.6 * v, 'bp', 2100, 900, 1); t += V(0.09, 0.13) * 0.8 ** i; } return PICO(b, 0.6); }],
    pente_cai2: [2, () => { const b = novo(0.24); T(b, 0, 0.09, 0.9, 150, 70, 's', 0.001, 5); N(b, 0, 0.1, 0.6, 'lp', 1500, 500, 0.8, 0.002, 4); MD(b, 0, 0.14, metal(1000, 0.014, 3)); return PICO(b, 0.55); }],
    tapa_pente: [2, () => { const b = novo(0.14); T(b, 0, 0.08, 1, 170, 80, 's', 0.0005, 5); N(b, 0, 0.04, 0.8, 'bp', 1400, 700, 0.8); clique(b, 0.004, 0.35, 1700); return PICO(b, 0.75); }],
    ferro_tras: [2, () => { const b = novo(0.2); clique(b, 0, 0.55, 2500); N(b, 0.004, 0.09, 0.65, 'bp', 1500, 3300, 1.8, 0.02, 1.4); clique(b, 0.088, 1, 1700, 0.022); T(b, 0.088, 0.05, 0.4, 300, 160, 't'); return PICO(b, 0.8); }],
    ferro_frente: [2, () => { const b = novo(0.28); N(b, 0, 0.055, 0.55, 'bp', 3400, 1500, 1.8, 0.01, 1); T(b, 0.052, 0.08, 0.85, 260, 85, 't', 0.0004, 5); clique(b, 0.052, 1.1, V(2100, 2500), 0.035); N(b, 0.052, 0.016, 0.9, 'hp', 3000); MD(b, 0.054, 0.12, metal(3100, 0.05, 5)); return PICO(b, 0.9); }],
    seco: [2, () => { const b = novo(0.09); clique(b, 0, 1, V(3000, 3500), 0.012); T(b, 0, 0.02, 0.4, 600, 300, 't'); clique(b, 0.026, 0.3, 2200); return PICO(b, 0.6); }],
    bomba_tras: [2, () => { const b = novo(0.24); N(b, 0, 0.11, 0.6, 'bp', 700, 1500, 1.2, 0.015, 1.4); T(b, 0.1, 0.07, 0.9, 210, 95, 't', 0.0005, 5); clique(b, 0.1, 1.1, 1350, 0.03); N(b, 0.1, 0.03, 0.8, 'bp', 2500, 1400, 0.8); return PICO(b, 0.88); }],
    bomba_frente: [2, () => { const b = novo(0.28); N(b, 0, 0.1, 0.6, 'bp', 1500, 850, 1.2, 0.015, 1.4); T(b, 0.095, 0.09, 1, 180, 75, 't', 0.0005, 5); clique(b, 0.095, 1.2, 1750, 0.034); clique(b, 0.116, 0.6, 2700, 0.02); N(b, 0.095, 0.03, 0.9, 'bp', 3000, 1500, 0.8); return PICO(b, 0.95); }],
    cart_entra: [3, () => { const b = novo(0.2); N(b, 0, 0.07, 0.4, 'bp', 1700, 2700, 1.5, 0.02, 1.2); clique(b, 0.06, 0.8, V(1500, 1800), 0.02); T(b, 0.062, 0.06, 0.7, 330, 130, 't', 0.0005, 5); MD(b, 0.064, 0.14, metal(2400, 0.02, 3)); clique(b, 0.1, 0.4, 2600); return PICO(b, 0.75); }],
    tambor_abre: [1, () => { const b = novo(0.25); clique(b, 0, 0.9, 2600, 0.02); N(b, 0.02, 0.08, 0.25, 'bp', 2200, 1400, 1.5, 0.02, 1.5); clique(b, 0.1, 0.8, 1500, 0.04); return PICO(b, 0.72); }],
    tambor_fecha: [1, () => { const b = novo(0.25); T(b, 0, 0.08, 0.7, 260, 110, 't'); clique(b, 0, 1.2, 1900, 0.045); clique(b, 0.03, 0.5, 3100, 0.02); return PICO(b, 0.88); }],
    tambor_gira: [1, () => { const b = novo(0.55); for (let i = 0, t = 0; i < 13; i++) { clique(b, t, 0.7 - i * 0.03, 3300 + R() * 300, 0.008); t += 0.02 + i * 0.0032; } return PICO(b, 0.5); }],
    capsulas: [2, () => { const b = novo(0.75); for (let i = 0; i < 8; i++) MD(b, V(0.02, 0.4), V(0.3, 1), metal(V(2700, 4300), 0.05, 4)); return PICO(b, 0.5); }],
    fog_entra: [1, () => { const b = novo(0.6); N(b, 0, 0.34, 0.6, 'bp', 420, 950, 1.2, 0.08, 1); T(b, 0.33, 0.18, 1, 130, 48, 't', 0.001, 5); clique(b, 0.33, 0.9, 900, 0.06); clique(b, 0.4, 0.6, 1700, 0.03); return PICO(b, 0.92); }],
    corda: [1, () => { const b = novo(0.42); for (let i = 0; i < 9; i++) clique(b, i * 0.036, 0.4 + i * 0.05, 1200 + i * 110, 0.01); T(b, 0, 0.36, 0.14, 90, 210, 'z', 0.1, 0.5, -1); return PICO(b, 0.6); }],
    corda_trava: [1, () => { const b = novo(0.2); clique(b, 0, 1, 1500, 0.03); T(b, 0, 0.1, 0.8, 260, 110, 't'); return PICO(b, 0.75); }],
    flecha_entra: [1, () => { const b = novo(0.25); N(b, 0, 0.16, 0.5, 'bp', 2100, 3600, 1.8, 0.05, 1); MD(b, 0.15, 0.6, pau(720, 0.018)); clique(b, 0.16, 0.5, 2600); return PICO(b, 0.5); }],
    flecha_solta: [2, () => { const b = novo(0.42); T(b, 0, 0.3, 0.8, V(150, 165), 118, 'z', 0.0008, 6, 5); T(b, 0, 0.05, 1, 420, 120, 't'); clique(b, 0.004, 0.5, 1400); N(b, 0.01, 0.24, 0.5, 'bp', 3400, 1300, 1.2, 0.02, 3); FIL(b, 'lp', 5200, 1500, 0.7); return PICO(b, 0.75); }],
    tampa: [1, () => { const b = novo(0.3); clique(b, 0, 0.6, 1300, 0.04); T(b, 0, 0.1, 0.8, 180, 90, 't'); MD(b, 0, 0.3, metal(820, 0.05, 6)); return PICO(b, 0.72); }],
    fita: [1, () => { const b = novo(0.5); for (let i = 0; i < 14; i++) clique(b, i * 0.028 + R() * 0.012, V(0.3, 0.8), V(2300, 3700), 0.014); return PICO(b, 0.5); }],
    valvula: [1, () => { const b = novo(0.7); N(b, 0, 0.55, 0.7, 'hp', 3200, 5200, 0.7, 0.02, 3.4); clique(b, 0, 0.6, 1100, 0.03); clique(b, 0.5, 0.7, 1500, 0.03); return PICO(b, 0.6); }],
    capa: [3, () => { const b = novo(0.26); N(b, 0, 0.2, 0.7, 'bp', V(700, 1000), 1700, 0.8, 0.06, 2.4); N(b, 0.03, 0.1, 0.3, 'bp', 3600, 2600, 1, 0.03, 2); return PICO(b, 0.5); }],
    saque: [3, () => { const b = novo(0.42); N(b, 0, 0.2, 0.55, 'bp', 650, 1500, 0.9, 0.07, 2.2); clique(b, 0.13, 0.5, V(1500, 1900), 0.02); MD(b, 0.13, 0.12, metal(V(1100, 1400), 0.03, 5)); T(b, 0.2, 0.06, 0.4, 240, 120, 't'); clique(b, 0.2, 0.7, V(2300, 2700), 0.02); return PICO(b, 0.65); }],
    capsula: [4, () => { const b = novo(0.42), f = V(3400, 4700); let t = 0; for (let i = 0; i < 3; i++) { MD(b, t, 0.9 * 0.45 ** i, metal(f * (1 + i * 0.03), 0.035, 4)); t += V(0.07, 0.12) * 0.75 ** i; } return PICO(b, 0.5); }],
    cartucho_cai: [3, () => { const b = novo(0.3); let t = 0; for (let i = 0; i < 3; i++) { MD(b, t, 0.5 ** i, pau(V(820, 1050), 0.012)); N(b, t, 0.012, 0.4 * 0.5 ** i, 'bp', 1900, 1500, 1); t += V(0.06, 0.09); } return PICO(b, 0.5); }],
    foguete: [1, () => { const b = novo(1.5); N(b, 0, 0.12, 1.4, 'lp', 3600, 300, 0.7, 0.0004, 3); T(b, 0, 0.3, 1.2, 120, 32); SAT(b, 3); N(b, 0.02, 1.4, 0.75, 'bp', 1500, 380, 0.5, 0.02, 3); N(b, 0.02, 1.1, 0.3, 'hp', 3000, 1400, 0.6, 0.05, 3.5); return PICO(b, 0.95); }],
    explode: [2, () => { const b = novo(2.6); N(b, 0, 0.03, 1.8, 'hp', 2200, 1200, 0.7, 0.0002, 3); N(b, 0, 0.5, 2, 'lp', 3600, 160, 0.7, 0.0006, 3.4); T(b, 0, 0.9, 1.9, 92, 21, 's', 0.001, 3, 5); T(b, 0, 0.35, 1, 160, 40, 't', 0.001, 4); SAT(b, 4.5); N(b, 0.08, 2.4, 0.42, 'lp', 700, 90, 0.7, 0.06, 3.2); for (let i = 0; i < 22; i++) { const t = 0.25 + R() ** 1.5 * 1.7; N(b, t, 0.04, 0.13 * (1 - t / 2.4), 'bp', V(700, 3000), 600, 1.2); } return PICO(b, 0.97); }],
    turret: [2, () => { const b = novo(0.3); N(b, 0, 0.07, 1.4, 'lp', 3800, 500, 0.7, 0.0003, 4); T(b, 0, 0.09, 1, 190, 60); SAT(b, 3); clique(b, 0.04, 0.2, 1900); N(b, 0.01, 0.25, 0.14, 'lp', 1100, 260); return PICO(b, 0.9); }],
    giro: [2, () => { const b = novo(0.16); T(b, 0, 0.15, 0.5, 170, 176, 'z', 0.03, 1, 1); T(b, 0, 0.15, 0.25, 510, 525, 't', 0.03, 1, 1); N(b, 0, 0.15, 0.3, 'bp', 1800, 1900, 2, 0.03, 1); FIL(b, 'lp', 2600); return PICO(b, 0.5); }],
    zunido: [2, () => { const b = novo(0.36), f = V(2400, 3300); T(b, 0, 0.32, 0.55, f, f * 0.42, 's', 0.002, 4, 2); T(b, 0, 0.3, 0.3, f * 1.51, f * 0.6, 's', 0.002, 5, 2); N(b, 0, 0.02, 0.8, 'hp', 3000); return PICO(b, 0.6); }],
    // bala batendo
    i_carne: [4, () => { const b = novo(0.2); T(b, 0, 0.08, 1, V(150, 190), 62, 's', 0.0005, 5); N(b, 0, 0.07, 1, 'lp', 1500, 380, 0.9, 0.0004, 4); N(b, 0.012, 0.09, 0.45, 'bp', V(1900, 2700), 900, 2, 0.006, 4); for (let i = 0; i < 4; i++) T(b, V(0.02, 0.1), 0.02, 0.2, V(400, 700), V(700, 1300), 's', 0.003, 3, -1); return PICO(b, 0.8); }],
    i_cabeca: [3, () => { const b = novo(0.3); MD(b, 0, 0.9, pau(V(520, 640), 0.014)); N(b, 0, 0.018, 1.2, 'bp', 3200, 1700, 0.9, 0.0002, 3); T(b, 0, 0.09, 1, 170, 55); N(b, 0.01, 0.14, 0.7, 'bp', 1300, 500, 1.4, 0.004, 4); for (let i = 0; i < 7; i++) N(b, V(0.01, 0.12), 0.008, 0.5, 'bp', V(1500, 4200), 1500, 2); return PICO(b, 0.85); }],
    i_metal: [4, () => { const b = novo(0.6), f = V(720, 1300); N(b, 0, 0.01, 1, 'hp', 3500); MD(b, 0, 0.8, metal(f, 0.075, 8, 0.95)); T(b, 0, 0.05, 0.5, 260, 120, 't'); return PICO(b, 0.8); }],
    i_pau: [3, () => { const b = novo(0.24); MD(b, 0, 0.9, pau(V(240, 330), 0.02)); N(b, 0, 0.03, 1, 'bp', 2100, 900, 0.8, 0.0003, 4); for (let i = 0; i < 5; i++) N(b, V(0.015, 0.13), 0.009, V(0.15, 0.5), 'bp', V(1500, 3900), 1500, 2); return PICO(b, 0.8); }],
    i_pedra: [3, () => { const b = novo(0.36); N(b, 0, 0.02, 1.2, 'hp', 2400, 1500, 0.7, 0.0002, 3); N(b, 0, 0.09, 0.8, 'bp', 1500, 600, 0.7, 0.0004, 5); T(b, 0, 0.04, 0.5, 210, 100, 't'); for (let i = 0; i < 9; i++) N(b, V(0.05, 0.3), 0.01, V(0.06, 0.25), 'bp', V(1600, 4200), 1500, 2.4); return PICO(b, 0.8); }],
    i_areia: [3, () => { const b = novo(0.26); N(b, 0, 0.09, 1, 'lp', 1700, 340, 0.8, 0.001, 4); T(b, 0, 0.06, 0.6, 130, 55); N(b, 0.02, 0.2, 0.36, 'hp', 2600, 3800, 0.7, 0.02, 4); return PICO(b, 0.75); }],
    i_agua: [3, () => { const b = novo(0.4); N(b, 0, 0.12, 0.8, 'bp', 1200, 2600, 0.8, 0.002, 4); T(b, 0.02, 0.1, 0.6, 380, 900, 's', 0.004, 3, -1); for (let i = 0; i < 9; i++) T(b, V(0.05, 0.3), 0.03, V(0.1, 0.3), V(500, 1300), V(1000, 2400), 's', 0.003, 4, -1); return PICO(b, 0.7); }],
    i_folha: [2, () => { const b = novo(0.25); for (let i = 0; i < 9; i++) N(b, V(0, 0.14), 0.03, V(0.3, 0.9), 'bp', V(2600, 6500), 3000, 1.4, 0.003, 4); return PICO(b, 0.55); }],
    acerto: [2, () => { const b = novo(0.07); T(b, 0, 0.05, 0.9, V(1250, 1350), 900, 't', 0.0004, 5); N(b, 0, 0.008, 0.5, 'hp', 4000); return PICO(b, 0.6); }],
    acerto2: [2, () => { const b = novo(0.24); T(b, 0, 0.06, 0.8, 1900, 1500, 't', 0.0004, 5); MD(b, 0.002, 0.42, [[2637, 0.05, 1], [3951, 0.035, 0.5], [5274, 0.02, 0.3]]); return PICO(b, 0.7); }],
    // pancada, ferramenta, corpo
    vulto: [3, () => { const b = novo(0.3); N(b, 0, 0.26, 1, 'bp', V(500, 650), V(1300, 1700), 1.1, 0.1, 2.4); return PICO(b, 0.6); }],
    vulto2: [2, () => { const b = novo(0.22); N(b, 0, 0.18, 1, 'bp', 1600, 3800, 1.4, 0.06, 2.8); MD(b, 0.05, 0.06, metal(4300, 0.05, 3)); return PICO(b, 0.55); }],
    machado: [3, () => { const b = novo(0.42); MD(b, 0, 1, pau(V(150, 185), 0.035)); N(b, 0, 0.03, 1.2, 'bp', 2600, 1000, 0.8, 0.0003, 4); T(b, 0, 0.09, 0.9, 150, 60); MD(b, 0, 0.16, metal(1700, 0.06, 5)); for (let i = 0; i < 7; i++) N(b, V(0.04, 0.32), 0.012, V(0.1, 0.4), 'bp', V(1400, 3600), 1500, 2); return PICO(b, 0.88); }],
    lasca: [3, () => { const b = novo(0.3); MD(b, 0, 0.8, pau(V(300, 380), 0.02)); N(b, 0, 0.04, 1, 'bp', 1900, 800, 0.8, 0.0004, 4); for (let i = 0; i < 6; i++) N(b, V(0.02, 0.2), 0.012, V(0.1, 0.5), 'bp', V(1500, 3500), 1400, 2); return PICO(b, 0.8); }],
    quebra: [2, () => { const b = novo(0.95); T(b, 0, 0.25, 1, 130, 44, 't'); N(b, 0, 0.2, 1, 'lp', 2400, 400, 0.8, 0.0006, 3); for (let i = 0; i < 24; i++) { const t = R() ** 1.7 * 0.8; MD(b, t, V(0.15, 0.6) * (1 - t), pau(V(180, 620), 0.018)); N(b, t, 0.02, V(0.2, 0.6) * (1 - t), 'bp', V(900, 3200), 900, 1.4); } return PICO(SAT(b, 1.6), 0.92); }],
    range: [2, () => { const b = novo(1.35); let t = 0; while (t < 1.15) { const u = t / 1.15, v = 0.15 + u * 0.85; MD(b, t, v * V(0.3, 1), pau(V(260, 520), 0.008)); N(b, t, 0.012, v * V(0.2, 0.8), 'bp', V(900, 2600), 900, 1.6); t += V(0.012, 0.09) * (1.2 - u * 0.8); } T(b, 0.2, 1.1, 0.2, 84, 60, 'z', 0.3, 1, 1); return PICO(SAT(b, 1.7), 0.88); }],
    martelo: [2, () => { const b = novo(0.36); for (const t of [0, 0.13]) { MD(b, t, 0.8, pau(V(330, 400), 0.018)); MD(b, t, 0.3, metal(2100, 0.025, 4)); T(b, t, 0.05, 0.7, 210, 100, 't'); N(b, t, 0.012, 0.8, 'bp', 2700, 1700, 0.9); } return PICO(b, 0.8); }],
    ferro: [2, () => { const b = novo(0.9); for (const t of [0, 0.16, 0.33]) { MD(b, t, 0.7, metal(V(560, 640), 0.09, 8, 0.95)); N(b, t, 0.012, 0.8, 'hp', 3000); T(b, t, 0.05, 0.6, 200, 90, 't'); } return PICO(b, 0.82); }],
    corpo_cai: [2, () => { const b = novo(0.4); T(b, 0, 0.16, 1.2, 110, 40); N(b, 0, 0.12, 1, 'lp', 1100, 240, 0.8, 0.001, 4); N(b, 0.05, 0.22, 0.3, 'bp', 1300, 700, 0.8, 0.02, 3); return PICO(b, 0.85); }],
    pouso: [3, () => { const b = novo(0.28); T(b, 0, 0.12, 1.1, V(105, 125), 42); N(b, 0, 0.09, 0.8, 'lp', 1300, 300, 0.8, 0.001, 4); N(b, 0.03, 0.16, 0.3, 'bp', 1900, 1100, 0.8, 0.02, 3); MD(b, 0.02, 0.05, metal(1500, 0.02, 3)); return PICO(b, 0.75); }],
    soco: [3, () => { const b = novo(0.24); T(b, 0, 0.13, 1.3, V(135, 165), 45); N(b, 0, 0.05, 1, 'lp', 2000, 500, 0.8, 0.0004, 4); N(b, 0, 0.02, 0.5, 'bp', 2600, 1500, 1); return PICO(SAT(b, 1.8), 0.9); }],
    tapa: [2, () => { const b = novo(0.16); N(b, 0, 0.05, 1.3, 'bp', 2300, 1100, 0.7, 0.0003, 4); T(b, 0, 0.06, 0.6, 220, 90); return PICO(b, 0.85); }],
    rasga: [2, () => { const b = novo(0.36); for (let i = 0; i < 26; i++) N(b, V(0, 0.26), 0.014, V(0.2, 0.9), 'bp', V(700, 2600), 700, 1.4); T(b, 0, 0.16, 0.5, 170, 70, 't'); return PICO(b, 0.8); }],
    coronha: [2, () => { const b = novo(0.26); T(b, 0, 0.11, 1.2, 160, 55); MD(b, 0, 0.6, pau(290, 0.018)); N(b, 0, 0.05, 1, 'lp', 2600, 700, 0.8, 0.0003, 4); clique(b, 0.01, 0.35, 1500, 0.02); return PICO(SAT(b, 1.6), 0.9); }],
    // casa
    porta_abre: [2, () => { const b = novo(1.05); clique(b, 0, 0.7, 1700, 0.03); clique(b, 0.055, 0.8, 1150, 0.035); T(b, 0.055, 0.06, 0.5, 220, 110, 't'); const g = novo(0.75); let t = 0; while (t < 0.68) { const u = t / 0.68, f = 520 + 420 * Math.sin(u * 2.6 + 0.4); MD(g, t, V(0.4, 1) * Math.sin(Math.PI * Math.min(u * 1.05, 1)) ** 0.6, [[f, 0.006, 1], [f * 2.03, 0.005, 0.7], [f * 3.2, 0.004, 0.4]]); t += (1 / (34 + 46 * Math.sin(u * 3.1))) * V(0.8, 1.25); } const o = SR * 0.13 | 0; for (let i = 0; i < g.length; i++) b[o + i] += g[i] * 0.34; N(b, 0.12, 0.6, 0.1, 'bp', 500, 900, 0.8, 0.2, 1.5); MD(b, 0.84, 0.4, pau(150, 0.03)); N(b, 0.84, 0.05, 0.25, 'lp', 900, 300); return PICO(b, 0.72); }],
    porta_fecha: [2, () => { const b = novo(0.95); const g = novo(0.34); let t = 0; while (t < 0.26) { const f = 760 - t * 900; MD(g, t, V(0.3, 1), [[f, 0.005, 1], [f * 2.1, 0.004, 0.6]]); t += V(0.014, 0.024); } for (let i = 0; i < g.length; i++) b[i] += g[i] * 0.2; N(b, 0.08, 0.2, 0.22, 'bp', 400, 1100, 0.7, 0.14, 0.6); T(b, 0.27, 0.2, 1.3, 118, 46, 's', 0.0008, 4); MD(b, 0.27, 0.8, pau(132, 0.045)); N(b, 0.27, 0.08, 1, 'lp', 1700, 300, 0.8, 0.0005, 4); MD(b, 0.272, 0.12, metal(900, 0.06, 5)); clique(b, 0.33, 0.6, 1500, 0.03); N(b, 0.29, 0.5, 0.1, 'lp', 500, 130, 0.7, 0.02, 3); return PICO(SAT(b, 1.4), 0.9); }],
    bau_abre: [1, () => { const b = novo(0.95); clique(b, 0, 0.9, 1300, 0.04); clique(b, 0.08, 0.6, 2000, 0.03); let t = 0.14; while (t < 0.62) { const u = (t - 0.14) / 0.48, f = 300 + 260 * u; MD(b, t, V(0.1, 0.32), [[f, 0.008, 1], [f * 2.4, 0.005, 0.6]]); t += V(0.014, 0.03); } T(b, 0.66, 0.16, 0.9, 120, 50); MD(b, 0.66, 0.5, pau(170, 0.03)); return PICO(b, 0.75); }],
    pano: [2, () => { const b = novo(0.36); N(b, 0, 0.3, 0.8, 'bp', 1200, 2300, 0.8, 0.09, 2); for (let i = 0; i < 8; i++) N(b, V(0, 0.28), 0.02, 0.3, 'bp', V(2200, 4200), 2500, 1.4); return PICO(b, 0.45); }],
    vidro: [2, () => { const b = novo(1.1); N(b, 0, 0.05, 1.2, 'hp', 3800, 3000, 0.7, 0.0002, 3); for (let i = 0; i < 26; i++) { const t = R() ** 2 * 0.7; MD(b, t, V(0.1, 0.5) * (1 - t), [[V(2200, 7800), V(0.012, 0.05), 1], [V(5000, 11000), 0.012, 0.5]]); } return PICO(b, 0.75); }],
    chamas: [3, () => { const b = novo(0.42); N(b, 0, 0.4, 1, 'lp', V(700, 1100), V(400, 800), 0.7, 0.06, 1.8); N(b, 0, 0.36, 0.35, 'bp', 1900, 1300, 0.7, 0.05, 2); for (let i = 0; i < 7; i++) N(b, V(0, 0.33), 0.012, V(0.2, 0.7), 'bp', V(1400, 4200), 1500, 1.4); return PICO(b, 0.7); }],
    lanca: [3, () => { const b = novo(0.3); N(b, 0, 0.29, 1, 'lp', V(1500, 2100), V(900, 1500), 0.6, 0.03, 1); N(b, 0, 0.28, 0.5, 'hp', 3600, 2600, 0.6, 0.04, 1.4); T(b, 0, 0.28, 0.35, V(62, 78), 58, 'z', 0.04, 1, 1); return PICO(SAT(b, 1.5), 0.75); }],
    gancho: [1, () => { const b = novo(0.6); N(b, 0, 0.05, 1, 'bp', 2700, 1200, 0.8, 0.0005, 3); clique(b, 0, 0.8, 1500, 0.03); for (let i = 0; i < 20; i++) clique(b, 0.05 + i * 0.022, 0.3, 2200 + i * 60, 0.006); T(b, 0.03, 0.5, 0.2, 260, 780, 'z', 0.05, 1.4, -1); return PICO(b, 0.7); }],
    raspa: [2, () => { const b = novo(0.6); T(b, 0, 0.14, 0.8, 120, 48); N(b, 0, 0.5, 0.8, 'bp', 1000, 600, 0.7, 0.03, 2.6); N(b, 0.02, 0.45, 0.35, 'hp', 2600, 2200, 0.7, 0.04, 3); return PICO(b, 0.75); }],
    puxa_pino: [1, () => { const b = novo(0.5); N(b, 0, 0.09, 0.35, 'bp', 700, 1300, 1, 0.03, 2); clique(b, 0.15, 0.8, 3300, 0.02); MD(b, 0.16, 0.5, metal(3050, 0.09, 4)); clique(b, 0.24, 0.5, 2100, 0.03); return PICO(b, 0.6); }],
    faca: [2, () => { const b = novo(0.5); N(b, 0, 0.16, 0.6, 'bp', 2600, 5200, 1.6, 0.05, 2.4); MD(b, 0.07, 0.4, [[4300, 0.11, 1], [6450, 0.07, 0.5], [8900, 0.04, 0.3]]); return PICO(b, 0.5); }],
    morde: [2, () => { const b = novo(0.4); for (const t of [0, 0.12, 0.25]) { for (let i = 0; i < 6; i++) N(b, t + V(0, 0.05), 0.012, V(0.3, 1), 'bp', V(1200, 3600), 1000, 1.4); T(b, t, 0.04, 0.3, 200, 110); } return PICO(b, 0.5); }],
    mordida: [2, () => { const b = novo(0.42); T(b, 0, 0.12, 1, 160, 60); N(b, 0, 0.06, 0.9, 'lp', 1900, 500, 0.8, 0.0006, 3); for (let i = 0; i < 9; i++) N(b, V(0.02, 0.2), 0.015, V(0.2, 0.7), 'bp', V(700, 2600), 700, 1.8); N(b, 0.05, 0.3, 0.25, 'bp', 700, 400, 1.4, 0.03, 3); return PICO(b, 0.85); }],
    ui: [2, () => { const b = novo(0.07); MD(b, 0, 0.7, [[V(1150, 1220), 0.009, 1], [2350, 0.005, 0.4]]); N(b, 0, 0.005, 0.3, 'hp', 4000); return PICO(b, 0.45); }],
    coracao: [1, () => { const b = novo(0.5); T(b, 0, 0.16, 1, 74, 38, 's', 0.006, 4); N(b, 0, 0.05, 0.3, 'lp', 260, 120, 0.7, 0.004, 3); T(b, 0.21, 0.17, 0.75, 62, 34, 's', 0.006, 4); return PICO(b, 0.9); }],
    zumbido: [1, () => { const b = novo(2.4); T(b, 0, 2.3, 0.5, 3950, 3900, 's', 0.02, 3, 1); T(b, 0, 2.3, 0.25, 5930, 5900, 's', 0.02, 3.6, 1); return PICO(b, 0.35); }],
    trovao: [2, () => { const b = novo(4.2); N(b, 0, 0.3, 1.2, 'lp', 3000, 500, 0.7, 0.002, 2.5); for (let i = 0; i < 9; i++) N(b, V(0, 1.6), V(0.3, 1.2), V(0.4, 1.1), 'lp', V(260, 700), 90, 0.8, 0.03, 3); N(b, 0.1, 4, 0.9, 'lp', 220, 60, 0.7, 0.1, 2.6); return PICO(SAT(b, 1.5), 0.92); }],
    asa: [2, () => { const b = novo(0.42); N(b, 0, 0.34, 1, 'bp', 340, 720, 0.7, 0.12, 2.2); N(b, 0.05, 0.2, 0.25, 'bp', 1700, 2400, 0.9, 0.07, 2.5); return PICO(b, 0.65); }],
    pneu: [1, () => { const b = novo(1.1); N(b, 0, 0.05, 1.4, 'lp', 3600, 700, 0.7, 0.0004, 3); T(b, 0, 0.1, 1, 170, 60); N(b, 0.03, 1, 0.45, 'hp', 3400, 2400, 0.7, 0.02, 3); return PICO(b, 0.85); }],
    partida: [1, () => { const b = novo(0.95); for (let i = 0; i < 5; i++) { N(b, i * 0.105, 0.1, 0.7, 'bp', 420, 300, 1.2, 0.02, 1.6); T(b, i * 0.105, 0.1, 0.5, 74, 62, 'z', 0.015, 1.5); clique(b, i * 0.105, 0.15, 1400); } N(b, 0.55, 0.38, 1, 'lp', 1300, 300, 0.7, 0.03, 2.4); T(b, 0.55, 0.38, 1, 95, 48, 'z', 0.02, 2.4); FIL(b, 'lp', 2600); return PICO(SAT(b, 1.8), 0.8); }],
    // chão
    p0: [4, () => { const b = novo(0.3); N(b, 0, 0.13, 0.9, 'lp', V(620, 800), 260, 0.7, 0.012, 3.2); N(b, 0.02, 0.2, 0.32, 'bp', V(2300, 3100), 3600, 0.8, 0.03, 3); return PICO(b, 0.6); }],
    p1: [4, () => { const b = novo(0.18); T(b, 0, 0.05, 0.7, V(130, 160), 70); N(b, 0, 0.022, 0.9, 'bp', V(1900, 2600), 1300, 0.8, 0.0006, 4); N(b, 0.045, 0.06, 0.3, 'bp', V(2600, 3600), 1800, 1, 0.008, 3); return PICO(b, 0.6); }],
    p2: [4, () => { const b = novo(0.32); for (let i = 0; i < 22; i++) N(b, V(0, 0.19), 0.02, V(0.2, 0.8), 'bp', V(1500, 4600), 1500, 1.8, 0.002, 4); N(b, 0, 0.2, 0.6, 'lp', 520, 260, 0.7, 0.02, 3); return PICO(b, 0.62); }],
    p3: [4, () => { const b = novo(0.42); N(b, 0, 0.16, 0.8, 'bp', 700, 1900, 0.8, 0.012, 3); N(b, 0.06, 0.28, 0.35, 'bp', 2700, 1900, 0.8, 0.04, 3); for (let i = 0; i < 9; i++) T(b, V(0.03, 0.32), 0.03, V(0.08, 0.26), V(420, 1100), V(900, 2100), 's', 0.004, 4, -1); return PICO(b, 0.62); }],
    p4: [4, () => { const b = novo(0.28); T(b, 0, 0.06, 0.4, 100, 55); for (let i = 0; i < 14; i++) N(b, V(0, 0.18), 0.026, V(0.15, 0.6), 'bp', V(2300, 6200), 3000, 1.3, 0.004, 4); N(b, 0, 0.07, 0.35, 'lp', 700, 300, 0.7, 0.004, 3); return PICO(b, 0.55); }],
    p5: [4, () => { const b = novo(0.3); MD(b, 0, 0.8, pau(V(130, 165), 0.028)); T(b, 0, 0.07, 0.6, 120, 62); N(b, 0, 0.02, 0.6, 'bp', 1500, 900, 0.8, 0.0006, 4); if (R() < 0.35) for (let i = 0; i < 5; i++) MD(b, 0.06 + i * V(0.018, 0.026), 0.1, [[V(480, 620), 0.008, 1]]); return PICO(b, 0.6); }],
    // bichos e lugar
    bem_te_vi: [2, () => { const b = novo(0.95), f = V(2500, 2900); T(b, 0, 0.13, 0.5, f, f * 1.18, 's', 0.02, 1.4, -1); T(b, 0.17, 0.13, 0.5, f * 1.2, f * 1.02, 's', 0.02, 1.4, 1); T(b, 0.36, 0.42, 0.7, f * 1.38, f * 0.8, 's', 0.03, 1.6, 2); return PICO(b, 0.5); }],
    trinado: [3, () => { const b = novo(0.95), f = V(3100, 4300), q = V(0.045, 0.075); for (let i = 0; i < 11; i++) T(b, i * q, q * 0.8, 0.5 * Math.sin((i + 1) / 12 * 3.1), f * V(0.97, 1.03), f * 0.76, 's', 0.006, 1.8, 2); return PICO(b, 0.45); }],
    sabia: [3, () => { const b = novo(1.5); let t = 0; for (let i = 0; i < 6; i++) { const f = V(1700, 2700), d = V(0.12, 0.24); T(b, t, d, 0.6, f, f * V(0.8, 1.25), 's', 0.025, 1.4, 1); t += d + V(0.02, 0.07); } return PICO(b, 0.45); }],
    arara: [2, () => { const b = novo(0.8); for (let i = 0; i < 2; i++) { T(b, i * 0.36, 0.3, 0.6, V(820, 940), 620, 'z', 0.02, 1.8, 2); N(b, i * 0.36, 0.3, 0.35, 'bp', 2300, 1700, 2, 0.02, 2); } FIL(b, 'bp', 1900, 1700, 0.8); return PICO(b, 0.5); }],
    grilo: [2, () => { const b = novo(0.42), f = V(4100, 4800); for (let i = 0; i < 6; i++) T(b, i * 0.052, 0.036, 0.6, f, f * 1.01, 's', 0.008, 1.4, 1); return PICO(b, 0.35); }],
    coruja: [2, () => { const b = novo(1.7), f = V(330, 390); for (const [t, d] of [[0, 0.2], [0.34, 0.16], [0.58, 0.85]]) { T(b, t, d, 0.7, f * 1.05, f * 0.94, 's', 0.05, 1.5, 1); T(b, t, d, 0.12, f * 2.1, f * 1.9, 's', 0.05, 1.8, 1); N(b, t, d, 0.05, 'bp', 700, 600, 2, 0.05, 1.5); } return PICO(b, 0.55); }],
    sapo: [2, () => { const b = novo(0.7), f = V(150, 220); for (let i = 0; i < 14; i++) MD(b, i * 0.032, 0.5 * Math.sin((i + 1) / 15 * 3.1), [[f * 3.1, 0.008, 1], [f * 7, 0.005, 0.5]]); return PICO(b, 0.5); }],
    cao_longe: [2, () => { const b = novo(2.2), f = V(370, 430); T(b, 0, 2.1, 0.7, f * 0.75, f * 1.12, 's', 0.5, 1.2, 4); T(b, 0, 2.1, 0.22, f * 1.5, f * 2.24, 's', 0.5, 1.5, 4); FIL(b, 'lp', 1500); return PICO(b, 0.45); }],
    ferro_longe: [2, () => { const b = novo(1.8); MD(b, 0, 0.6, metal(V(170, 260), 0.32, 6, 0.8)); let t = 0.1; while (t < 1) { MD(b, t, V(0.05, 0.2), [[V(320, 420), 0.03, 1]]); t += V(0.03, 0.08); } FIL(b, 'lp', 1700, 900); return PICO(b, 0.5); }],
    galho: [2, () => { const b = novo(0.5); for (let i = 0; i < 4; i++) { const t = V(0, 0.3); MD(b, t, V(0.3, 1), pau(V(420, 700), 0.01)); N(b, t, 0.01, 0.6, 'bp', 2600, 1400, 1); } return PICO(b, 0.45); }],
    // música
    viola: [1, () => { const b = novo(1.9), n = Math.round(SR / 293.66), d = new Float32Array(n); let l = 0; for (let i = 0; i < n; i++) d[i] = R() * 2 - 1; for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) { l += (d[i] - l) * 0.6; d[i] = l; } for (let i = 0, j = 0; i < b.length; i++) { const k = (j + 1) % n, y = d[j]; b[i] = y; d[j] = (d[j] * 0.52 + d[k] * 0.48) * 0.9965; j = k; } return PICO(b, 0.8); }],
    zabumba: [1, () => { const b = novo(0.6); T(b, 0, 0.5, 1.1, 118, 52, 's', 0.002, 4.5, 12); N(b, 0, 0.03, 0.5, 'lp', 1100, 300); return PICO(b, 0.9); }],
    bacalhau: [1, () => { const b = novo(0.14); N(b, 0, 0.09, 1, 'bp', 1700, 1300, 1.1, 0.0006, 4); MD(b, 0, 0.3, pau(430, 0.01)); return PICO(b, 0.7); }],
    tri_f: [1, () => { const b = novo(0.09); MD(b, 0, 0.7, [[4180, 0.01, 1], [6260, 0.008, 0.8], [9100, 0.006, 0.6]]); return PICO(b, 0.5); }],
    tri_a: [1, () => { const b = novo(0.8); MD(b, 0, 0.7, [[4180, 0.13, 1], [6260, 0.1, 0.8], [9100, 0.07, 0.6]]); return PICO(b, 0.5); }],
    baixo: [1, () => { const b = novo(0.7); T(b, 0, 0.65, 0.9, 73.42, 73.42, 't', 0.006, 3.2, 1); T(b, 0, 0.65, 0.4, 73.42, 73.42, 'z', 0.004, 5, 1); FIL(b, 'lp', 900, 260); return PICO(b, 0.8); }],
    tambor_f: [1, () => { const b = novo(1.1); T(b, 0, 1, 1.2, 82, 36, 's', 0.002, 4, 10); N(b, 0, 0.12, 0.5, 'lp', 700, 160, 0.7, 0.002, 4); return PICO(SAT(b, 1.6), 0.9); }],
  };
  for (const id in TIRO) P['t_' + id] = [3, () => tiro(id)];

  // ---------- laços contínuos ----------
  const onda = (n, i, L) => L.reduce((a, [c, f, k]) => a + k * Math.sin(TAU * (c * i / n) + f), 0);
  const L = {
    vento: () => VOLTA(8, b => { const n = b.length, x = RUI(n, 'lp', 520, 0.7), y = RUI(n, 'bp', 760, 1.6); for (let i = 0; i < n; i++) { const g = 0.55 + onda(n, i, [[2, 1, 0.22], [5, 3, 0.14], [11, 0, 0.09]]); b[i] = x[i] * g * 1.6 + y[i] * Math.max(g - 0.5, 0) * 2.2; } }),
    nevasca: () => VOLTA(8, b => { const n = b.length, x = RUI(n, 'lp', 700, 0.7); let y1 = 0, y2 = 0, c = 0; for (let i = 0; i < n; i++) { if (!(i & 63)) c = 2 * 0.9965 * Math.cos(TAU * (620 + 210 * onda(n, i, [[2, 0, 0.6], [5, 2, 0.4]])) / SR); const y = (R() * 2 - 1) * 0.004 + c * y1 - 0.993 * y2; y2 = y1; y1 = y; b[i] = x[i] * (0.6 + onda(n, i, [[3, 1, 0.3]])) + y * 0.8 * (0.5 + onda(n, i, [[2, 4, 0.4]])); } }),
    folhas: () => VOLTA(7, b => { const n = b.length, x = RUI(n, 'bp', 3600, 0.6), y = RUI(n, 'bp', 1500, 0.8); for (let i = 0; i < n; i++) { const g = Math.max(0.35 + onda(n, i, [[2, 0, 0.3], [5, 2, 0.2], [13, 1, 0.1]]), 0.04); b[i] = x[i] * g * g * 2.6 + y[i] * g * 0.5; } }),
    cidade: () => VOLTA(8, b => { const n = b.length, x = RUI(n, 'lp', 130, 0.8), y = RUI(n, 'bp', 420, 0.8); for (let i = 0; i < n; i++) b[i] = x[i] * 3 * (0.8 + onda(n, i, [[2, 0, 0.2], [3, 2, 0.15]])) + y[i] * 0.35 * (0.6 + onda(n, i, [[5, 1, 0.4]])) + 0.03 * Math.sin(TAU * 60 * i / SR) + 0.016 * Math.sin(TAU * 120 * i / SR); }),
    grilos: () => VOLTA(6, b => { for (let g = 0; g < 7; g++) { const f = V(3700, 5200), per = V(0.34, 0.8), v = V(0.06, 0.32); for (let t = R() * per; t < b.length / SR - 0.3; t += per * V(0.95, 1.06)) for (let i = 0; i < 4; i++) T(b, t + i * 0.034, 0.026, v, f, f * 1.01, 's', 0.006, 1.4, 1); } }),
    cigarras: () => VOLTA(6, b => { const n = b.length, x = RUI(n, 'bp', 5600, 7); for (let i = 0; i < n; i++) b[i] = x[i] * (0.55 + 0.45 * Math.sin(TAU * 86 * i / SR)) * (0.6 + onda(n, i, [[1, 0, 0.35]])); }),
    agua: () => VOLTA(8, b => { const n = b.length, x = RUI(n, 'lp', 900, 0.7), y = RUI(n, 'hp', 2600, 0.7); for (let i = 0; i < n; i++) { const g = Math.max(onda(n, i, [[2, 0, 0.6], [3, 2, 0.45]]), 0); b[i] = x[i] * (0.25 + g) + y[i] * g * g * 0.35; } }),
    chuva: () => VOLTA(5, b => { const n = b.length, x = RUI(n, 'bp', 3400, 0.45), y = RUI(n, 'lp', 700, 0.7); for (let i = 0; i < n; i++) b[i] = x[i] * 0.8 + y[i] * 0.3; for (let i = 0; i < 260; i++) T(b, R() * (n / SR - 0.05), 0.02, V(0.08, 0.4), V(1300, 4200), V(900, 2600), 's', 0.001, 5, 2); }),
    teto: () => VOLTA(5, b => { const n = b.length, x = RUI(n, 'lp', 900, 0.8); for (let i = 0; i < n; i++) b[i] = x[i] * 0.7; for (let i = 0; i < 420; i++) MD(b, R() * (n / SR - 0.06), V(0.06, 0.4), [[V(280, 900), 0.008, 1], [V(1000, 1900), 0.004, 0.4]]); }),
    raspar: () => VOLTA(2, b => { const n = b.length, x = RUI(n, 'bp', 900, 0.6), y = RUI(n, 'hp', 2600, 0.7); for (let i = 0; i < n; i++) b[i] = x[i] + y[i] * 0.3; for (let i = 0; i < 160; i++) N(b, R() * (n / SR - 0.03), 0.02, V(0.2, 0.8), 'bp', V(700, 3000), 700, 1.6); }, 0.3),
    fogo: () => VOLTA(3, b => { const n = b.length, x = RUI(n, 'lp', 480, 0.7); for (let i = 0; i < n; i++) b[i] = x[i] * (1 + onda(n, i, [[3, 0, 0.3], [7, 1, 0.2]])); for (let i = 0; i < 90; i++) N(b, R() * (n / SR - 0.03), 0.014, V(0.2, 1.2), 'bp', V(1200, 4600), 1200, 1.4); }),
  };
  // motor: explosões de cada cilindro numa volta fechada; f = 50 explosões por segundo na velocidade normal
  const MOTOR = { // cilindros [atraso, força], ressonâncias do escape, ruído, aspereza, chiado de turbina
    carro: [[[0, 1], [0.03, 0.82], [-0.02, 0.94], [0.01, 0.76]], [[92, 0.012, 1], [230, 0.006, 0.6], [610, 0.003, 0.3]], 0.3, 1.7, 0], moto: [[[0, 1], [-0.24, 0.72]], [[128, 0.01, 1], [420, 0.005, 0.8], [1250, 0.0022, 0.55]], 0.34, 2.6, 0],
    corrida: [[[0, 1], [0.01, 0.9], [-0.01, 0.95], [0.02, 0.88]], [[140, 0.009, 0.9], [520, 0.004, 0.8], [1500, 0.002, 0.6]], 0.22, 2.4, 0.03], bruto: [[[0, 1], [0.04, 0.7], [-0.03, 0.9], [0.02, 0.62]], [[62, 0.018, 1.2], [170, 0.008, 0.7], [900, 0.0018, 0.45]], 0.5, 2, 0],
    aero: [[[0, 1], [0.012, 0.8], [-0.008, 0.96], [0.006, 0.86], [-0.012, 0.98], [0.004, 0.78], [0, 0.92]], [[82, 0.02, 1.3], [175, 0.012, 1], [410, 0.006, 0.55], [1200, 0.002, 0.25]], 0.42, 1.9, 0.05], aviao: [[[0, 1], [0.01, 0.8], [0, 0.95]], [[74, 0.02, 1.2], [190, 0.012, 0.8], [430, 0.006, 0.4]], 0.4, 1.8, 0],
  };
  for (const k in MOTOR) L['m_' + k] = () => { const [cil, res, ru, asp, tb] = MOTOR[k], q = 48, per = SR / 50, n = Math.round(q * per), b = new Float32Array(n); for (let e = 0; e < q; e++) { const [at, v] = cil[e % cil.length], o = (e + at) * per, m = v * V(0.88, 1.06); for (const [f, d, a] of res) { const N0 = Math.min(SR * d * 6 | 0, n), g = Math.exp(-1 / (SR * d)), w = TAU * f / SR; let z = m * a; for (let i = 0; i < N0; i++) { b[(Math.round(o) + i + n) % n] += (Math.sin(w * i) + (R() * 2 - 1) * ru * 0.6) * z * Math.min(i / 10, 1); z *= g; } } } if (tb) for (let i = 0; i < n; i++) b[i] += tb * (Math.sin(TAU * Math.round(n * 1850 / SR) * i / n) + 0.6 * Math.sin(TAU * Math.round(n * 2790 / SR) * i / n)); return PICO2(SAT(PICO2(b, 1), asp), 0.8); };
  const PICO2 = (b, p) => { let m = 0; for (const v of b) m = Math.max(m, Math.abs(v)); for (let i = 0; i < b.length; i++) b[i] *= p / (m || 1); return b; };

  // ---------- estante de sons prontos ----------
  const EST = {}, guarda = (c, a) => { const b = c.createBuffer(1, a.length, SR); b.copyToChannel(a, 0); return b; };
  const pega = nome => { const S = Snd, r = P[nome]; if (!r) return null; const e = EST[nome] || (EST[nome] = { l: [], u: -1 }), n = leve() ? Math.min(r[0], 2) : r[0]; if (e.l.length < n && (!e.l.length || !e.fila)) { e.l.push(guarda(S.ctx, r[1]())); if (e.l.length < n) { e.fila = 1; fila.push(nome); } else e.fila = 0; } let i = R() * e.l.length | 0; if (i === e.u) i = (i + 1) % e.l.length; e.u = i; return e.l[i]; };
  const fila = [], VOZES = {}; let andando = 0;
  const forno = () => { andando = 0; if (!Snd.ctx) return; const x = fila.shift(); if (!x) return; if (typeof x === 'function') x(); else { const e = EST[x] || (EST[x] = { l: [], u: -1 }), n = leve() ? Math.min(P[x][0], 2) : P[x][0]; if (e.l.length < n) e.l.push(guarda(Snd.ctx, P[x][1]())); if (e.l.length < n) fila.push(x); else e.fila = 0; } assa(); }, assa = () => { if (!andando && fila.length) { andando = 1; setTimeout(forno, 24); } };

  // ---------- eco do lugar ----------
  const ECO = { // segundos, decaimento, abafado, paredes [atraso, força]
    aberto: [1.9, 5.4, 0.3, [[0.16, 0.5], [0.31, 0.3], [0.5, 0.16]], 0.55, 0.05], mata: [1.5, 5.2, 0.24, [[0.05, 0.34], [0.09, 0.3], [0.14, 0.26], [0.21, 0.2]], 0.8, 0.02], cidade: [2.2, 4.4, 0.42, [[0.07, 0.8], [0.13, 0.62], [0.24, 0.45], [0.38, 0.3]], 0.8, 0.02], dentro: [0.55, 6.4, 0.5, [[0.008, 0.6], [0.013, 0.5], [0.021, 0.4]], 1, 0.002],
  };
  const sala = (S, k) => { const c = S.ctx, [s, dec, br, par, dif, pre] = ECO[k], n = c.sampleRate * s | 0, b = c.createBuffer(2, n, c.sampleRate); for (let q = 0; q < 2; q++) { const a = b.getChannelData(q); let l = 0; for (let i = 0; i < n; i++) { const u = i / n; l += (R() * 2 - 1 - l) * br * (1 - u * 0.75); a[i] = l * Math.exp(-u * dec) * dif * Math.min(i / (c.sampleRate * pre + 1), 1); } for (const [t, v] of par) { const o = c.sampleRate * t * (1 + (q ? 0.06 : 0)) | 0; let l2 = 0; for (let i = 0; i < 240 && o + i < n; i++) { l2 += (R() * 2 - 1 - l2) * 0.6; a[o + i] += l2 * v * 2.4 * Math.exp(-i / 60); } } } const v = c.createConvolver(); v.normalize = true; v.buffer = b; return v; };
  const lugar = () => { if (typeof Z === 'undefined' || !Z.on || !Z.p || typeof mode === 'undefined' || mode === 'menu') return 'aberto'; const p = Z.p, S = Snd; if (S.lgT > Z.t && S.lgT < Z.t + 1) return S.lg; S.lgT = Z.t + 0.3; const w = Terrain.bw(-p.z, p.x); return S.lg = Z.hs && Z.hs.length && Z.hin(p.x, p.z) ? 'dentro' : w[1] > 0.45 ? 'cidade' : w[0] > 0.45 ? 'mata' : 'aberto'; };

  Object.assign(Snd, {
    lg: 'aberto', lgT: 0, ab: 0, soando: 0, lac: null, gm: 0, amT: 0, amN: 0, est: EST, receitas: P, lacos: L,
    // mesa: tudo entra em out, passa pelo abafador, junta no compressor e nunca passa do teto
    mesa() {
      const c = this.ctx, f = this.abf = c.createBiquadFilter(), a = c.createDynamicsCompressor(), g = c.createGain(), l = c.createDynamicsCompressor(), t = c.createWaveShaper(), cv = new Float32Array(2049); f.type = 'lowpass'; f.frequency.value = 19000; f.Q.value = 0.3; a.threshold.value = -13; a.knee.value = 12; a.ratio.value = 2.6; a.attack.value = 0.009; a.release.value = 0.16; g.gain.value = 0.86; l.threshold.value = -3.5; l.knee.value = 3; l.ratio.value = 18; l.attack.value = 0.001; l.release.value = 0.08;
      for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1), y = Math.abs(x); cv[i] = Math.sign(x) * (y < 0.75 ? y : 0.75 + 0.2 * Math.tanh((y - 0.75) / 0.2)); } t.curve = cv;
      this.out.disconnect(); this.out.connect(f); f.connect(a); a.connect(g); g.connect(l); l.connect(t); t.connect(c.destination); this.mus.gain.value = 0.42; this.salas = {}; this.lac = {}; for (const k in EST) delete EST[k]; for (const k in VOZES) delete VOZES[k]; fila.length = 0;
      const ja = ['t_pistola', 't_fuzil', 'i_carne', 'i_cabeca', 'acerto', 'acerto2', 'p0', 'p1', 'p4', 'p5', 'capsula', 'pente_sai', 'pente_entra', 'ferro_frente', 'saque', 'ui', 'pouso', 'vulto', 'machado', 'lasca', 'i_areia', 'i_pau', 'i_metal', 'i_pedra', 'explode', 'porta_abre', 'porta_fecha']; fila.push(...ja, ...Object.keys(P).filter(k => !ja.includes(k))); for (const k of ['groan', 'bravo', 'atk', 'pain', 'die']) for (const tp of ['walk', 'run']) fila.push(() => goela(k, tp)); assa();
    },
    toca(nome, o = {}) {
      const c = this.ctx; if (!c || c.state !== 'running') return null; const d = o.d || 0, v = (o.v === undefined ? 1 : o.v) / (1 + (d / (o.ref || 9)) ** 1.5); if (v < 0.004 || this.soando > (leve() ? 26 : 44) && v < 0.5) return null; const b = o.buf || pega(nome); if (!b) return null;
      const s = c.createBufferSource(), g = c.createGain(), t = c.currentTime + (o.t || 0); s.buffer = b; s.playbackRate.value = (o.r || 1) * (o.fixo ? 1 : V(0.965, 1.035)); g.gain.value = v; s.connect(g); let u = g; const cor = Math.min((o.lp || 20000) * (o.tras ? 0.45 : 1), 19000 / (1 + d / 16)); if (cor < 15000) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = Math.max(cor, 300); f.Q.value = 0.4; u.connect(f); u = f; } if (o.pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp(o.pan, -1, 1) * 0.85; u.connect(p); u = p; }
      u.connect(o.saida || this.out); const ec = (o.eco === undefined ? 0.12 : o.eco) + Math.min(d / 60, 0.5); if (ec > 0.02 && !o.saida) { const k = lugar(), S = this.salas; let r = S[k]; if (!r) { r = S[k] = sala(this, k); r.connect(this.out); } const e = c.createGain(); e.gain.value = v * ec; g.connect(e); e.connect(r); s.addEventListener('ended', () => e.disconnect()); }
      this.soando++; s.addEventListener('ended', () => { this.soando--; u.disconnect(); g.disconnect(); }); s.start(t); return s;
    },
    // de que lado vem, a que distância, e se está nas costas
    onde(x, z) { const p = Z.p, a = x - p.x, b = z - p.z, d = Math.hypot(a, b) || 0.01, c = Math.cos(p.yaw), s = Math.sin(p.yaw); return { d, pan: d > 0.6 ? (a * c - b * s) / d : 0, tras: (a * -s + b * -c) / d < -0.35 }; },
    em(nome, x, z, o = {}) { return this.toca(nome, Object.assign(this.onde(x, z), o)); },
    laco(k, v, r = 1, lp = 0, ta = 0.25) { // laço contínuo com volume alvo
      const c = this.ctx; if (!c || c.state !== 'running' || !this.lac) return; let q = this.lac[k]; if (!q) { if (v < 0.002 || q === 0) return; this.lac[k] = 0; const monta = () => { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = guarda(c, k[0] === 'm' ? L[k]() : PICO2(L[k](), 0.8)); s.loop = true; f.type = 'lowpass'; f.frequency.value = lp || 16000; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(this.out); s.start(0, R() * s.buffer.duration); this.lac[k] = { s, f, g }; }; if (k[0] === 'm') { monta(); q = this.lac[k]; } else { fila.unshift(monta); assa(); return; } }
      const t = c.currentTime; q.g.gain.setTargetAtTime(v, t, ta); if (Math.abs((q.r || 1) - r) > 0.002) { q.s.playbackRate.setTargetAtTime(r, t, 0.06); q.r = r; } if (lp) q.f.frequency.setTargetAtTime(lp, t, 0.08);
    },
    // ouvido tampado: 0 normal, 1 debaixo d'água
    abafa(k, ta = 0.12) { if (this.abf && Math.abs(k - this.ab) > 0.01) { this.ab = k; this.abf.frequency.setTargetAtTime(19000 * 0.03 ** clamp(k, 0, 1), this.ctx.currentTime, ta); } },
  });
  const goela = (k, tp) => { const q = VOZES[k + tp] || (VOZES[k + tp] = []); if (q.length < (leve() ? 1 : 3)) { q.push(guarda(Snd.ctx, boca(k, tp, q.length))); if (q.length < 3 && !leve()) fila.push(() => goela(k, tp)); } };

  const start = Snd.start, voz0 = Snd.voz;
  Snd.start = function () { const novo = !this.ctx; start.call(this); if (novo && this.ctx) { this.mesa(); if (typeof save !== 'undefined' && save.vol !== undefined) this.out.gain.value = this.on ? 0.8 * save.vol / 100 : 0; } };
  Snd.voz = function (k, d, pan, pit, slow) {
    const c = this.ctx; if (!c || c.state !== 'running') return; const tp = GOELA[this.qk] ? this.qk : 'walk', q = VOZES[k + tp]; if (!this.VZ[k]) return; if (!q || !q.length) { VOZES[k + tp] = VOZES[k + tp] || []; fila.unshift(() => goela(k, tp)); assa(); return voz0.call(this, k, d, pan, pit, slow); }
    if (this.nv > (leve() ? 5 : 8) || this.nv > 4 && (k === 'groan' || k === 'bravo') && d > 10) return; const z = this.vq, tras = z && Z.p && this.onde(z.x, z.z).tras, s = this.toca('', { buf: q[R() * q.length | 0], v: this.VZ[k][1] * (GOELA[tp][5]) * (k === 'groan' ? 0.3 : 0.4), d, ref: 8, pan, tras, r: clamp(pit / 92, 0.55, 1.5) * (slow ? 0.6 : 1) * V(0.93, 1.08), eco: 0.16 }); if (s) { this.nv++; s.addEventListener('ended', () => this.nv--); }
  };

  // ---------- o que cada pedido do jogo toca ----------
  const perto = n => ({ d: Math.max(n, 0) }), PED = {
    shot() { const G = Z.G, T = TIRO[G.id]; if (G.flecha || G.id === 'besta') return Snd.toca('flecha_solta', { v: 0.7, eco: 0.1 }); if (G.fogo || G.id === 'chamas') return Snd.toca('lanca', { v: 0.42, eco: 0.05 }); const m = (Z.guns[Z.p.w] || {}).m || {}; Snd.toca('t_' + (T ? G.id : 'fuzil'), { v: (T ? T[8] : 0.74) * 1.3, eco: (T ? T[9] : 0.4) * (lugar() === 'dentro' ? 1.3 : 1), r: m.cano === 'cano' ? 0.94 : 1 }); },
    bubble() { PED.shot(); }, rocket() { Snd.toca('foguete', { v: 0.95, eco: 0.5 }); }, reload() { if (!(Z.on && MODO[Z.G.id] && Z.gesto)) return true; }, turret(n) { Snd.toca('turret', { v: 0.55, d: n, ref: 13, eco: 0.35 }); },
    boom(n = 1) { Snd.toca('explode', { v: clamp(n, 0.1, 1.15), lp: n < 0.5 ? 3500 : 20000, eco: 0.75 }); if (n > 0.85 && !calm) { Snd.surdo = 1; Snd.toca('zumbido', { v: 0.1, eco: 0, fixo: 1 }); } },
    bomba() { Snd.toca('bomba_tras', { v: 0.62 }); Snd.toca('bomba_frente', { v: 0.7, t: 0.17 }); }, ferrolho() { Snd.toca('trava', { v: 0.4 }); Snd.toca('ferro_tras', { v: 0.55, t: 0.1 }); Snd.toca('ferro_frente', { v: 0.62, t: 0.33 }); Snd.toca('trava', { v: 0.42, t: 0.5 }); },
    seco() { Snd.toca('seco', { v: 0.6 }); }, olhar() { Snd.toca('capa', { v: 0.4 }); Snd.toca('trava', { v: 0.2, t: 0.32 }); Snd.toca('capa', { v: 0.32, t: 1.5 }); }, swap() { Snd.toca('saque', { v: 0.55 }); }, giro(n) { Snd.toca('giro', { v: 0.2 + n * 0.14, r: 0.6 + n * 0.9, fixo: 1, eco: 0.03 }); },
    hit() { Snd.toca('acerto', { v: 0.26, eco: 0, fixo: 1 }); }, headshot() { Snd.toca('acerto2', { v: 0.4, eco: 0, fixo: 1 }); Snd.toca('i_cabeca', { v: 0.55 }); }, die() {},
    capsula() { const c = Z.chao ? Z.chao(1) : 1, e = Z.G.id === 'escopeta'; if (c === 3) return; Snd.toca(e ? 'cartucho_cai' : 'capsula', { v: (c === 1 || c === 5 ? 0.3 : 0.11) * V(0.6, 1), lp: c === 1 || c === 5 ? 20000 : 3800, pan: 0.35, eco: 0.08 }); },
    passo(n) { const c = n === 0 || n === 1 ? Z.chao(n) : n, p = Z.p, co = p && p.sprint > 0.4, v = p ? clamp(Math.hypot(p.vx, p.vz) / 8, 0.45, 1.1) : 0.7; Snd.pe = -(Snd.pe || 1); Snd.toca('p' + (P['p' + c] ? c : 0), { v: [0.54, 0.58, 0.62, 0.6, 0.5, 0.64][c] * v, pan: Snd.pe * 0.16, r: co ? 1.07 : 0.98, eco: lugar() === 'dentro' ? 0.3 : 0.06 }); if (co && R() < 0.5) Snd.toca('capa', { v: 0.1, eco: 0 }); },
    land() { Snd.toca('pouso', { v: 0.6 }); }, slidein() { Snd.toca('raspa', { v: 0.6 }); }, slideout() { Snd.toca('capa', { v: 0.3 }); }, flip() { Snd.toca('vulto', { v: 0.45 }); }, knife() { Snd.toca('faca', { v: 0.42 }); }, asa() { Snd.toca('asa', { v: 0.6 }); }, batida() { Snd.toca('asa', { v: 0.45, r: 0.8 }); },
    axe() { Snd.toca('machado', { v: 0.75 }); }, chop(n) { Snd.toca(n ? 'quebra' : 'lasca', { v: n ? 0.75 : 0.6, eco: 0.2 }); }, crack() { Snd.toca('range', { v: 0.75, eco: 0.3 }); }, rung() { Snd.toca('p5', { v: 0.45, r: 1.3 }); }, build() { Snd.toca('martelo', { v: 0.6 }); }, metal() { Snd.toca('ferro', { v: 0.55 }); }, crash() { Snd.toca('corpo_cai', { v: 0.8 }); Snd.toca('quebra', { v: 0.35 }); },
    pin() { Snd.toca('puxa_pino', { v: 0.5 }); }, bite() { Snd.toca('mordida', { v: 0.75 }); }, tapa() { Snd.toca('tapa', { v: 0.75 }); }, soco() { Snd.toca('soco', { v: 0.85 }); }, agarra() { Snd.toca('rasga', { v: 0.6 }); Snd.toca('soco', { v: 0.4 }); }, queda() { Snd.toca('corpo_cai', { v: 0.95 }); Snd.toca('capa', { v: 0.5, t: 0.05 }); },
    chute() { Snd.toca('vulto', { v: 0.5 }); Snd.toca('coronha', { v: 0.7, t: 0.09 }); }, gancho() { Snd.toca('gancho', { v: 0.6 }); }, vidro() { Snd.toca('vidro', { v: 0.7, eco: 0.25 }); Snd.toca('chamas', { v: 0.6, r: 0.8, t: 0.05 }); }, fogo(n) { Snd.toca('chamas', { v: 0.2 * n, eco: 0.05 }); }, acende() { Snd.toca('chamas', { v: 0.4, r: 0.85 }); }, morde() { Snd.toca('morde', { v: 0.5, eco: 0.03 }); },
    porta(n) { PED[n ? 'porta_abre' : 'porta_fecha'](); }, porta_abre() { Snd.toca('porta_abre', { v: 0.7, eco: 0.22 }); }, porta_fecha() { Snd.toca('porta_fecha', { v: 0.8, eco: 0.28 }); }, bau() { Snd.toca('bau_abre', { v: 0.6, eco: 0.2 }); return true; }, pano() { Snd.toca('pano', { v: 0.45, eco: 0.03 }); },
    ui() { Snd.toca('ui', { v: 0.32, eco: 0, fixo: 1 }); }, coracao() { Snd.toca('coracao', { v: 0.6, eco: 0, fixo: 1 }); }, trovao(n) { Snd.toca('trovao', { v: 0.85 * n, eco: 0.4, lp: 700 + n * 9000 }); }, pneu() { Snd.toca('pneu', { v: 0.7 }); }, partida() { Snd.toca('partida', { v: 0.6 }); },
    passaro() { const w = Terrain.bw(-Z.p.z, Z.p.x); if (lugar() === 'dentro' && R() < 0.6 || Z.wet > 0.5) return; const k = w[2] > 0.4 ? 0 : w[1] > 0.4 ? (R() < 0.4 ? 'ferro_longe' : R() < 0.3 ? 'trinado' : 0) : w[0] > 0.4 ? ['bem_te_vi', 'trinado', 'sabia', 'sabia', 'arara', 'galho'][R() * 6 | 0] : R() < 0.4 ? ['bem_te_vi', 'trinado'][R() * 2 | 0] : 0; if (k) Snd.toca(k, { v: 0.36, d: V(8, 34), ref: 14, pan: V(-1, 1), eco: 0.3 }); },
    grilo() { const w = Terrain.bw(-Z.p.z, Z.p.x), h = Terrain.h(-Z.p.z, Z.p.x); if (w[2] > 0.4 || Z.wet > 0.6) return; const x = R(), k = w[1] > 0.4 ? (x < 0.4 ? 'ferro_longe' : x < 0.6 ? 'cao_longe' : 0) : w[0] > 0.4 ? (x < 0.25 ? 'coruja' : x < 0.35 ? 'galho' : 'grilo') : h < 1.2 && x < 0.5 ? 'sapo' : x < 0.12 ? 'cao_longe' : 'grilo'; if (k) Snd.toca(k, { v: k === 'cao_longe' ? 0.3 : 0.3, d: V(8, 32), ref: 14, pan: V(-1, 1), eco: 0.35 }); },
    bump() { Snd.toca('soco', { v: 0.5 }); Snd.toca('i_metal', { v: 0.3 }); }, heli(n) { return true; },
  };
  const play = Snd.play; Snd.play = function (k, n) { const f = PED[k]; if (!f || typeof Z === 'undefined') return play.call(this, k, n); if (!this.ctx || this.ctx.state !== 'running') return; if (k === 'shot' && (Z.demo || !Z.G)) return; if ((k === 'capsula' || k === 'passo') && !Z.p) return; if (f(n === undefined && k !== 'boom' ? 0 : n) === true) return play.call(this, k, n); }; Snd.bump = 1;

  // ---------- contínuos que o jogo já pedia ----------
  Snd.chuva = function (v) { const d = lugar() === 'dentro'; this.laco('chuva', v * (d ? 0.16 : 0.48), 1, d ? 1400 : 12000, 0.4); this.laco('teto', d ? v * 0.7 : 0, 1, 0, 0.3); };
  Snd.skid = function (v) { this.laco('raspar', v ? 0.16 + v * 0.022 : 0, 0.75 + v * 0.035, 1200 + v * 420, v ? 0.03 : 0.07); };
  Snd.ronco = function (k, vol, f, brilho = 500) {
    if (k === 'aviao') return this.laco('m_aviao', vol * 1.5, f / 50, brilho * 3); const c = Z.car, M = c && Z.tipoCarro ? Z.tipoCarro(c) : null, q = M ? M.aero ? 'aero' : M.moto ? 'moto' : M.ac > 1.3 ? 'corrida' : /jipe|caminh|kombi/i.test(M.n || '') ? 'bruto' : 'carro' : 0; for (const m of ['carro', 'moto', 'corrida', 'bruto', 'aero']) if (m === q || this.lac && this.lac['m_' + m]) this.laco('m_' + m, m === q ? vol * 2.6 : 0, f / 50, 500 + (brilho - 260) * 4.5, 0.08);
  };
  // ambiente: cada bioma e hora com sua cama de som
  Snd.clima = function (dt) {
    if (!this.ctx || this.ctx.state !== 'running') return; this.surdo = Math.max((this.surdo || 0) - dt / 2.2, 0); const on = Z.on && !Z.demo && Z.p && (mode === 'zplay' || mode === 'zdown'), p = Z.p; const dor = on ? clamp((0.32 - p.hp / p.max) / 0.32, 0, 1) * 0.42 : 0; this.abafa(Math.max(dor, this.surdo * 0.75, on && mode === 'zdown' ? 0.6 : 0)); if ((this.amT -= dt) > 0) return; this.amT = 0.25;
    const w = p ? Terrain.bw(-p.z, p.x) : [0, 0, 0], N0 = U.uNight.value, d = lugar() === 'dentro' ? 0.3 : 1, chv = clamp(Z.wet || 0, 0, 1), de = Math.max(1 - w[0] - w[1] - w[2], 0), v = on ? 1 : mode === 'pause' || mode === 'zinv' || mode === 'zshop' ? 0.4 : Z.on ? 0.5 : 0, alt = p ? clamp((p.y - Math.max(Terrain.h(-p.z, p.x), 0)) / 14, 0, 1) : 0, ag = p ? clamp(1 - Math.abs(Terrain.h(-p.z, p.x)) / 1.6, 0, 1) * (1 - w[1]) : 0, F = d < 1 ? 1100 : 9000;
    this.laco('vento', v * d * (0.05 + de * 0.075 + w[0] * 0.02 + alt * 0.12 + chv * 0.05), 0.92 + alt * 0.25, F, 0.9); this.laco('nevasca', v * d * w[2] * (0.12 + chv * 0.08), 1, F, 0.9); this.laco('folhas', v * d * w[0] * (0.075 + chv * 0.04), 1, F, 0.9); this.laco('cidade', v * w[1] * 0.12, 1, F, 0.9); this.laco('grilos', v * d * N0 * (1 - w[2]) * (1 - w[1] * 0.8) * (0.03 + w[0] * 0.05) * (1 - chv), 1, F, 0.9); this.laco('cigarras', v * d * (1 - N0) * w[0] * 0.022 * (1 - chv), 1, F, 0.9); this.laco('agua', v * d * ag * 0.13, 1, F, 0.7);
  };
  const amb = Snd.amb; Snd.amb = function (v, g, a, n) { if (Z.on && !Z.demo) { amb.call(this, 0, false, false, n); return; } amb.call(this, v, g, a, n); };

  // ---------- música: viola, zabumba e triângulo que chegam aos poucos, conforme o perigo ----------
  Snd.tick = function () {
    const c = this.ctx; if (!c || c.state !== 'running') return; if (!this.songs || !this.salas) { this.t = c.currentTime + 0.05; return; } if (this.t < c.currentTime - 0.3) this.t = c.currentTime + 0.05; const zb = Z.on && !Z.demo && Z.p;
    if (zb) { let k = 0; for (const q of Z.zs) if (!q.dead) { const d = Math.hypot(q.x - Z.p.x, q.z - Z.p.z); if (d < 45) k += d < 18 ? 1 : 0.45; } const a = mode !== 'zplay' ? 0 : Z.boss ? 1 : clamp(k / 11, 0, 1); this.gm += (a - this.gm) * (a > this.gm ? 0.02 : 0.004); } else this.gm += ((this.level || 0) / 3 - this.gm) * 0.02;
    const I = this.gm, nota = (i, v, t, r = 1) => this.toca('viola', { v, t, r: this.note(i) / 293.66 * r, fixo: 1, eco: 0, saida: this.mus }), bate = (k, v, t, r = 1) => this.toca(k, { v, t, r, fixo: 1, eco: 0, saida: this.mus });
    while (this.t < c.currentTime + 0.2) {
      const s = this.step % 16, bar = Math.floor(this.step / 16), t = Math.max(this.t - c.currentTime, 0), root = this.CH[bar % 8], fim = bar % 8 === 7;
      if (zb && I < 0.22) { if (bar % 2 === 0 && [0, 5, 10].includes(s)) nota(root + [0, 4, 2][s / 5] + (bar % 4 ? 2 : 0), 0.2, t); if (s === 0 && bar % 4 === 0) bate('tambor_f', 0.16, t); } else {
        if (s % 8 === 0 || s % 8 === 3) bate('zabumba', (s % 8 ? 0.34 : 0.5) * (0.5 + I * 0.6), t, s % 8 ? 1.2 : 1); if (s % 8 === 6 && I > 0.3) bate('bacalhau', 0.2 + I * 0.12, t); if (I > 0.35 && (s % 2 === 0 || I > 0.6)) bate(s % 4 === 2 ? 'tri_a' : 'tri_f', s % 4 === 2 ? 0.07 : 0.05, t); if ([0, 3, 6, 8, 11, 14].includes(s) && I > 0.25) bate('baixo', 0.3 + I * 0.12, t, this.note(root) / 146.83);
        const pat = [0, 2, 4, 7, 4, 2, 4, 5][s >> 1] + root; if (s % 2 === 0) nota(pat + 7, 0.2 + I * 0.08, t); if (I > 0.65 && s % 2 === 1 && !(s % 3)) nota(pat + 9, 0.16, t); if (I > 0.8 && (s === 0 || s === 10 || fim && s > 11)) bate('tambor_f', 0.5, t); if (I > 0.7 && s % 8 === 0) this.tone(this.note(root - 7) / 2, this.t, 1.1, 0.1, 'sawtooth', this.note(root - 7) / 2 * 0.985);
      } this.t += 60 / (zb ? 92 + I * 26 : 112) / 4; this.step++;
    }
  };

  const draw = Z.draw, voz = Z.voz; Object.assign(Z, { draw(dt) { draw.call(this, dt); Snd.clima(Math.min(dt || 0, 0.1)); }, voz(q, k) { Snd.vq = q; voz.call(this, q, k); Snd.vq = null; } });
  Snd.lugar = lugar;
}
