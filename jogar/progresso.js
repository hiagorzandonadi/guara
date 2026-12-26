// Progressão: começo magro, armas e baús que melhoram com o capítulo e o dia, veículos raros e quebrados, guará manso só depois do capítulo 4, noites mais duras.
// Vale só para mundo novo e sozinho. Mundo salvo antes disto (sem save.world.pg) fica como estava: nada some, nada quebra.
// save.world.pg = { v: { idDoCarro: [peças que faltam] ou 1 se virou seu }, p: { peça: quantas }, k: { peças já pegas }, o: de onde veio seu carro, fx: veículos da história, ant: mundo antigo }
{
  const { xreset, xstep, xdraw, xbind, near, use, keep, region, start, over, resume, nextWave, waves, spill, nivel, premio, montaCarro, ride, bite, sabre, puxa, hunica, pista } = Z, { D2, dist, texto } = Z.H;
  const TIER = { rajada: 2, bull: 4, tatico: 5, autoesc: 5, pesada: 6, mini: 2, dupla: 2, pistolao: 3, ak: 4, fal: 5, pistola: 1, besta: 1, revolver: 2, escopeta: 2, metranca: 3, thompson: 3, carabina: 3, fuzil: 4, chamas: 5, sniper: 5, giratoria: 6, bazuca: 7 }, RMAX = [0, 0, 1, 1, 2, 2, 3, 3], BMAX = [0, 1, 2, 2, 3, 4, 4, 5];
  const PC = { bat: 'bateria', pneu: 'pneu', motor: 'motor', comb: 'gasolina', hel: 'hélice' }, ART = { bat: 'a bateria', pneu: 'o pneu', motor: 'o motor', comb: 'a gasolina', hel: 'a hélice' }, LISTA = q => q.map(k => PC[k]).join(', ');
  const FIXO = { tiao: { m: 0, p: 4, at: [ACP[0] + 15, ACP[1] + 10], q: ['bat', 'pneu', 'comb'] }, heli0: { m: 8, p: 3, at: [250, 262], q: ['hel', 'motor', 'comb'] } };
  const sorte = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
  const falta = (s, aero) => { if (aero) return ['hel', 'motor', 'comb']; const L = ['bat', 'pneu', 'comb', 'motor'], i = sorte(s + 'q') * 4 | 0, n = 2 + (sorte(s + 'n') * 2 | 0); return Array.from({ length: n }, (_, j) => L[(i + j) % 4]); };

  Object.assign(Z, {
    pg: null, pgR: null, pgSeg: '', pgA: null, pgLivre: 0, pgGd: null, pgRe: 0,
    pgMin: { vila2: 1, bruxa: 1, farol: 1, vila: 2, mina: 2, mata: 2, super: 2, pista: 3, posto: 3, praca: 3, garag: 3, deleg: 3, dunas: 3, banco: 3, exer: 4, neve: 4, aviao: 5 },
    pgV() { return !!this.pg && !this.pg.ant && !this.demo && !this.net; },
    // nível do mundo, 1 a 7: capítulo da campanha; o dia adianta no máximo um. Sem história, vale o dia
    pgn() { if (!this.pg || this.demo || this.net) return 7; const dia = 1 + (this.wave - 1 >> 1), h = this.hist, c = !h || h.off ? 0 : h.m >= CAMP.length ? 7 : CAPS.indexOf(CAMP[h.m].c) + 1, n = clamp(c ? Math.max(c, Math.min(dia, c + 1)) : dia, 1, 7); return this.pg.ant ? Math.max(n, 3) : n; },
    guaraOk() { return !this.pgV() || this.pgn() >= 5; },

    // ---------- começo e salvamento ----------
    xreset() {
      const W = this.load, re = this.pgRe; this.pgRe = 0; this.pgR = null; this.pgSeg = ''; this.pgA = null; this.pgGd = new Map(); this.pg = W ? W.pg ? JSON.parse(JSON.stringify(W.pg)) : { ant: 1, v: {}, p: {}, k: {}, fx: {} } : { v: {}, p: {}, k: {}, fx: {} }; xreset.call(this); if (this.demo) return; const p = this.p, ok = it => { if (it && it.k === 'gun' || it && it.g) (it.m = it.m || {}).pg = 1; };
      for (const q of this.guns) ok(q); for (const q of this.slots) ok(q); for (const q of this.moc || []) ok(q); for (const q of this.items) ok(q.it); for (const b of this.builds) for (const q of b.items || []) ok(q); if (!W && !this.net) { p.am.leve = 18; p.nades = 0; } if (re) { p.hp = Math.max(p.hp, p.max * 0.7); p.am.leve = Math.max(p.am.leve, 24); }
    },
    start(demo) { start.call(this, demo); if (this.pgV()) this.cars = this.cars.filter(c => c.id !== 'casa'); if (this.meu && this.pg) this.meu.pgo = this.pg.o || ''; },
    keep() { keep.call(this); if (this.demo || this.net || this.p.hp <= 0 || !save.world || !this.pg) return; save.world.pg = JSON.parse(JSON.stringify(this.pg)); store(); },
    over() { over.call(this); if (this.demo || this.net || !save.world) return; const m = this.mis(); $('zot').textContent = 'Eles te pegaram'; $('zcont').textContent = m ? 'Tentar de novo: ' + m.t : 'Voltar ao último salvamento'; },
    resume() { if (mode === 'zover') this.pgRe = 1; return resume.call(this); },

    // ---------- armas e baús ----------
    nivel(o) { const n = nivel.call(this, o); return this.pg && !this.demo && !this.net ? Math.min(n, BMAX[this.pgn()]) : n; },
    premio(n) { const L = premio.call(this, n); if (this.pgV()) for (const q of L) if (q && q.k === 'am') q.n = Math.max(Math.round(q.n * 0.65), 1); return L; },
    spill(it, ...a) {
      if (it && it.k === 'gun' && this.pg && !this.demo && !this.net) { const m = it.m = it.m || {}; if (!m.pg) { m.pg = 1; if (!m.uni && it.id !== 'pistola' && !this.pgLivre) { const n = this.pgn(), rm = RMAX[n]; if ((TIER[it.id] || 1) > n) { const L = Object.keys(TIER).filter(k => TIER[k] <= n && TIER[k] >= Math.max(n - 1, 1) && gunBy(k)), id = L[Math.random() * L.length | 0], de = AMT[it.id]; it.id = id; for (const s in MSLOT) if (m[s] && !fits(m[s], id)) delete m[s]; it.a = this.mg(this.eff({ g: gunBy(id), m })); this.pgA = { de, para: AMT[id], t: this.t }; } if (rm < 3) m.rar = m.rar === undefined ? Math.random() < 0.65 ? 0 : Math.min(1, rm) : Math.min(m.rar, rm); } } }
      else if (it && it.k === 'am' && this.pgA && this.pgA.t === this.t && it.t === this.pgA.de && AMMO[this.pgA.para]) it = this.pack(this.pgA.para, it.n / AMMO[it.t][2]);
      return spill.call(this, it, ...a);
    },
    hunica(id) { return hunica.call(this, this.pgV() && TIER[UNI[id].b] > this.pgn() + 2 ? 'encrenca' : id); },
    pgFalta(id) { const m = this.pgMin[id] || 1; if (this.pgn() >= m) return false; toast(`Lugar perigoso demais por enquanto: volte no capítulo ${m}`, 0, 'bad'); return true; },
    sabre(S) { return this.pgV() && this.pgFalta(S.id) ? undefined : sabre.call(this, S); },
    puxa(i) { return this.pgV() && this.pgFalta('mina') ? undefined : puxa.call(this, i); },
    // baú bom tem guarda: zumbis fortes dormindo em volta da casa
    pgGuarda() {
      const h = this.hist; if (h && !h.off && h.m < 5) return; // o capítulo 1 ensina a abrir baú: sem guarda
      const al = this.foco && this.foco() ? this.alvo() : null, G = this.pgGd, p = this.p, L = [...this.hs, ...(this.cabs || [])]; for (const [k, q] of G) if (Math.hypot(q.x - p.x, q.z - p.z) > 110) G.delete(k); if (!this.prep || this.zs.length > 14) return;
      for (const o of L) { if (!o.e || o.e.open || Math.hypot(o.x - p.x, o.z - p.z) > 38) continue; const k = ekey(o.e); if (G.has(k) || nivel.call(this, o) < 3 || al && Math.hypot(o.x - al[0], o.z - al[1]) < 14) continue; G.set(k, { x: o.x, z: o.z }); const n = this.pgn(), T = n < 3 ? ['armor', 'walk', 'run'] : n < 5 ? ['armor', 'armor', 'run', 'brute'] : ['brute', 'armor', 'armor', 'run', 'spit']; T.forEach((t, i) => { const a = i / T.length * 6.283 + 0.4, q = this.novoZ(t, o.x + Math.sin(a) * 7, o.z + Math.cos(a) * 7); q.rise = 0; q.dorm = 1; q.sus = 0; q.ro = Math.random() * 6; }); toast('Baú guardado: chegue agachado ou venha armado', 0, 'bad'); }
    },

    // ---------- noites ----------
    nextWave() { nextWave.call(this); if (!this.pgV()) return; const f = [1, 0.8, 1.1, 1.2, 1.25, 1.25][Math.min(this.wave, 5)]; this.left = Math.round(this.left * f); this.total = this.left + (this.boss ? 1 : 0); },
    // poucos de cada vez e muitos no total: a noite cansa, mas não vira muro de zumbi
    waves(dt) { if (this.pgV() && !this.prep && this.left > 0) { const M = [4, 4, 7, 9, 10, 10][Math.min(this.wave, 5)] + Math.max(this.wave - 5, 0) * 2; let n = 0; for (const q of this.zs) if (!q.dead && !q.dorm) n++; if (n >= M) this.spawnT = Math.max(this.spawnT, 0.3 + dt); } return waves.call(this, dt); },
    bite(n, x, z) { return bite.call(this, this.pgV() && !this.prep ? n * (1 + Math.min(this.wave, 8) * 0.04) : n, x, z); },

    // ---------- veículos ----------
    pista() { if (!this.pgV()) return pista.call(this); if (this.pgn() >= 7 && this.pg.v.aviao0 !== 1) { pista.call(this); const c = this.cars.find(c => c.id === 'aviao0'); if (c) c.q = this.pg.v.aviao0 || (this.pg.v.aviao0 = falta('', 1)); } },
    region() {
      region.call(this); const g = this.pg; if (!g || this.demo || this.net) return; for (const k in FIXO) if (g.fx[k]) this.pgFixo(k); if (g.ant) return; const n = this.pgn(), s = this.seed || 0;
      this.cars = this.cars.filter(c => { if (c === this.car || c === this.meu || FIXO[c.id]) return true; if (c.id === 'casa') return false; if (c.id === 'aviao0') return n >= 7 && g.v.aviao0 !== 1; if (!/^car/.test(c.id)) return true; if (g.v[c.id] === 1 || Math.hypot(c.x, c.z + this.C.d) < 140 || sorte(c.id + s) > 0.45) return false; if (!c.pg) { c.pg = 1; c.q = g.v[c.id] || falta(c.id + s); const M = [0, 1, 2, 3, 4, 5, 6].filter(i => CARROS[i] && !CARROS[i].aero); c.m = M[sorte(c.id + 'm' + s) * M.length | 0]; c.p = sorte(c.id + 'p') * 5 | 0; } return true; });
    },
    pgFixo(k) { const F = FIXO[k], g = this.pg; if (!F || !g) return; g.fx[k] = 1; if (g.v[k] === 1 || this.cars.some(c => c.id === k)) return; const [x, z] = this.lugar(...F.at); if (!g.v[k]) g.v[k] = F.q.slice(); this.cars.push({ id: k, m: F.m, p: F.p, x, z, y: this.g(x, z), yaw: 0.6, v: 0, q: g.v[k] }); },
    pgCar() { const p = this.p; return this.car ? null : this.cars.find(c => Math.hypot(c.x - p.x, c.z - p.z) < 3.6); },
    // onde estão as peças de um carro achado no mundo
    pgOnde(c) { if (!c || !c.q || FIXO[c.id]) return []; return c.q.map((k, i) => { const h = sorte(c.id + k), a = h * 6.283 + i * 2.1, r = 48 + sorte(k + c.id) * 46, q = this.lugar(Math.round(c.x + Math.sin(a) * r), Math.round(-c.z + Math.cos(a) * r)); return { k, x: q[0], z: q[1], id: c.id + k }; }).filter(q => !this.pg.k[q.id]); },
    pgAlvo() { const c = this.pgSeg && this.cars.find(c => c.id === this.pgSeg); if (!c || !c.q || !c.q.length) return null; const L = this.pgOnde(c).filter(q => !(this.pg.p[q.k] > 0)).map(q => Object.assign(q, { l: D2(this.p, [q.x, q.z]) })).sort((a, b) => a.l - b.l); return L[0] || { c, x: c.x, z: c.z, l: dist(c, this.p) }; },
    pgvista() { const a = this.pgAlvo(); if (!a) return null; const c = this.cars.find(c => c.id === this.pgSeg), n = CARROS[c.m || 0].n; return { v: 0, a: [a.x, a.z, a.l], a0: `Conserto: ${n}`, a1: a.c ? 'Volte e coloque as peças' : `Ache ${ART[a.k]}`, a2: a.l > 3 ? this.honde([a.x, a.z, a.l]) : '', bar: -1 }; },
    near() {
      if (this.pgR) return null; if (!this.guaraOk()) this.wild = []; const n = near.call(this); if (!this.pg || this.demo || this.net || this.car || this.fly) return n;
      const s = this.pgSeg && this.pgOnde(this.cars.find(c => c.id === this.pgSeg)).find(q => D2(this.p, [q.x, q.z]) < 2.6); if (s) return { k: 'lug', b: 'Pegar', t: 'pegar ' + ART[s.k], f: () => { this.pg.k[s.id] = 1; this.pg.p[s.k] = (this.pg.p[s.k] || 0) + 1; Snd.play('perfect'); toast(PC[s.k][0].toUpperCase() + PC[s.k].slice(1) + ' na mão', 0, 'good'); this.keep(); } };
      if (n && n.k === 'car') { const c = this.pgCar(); if (c && c.q && c.q.length) { const t = c.q.find(k => this.pg.p[k] > 0); return { k: 'pgc', c, b: t ? 'Consertar' : 'Ver', t: t ? `colocar ${ART[t]} (segure)` : `ver o conserto. Falta ${LISTA(c.q)}` }; } } return n;
    },
    use(...a) { if (this.pgR) return; const n = this.near(); if (n && n.k === 'pgc') return this.pgUsa(n.c); if (n && n.b === 'Pegar' && n.f && this.pgSeg) return n.f(); return use.apply(this, a); },
    ride() { const c = this.pgCar(); if (c && c.q && c.q.length) return this.pgUsa(c); return ride.call(this); },
    pgUsa(c) {
      const t = c.q.find(k => this.pg.p[k] > 0); if (t) { this.pgR = { c, k: t, u: 0, b: 0 }; return; } if (FIXO[c.id]) return toast('Falta ' + LISTA(c.q), 0, 'bad'); if (this.pgV() && this.pgn() < 2) return toast('Você ainda não sabe consertar. Alguém no capítulo 2 sabe', 0, 'bad'); if (this.pgSeg === c.id) { this.pgSeg = ''; return toast('Conserto deixado para depois', 0, ''); }
      this.pgSeg = c.id; this.pg.v[c.id] = c.q; this.rsel = null; Snd.play('ui'); this.hcartao(CARROS[c.m || 0].n + ' quebrado', 'Falta ' + LISTA(c.q), 'As peças estão por perto, com guarda. Siga o marcador azul');
    },
    pgPronto(c) {
      const g = this.pg, A = this.meu; if (A && A !== c && A.pgo) g.v[A.pgo] = []; g.v[c.id] = 1; g.o = c.pgo = c.id; if (this.pgSeg === c.id) this.pgSeg = ''; c.id = 'meu' + (Math.random() * 1e8 | 0); c.q = null; this.meu = c; Snd.play('partida'); toast(CARROS[c.m || 0].n + ' consertado', 0, 'big'); toast('Agora ele é seu e fica salvo', 0, 'good'); this.ev('pimp'); for (let i = 0; i < 20; i++) puff(c.x + rnd(2), c.y + 1, c.z + rnd(2), rnd(3), 1 + Math.random() * 2, rnd(3), 0.4, 0.8); this.keep();
    },
    pgStep(dt) {
      const R = this.pgR, p = this.p, e = $('zpgr'); if (!R) { if (e && !e.hidden) e.hidden = true; return; } const c = R.c; if (!(this.touch || this.keys.KeyE) || this.car || mode !== 'zplay' || dist(c, p) > 4.4 || !c.q) { this.pgR = null; e.hidden = true; toast(this.touch ? 'Fique encostado até o fim' : `Segure ${kn('KeyE')} até o fim`, 0, 'bad'); return; }
      R.u += dt / 3.4; if ((R.b -= dt) < 0) { R.b = 0.42; Snd.play('martelo'); p.kick = Math.min((p.kick || 0) + 0.35, 1); for (let i = 0; i < 5; i++) puff(c.x + rnd(0.9), c.y + 0.9, c.z + rnd(0.9), rnd(4), 1.5 + rnd(2), rnd(4), 0.07, 0.4, 5, 9, 1); } const k = R.k + (R.u * 50 | 0); if (e.dataset.k !== k) { e.dataset.k = k; e.hidden = false; e.children[0].textContent = 'Colocando ' + ART[R.k]; e.children[1].firstChild.style.width = R.u * 100 + '%'; }
      if (R.u < 1) return; this.pg.p[R.k]--; c.q.splice(c.q.indexOf(R.k), 1); Snd.play('perfect'); if (!c.q.length) { this.pgR = null; e.hidden = true; return this.pgPronto(c); } toast(PC[R.k][0].toUpperCase() + PC[R.k].slice(1) + ' no lugar. Falta ' + LISTA(c.q), 0, 'good'); const t = c.q.find(k => this.pg.p[k] > 0); this.pgR = t ? { c, k: t, u: 0, b: 0 } : null; this.keep();
    },
    montaCarro(i) { const n = this.pgn(), M = CARROS[i]; if (this.pgV() && M && (n < 3 || M.aero && n < 7)) return toast(M.aero ? 'Aeronave só no capítulo 7' : 'A bancada só monta carros no capítulo 3', 0, 'bad'); return montaCarro.call(this, i); },
    xstep(dt) {
      xstep.call(this, dt); if (this.demo || this.net || !this.pg) return; if (!this.guaraOk() && !this.fly) this.wild = []; this.pgStep(dt); if ((this.pgT = (this.pgT || 0) - dt) > 0) return; this.pgT = 0.5; if (!this.pgV()) return; this.pgGuarda();
      const p = this.p, S = [Z.H.CH.s, Z.H.CL.s], usa = S.some(s => s && (s.carro !== undefined || s.voo || s.k === 'persegue' || s.k === 'corrida')) || this.sm; if (!usa) this.cars = this.cars.filter(c => c === this.car || !/^(mis|voo|corrida)/.test(c.id) || dist(c, p) < 40);
      const c = this.pgSeg && this.cars.find(c => c.id === this.pgSeg); if (this.pgSeg && !c) this.pgSeg = ''; if (c && this.prep) for (const q of this.pgOnde(c)) { if (this.pgGd.has(q.id) || D2(p, [q.x, q.z]) > 42) continue; this.pgGd.set(q.id, { x: q.x, z: q.z }); (this.pgn() < 4 ? ['walk', 'run', 'armor'] : ['armor', 'run', 'brute']).forEach((t, i) => { const e = this.novoZ(t, q.x + Math.sin(i * 2.1) * 4.5, q.z + Math.cos(i * 2.1) * 4.5); e.rise = 0; e.dorm = 1; e.sus = 0; e.ro = i; }); }
      for (const c of this.cars) if (c.q && c.q.length && dist(c, p) < 50) puff(c.x + rnd(0.5), c.y + 1.1, c.z - 0.8 + rnd(0.5), rnd(0.4), 1.1, rnd(0.4), 0.45, 1.6, 6, -0.3, 0.35);
    },
    xdraw(o, put, F) {
      if (!this.guaraOk()) this.wild = []; xdraw.call(this, o, put, F); if (this.demo || this.net || !this.pgSeg) return; const c = this.cars.find(c => c.id === this.pgSeg); for (const q of this.pgOnde(c)) { const l = D2(this.p, [q.x, q.z]); if (l > 160) continue; o.position.set(q.x, this.g(q.x, q.z) + 0.15 + Math.sin(time * 2) * 0.05, q.z); o.rotation.set(0, time * 0.8, 0); o.scale.setScalar(1.3); put(this.misc['pg_' + q.k], 'pg_' + q.k); } o.scale.setScalar(1); o.rotation.set(0, 0, 0);
    },
    xbind() { xbind.call(this); const d = document.createElement('div'); d.innerHTML = '<div id="zpgr" role="status" hidden><strong></strong><div><i></i></div></div>'; $('zhud').append(d.firstChild); const s = document.createElement('style'); s.textContent = '#zpgr{position:absolute;left:50%;top:58%;transform:translateX(-50%);width:min(280px,60vw);padding:10px 14px;border-radius:8px;background:rgba(20,30,42,.9);color:#fff;text-align:center;pointer-events:none}#zpgr[hidden]{display:none}#zpgr>div{height:9px;margin-top:8px;border-radius:5px;background:rgba(255,255,255,.2);overflow:hidden}#zpgr i{display:block;height:100%;width:0;background:#ffb03a}'; document.head.append(s); },
  });
}
