// Plantas das bases inimigas: cada tipo tem o próprio desenho, guardas no lugar certo e um prêmio a mais.
// Tudo sai do número da base, então ela é sempre a mesma quando você volta.
const BASET = [];
{
  // caixa de ferramentas da planta: quadrados de 3 m contados a partir do centro
  const kit = (F, poe, deco) => {
    const g = (a, b) => Z.g(F.x + a * 3, F.z + b * 3), cel = (k, a, b, y, r = 0, mt = 0) => poe(k, F.x + a * 3, F.z + b * 3, y, r, mt);
    const alto = (a0, a1, b0, b1) => { let m = -99; for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) m = Math.max(m, g(a, b)); return m + 0.1; };
    const piso = (k, a0, a1, b0, b1, y, fura = []) => { for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) if (!fura.some(([u, v]) => u === a && v === b)) cel(k, a, b, y); };
    // volta(a, b, r) diz qual peça vai em cada lado, ou nada
    const volta = (a0, a1, b0, b1, y, f) => { for (let a = a0; a <= a1; a++) { let k = BASET.peca(f(a, b0, 0)); if (k) cel(k, a, b0, y, 0); k = BASET.peca(f(a, b1, 2)); if (k) cel(k, a, b1, y, 2); } for (let b = b0; b <= b1; b++) { let k = BASET.peca(f(a0, b, 1)); if (k) cel(k, a0, b, y, 1); k = BASET.peca(f(a1, b, 3)); if (k) cel(k, a1, b, y, 3); } };
    // muro segue o chão; p é a peça do portão do meio
    const muro = (N, f, p) => { for (let i = -N; i <= N; i++) for (const [a, b, r] of [[i, -N, 0], [i, N, 2], [-N, i, 1], [N, i, 3]]) { const k = i === 0 ? p : f(i, r); if (k) cel(BASET.peca(k), a, b, g(a, b) - 0.1, r); } };
    const de = (k, x, z, r = 0, y) => deco(k, F.x + x, F.z + z, y === undefined ? Z.g(F.x + x, F.z + z) : y, r);
    // torre de vigia: subida de um lado e plataforma em cima
    const vigia = (a, b, d, pk, gk) => { const [dx, dz] = Z.dirv(d), y = Math.max(g(a, b), g(a - dx, b - dz)) + 0.1; cel('escada2', a - dx, b - dz, y, d); cel(pk, a, b, y + 3); for (let r = 0; r < 4; r++) if (r !== (d + 2) % 4) cel(gk, a, b, y + 3, r); for (let r = 0; r < 4; r++) if (r !== (d + 2) % 4) cel('grade', a, b, y, r); return y + 3 - F.y0; };
    return { g, cel, alto, piso, volta, muro, de, vigia };
  };
  const cofre = (F, x, z, y) => { F.cx = F.x + x; F.cz = F.z + z; F.y = y; };

  BASET.push(
    { n: 'Acampamento', nv: 1, R: 14 }, // a planta antiga, montada em invasao.js
    { n: 'Vila', nv: 1, R: 17, b: 'comida', f(F, K) {
      K.muro(4, () => 'cerca', 0); F.gd = [[0, 4], [5, 0], [-5, 0], [0, -5], [9, 4], [-9, 4], [4, 9], [-4, -9], [9, -4], [-4, 9], [4, -9]]; F.tl = [];
      for (const [a, b, r, k] of [[-3, -3, 2, 'palha'], [2, -3, 2, 'telha'], [-3, 2, 0, 'telha'], [2, 2, 0, 'palha']]) { const y = K.alto(a, a + 1, b, b + 1); K.piso('floor', a, a + 1, b, b + 1, y); K.volta(a, a + 1, b, b + 1, y, (u, v, s) => s === r && u === a ? 0 : s === r || s === (r + 2) % 4 ? 'janela' : 'wall'); for (const u of [0, 1]) { K.cel(k, a + u, b, y + 3, 2); K.cel(k, a + u, b + 1, y + 3, 0); } K.cel('oitao', a, b, y + 3, 1); if (a < 0 && b < 0) { cofre(F, a * 3 + 3, b * 3, y); } K.de(a < 0 ? 'cama' : 'beliche', a * 3 + (a < 0 ? -0.6 : 3.6), b * 3 + (b < 0 ? 0 : 3), 0, y); K.de('mesa', a * 3 + (a < 0 ? 3 : 0), b * 3 + (b < 0 ? 3.2 : -0.2), 0, y); }
      const h = K.vigia(0, -3, 0, 'floor', 'guarda'); F.tl = [[0, -9, h], [0.6, -8.6, h]]; K.de('lareira', 0, 0); K.de('churras', 3, 2.4); K.de('rede', -4, 2.6, 1); K.de('horta', 5.8, 0, 1); K.de('horta', -5.8, -1, 1); K.de('poco', 3, -4); for (const [x, z] of [[2.6, 11], [-2.6, 11], [11, 2.6], [-11, 2.6]]) K.de('tocha', x, z);
    } },
    { n: 'Ferro-velho', nv: 1, R: 17, b: 'sucata', f(F, K) {
      K.muro(4, (i, r) => (i + r) % 3 ? 'grade' : 'zincop', 0); F.gd = [[0, 7], [7, 1], [-7, 1], [1, -8], [5, 6], [-6, 6], [6, -6], [-6, -7], [3, 9], [-9, 4], [9, 5]]; const y = K.alto(-1, 1, -1, 0); K.piso('gradil', -1, 1, -1, 0, y); K.volta(-1, 1, -1, 0, y, (a, b, r) => r === 2 && a === 0 ? 0 : a === 0 ? 'vitrine' : 'portafe'); for (let a = -1; a <= 1; a++) { K.cel('zinco', a, -1, y + 3, 2); K.cel('zinco', a, 0, y + 3, 0); } cofre(F, 0, -2.8, y);
      const h = K.vigia(3, 3, 0, 'gradil', 'sacos'), h2 = K.vigia(-3, -3, 2, 'gradil', 'sacos'); F.tl = [[9, 9, h], [-9, -9, h2]]; for (const [x, z, r] of [[5.6, -2, 0], [-5.4, -2.4, 1], [2.6, 5.4, 0], [-3, 5.6, 0]]) K.cel('sacos', Math.round(x / 3), Math.round(z / 3), K.g(Math.round(x / 3), Math.round(z / 3)), r); for (const [x, z] of [[5, 3.6], [5.7, 3.2], [5.2, 4.3], [-8, -4], [-8.4, -3.2], [8.6, -8], [7.9, -8.4], [8.5, -7.1]]) K.de('barril', x, z); K.de('bancada', -3, -2.8, 0, y); K.de('holof', 3.2, 10); K.de('holof', -3.2, -10, 2); K.de('fogao', -7, 8); K.de('sofa', -4.6, 8.4);
    } },
    { n: 'Palafita', nv: 1, R: 15, b: 'agua', f(F, K) {
      const y0 = K.alto(-2, 2, -2, 2), y = y0 + 2.9; K.piso('floor', -2, 2, -2, 2, y); K.volta(-2, 2, -2, 2, y, (a, b, r) => (r === 2 || r === 0) && a === 0 ? 0 : 'guarda'); K.cel('escada2', 0, 3, y - 3, 0); K.cel('escada2', 0, -3, y - 3, 2); for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2], [0, 0], [-2, 0], [2, 0], [0, -2], [0, 2]]) K.cel('pilar', a, b, y - 3);
      K.volta(-1, 0, -1, 0, y, (a, b, r) => r === 2 && a === 0 ? 0 : r === 1 ? 'janela' : 'wall'); K.piso('floor', -1, 0, -1, 0, y + 3); K.volta(-1, 0, -1, 0, y + 3, (a, b, r) => r === 3 && b === 0 ? 0 : 'guarda'); K.cel('ramp', 1, 1, y, 0); K.piso('floor', 1, 1, 0, 0, y + 3); K.cel('guarda', 1, 0, y + 3, 3); K.cel('guarda', 1, 0, y + 3, 0); cofre(F, -2.6, -2.6, y);
      const e = y - F.y0; F.tl = [[-2.4, -2.4, e + 3], [0.4, 0, e + 3]]; F.gd = [[5.4, 5.4, e], [0, 11], [-5.4, 5.4, e], [0, -11], [5.4, -5.4, e], [-5.4, -5.4, e], [8, 6], [-8, 6], [0, 5.6, e], [8, -6], [-8, -6]]; for (const [x, z] of [[6.6, 6.6], [-6.6, 6.6], [6.6, -6.6], [-6.6, -6.6]]) K.de('tocha', x, z, 0, y); K.de('rede', -5, 2, 1, y); K.de('barril', 6.4, 3, 0, y); K.de('barril', 6.4, 2.2, 0, y); K.de('mesa', 4.8, -2.6, 1, y); for (let i = -1; i <= 1; i++) { K.cel('sacos', i * 2, 5, K.g(i * 2, 5), 2); K.cel('sacos', i * 2, -5, K.g(i * 2, -5), 0); }
    } },
    { n: 'Bunker', nv: 2, R: 17, b: 'granada', f(F, K) {
      const y = K.alto(-2, 1, -1, 1); K.piso('laje', -2, 1, -1, 1, y); K.volta(-2, 1, -1, 1, y, (a, b, r) => r === 3 && b === 0 ? 'arco' : (r === 0 || r === 2) && (a === -1 || a === 0) || r === 1 && b === 0 ? 'seteira' : 'pedra'); K.piso('laje', -2, 1, -1, 1, y + 3); K.volta(-2, 1, -1, 1, y + 3, (a, b, r) => r === 1 && b === 0 ? 0 : 'sacos'); K.cel('escada2', -3, 0, y, 3); K.cel('pedra', -1, -1, y, 1); K.cel('pedra', -1, 0, y, 1); cofre(F, -6, -2.6, y);
      const e = y - F.y0; F.tl = [[3, -2.6, e + 3], [-2.8, 2.8, e + 3]]; F.gd = [[8, 0], [0, 8], [0, 0, e], [0, -8], [-3, 3, e], [9, 6], [9, -6], [2.6, 2.6, e], [-10, 6], [-10, -6], [3, -9]]; for (const [a, b, r] of [[4, -1, 3], [4, 1, 3], [3, 3, 2], [-1, 4, 2], [-1, -4, 0], [3, -3, 0], [-5, 2, 1], [-5, -2, 1]]) K.cel('sacos', a, b, K.g(a, b), r); for (const [x, z, r] of [[13, 4, 1], [13, -4, 1], [5, 13, 0], [-3, 13, 0], [5, -13, 0], [-3, -13, 0]]) K.de('farpa', x, z, r); K.de('holof', 5.6, 6); K.de('holof', 5.6, -6, 2); K.de('beliche', 2.6, -3, 0, y); K.de('mesa', 0, 3, 0, y); K.de('radiola', -6.4, 3.4, 0, y); K.de('tocha', 3.8, 3.6, 0, y);
    } },
    { n: 'Torre', nv: 2, R: 14, b: 'municao', f(F, K) {
      const y = K.alto(-1, 1, -1, 1), S = [[-1, 0, 0], [1, 0, 2], [-1, 0, 0]]; for (let l = 0; l < 4; l++) { const s = S[l - 1]; K.piso('laje', -1, 1, -1, 1, y + l * 3, s ? [[s[0], s[1]]] : []); if (l < 3) { K.cel('escada2', S[l][0], S[l][1], y + l * 3, S[l][2]); K.volta(-1, 1, -1, 1, y + l * 3, (a, b, r) => !l && r === 2 && a === 0 ? 'arco' : (a === 0 && r % 2 === 0) ? 'seteira' : l && b === 0 && r === 3 ? 'seteira' : 'pedra'); } else K.volta(-1, 1, -1, 1, y + 9, () => 'mureta'); }
      cofre(F, 2.6, 0, y + 9); const e = y - F.y0; F.tl = [[0, 2.8, e + 9], [0.4, -2.8, e + 9]]; F.gd = [[0, 7], [0, 0, e], [0, 0, e + 3], [0, 0, e + 6], [7, 0], [-7, 0], [0, -7], [6, 6], [-6, 6], [6, -6], [-6, -6]]; for (let i = -1; i <= 1; i++) for (const [a, b, r] of [[i * 2 + (i ? 0 : 1), 4, 2], [i * 2, -4, 0], [4, i * 2, 3], [-4, i * 2, 1]]) K.cel('mureta', a, b, K.g(a, b) - 0.1, r); K.de('bandeira', 3.9, 3.9, 0, y + 9); K.de('tocha', 2.4, 6); K.de('tocha', -2.4, 6); K.de('tocha', -3.9, 3.9, 0, y + 9); for (const l of [0, 1, 2]) K.de('tocha', 3.8, l === 1 ? -3.8 : 3.8, 0, y + l * 3); K.de('barril', 0, -3.8, 0, y); K.de('estante', 0, -3.9, 0, y + 3);
    } },
    { n: 'Fortaleza', nv: 4, R: 20, b: 'sucata', f(F, K) {
      K.muro(5, (i, r) => Math.abs(i) === 3 ? 'seteira' : 'pedra', 'arco'); const y = K.alto(-1, 1, -1, 1), e = y - F.y0; K.piso('laje', -1, 1, -1, 1, y); K.volta(-1, 1, -1, 1, y, (a, b, r) => r === 2 && a === 0 ? 'arco' : a === 0 && r === 0 || b === 0 && r % 2 ? 'seteira' : 'pedra'); K.cel('escada2', -1, 0, y, 0); K.piso('laje', -1, 1, -1, 1, y + 3, [[-1, 0]]); K.volta(-1, 1, -1, 1, y + 3, (a, b, r) => b === 0 && r === 1 ? 'pedra' : 'mureta'); cofre(F, 2.6, -2.6, y + 3);
      const T = [[4, 4, 0], [-4, 4, 0], [4, -4, 2], [-4, -4, 2]].map(([a, b, d]) => [a * 3, b * 3 + (d ? 0 : 0), K.vigia(a, b, d, 'laje', 'mureta')]); F.tl = [T[0], T[3], T[1], T[2]]; F.gd = [[0, 8], [8, 0], [-8, 0], [0, 0, e], [0, -8], [2.6, 2.6, e + 3], [5, 10], [-5, 10], [10, 5], [-10, -5], [5, -10]]; for (const [x, z] of [[2.6, 13.4], [-2.6, 13.4], [2.6, -13.4], [-2.6, -13.4], [13.4, 2.6], [-13.4, 2.6]]) K.de('tocha', x, z); K.de('bandeira', 3.9, 3.9, 0, y + 3); K.de('bandeira', -3.9, 3.9, 0, y + 3); K.de('mesa', 2.6, 0, 1, y); K.de('barril', 7, -6); K.de('barril', 7.7, -6.3); K.de('poco', -7, 5.4);
    } },
    { n: 'Quartel', nv: 5, R: 20, b: 'kit', f(F, K) {
      K.muro(5, i => Math.abs(i) % 2 ? 'grade' : 'portafe', 0); F.gd = [[0, 0], [0, 8], [0, -8], [3, 3], [-3, -3], [12, 0], [-12, 0], [3, -5], [-3, 5], [0, 12], [0, -12]];
      for (const s of [-1, 1]) { const a0 = s < 0 ? -4 : 2, y = K.alto(a0, a0 + 2, -2, 2), r = s < 0 ? 3 : 1, m = s < 0 ? a0 + 2 : a0; K.piso('laje', a0, a0 + 2, -2, 2, y); K.volta(a0, a0 + 2, -2, 2, y, (a, b, q) => q === r && b === 0 ? 0 : q % 2 ? 'vitrine' : 'pedra'); for (let b = -2; b <= 2; b++) for (let a = a0; a <= a0 + 2; a++) K.cel('laje', a, b, y + 3); K.volta(a0, a0 + 2, -2, 2, y + 3, (a, b, q) => q === (r + 2) % 4 && b === 0 ? 0 : 'mureta'); K.cel('escada2', s < 0 ? a0 - 1 : a0 + 3, 0, y, s < 0 ? 3 : 1); for (let b = -2; b <= 2; b += 2) K.de(s < 0 ? 'beliche' : 'armario', (a0 + 1) * 3 + s * 3, b * 3 + (b ? 0 : 2), 1, y); if (s < 0) cofre(F, (a0 + 1) * 3, 4.6, y); else { K.de('mesa', (a0 + 1) * 3, -4, 0, y); K.de('radiola', (a0 + 1) * 3, 5, 0, y); K.de('mesa', (a0 + 1) * 3, 3, 0, y); } const e = y + 3 - F.y0; (F.tl = F.tl || []).push([(a0 + 1) * 3, s * 4.6, e]); F.gd.splice(3, 0, [(a0 + 1) * 3, 0, y - F.y0]); void m; }
      for (const [x, z, r] of [[2.6, 13], [-2.6, 13], [2.6, -13, 2], [-2.6, -13, 2]]) K.de('holof', x, z, r); K.de('bandeira', 0, 0); for (const b of [-3, 3]) for (const a of [-1, 1]) K.cel('sacos', a, b, K.g(a, b), b < 0 ? 0 : 2); for (const [x, z] of [[-10, 11], [-9.3, 11.4], [10, -11], [9.3, -11.4], [9.9, -10.1]]) K.de('barril', x, z);
    } },
  );
  const X = { zincop: 'vitrine', portafe: 'pedra' }; // apelidos trocados por peças que existem
  BASET.kit = kit; BASET.peca = k => X[k] || k;
  // o tipo sai da posição: vizinhas nunca são iguais, e as grandes só aparecem longe
  BASET.tipo = (i, j, nv) => { const L = BASET.map((_, t) => t).filter(t => BASET[t].nv <= nv), n = L.length; return L[(((i * 2 + j * 3) % n) + n) % n]; };
  const BON = { comida: ['Comida da vila', p => { p.milho = (p.milho || 0) + 6; p.fome = 100; }], sucata: ['Mais sucata', p => { p.metal += 70; }], agua: ['Água limpa', p => { p.agua = 100; p.cant = 3; }], granada: ['Quatro granadas', p => { p.nades += 4; }], municao: ['Munição de sobra', p => { for (const t of ['leve', 'fuzil', 'cart']) Z.spill(Z.pack(t, 2), p.x, p.y + 1.2, p.z); }], kit: ['Três kits médicos', p => { p.kits = (p.kits || 0) + 3; }] };
  Z.bonusF = function (f) { const b = BON[(BASET[f.tb] || {}).b]; if (!b) return; b[1](this.p); toast(b[0], 0, 'good'); };
}
