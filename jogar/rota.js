// Para onde ir: minimapa limpo, faixa com o próximo passo e um rastro claro e fraco no chão.
{
  const O = { hud: Z.hud, xbind: Z.xbind, xinit: Z.xinit, xdraw: Z.xdraw, xreset: Z.xreset }, S = 200, N = 72, LADO_T = 330, LAR = '#ff9d2e';
  let cv, faixa, ti = null, novo = null, lin = 0, tx = 1e9, tz = 1e9, nx = 0, nz = 0, vez = 0, ch = '', zoom = 72, esc = 1, casa = null, NN = [0, 0, 0, 0]; const H0 = S / 2;
  // o chão visto de cima é pintado aos poucos, sem travar o quadro
  const chao = p => {
    if (!novo) { if (Math.hypot(p.x - tx, p.z - tz) < 26) return; novo = document.createElement('canvas'); novo.width = novo.height = N; novo.I = novo.getContext('2d').createImageData(N, N); novo.a = []; lin = 0; nx = p.x; nz = p.z; }
    const D = novo.I.data, q = LADO_T / N, fim = Math.min(lin + (ti ? 9 : N), N);
    for (let j = lin; j < fim; j++) { let e = 0; for (let i = 0; i < N; i++) { const X = nx + (i + 0.5 - N / 2) * q, z = nz + (j + 0.5 - N / 2) * q, h = Terrain.h(-z, X), w = Terrain.bw(-z, X), a = i ? e : h, b = j ? novo.a[i] : h, s = clamp(1 + (h - a + h - b) * 0.08, 0.78, 1.2), m = 1 - w[0] - w[1] - w[2], o = (j * N + i) * 4, k = h < 0 ? [38, 104, 130] : [150 * m + 70 * w[0] + 106 * w[1] + 196 * w[2], 122 * m + 98 * w[0] + 108 * w[1] + 208 * w[2], 88 * m + 58 * w[0] + 112 * w[1] + 218 * w[2]]; D[o] = k[0] * s; D[o + 1] = k[1] * s; D[o + 2] = k[2] * s; D[o + 3] = 255; e = h; novo.a[i] = h; } }
    lin = fim; if (lin >= N) { novo.getContext('2d').putImageData(novo.I, 0, 0); ti = novo; tx = nx; tz = nz; novo = null; }
  };

  const mhtml = Z.mhtml;
  Object.assign(Z, {
    // na campanha só existe uma lista: a da história. Os desafios soltos ficam para o modo livre e o online
    naCamp() { return !save.livre && !this.net && !!this.hist && this.hist.m < CAMP.length; },
    mhtml() { return this.naCamp() ? '' : mhtml.call(this); },
    // o próximo passo: missão escolhida no mapa ou a da campanha
    guiaT() {
      const T = this.rt, P = this.prox && this.prox(), o = $('zobj'), s = this.passo && this.passo(); if (this.auV && this.auO && this.aulaP()) return Object.assign({}, this.auO, this.auO.x === undefined ? {} : { l: Math.hypot(this.auO.x - this.p.x, this.auO.z - this.p.z) }); if (T && T.t !== 'hist') return { x: T.x, z: T.z, t: T.d || T.n, c: T.n, l: this.rl ? this.rdist() : T.l, r: T.r, cor: T.t === 'mark' ? '#5fe0ff' : T.t === 'ord' ? '#ffd23f' : '#c99aff' };
      if (P) return { x: P.x, z: P.z, t: P.faz, c: this.naCamp() ? `Missão ${this.hist.m + 1} de ${CAMP.length}: ${P.nome}` : P.nome, l: T && this.rl ? this.rdist() : P.d, r: 6, cor: LAR }; if (T) return { x: T.x, z: T.z, t: s && o.children[2].textContent || T.d, c: T.n, l: this.rl ? this.rdist() : T.l, r: T.r, cor: LAR }; return s ? { t: o.children[2].textContent || s.o, c: this.mis().t, cor: LAR } : null;
    },
    hud() {
      O.hud.call(this); const G = this.demo ? null : this.guiaT(), p = this.p; faixa.hidden = !G || !!this.build && !(this.auV && this.aulaP()) || !!this.auV && !$('zaula').hidden; if (this.demo) return;
      if (G) { const la = G.x === undefined || G.l < Math.min(G.r || 6, 8), d = la ? G.x === undefined ? '' : 'É aqui' : G.l < 1000 ? Math.round(G.l) + ' m' : (G.l / 1000).toFixed(1).replace('.', ',') + ' km', k = G.t + '|' + G.c + '|' + d + G.cor; if (ch !== k) { ch = k; const e = faixa.children[1].children; e[0].textContent = G.c; e[1].textContent = G.t; e[2].textContent = d; faixa.style.setProperty('--k', G.cor); faixa.classList.toggle('la', la); }
        if (!la) { const q = !this.auV && this.rl && this.rl[0] || [G.x, G.z], a = Math.atan2(q[0] - p.x, p.z - q[1]) + p.yaw; faixa.children[0].firstChild.style.transform = `rotate(${a.toFixed(2)}rad)`; } }
      if (vez % 60 === 0) { esc = clamp(200 / (cv.clientWidth || 200), 1, 1.75); const B = this.builds, n = B.length; casa = n > 3 ? { x: B.reduce((s, b) => s + b.x, 0) / n, z: B.reduce((s, b) => s + b.z, 0) / n } : null; } if (vez++ % 2 === 0) this.mini(G);
    },
    mini(G) {
      const cedo = this.naCamp() && this.hist.m < 6; // no primeiro capítulo, um alvo só no mapa
      const p = this.p, x = cv.getContext('2d'), al = this.fly || this.car ? 125 : 68; zoom += (al - zoom) * 0.12; chao(p); const e = S / 2 / zoom, H = S / 2, sn = Math.sin(p.yaw), co = Math.cos(p.yaw), P = (a, b) => { a -= p.x; b -= p.z; return [H + (a * co - b * sn) * e, H + (a * sn + b * co) * e]; };
      x.setTransform(cv.width / S, 0, 0, cv.width / S, 0, 0); x.fillStyle = '#9a7d58'; x.fillRect(0, 0, S, S); x.save(); x.translate(H, H); x.rotate(p.yaw); x.scale(e, e); if (ti) x.drawImage(ti, tx - p.x - LADO_T / 2, tz - p.z - LADO_T / 2, LADO_T, LADO_T);
      if (Terrain.bw(-p.z, p.x)[1] > 0.3) { x.strokeStyle = '#565a60'; x.lineWidth = 9; x.beginPath(); const R = zoom * 1.4; for (let i = Math.floor((p.x - R) / 60); i <= Math.ceil((p.x + R) / 60); i++) for (let j = Math.floor((-p.z - R) / 60); j <= Math.ceil((-p.z + R) / 60); j++) { const X = i * 60, D = j * 60; if (Terrain.bw(D, X)[1] < 0.75) continue; if (Terrain.bw(D, X + 60)[1] > 0.75) { x.moveTo(X - p.x, -D - p.z); x.lineTo(X + 60 - p.x, -D - p.z); } if (Terrain.bw(D + 60, X)[1] > 0.75) { x.moveTo(X - p.x, -D - p.z); x.lineTo(X - p.x, -D - 60 - p.z); } } x.stroke(); }
      x.strokeStyle = '#3a2c1e'; x.lineWidth = 1.2; for (const h of this.hs) { const a = h.x - p.x, b = h.z - p.z; if (Math.abs(a) + Math.abs(b) > zoom * 1.6) continue; x.fillStyle = h.e.open ? '#a89c86' : '#fff1cf'; x.fillRect(a - 4, b - 4, 8, 8); x.strokeRect(a - 4, b - 4, 8, 8); } x.restore();
      // caminho: uma linha só, grossa
      if (G && G.x !== undefined && G.l > 4) { x.lineJoin = x.lineCap = 'round'; for (const [w, k] of [[9, 'rgba(20,14,8,.75)'], [5, G.cor]]) { x.lineWidth = w; x.strokeStyle = k; x.beginPath(); x.moveTo(H, H); for (const q of this.rl && this.rt && !this.auV ? this.rl : [[G.x, G.z]]) x.lineTo(...P(q[0], q[1])); x.stroke(); } }
      const bola = (a, b, r, k, bd = '#1a1410') => { x.fillStyle = k; x.strokeStyle = bd; x.lineWidth = 2; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.stroke(); };
      for (const q of this.zs) { if (q.dead) continue; const [a, b] = P(q.x, q.z); if (a > 0 && b > 0 && a < S && b < S) bola(a, b, q.k === 'boss' ? 7 : 4, '#ff3b2a'); }
      const L = this.extras2 ? this.extras2().filter(q => !q.feita) : this.robjs().filter(q => q.t === 'sec' && !q.ok && q.l < 260); L.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)); for (const q of cedo ? [] : L.slice(0, 3)) { let [a, b] = P(q.x, q.z); if (G && Math.hypot(q.x - G.x, q.z - G.z) < 3) continue; a = clamp(a, 12, S - 12); b = clamp(b, 12, S - 12); bola(a, b, 8, '#8d5fd0', '#fff'); x.fillStyle = '#fff'; x.font = '800 13px Figtree,sans-serif'; x.textAlign = 'center'; x.fillText('?', a, b + 4.5); }
      if (this.sup) { let [a, b] = P(this.sup.x, this.sup.z); a = clamp(a, 11, S - 11); b = clamp(b, 11, S - 11); x.fillStyle = '#ffd23f'; x.strokeStyle = '#1a1410'; x.lineWidth = 2; x.fillRect(a - 7, b - 7, 14, 14); x.strokeRect(a - 7, b - 7, 14, 14); }
      if (this.miniI) this.miniI(P, bola, S);
      if (this.net && this.rd && !this.riv) for (const A of this.rd.pl.values()) if (A.on) { const [a, b] = P(A.x, A.z); bola(clamp(a, 10, S - 10), clamp(b, 10, S - 10), 8, REDE.cores[A.slot] || '#fff', '#fff'); }
      if (G && G.x !== undefined) { let [a, b] = P(G.x, G.z); const f = a < 18 || b < 18 || a > S - 18 || b > S - 18, g = Math.atan2(b - H, a - H); if (f) { const m = Math.max(Math.abs(a - H), Math.abs(b - H)) / (H - 19); a = H + (a - H) / m; b = H + (b - H) / m; } const pul = 1 + 0.12 * Math.sin(this.t * 5); x.save(); x.translate(a, b); if (f) { x.save(); x.rotate(g); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(20, 0); x.lineTo(9, -9); x.lineTo(9, 9); x.fill(); x.restore(); } x.scale(pul, pul); x.rotate(Math.PI / 4); x.fillStyle = G.cor; x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.rect(-10, -10, 20, 20); x.fill(); x.stroke(); x.rotate(-Math.PI / 4); x.fillStyle = '#22180c'; x.font = '800 20px Figtree,sans-serif'; x.textAlign = 'center'; x.fillText('!', 0, 7); x.restore(); }
      if (this.cars) for (const c of this.cars) if (c !== this.car && !c.qb) { const [a, b] = P(c.x, c.z); if (a > 4 && b > 4 && a < S - 4 && b < S - 4) { x.save(); x.translate(a, b); x.rotate(p.yaw - (c.yaw || 0)); x.fillStyle = '#5fd0ff'; x.strokeStyle = '#10243a'; x.lineWidth = 1.8; x.fillRect(-4, -7, 8, 14); x.strokeRect(-4, -7, 8, 14); x.restore(); } }
      { const u = -Math.sin(-p.yaw), v = -Math.cos(p.yaw), m = Math.max(Math.abs(u), Math.abs(v)) / (H - 12); NN = [H + u / m - 9, H + v / m - 10, H + u / m + 9, H + v / m + 9]; } if (!cedo || this.net) this.miniN(x, P, G);
      { let a = H + sn * -1 * 0, b = 0; const u = -Math.sin(-p.yaw), v = -Math.cos(p.yaw), m = Math.max(Math.abs(u), Math.abs(v)) / (H - 12); a = H + u / m; b = H + v / m; x.font = '800 17px "Barlow Semi Condensed",Figtree,sans-serif'; x.textAlign = 'center'; x.lineWidth = 4; x.strokeStyle = 'rgba(0,0,0,.7)'; x.strokeText('N', a, b + 6); x.fillStyle = '#fff'; x.fillText('N', a, b + 6); }
      x.save(); x.translate(H, H); x.fillStyle = '#fff'; x.strokeStyle = '#1a1410'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, -14); x.lineTo(10, 11); x.lineTo(0, 5); x.lineTo(-10, 11); x.closePath(); x.stroke(); x.fill(); x.restore();
    },
    // nome de cada coisa no minimapa: amigo primeiro, depois veículo, base e lugar. Um nome nunca fica por cima do outro
    miniN(x, P, G) {
      const p = this.p, z = 14.5 * esc, L = [], fim = [[H0 - 15, H0 - 16, H0 + 15, H0 + 14], NN], dist = q => Math.hypot(q.x - p.x, q.z - p.z), dentro = q => { const [a, b] = P(q.x, q.z); return a > 4 && b > 4 && a < S - 4 && b < S - 4; }, poe = (t, q, k, r = 9, borda) => { if (t && (borda || dentro(q))) L.push([t, q, k, r]); };
      if (this.net && this.rd && !this.riv) for (const A of this.rd.pl.values()) if (A.on) poe(String(A.nome || 'Amigo').slice(0, 12) + (dentro(A) ? '' : ' ' + Math.round(dist(A)) + ' m'), A, REDE.cores[A.slot] || '#fff', 9, 1);
      if (this.x1) { x.font = `800 ${z}px "Barlow Semi Condensed",Figtree,sans-serif`; } else {
        if (this.sup) poe('Airdrop', this.sup, '#ffe58a', 9, 1); if (this.resg) poe('Salve ' + this.resg.n, this.resg, '#ffc48a', 10, 1); for (const a of this.ares || []) poe(a.k === 'ov' ? 'OVNI' : 'Avião inimigo', a, '#9dffc4', 9, 1);
        for (const f of this.fortes || []) poe(f.pego ? 'Base vencida' : f.n, f, '#dcb8ff', 10); if (casa) poe('Sua base', casa, '#ffb3a8', 9, 1);
        for (const c of [...this.cars].filter(c => c !== this.car && !c.qb).sort((a, b) => dist(a) - dist(b)).slice(0, 5)) poe(CARROS[c.m || 0].n, c, '#bfeaff', 7); for (const g of this.garages || []) poe('Oficina', { x: g.x, z: -g.d }, '#fff', 7);
        const V = LUGS.map(D => [D, this.lpl(D.id)]).filter(q => q[1] && !(G && G.x !== undefined && Math.hypot(q[1].x - G.x, q[1].z - G.z) < 12)).sort((a, b) => dist(a[1]) - dist(b[1])); V.forEach(([D, q], i) => { const d = dist(q); poe(D.n + (dentro(q) ? '' : ' ' + Math.round(d) + ' m'), q, '#fff3d6', 9, i === 0 && d < 450); }); for (const c of (this.cxs || []).slice(0, 8)) poe('Caixa', c, '#ffd48a', 7);
      }
      x.font = `800 ${z}px "Barlow Semi Condensed",Figtree,sans-serif`; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 3.6 * esc; x.strokeStyle = 'rgba(14,20,30,.9)'; if (G && G.x !== undefined) { const [a, b] = P(G.x, G.z), u = clamp(a, 19, S - 19), v = clamp(b, 19, S - 19); fim.push([u - 14, v - 14, u + 14, v + 14]); }
      let n = 0; for (const [t, q, k, r] of L) { if (n > 8) break; const w = x.measureText(t).width / 2 + 3; if (w > H0) continue; let [a, b] = P(q.x, q.z); a = clamp(a, 10, S - 10); b = clamp(b, 10, S - 10); for (const v of [b + r + z * 0.85, b - r - 3, b + r + z * 1.9, b - r - z - 5]) { const u = clamp(a, w, S - w), c = [u - w, v - z * 0.8, u + w, v + z * 0.25]; if (c[1] < 1 || c[3] > S - 1 || fim.some(f => c[0] < f[2] && c[2] > f[0] && c[1] < f[3] && c[3] > f[1])) continue; fim.push(c); x.strokeText(t, u, v); x.fillStyle = k; x.fillText(t, u, v); n++; break; } } this.mnN = n;
    },
    xreset() { O.xreset.call(this); ti = novo = null; tx = 1e9; ch = ''; },
    xinit(im) {
      O.xinit.call(this, im); const b = s => part(Box(0.05, 0.01, 0.3), '#ffffff', { p: [s * 0.095, 0, 0], r: [0, s * 0.72, 0] }); this.misc.setaR = im(merge([b(1), b(-1)]), 6, new THREE.MeshBasicMaterial({ color: 0xfff3dc, transparent: true, opacity: 0.4, depthWrite: false })); this.misc.setaR.castShadow = this.misc.setaR.receiveShadow = false; this.misc.setaR.layers.set(0);
    },
    // setas no chão, andando na direção do objetivo
    xdraw(o, put, F) {
      O.xdraw.call(this, o, put, F); const L = this.rl, p = this.p; if (this.demo || !L || !this.rt || this.fly || this.car || save.trilha === 0) return; const pas = 2.6, fim = 15; let s = pas * (0.9 + (this.t * 0.3) % 1), c = [p.x, p.z], ac = 0, n = 0;
      for (const q of L) { const dx = q[0] - c[0], dz = q[1] - c[1], l = Math.hypot(dx, dz); while (s <= ac + l && s < fim && n < 5) { const f = (s - ac) / (l || 1), x = c[0] + dx * f, z = c[1] + dz * f, h = Math.max(this.g(x, z), 0), k = Math.min((s - 1.5) / 2, (fim - s) / 5, 1); if (k > 0.05) { o.position.set(x, h + 0.09, z); o.rotation.set(Math.atan((Math.max(this.g(x + dx / l, z + dz / l), 0) - h)), Math.atan2(-dx, -dz), 0, 'YXZ'); o.scale.setScalar(k); put(this.misc.setaR, 'setaR'); n++; } s += pas; } ac += l; c = q; if (s >= fim) break; }
      o.scale.setScalar(1); o.rotation.set(0, 0, 0, 'XYZ');
    },
    xbind() {
      O.xbind.call(this); const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); cv = document.createElement('canvas'); cv.id = 'zmini'; cv.width = cv.height = 400; cv.setAttribute('aria-label', 'Minimapa: toque para abrir o mapa'); cv.onclick = () => this.map(true); $('zradar').before(cv);
      faixa = document.createElement('div'); faixa.id = 'zprox'; faixa.hidden = true; faixa.innerHTML = '<span><svg viewBox="0 0 24 24"><path d="M12 2 20 21 12 16.500 4 21z"/></svg></span><div><small></small><strong></strong><b></b></div>'; $('zobj').before(faixa);
    },
  });

  const CSS = `
#zradar,#zmapq,.pc #zmapq,#zhud.pc #zobj,#zhud #zobj{display:none!important}
#zmini{display:block;width:150px;height:150px;border-radius:16px;box-shadow:0 0 0 2px rgba(255,255,255,.75),0 3px 12px rgba(0,0,0,.4);pointer-events:auto;cursor:pointer}
#zhud.pc .ztr{width:210px}#zhud.pc #zmini{width:210px;height:210px}
#zprox{--k:${LAR};order:-1;position:relative;display:flex;align-items:center;gap:12px;width:max-content;max-width:min(320px,42vw);margin:8px 0 0;padding:9px 16px 9px 10px;border-radius:14px;background:rgba(18,20,22,.74);color:#fff}#zprox[hidden]{display:none}
#zprox span{flex:none;display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:var(--k)}#zprox svg{width:28px;height:28px;fill:#22180c;transition:transform .12s linear}#zprox.la svg{display:none}#zprox.la span::after{content:"!";color:#22180c;font:800 28px/1 "Barlow Semi Condensed",Figtree,sans-serif;text-shadow:none}
#zprox div{display:block;min-width:0}#zprox small{display:block;font:700 14px/1.15 "Barlow Semi Condensed",Figtree,sans-serif;color:var(--k)}#zprox strong{display:block;font:800 20px/1.12 "Barlow Semi Condensed",Figtree,sans-serif;color:#fff}#zprox b{font:800 18px/1.2 "Barlow Semi Condensed",Figtree,sans-serif;color:#ffd9a3}
#zhud.cel #zmini{width:104px;height:104px;border-radius:14px}
#zhud.cel #zprox{position:fixed;left:50%;top:var(--t);transform:translateX(-50%);margin:0;padding:5px 14px 5px 6px;gap:9px;max-width:min(300px,38vw);border-radius:26px;background:rgba(14,18,22,.6)}#zhud.cel #zprox span{width:36px;height:36px}#zhud.cel #zprox svg{width:21px;height:21px}#zhud.cel #zprox small{font-size:12px}#zhud.cel #zprox strong{font-size:15px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}#zhud.cel #zprox b{font-size:15px}
@media(orientation:landscape) and (max-width:700px){#zhud.cel #zmini{width:88px;height:88px}#zhud.cel #zcheio{display:none!important}#zhud.cel #zprox{max-width:36vw;left:calc(50% + 6px)}}
@media(orientation:portrait){#zhud.cel #zprox{top:calc(var(--t) + 132px);max-width:88vw}}`;
}
