// Arenas do X1. Em todas, cada peça tem a sua gêmea do outro lado: nenhum canto é melhor.
const ARENAS = [['larena', 'Contêineres', 19.5, 19.5, 17], ['x1torre', 'Torres', 12.5, 26.5, 24], ['x1vila', 'Vila', 19.5, 19.5, 17], ['x1gelo', 'Gelo', 19.5, 19.5, 17], ['x1teto', 'Telhado', 15.5, 23.5, 21]]; // peça, nome, metade da largura, metade do comprimento, distância de quem nasce até o meio
{
  const FE = '#3a3f46', fecho = (o, A, B) => { Object.assign(o, { r: Math.hypot(A, B) + 1, hx: A + 1, dentro: [], porta: [0, 0, 0], lam: [], cx: [], sx: A + 1, z0: -B - 1, z1: B + 1 }); return o; };
  const chao = (o, A, B, c, c2, q = 4.4) => { o.f.push([-A, A, -B, B, 0]); o.cx(-A - 0.6, A + 0.6, -14, 0, -B - 0.6, B + 0.6, c, 0); const m = Math.floor(A / q), n = Math.floor(B / q); for (let i = -m; i <= m; i++) for (let j = -n; j <= n; j++) if ((i + j) & 1) o.p.push(part(Box(q - 0.1, 0.02, q - 0.1), c2, { p: [i * q, 0.01, j * q] })); };
  const muros = (o, A, B, H, c, r, t1, t2, nome) => { for (const s of [1, -1]) {
    o.cx(s > 0 ? A : -A - 0.6, s > 0 ? A + 0.6 : -A, 0, H, -B - 0.6, B + 0.6, c); o.cx(-A, A, 0, H, s > 0 ? B : -B - 0.6, s > 0 ? B + 0.6 : -B, c); o.p.push(part(Box(A * 2, 1.1, 0.06), s > 0 ? t1 : t2, { p: [0, 1.4, s * (B - 0.03)] }), part(Box(A * 2 + 1.4, 0.35, 1), r, { p: [0, H + 0.1, s * (B + 0.3)] }), part(Box(1, 0.35, B * 2 + 1.4), r, { p: [s * (A + 0.3), H + 0.1, 0] }));
    for (let i = -Math.floor(B / 4.6); i <= B / 4.6; i++) o.p.push(part(Box(0.16, H, 0.35), r, { p: [s * (A - 0.08), H / 2, i * 4.6] })); for (const q of letreiro(nome, 1.8, '#fff1d6', 0, H - 2.4, -B + 0.34)) { if (s > 0) q.g.rotateY(Math.PI); o.p.push(q); } } };
  const duas = o => ({
    par: (x0, x1, y0, y1, z0, z1, c, c2) => { o.cx(x0, x1, y0, y1, z0, z1, c); o.cx(-x1, -x0, y0, y1, -z1, -z0, c2 || c); },
    // sobe de z0 (altura a) até z1 (altura b)
    rampa: (x0, x1, z0, z1, a, b, c) => { const L = z1 - z0, h = b - a; for (const s of [1, -1]) { o.f.push(s > 0 ? [x0, x1, z0, z1, a, b] : [-x1, -x0, -z1, -z0, b, a]); o.p.push(part(Box(x1 - x0, 0.25, Math.hypot(L, h) + 0.1), c, { p: [(x0 + x1) / 2 * s, (a + b) / 2 - 0.13, (z0 + z1) / 2 * s], r: [-Math.atan2(h, L) * s, 0, 0] })); } },
    piso: (x0, x1, z0, z1, y) => { o.f.push([x0, x1, z0, z1, y], [-x1, -x0, -z1, -z0, y]); },
    enf: (...L) => { for (const g of L) o.p.push(g); }
  });

  // Torres: corredor comprido, feito para sniper
  LUG.x1torre = (() => {
    const o = OBRA(), A = 13, B = 27, D = duas(o), PE = '#8b8f86', MA = '#8a6238'; chao(o, A, B, '#a08a62', '#93805a'); muros(o, A, B, 7, '#a39c8b', '#5f594d', '#c8412e', '#2f6f9e', 'TORRES');
    D.par(-12.4, -6.4, 0, 3.2, 20, 24.6, PE); D.piso(-12.4, -6.4, 20, 24.6, 3.26); D.rampa(-12, -9.8, 13, 20, 0, 3.26, MA); D.par(-9.6, -6.4, 3.2, 4.2, 20, 20.3, '#6d7068'); D.par(-6.7, -6.4, 3.2, 4.2, 20.3, 24.6, '#6d7068');
    for (const s of [1, -1]) { for (const [x, z] of [[-6.6, 20.2], [-6.6, 24.4], [-12.2, 24.4]]) o.p.push(part(Box(0.25, 2.8, 0.25), MA, { p: [x * s, 4.6, z * s] })); o.p.push(part(Box(6.6, 0.18, 5.2), s > 0 ? '#c8412e' : '#2f6f9e', { p: [-9.4 * s, 6.05, 22.3 * s] })); }
    D.par(1.8, 6.2, 0, 1.25, 16, 16.6, PE); D.par(-4.6, -1.4, 0, 2.3, 11, 11.7, PE); D.par(5.4, 9.6, 0, 1.25, 8.4, 9, PE); D.par(-10.6, -6.2, 0, 2.3, 6.4, 7.1, PE); D.par(9.6, 11.2, 0, 1.6, 14, 15.6, MA); D.par(-0.4, 3, 0, 1.25, 5, 5.6, PE); D.par(6.6, 8, 0, 1.4, 1.6, 3, MA);
    o.cx(-3, 3, 0, 2.7, -0.45, 0.45, '#7a7466'); o.p.push(part(Box(6.4, 0.16, 1.2), '#5f594d', { p: [0, 2.74, 0] })); return fecho(o, A, B);
  })();

  // Vila: quatro casas abertas e um poço no meio
  LUG.x1vila = (() => {
    const o = OBRA(), A = 20, B = 20, D = duas(o), T = '#a5532f'; chao(o, A, B, '#c08a58', '#b67f4e'); muros(o, A, B, 7, '#d9b98a', '#8a5a3c', '#3f8a5c', '#d6962e', 'VILA');
    const casa = (x0, x1, z0, z1, c, c2) => { const m = (x0 + x1) / 2, n = (z0 + z1) / 2, e = 0.28, H = 2.8; D.par(x0, m - 0.9, 0, H, z0, z0 + e, c, c2); D.par(m + 0.9, x1, 0, H, z0, z0 + e, c, c2); D.par(x0, m - 0.9, 0, H, z1 - e, z1, c, c2); D.par(m + 0.9, x1, 0, H, z1 - e, z1, c, c2); D.par(m - 0.9, m + 0.9, 2.3, H, z0, z0 + e, c, c2); D.par(m - 0.9, m + 0.9, 2.3, H, z1 - e, z1, c, c2);
      for (const [a, b] of [[x0, x0 + e], [x1 - e, x1]]) { D.par(a, b, 0, H, z0 + e, n - 0.9, c, c2); D.par(a, b, 0, H, n + 0.9, z1 - e, c, c2); D.par(a, b, 0, 1, n - 0.9, n + 0.9, c, c2); D.par(a, b, 2, H, n - 0.9, n + 0.9, c, c2); } D.par(x0 - 0.3, x1 + 0.3, H, H + 0.22, z0 - 0.3, z1 + 0.3, T); D.par(x0 + 0.5, x0 + 1.5, 0, 1, z1 - 1.5, z1 - 0.5, '#9a6b3c'); };
    casa(6, 13, 4.4, 10.4, '#e8d2ae', '#cfe0d2'); casa(-14.4, -8, 5.6, 11.6, '#e2a98a', '#a9c6dc');
    o.cx(-1.5, 1.5, 0, 1.1, -1.5, 1.5, '#8f8b80'); D.enf(part(Cyl(1.05, 1.05, 0.04, 14), '#2c6f86', { p: [0, 1.12, 0] }), ...[1, -1].map(s => part(Box(0.16, 2.4, 0.16), '#6f4a28', { p: [1.3 * s, 2.2, 0] })), part(Box(3.4, 0.16, 2.2), T, { p: [0, 3.4, 0] }));
    D.par(-3.4, 3.4, 0, 2.2, 12.6, 13.1, '#a39b8c'); D.par(-5.6, -5.1, 0, 1.15, 1.6, 5, '#a39b8c'); D.par(15.6, 17.2, 0, 1.5, 12.6, 14.2, '#9a6b3c'); D.par(3, 3.5, 0, 1.15, 6, 8.6, '#a39b8c'); D.par(15.4, 19, 0, 1.15, 1.6, 2.1, '#a39b8c');
    for (const s of [1, -1]) { o.cx(s * -17.4 - 0.25, s * -17.4 + 0.25, 0, 5, s * 15.6 - 0.25, s * 15.6 + 0.25, '#7a5634'); for (let i = 0; i < 6; i++) o.p.push(part(Box(2.4, 0.08, 0.5), i & 1 ? '#4f8a3c' : '#5f9c46', { p: [s * -17.4 + Math.cos(i * 1.05) * 1, 5.05, s * 15.6 + Math.sin(i * 1.05) * 1], r: [0, -i * 1.05, -0.3] })); } return fecho(o, A, B);
  })();

  // Gelo: morro de gelo no meio, blocos e bonecos de neve
  LUG.x1gelo = (() => {
    const o = OBRA(), A = 20, B = 20, D = duas(o), G = '#9fd4ea', N = '#f3f7fa', AZ = '#6fb4d6'; chao(o, A, B, '#e6eef3', '#d6e4ec'); muros(o, A, B, 7, '#b9d3e0', '#7ea4b8', '#c8412e', '#2f6f9e', 'GELO');
    o.cx(-4.4, 4.4, 0, 2.2, -3.6, 3.6, G); o.f.push([-4.4, 4.4, -3.6, 3.6, 2.26]); D.enf(part(Box(8.9, 0.14, 7.3), N, { p: [0, 2.19, 0] })); D.rampa(-4.2, -1.6, -9.2, -3.6, 0, 2.26, AZ); D.par(0.8, 4.2, 2.2, 3.2, -3.4, -2.9, N); o.cx(-0.7, 0.7, 2.2, 4.4, -0.7, 0.7, AZ);
    D.par(7.2, 8.4, 0, 2.5, -3, 4.6, G, AZ); D.par(-13.6, -8.4, 0, 2.5, 10, 11.1, G, AZ); D.par(5.4, 9.6, 0, 1.15, 11, 11.9, N); D.par(-3, 1.2, 0, 1.15, 12.8, 13.6, N); D.par(12.6, 13.6, 0, 1.15, 6.4, 10.6, N); D.par(-17.6, -14.4, 0, 1.15, 3, 3.8, N); D.par(14, 15.6, 0, 1.6, -1.6, 0, AZ);
    for (const s of [1, -1]) for (const [x, z] of [[15.4, 15.4], [-6, 15.4]]) { const a = x * s, b = z * s; o.cx(a - 0.5, a + 0.5, 0, 1.9, b - 0.5, b + 0.5, 0); o.p.push(part(Sph(0.72, 12, 9), N, { p: [a, 0.6, b] }), part(Sph(0.5, 12, 9), N, { p: [a, 1.45, b] }), part(Sph(0.33, 12, 9), N, { p: [a, 2.08, b] }), part(Cyl(0.02, 0.07, 0.4, 7), '#e07a2a', { p: [a, 2.08, b - s * 0.42], r: [-1.5708 * s, 0, 0] }), part(Box(0.07, 0.07, 0.05), '#20262e', { p: [a + 0.12, 2.18, b - s * 0.31] }), part(Box(0.07, 0.07, 0.05), '#20262e', { p: [a - 0.12, 2.18, b - s * 0.31] })); }
    return fecho(o, A, B);
  })();

  // Telhado: no alto de um prédio, com a cidade em volta
  LUG.x1teto = (() => {
    const o = OBRA(), A = 16, B = 24, D = duas(o), CI = '#8d8f92', LA = '#c4c8cb'; chao(o, A, B, '#6f7276', '#676a6e'); for (const s of [1, -1]) { o.cx(s > 0 ? A : -A - 0.6, s > 0 ? A + 0.6 : -A, 0, 1.3, -B - 0.6, B + 0.6, '#a8a295'); o.cx(-A, A, 0, 1.3, s > 0 ? B : -B - 0.6, s > 0 ? B + 0.6 : -B, '#a8a295'); }
    const predio = (x, z, w, d, h, c) => { o.p.push(part(Box(w, h + 14, d), c, { p: [x, h / 2 - 7, z] })); for (let y = -11; y < h - 1; y += 2.6) o.p.push(part(Box(w + 0.1, 1.1, d + 0.1), '#2f4552', { p: [x, y, z] })); };
    for (const s of [1, -1]) { predio(s * 33, s * 16, 16, 18, 9, '#b98f6a'); predio(s * 34, -s * 9, 18, 16, 15, '#8c9aa3'); predio(s * 6, s * 42, 22, 16, 12, '#a7a08e'); predio(-s * 20, s * 44, 14, 14, 20, '#7f8b96'); predio(s * 34, s * 40, 16, 16, 5, '#c2a884'); }
    D.par(-4.4, 0.2, 0, 2.7, 5, 9.4, '#c9bda4'); D.par(-4.8, 0.6, 2.7, 2.9, 4.6, 9.8, FE); D.enf(...[1, -1].map(s => part(Box(1.2, 2.1, 0.08), '#a5532f', { p: [-2.1 * s, 1.05, 4.97 * s] })));
    D.par(3.4, 13, 0, 1.2, 12, 13.2, LA); D.par(5.4, 7.6, 0, 1.7, 4.2, 6.4, CI); D.par(10.6, 12.8, 0, 1.7, 5.4, 7.6, CI); D.par(-13.4, -9.2, 0, 1.2, 14.4, 15.6, LA); D.par(-12.4, -11.2, 0, 1.2, 3.6, 10, LA); D.par(-1.6, 1.6, 0, 1.2, 17, 17.6, LA); D.par(8.6, 9.8, 0, 1.2, -3.6, 0.6, LA);
    for (const s of [1, -1]) for (const [x, z] of [[6.5, 5.3], [11.7, 6.5]]) o.p.push(part(Cyl(0.8, 0.8, 0.08, 14), FE, { p: [x * s, 1.74, z * s] }));
    o.cx(-1.7, 1.7, 0, 3.4, -1.7, 1.7, 0); D.enf(part(Cyl(1.8, 1.8, 3, 16), '#9a6b3c', { p: [0, 1.9, 0] }), part(Cyl(0.1, 2, 1, 16), FE, { p: [0, 3.9, 0] }), ...[0.9, 1.9, 2.9].map(y => part(Cyl(1.84, 1.84, 0.09, 16), FE, { p: [0, y, 0] })), part(Box(3.2, 0.4, 3.2), FE, { p: [0, 0.2, 0] })); return fecho(o, A, B);
  })();
  for (const k of ['x1torre', 'x1vila', 'x1gelo', 'x1teto']) Models[k] = () => { const D = LUG[k], g = merge(D.p); D.p = null; return g; };
}