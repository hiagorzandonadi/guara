// Capítulos: tela entre um e outro, e três tipos de passo da campanha: juntar peças guardadas, consertar o veículo e fugir do prédio que cai.
const CAPT = [ // frase de abertura do capítulo e o que o anterior liberou
  { d: 'Você acorda na areia com doze balas, uma picareta e um rádio que não é seu.', lib: '' },
  { d: 'Um homem grita por socorro e por café. Ele entende de motor, e você está a pé.', lib: 'Escopeta e revólver aparecem nos baús. Carro quebrado já pode ser consertado' },
  { d: 'A cidade dorme. Alguém lá no alto observa tudo, e o dono dela não gosta de visita.', lib: 'Submetralhadora e carabina nos baús. A bancada monta carros. Mais missões nos locais' },
  { d: 'Uma médica, uma cozinheira e a chance de uma vacina, se chegarem inteiras.', lib: 'Fuzil nos baús e baú roxo aberto' },
  { d: 'Uma menina acha uma gravação antiga. Nem todo mundo contou a verdade.', lib: 'Guarás mansos: agarre um e voe. Sniper e lança-chamas nos baús' },
  { d: 'O Coronel sabe onde vocês moram. Alguém contou para ele.', lib: 'Giratória nos baús, e o helicóptero é seu' },
  { d: 'A lua ficou vermelha. Daqui em diante, tudo ou nada.', lib: 'Bazuca e baú mítico. O velho avião da praia pode ser consertado' },
];
{
  const { xinit, xreset, xstep, xdraw, xbind, abre, stop } = Z, { CH, D2, dist, cria, bando } = Z.H, PRED = [341, 398], nomeP = { bat: 'a bateria', pneu: 'o pneu', motor: 'o motor', comb: 'a gasolina', hel: 'a hélice' };
  const tec = (k, b) => Z.touch ? `toque em ${b}` : `aperte ${kn(k)}`, carroDe = id => Z.cars.find(c => c.id === id || c.pgo === id);
  PASSOS.pecas = {
    dica: () => 'Os guardas estão dormindo. Chegue agachado, pegue a peça e saia, ou atire de longe primeiro.',
    pts: (C, s) => s.at.map(q => Z.lugar(...q)), tot: s => s.at.length,
    ini(C, s) { if (Z.pgFixo) Z.pgFixo(s.car); C.v.gd = []; },
    anda(C, s) { const h = C.h, v = C.v; s.at.forEach((q, i) => { if (h.g.includes(i) || v.gd[i]) return; const a = Z.lugar(...q); if (D2(Z.p, a) < 48) { v.gd[i] = 1; const T = s.guarda && s.guarda[i] || []; T.forEach((k, j) => { const b = j / T.length * 6.283, e = cria(C, k, a[0] + Math.sin(b) * 4.5, a[1] + Math.cos(b) * 4.5); e.rise = 0; e.dorm = 1; e.sus = 0; e.ro = Math.random() * 6; }); } }); if (h.g.length >= s.at.length) C.avanca(); },
    perto(C, s) { const i = s.at.findIndex((q, i) => !C.h.g.includes(i) && D2(Z.p, Z.lugar(...q)) < 2.6); return i < 0 || Z.car ? null : { k: 'lug', b: 'Pegar', t: 'pegar ' + nomeP[s.L[i]], f: () => { C.h.g.push(i); C.h.n = C.h.g.length; if (Z.pg) Z.pg.p[s.L[i]] = (Z.pg.p[s.L[i]] || 0) + 1; Snd.play('perfect'); if (C.h.n < s.at.length) Z.hcartao('Feito', 'Você pegou ' + nomeP[s.L[i]], `Faltam ${s.at.length - C.h.n}`); Z.keep(); } }; },
    acao: (C, s) => { const i = s.at.findIndex((q, i) => !C.h.g.includes(i) && D2(Z.p, Z.lugar(...q)) < 32); return i < 0 ? '' : `Chegue agachado e pegue ${nomeP[s.L[i]]}`; },
    desenha(C, s, o, put) { s.at.forEach((q, i) => { if (C.h.g.includes(i)) return; const a = Z.lugar(...q); if (D2(Z.p, a) > 150) return; o.position.set(a[0], Z.g(...a) + 0.15 + Math.sin(time * 2 + i) * 0.05, a[1]); o.rotation.set(0, time * 0.8, 0); o.scale.setScalar(1.3); put(Z.misc['pg_' + s.L[i]], 'pg_' + s.L[i]); }); o.scale.setScalar(1); o.rotation.set(0, 0, 0); },
  };
  PASSOS.conserta = {
    dica: () => Z.touch ? 'Encoste no veículo e toque em Consertar. Fique parado até terminar.' : `Encoste no veículo e segure ${kn('KeyE')} sem soltar até terminar cada peça.`,
    ini(C, s) { if (Z.pgFixo) Z.pgFixo(s.car); }, anda(C, s) { const c = carroDe(s.car); if (Z.pg && Z.pg.v[s.car] === 1 || c && !(c.q && c.q.length)) return C.avanca(); if (!c) { if (Z.pgFixo) Z.pgFixo(s.car); return; } for (const k of c.q) if (!(Z.pg.p[k] > 0)) Z.pg.p[k] = 1; C.h.n = s.n - c.q.length; }, // as peças já foram achadas: nunca falta
    pts: (C, s) => { const c = carroDe(s.car); return c ? [[c.x, c.z]] : []; }, tot: s => s.n, acao: () => Z.touch ? 'Encoste e toque em Consertar' : `Encoste e segure ${kn('KeyE')}`,
  };
  // o prédio vem abaixo e a nuvem corre atrás pela rua: ficar para trás recomeça a corrida
  PASSOS.desaba = {
    dica: () => 'Corra no meio da rua sem parar. Os círculos laranja mostram onde cai pedaço.',
    ini(C, s) { const v = C.v, R = s.rota.map(q => [q[0], -q[1]]); v.R = R; v.L = [0]; for (let i = 1; i < R.length; i++) v.L[i] = v.L[i - 1] + Math.hypot(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1]); this.volta(C); Snd.play('boom', 1); shake = 1; },
    volta(C) { const v = C.v; v.t = 0; v.f = -30; v.bo = []; v.cb = 1.5; v.pj = 0; },
    proj(v, p) { let b = 0, m = 1e9; for (let i = 1; i < v.R.length; i++) { const [ax, az] = v.R[i - 1], [bx, bz] = v.R[i], l = v.L[i] - v.L[i - 1], u = clamp(((p.x - ax) * (bx - ax) + (p.z - az) * (bz - az)) / (l * l), 0, 1), d = Math.hypot(p.x - lerp(ax, bx, u), p.z - lerp(az, bz, u)); if (d < m) { m = d; b = v.L[i - 1] + u * l; } } return b; },
    em(v, f) { f = clamp(f, 0, v.L[v.L.length - 1]); let i = 1; while (i < v.L.length - 1 && v.L[i] < f) i++; const u = (f - v.L[i - 1]) / (v.L[i] - v.L[i - 1] || 1); return [lerp(v.R[i - 1][0], v.R[i][0], u), lerp(v.R[i - 1][1], v.R[i][1], u)]; },
    anda(C, s, dt) {
      const v = C.v, p = Z.p, T = v.L[v.L.length - 1]; v.t += dt; if (v.t > 2.2) v.f += (s.v || 6.4) * dt; v.pj = this.proj(v, p); shake = Math.max(shake, calm ? 0 : clamp(0.55 - (v.pj - v.f) / 90, 0.08, 0.5)); if ((v.cs = (v.cs || 0) - dt) < 0) { v.cs = 1.1 + Math.random(); Snd.play('boom', 0.35); }
      if (v.f > -8) { const q = this.em(v, v.f), n = Z.touch || save.graf === 'leve' ? 2 : 5; for (let i = 0; i < n; i++) puff(q[0] + rnd(6), Math.max(Z.g(q[0], q[1]), 0) + Math.random() * 7, q[1] + rnd(16), rnd(4), 1 + rnd(2), rnd(3), 2 + Math.random() * 1.6, 1.3, 0, -0.2, 0.5); }
      if ((v.cb -= dt) < 0) { v.cb = 0.6; v.bo.push({ x: p.x + p.vx * 0.9 + rnd(4), z: p.z + p.vz * 0.9 + rnd(4), t: 1.05 }); } for (const b of v.bo) if ((b.t -= dt) <= 0) { const y = Z.g(b.x, b.z); for (let i = 0; i < 9; i++) puff(b.x + rnd(1), y + 0.3, b.z + rnd(1), rnd(5), 2 + Math.random() * 4, rnd(5), 0.5, 0.8, 0, 8, 0.8); Snd.play('land'); if (Math.hypot(b.x - p.x, b.z - p.z) < 2.4) { p.hp = Math.max(p.hp, 26); Z.bite(12, b.x, b.z); } } v.bo = v.bo.filter(b => b.t > 0);
      if (v.pj > T - 9) { Snd.play('boom', 1); return C.avanca(); } if (v.f > v.pj) { if (Z.car) { Z.car.v = 0; Z.car = null; } const [x, z] = v.R[0]; p.x = x; p.z = z; p.y = Z.g(x, z); p.vx = p.vz = p.vy = 0; p.hp = Math.max(p.hp - 20, 45); p.yaw = Math.atan2(-(v.R[1][0] - x), -(v.R[1][1] - z)); flash = Math.max(flash, 0.7); toast('A nuvem te pegou. Corra de novo!', 0, 'bad'); this.volta(C); }
    },
    pts: C => C.v && C.v.R ? [C.v.R[C.v.R.length - 1]] : [], bar: C => C.v && C.v.R ? clamp((C.v.pj - C.v.f) / 45, 0, 1) : null, tot: () => 0, info: C => `: faltam ${Math.max(Math.round(C.v.L[C.v.L.length - 1] - 9 - C.v.pj), 0)} m`, acao: () => Z.touch ? 'Corra sem parar e desvie dos círculos' : `Segure ${kn('ShiftLeft')} e corra. Desvie dos círculos`, sempre: () => true,
    desenha(C, s, o, put) { const v = C.v; for (const b of v.bo) { const y = Z.g(b.x, b.z); o.position.set(b.x, y + 0.12, b.z); o.scale.setScalar(1); put(Z.misc.hmira, 'hmira'); o.position.y = y + b.t * b.t * 26; o.rotation.set(b.t * 4, b.x, b.t * 3); put(Z.misc.pg_bloco, 'pg_bloco'); o.rotation.set(0, 0, 0); } },
  };
  const iTr = () => CAMP.findIndex(m => m.id === 'traidor'), iDes = () => CAMP[iTr()].s.findIndex(s => s.k === 'desaba');

  Object.assign(Z, {
    capP: 0, capT: 0,
    xinit(im) {
      const X = this.misc, B = (w, h, d, c, p, r) => part(Box(w, h, d), c, r ? { p, r } : { p }), K = '#20262e', L = [];
      X.pg_bat = im(merge([B(0.5, 0.34, 0.3, K, [0, 0.17, 0]), B(0.52, 0.06, 0.32, '#c8402c', [0, 0.36, 0]), part(Cyl(0.04, 0.04, 0.1, 10), '#c9ced6', { p: [-0.15, 0.43, 0] }), part(Cyl(0.04, 0.04, 0.1, 10), '#c9ced6', { p: [0.15, 0.43, 0] })]), 6);
      X.pg_pneu = im(merge([part(new THREE.TorusGeometry(0.33, 0.14, 12, 26), '#15181c', { p: [0, 0.47, 0] }), part(Cyl(0.22, 0.22, 0.14, 18), '#8d949d', { p: [0, 0.47, 0], r: [1.5708, 0, 0] })]), 6);
      X.pg_motor = im(merge([B(0.62, 0.46, 0.5, '#6f7a80', [0, 0.3, 0]), B(0.4, 0.16, 0.56, '#c8402c', [0, 0.6, 0]), ...[-0.2, 0, 0.2].map(x => part(Cyl(0.05, 0.05, 0.3, 10), '#c9ced6', { p: [x, 0.76, 0] })), part(Cyl(0.17, 0.17, 0.08, 18), K, { p: [0, 0.3, 0.29], r: [1.5708, 0, 0] })]), 6);
      X.pg_comb = im(merge([B(0.42, 0.56, 0.2, '#b8452a', [0, 0.28, 0]), B(0.24, 0.05, 0.08, K, [0, 0.62, 0]), part(Cyl(0.05, 0.05, 0.12, 10), '#d9a441', { p: [0.14, 0.6, 0], r: [0, 0, -0.5] })]), 6);
      X.pg_hel = im(merge([B(1.7, 0.07, 0.2, K, [0, 0.35, 0]), B(0.2, 0.075, 0.21, '#ffb03a', [0.75, 0.35, 0]), B(0.2, 0.075, 0.21, '#ffb03a', [-0.75, 0.35, 0]), part(Cyl(0.12, 0.12, 0.2, 14), '#8d949d', { p: [0, 0.35, 0] })]), 3);
      X.pg_bloco = im(merge([B(0.9, 0.7, 0.8, '#8f8576', [0, 0, 0]), B(0.4, 0.4, 0.5, '#776e61', [0.5, 0.2, 0.2], [0.4, 0.3, 0.2])]), 10);
      X.pg_chap = im(merge([part(Cyl(0.3, 0.3, 0.025, 22), '#d9b36a', { p: [0, 0.08, 0] }), part(Cyl(0.15, 0.19, 0.16, 18), '#d9b36a', { p: [0, 0.17, 0] }), part(Cyl(0.192, 0.192, 0.04, 18), '#8a3320', { p: [0, 0.11, 0] })]), 1);
      const P = [B(15, 32, 15, '#a89a86', [0, 16, 0]), B(15.6, 0.8, 15.6, '#8b7f6e', [0, 32.2, 0]), B(6, 3, 5, '#8b7f6e', [2, 34, 1])]; for (let f = 0; f < 8; f++) for (let i = 0; i < 4; i++) { const u = -5.2 + i * 3.5, y = 3.4 + f * 3.6, c = (f * 7 + i * 3) % 5 ? '#2b3644' : '#14100c'; P.push(B(2, 1.9, 0.12, c, [u, y, 7.5]), B(2, 1.9, 0.12, c, [u, y, -7.5]), B(0.12, 1.9, 2, c, [7.5, y, u]), B(0.12, 1.9, 2, c, [-7.5, y, u])); } for (let f = 0; f < 9; f++) P.push(B(15.3, 0.25, 15.3, '#8b7f6e', [0, 1.6 + f * 3.6, 0])); P.push(B(9, 1.6, 0.3, '#8a3320', [0, 5.2, 7.75])); X.pg_pred = im(merge(P), 1);
      for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26) * 8.5, h = 0.8 + (i * 13 % 7) * 0.35 * (1 - r / 14); L.push(B(1.6 + i % 3, h * 2, 1.4 + i % 4 * 0.5, i % 3 ? '#a89a86' : '#776e61', [Math.sin(a) * r, h * 0.6, Math.cos(a) * r], [i * 0.21 % 0.7, a, i * 0.17 % 0.6])); } X.pg_ruina = im(merge(L), 1);
      xinit.call(this, im);
    },
    xreset() { this.capP = 0; this.capT = 0; xreset.call(this); if (this.hist && this.hist.cv === undefined) this.hist.cv = this.hist.m ? CAPS.indexOf((CAMP[this.hist.m] || CAMP[CAMP.length - 1]).c) + 1 : 0; },
    // capítulo novo: espera o rádio acabar e abre a tela; só então a missão começa
    abre() { const m = this.mis(), n = m ? CAPS.indexOf(m.c) + 1 : 0; if (m && n > (this.hist.cv || 0) && !this.net) { if (n > 1) { this.capP = n; return; } this.hist.cv = 1; this.hcartao('Capítulo 1 de ' + CAPS.length, CAPS[0], CAPT[0].d); } abre.call(this); },
    capAbre(n) {
      const h = this.hist, T = CAPT[n - 1], M = CAMP.filter(m => m.c === CAPS[n - 1]), fim = n > 1; h.cv = n; this.capP = 0; const E = $('zcap'), R = fim ? this.hpremio({ max: 5, am: 1 }) : []; if (fim) this.keep(); E.querySelector('.f').hidden = !fim; if (fim) { E.querySelector('.f h3').textContent = `Capítulo ${n - 1} completo: ${CAPS[n - 2]}`; E.querySelector('.f p').textContent = 'Liberado: ' + T.lib + '.'; E.querySelector('.f em').textContent = R.join(', '); }
      E.querySelector('.n').textContent = `Capítulo ${n} de ${CAPS.length}`; E.querySelector('h2').textContent = CAPS[n - 1]; E.querySelector('.d').textContent = T.d; E.querySelector('ol').innerHTML = M.map(m => `<li>${m.t}</li>`).join(''); Snd.play('missao'); mode = 'zescolha'; this.free(); show(null); E.hidden = false; this.escA = () => { E.hidden = true; }; $('zcapgo').focus({ preventScroll: true });
    },
    stop() { if ($('zcap')) $('zcap').hidden = true; return stop.call(this); },
    xstep(dt) {
      xstep.call(this, dt); if (this.demo || this.semH) return; if (this.capP && mode === 'zplay') { this.capT += dt; const falando = this.fal || this.fala.length || this.ft > 0; if (!falando && this.capT > 0.6 || this.capT > 16) { this.capT = 0; this.capAbre(this.capP); } }
      const e = this.predio(); if (e > 0 && e < 3) { const p = this.p, x = PRED[0], z = -PRED[1], a = p.x - x, b = p.z - z; if (Math.abs(a) < 8 && Math.abs(b) < 8 && p.y < 30) { if (Math.abs(a) > Math.abs(b)) p.x = x + Math.sign(a) * 8; else p.z = z + Math.sign(b) * 8; } }
    },
    // 0 nada, 1 de pé, 2 caindo, 3 ruína
    predio() { const h = this.hist, i = h && !h.off ? iTr() : -1; if (i < 0 || h.m < i) return 0; if (h.m > i) return 3; const d = iDes(); return h.s < d ? 1 : h.s > d ? 3 : 2; },
    xdraw(o, put, F) {
      xdraw.call(this, o, put, F); if (this.demo || this.semH) return; const e = this.predio(), x = PRED[0], z = -PRED[1]; if (!e || Math.hypot(x - this.p.x, z - this.p.z) > 420) return; const y = this.g(x, z); let k = 0; if (e === 2 && CH.v && CH.v.t !== undefined) k = clamp((CH.v.t - 0.8) / 5, 0, 1);
      if (e === 3 || k > 0.5) { o.position.set(x, y - 0.3 - (e === 3 ? 0 : (1 - k) * 4), z); o.rotation.set(0, 0, 0); o.scale.setScalar(1); put(this.misc.pg_ruina, 'pg_ruina'); } if (e < 3 && k < 1) { o.position.set(x + (k ? rnd(0.25) : 0), y - 36 * k * k, z); o.rotation.set(k * 0.16, 0, k * 0.2); put(this.misc.pg_pred, 'pg_pred'); if (k) for (let i = 0; i < 6; i++) puff(x + rnd(9), y + Math.random() * 14, z + rnd(9), rnd(9), rnd(3), rnd(9), 2.4, 1.6, 0, 0.5, 0.5); } o.rotation.set(0, 0, 0);
    },
    xbind() {
      xbind.call(this); const d = document.createElement('div'); d.innerHTML = '<section id="zcap" class="screen" role="dialog" aria-modal="true" aria-labelledby="zcapt" hidden><div><div class="f"><h3></h3><p></p><em></em></div><b class="n"></b><h2 id="zcapt"></h2><p class="d"></p><ol></ol><button id="zcapgo" class="go">Começar o capítulo</button></div></section>'; document.body.append(d.firstChild); $('zcapgo').onclick = () => this.escolheu(0);
      const s = document.createElement('style'); s.textContent = '#zcap{z-index:5;display:grid;place-items:center;background:rgba(14,20,30,.86);color:#fff;overflow:auto}#zcap[hidden]{display:none}#zcap>div{width:min(620px,92vw);padding:20px 0;display:grid;gap:12px;justify-items:start}#zcap .f{width:100%;box-sizing:border-box;border-radius:8px;background:rgba(47,191,113,.2);padding:14px 18px;display:grid;gap:5px;margin-bottom:12px}#zcap .f[hidden]{display:none}#zcap .f h3{margin:0;font:800 18px/1.25 Figtree,system-ui,sans-serif;color:#7dea9c}#zcap .f p{margin:0;font-weight:700;line-height:1.35}#zcap .f em{font-style:normal;font-weight:600;color:#cfeedd}#zcap .n{color:#ffb648;font-size:18px}#zcap h2{margin:0;color:#fff;font:400 clamp(34px,7vw,60px)/1.05 Chango,"Arial Black",sans-serif}#zcap .d{margin:0;font-size:20px;font-weight:600;line-height:1.4;max-width:46ch}#zcap ol{margin:0;padding-left:1.4em;list-style:decimal;display:grid;gap:3px;font-weight:700;color:#d5dde6}#zcap li{display:list-item;margin:0;padding:2px 0;min-height:0}#zcap .go{margin-top:8px}@media(max-height:560px){#zcap>div{gap:6px;padding:10px 0}#zcap .f{padding:8px 12px;margin:0}#zcap h2{font-size:28px}#zcap .d{font-size:15px}#zcap ol{display:none}#zcap .f h3{font-size:15px}#zcap .f p,#zcap .f em{font-size:14px}#zcap .n{font-size:15px}#zcap .go{margin:2px 0 0;position:sticky;bottom:6px}}'; document.head.append(s);
    },
  });
}
