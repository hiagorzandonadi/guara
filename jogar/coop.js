// Campanha em dupla: todo mundo na mesma missão. Quem abriu a sala roda a história; os outros recebem o passo, o alvo e as falas, e cada um tem a sua parte.
{
  const { avanca, cumpre, abre, conta, diz, solta, fere, keep, dormem, dorme, cenaVai, escolhe, pgFixo, ride, alvo, xinit, xstep, bped, ladoVai, conq, final } = Z, { CH, D2, dist, vivos, giro, pontos } = Z.H;
  Object.defineProperty(Z, 'semH', { configurable: true, get() { return this.net && !(this.rd && this.rd.camp); } }); // online sem história
  const LOC = new Set(['areia', 'nevasca', 'desaba', 'aula']), FORA = new Set(['zs', 'tg', 'T', 'R', 'L', 'cb', 'cr', 'ct', 'cs', 'fila', 'pr', 'gd', 'gente', 'ax', 'az', 'gh', 'vx', 'vz', 'leva', 'su']), MOV = new Set(['x', 'z', 'yaw', 'y', 'ph', 'gir']);
  const dupla = () => Z.net && Z.rd && Z.rd.camp, dono = () => dupla() && !Z.guest, num = (v, a, b, d = 0) => typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : d, r2 = v => Math.round(v * 100) / 100, op = (...a) => Z.rd.ops.push([Z.rd.os++, 'M', ...a]);
  GENTE.nar = 'Enquanto isso';

  // ---------- quem está fazendo o passo ----------
  const gente = () => { const L = Z.alguem(); if (mode !== 'zdown' && mode !== 'zover') L.unshift(Z.euP || Z.p); return L; };
  const quem = q => { const L = gente(); if (!q || !L.length) return Z.p; let b = L[0], m = 1e9; for (const P of L) { const l = Math.hypot(P.x - q[0], P.z - q[1]); if (l < m) { m = l; b = P; } } return b; };
  const como = (P, f) => { if (!P || P === Z.p || Z.euP) return f(); const p = Z.p, c = Z.car, y = Z.fly; Z.euP = p; Z.euC = c; Z.euF = y; Z.p = Object.assign(Object.create(p), { x: P.x, y: P.y, z: P.z, yaw: P.yaw, pit: P.pit, vx: P.vx, vz: P.vz, hp: P.hp, duck: P.duck, wood: 999 }); Z.car = P.car || null; Z.fly = P.guara ? {} : null; try { return f(); } finally { Z.p = p; Z.car = c; Z.fly = y; Z.euP = null; } };
  // recompensa e salvamento são sempre do dono da tela, mesmo quando foi o amigo que terminou o passo
  const meu = f => { if (!Z.euP) return f(); const p = Z.p, c = Z.car, y = Z.fly, e = Z.euP; Z.p = e; Z.car = Z.euC; Z.fly = Z.euF; Z.euP = null; try { return f(); } finally { Z.p = p; Z.car = c; Z.fly = y; Z.euP = e; } };

  // ---------- foto do passo ----------
  const foto = (o, n = 0) => { if (typeof o === 'number') return r2(o); if (typeof o === 'string') return o.slice(0, 80); if (o === true) return 1; if (!o || n > 4) return 0; if (Array.isArray(o)) return o.slice(0, 14).map(v => foto(v, n + 1)); if (o.sp !== undefined && o.k) return { Z: o.id === undefined ? -1 : o.id, t: r2(o.tonto || 0) }; const R = {}; for (const k in o) if (!FORA.has(k) && typeof o[k] !== 'function' && k[0] !== '_') { if (k === 'r' && Array.isArray(o[k])) continue; R[k] = foto(o[k], n + 1); } return R; };
  const cola = (v, s, mov) => {
    for (const k of Object.keys(s)) { if (k[0] === '_' || FORA.has(k)) continue; const x = s[k]; if (mov && MOV.has(k) && v[k] !== undefined) { (v._a = v._a || {})[k] = x; continue; } if (!x || typeof x !== 'object') { if (typeof v[k] !== 'function') v[k] = x; continue; }
      if (Array.isArray(x)) { if (!x.length || typeof x[0] !== 'object') { v[k] = x; continue; } if (!Array.isArray(v[k])) v[k] = []; v[k].length = x.length; x.forEach((e, i) => { v[k][i] = cola(v[k][i] && typeof v[k][i] === 'object' ? v[k][i] : {}, e, k === 'at'); }); } else if (x.Z !== undefined) { const q = Z.zs.find(q => q.id === x.Z); if (q) q.tonto = x.t; v[k] = q || null; } else v[k] = cola(v[k] && typeof v[k] === 'object' ? v[k] : {}, x, k === 'c'); } return v;
  };
  const vivo = (a, dt) => { if (!a) return; const t = a._a; if (!t) return; const k = 1 - Math.exp(-9 * dt), ox = a.x, oz = a.z; if (Math.hypot(t.x - a.x, t.z - a.z) > 15) { a.x = t.x; a.z = t.z; } else { a.x += (t.x - a.x) * k; a.z += (t.z - a.z) * k; } const m = Math.hypot(a.x - ox, a.z - oz); if (t.yaw !== undefined) a.yaw += giro(t.yaw - a.yaw) * k; a.ph = (a.ph || 0) + m * 1.35; a.gir = (a.gir || 0) + m; a.y = Math.max(Z.g(a.x, a.z), Z.hfl(a.x, a.z, (a.y || 0) + 0.6)); };

  Object.assign(Z, {
    locM: 0, euP: null,
    coEnvia(M) {
      const h = this.hist; if (!dono() || !h) return; M.H = [h.m, h.s, h.n, h.g.slice(0, 12), h.lua ? 1 : 0, h.esc || {}]; const C = CH, s = C.s; M.V = null; if (s && PASSOS[s.k] && !LOC.has(s.k) && C.v && C.key === C.id()) { M.V = foto(C.v); M.V.k = C.key; M.V.zi = vivos(C.v.zs).slice(0, 14).map(q => q.id === undefined ? -1 : q.id); } M.S = r2(Math.max(0, ...this.zs.map(q => q.dorm || q.cal ? q.sus || 0 : 0)));
      const a = this.acp; if (a) M.A = [a.on ? 1 : 0, a.sob || 0, Object.keys(a.g)]; M.K = this.cars.filter(c => c !== this.car && /^(mis|voo|tiao|heli0)/.test(c.id)).slice(0, 5).map(c => [c.id, c.m || 0, c.p || 0, r2(c.x), r2(c.z), r2(c.yaw), c.qb ? 1 : 0]);
    },
    coRecebe(D) {
      const H = D.H, h = this.hist; if (!Array.isArray(H) || !h || !this.guest) return; h.off = 0; h.m = num(H[0], 0, CAMP.length) | 0; h.s = num(H[1], 0, CAMP.length) | 0; h.n = num(H[2], 0, 999); h.g = Array.isArray(H[3]) ? H[3].slice(0, 12) : []; h.t = h.n; h.lua = H[4] ? 1 : 0; if (H[5] && typeof H[5] === 'object') h.esc = H[5]; h.oi = 1;
      for (const n of this.nin || []) if (h.g.includes(n.i)) n.hp = 0; const C = CH, V = D.V; if (V && typeof V === 'object' && C.v && C.key === V.k) { const { k, zi, ...r } = V; cola(C.v, r); C.v.zs = Array.isArray(zi) ? zi.map(i => this.zs.find(q => q.id === i)).filter(Boolean) : []; } const S = num(D.S, 0, 1); for (const q of this.zs) if (q.dorm) q.sus = S;
      const A = D.A, a = this.acp; if (Array.isArray(A) && a) { const G = Array.isArray(A[2]) ? A[2].filter(k => GENTE[k]) : [], k = JSON.stringify(A); if (a.kk !== k) { a.kk = k; a.on = A[0] ? 1 : 0; a.sob = num(A[1], 0, 12); a.g = {}; for (const w of G) a.g[w] = 1; this.acS = null; } }
      if (Array.isArray(D.K)) for (const q of D.K.slice(0, 5)) { if (!Array.isArray(q) || typeof q[0] !== 'string' || !/^(mis|voo|tiao|heli0)\d*$/.test(q[0])) continue; let c = this.cars.find(c => c.id === q[0]); const x = num(q[3], -1e5, 1e5), z = num(q[4], -1e5, 1e5); if (!c) this.cars.push(c = { id: q[0], x, z, y: this.g(x, z), v: 0, yaw: 0, px: 1 }); c.qb = q[6] ? 1 : 0; c.q = null; if (c === this.car || this.pilotoDe(c)) continue; c.m = num(q[1], 0, CARROS.length - 1) | 0; c.p = num(q[2], 0, PAINT.length - 1) | 0; c.x = x; c.z = z; c.yaw = num(q[5], -100, 100); c.y = this.g(x, z); c.alt = 0; c.v = 0; }
    },
    // o que o amigo pediu para quem abriu a sala
    coOp(P, a) {
      if (!dono()) return; const C = CH, s = C.s, W = s && PASSOS[s.k], ok = C.v && C.key === C.id(); if (a[0] === 'u' && W && W.perto && ok) como(P, () => { const q = W.perto(C, s); if (q) q.f(); }); else if (a[0] === 't' && ok && a[3] === C.key) { const n = C.v.tg[num(a[1], 0, 60) | 0]; if (n && n.r) n.f(num(a[2], 0, 900)); } else if (a[0] === 'n') { const n = this.nin && this.nin[num(a[1], 0, 9) | 0]; if (n) this.fere(n, num(a[2], 0, 900)); } else if (a[0] === 'a' && s && LOC.has(s.k) && a[1] === C.id()) this.avanca(); else if (a[0] === 'd' && this.acp && this.acp.on) dorme.call(this);
    },
    coFala(L) { for (const e of (Array.isArray(L) ? L : []).slice(0, 5)) if (Array.isArray(e) && GENTE[e[0]] && typeof e[1] === 'string' && this.fala.length < 8) this.fala.push({ q: e[0], t: e[1].slice(0, 300) }); },
    coCumpre(i) { const m = CAMP[num(i, 0, CAMP.length - 1) | 0], p = this.p; if (!m) return; p.metal += m.m || 0; p.wood += m.w || 0; p.kits += m.kit || 0; p.mol = (p.mol || 0) + (m.mol || 0); if (m.id === 'praia') p.am.leve += 24; const R = this.hpremio(Object.assign({}, m.px, { gente: 0, sob: 0 })); this.hfeito('Missão cumprida', m.t, [m.m && `+${m.m} sucata`, m.w && `+${m.w} madeira`, m.kit && `+${m.kit} kit de vida`, ...R].filter(Boolean).join(', ')); this.gxp(60 + i * 15); if (CAMP.indexOf(m) === CAMP.length - 1) this.fim = 1.2; },
    acerta(C, n, d) { if (!this.guest) return n.f(d); const i = C.v.tg.indexOf(n); if (i >= 0) { n.hit = 1; op('t', i, Math.round(d), C.key); } },
    pedeM(q) { return Object.assign(q, { f: () => { if ((this.pmT || 0) > this.t) return; this.pmT = this.t + 0.5; op('u'); Snd.play('ui'); } }); },

    // ---------- motor ----------
    // chamado pela história no lugar de rodar o passo direto
    rodaP(W, C, s, dt) {
      if (!dupla() || C !== CH) return W.anda(C, s, dt); const v = C.v;
      if (LOC.has(s.k)) { this.locM = 1; try { W.anda(C, s, dt); } finally { this.locM = 0; } return; }
      if (this.guest) { if (v.c) vivo(v.c, dt); for (const a of v.at || []) if (a) vivo(a, dt); if (s.k === 'alvos') W.anda(C, s, dt); return; }
      const L = gente(), n = L.length; if (!n) return;
      if (C.h.m === 0 && C.h.s < 2) return C.avanca(); // em dupla não precisa do treino de andar
      if (s.k === 'conserta') { const c = this.cars.find(c => c.id === s.car); if (!c) { this.pgFixo(s.car); return; } const N = L.filter(P => dist(P, c) < 4.8).length; v.nn = N; if (N) { v.u = (v.u || 0) + dt * N / 11; if ((v.cb = (v.cb || 0) - dt) < 0) { v.cb = 0.45; Snd.play('martelo'); } } C.h.n = Math.min(Math.floor((v.u || 0) * s.n), s.n); if (v.u >= 1) { c.qb = 0; c.q = null; this.pg.v[s.car] = 1; Snd.play('partida'); C.avanca(); } return; }
      if (s.k === 'faz' && s.conta || s.k === 'alvos') { if (s.conta) { v.w1 = v.w1 || {}; let t = Math.max(this.p.wood - v.w0, 0); for (const P of this.rd.pl.values()) if (P.on) { if (v.w1[P.slot] === undefined) v.w1[P.slot] = P.mad || 0; t += Math.max((P.mad || 0) - v.w1[P.slot], 0); } C.h.n = clamp(Math.floor(t), 0, s.n); if (C.h.n >= s.n) C.avanca(); return; } return W.anda(C, s, dt); }
      let P = null; const q = pontos(C)[0];
      if (s.k === 'vai') { P = quem(q); if (q && D2(P, q) < (s.r || 6) + 2) { const F = L.find(o => D2(o, q) > 70); v.esp = (v.esp || 0) + dt; v.fal = F && v.esp < 50 ? (F === this.p ? this.rd.nome : F.nome) : 0; if (v.fal) return; } else v.fal = 0; }
      else if (s.k === 'resgate') { P = L.find(o => (o.slot || 0) === v.lid && v.lid !== undefined); if (!P) { P = quem([v.at[0].x, v.at[0].z]); v.lid = P.slot || 0; v.r.length = 0; } }
      else if (s.k === 'persegue') P = L.filter(o => o === this.p ? this.car : o.car).sort((a, b) => dist(a, v.c) - dist(b, v.c))[0] || quem([v.c.x, v.c.z]);
      else if (s.k === 'chefao') P = v.q ? L[Math.floor(v.T / 4.2) % n] : quem(v.o); else if (s.k === 'usa' && v.i >= 0) P = quem((typeof s.at === 'function' ? pontos(C) : pontos(C))[v.i]); else if (s.k === 'pecas' || s.k === 'usa') { const T = pontos(C).filter((_, i) => !C.h.g.includes(i)); let m = 1e9; for (const t of T) { const o = quem(t), l = D2(o, t); if (l < m) { m = l; P = o; } } } else P = quem(q);
      como(P, () => W.anda(C, s, dt));
    },
    // passos antigos (ninhos, antena): conta quem estiver mais perto
    pMis() { if (!dono()) return this.p; const s = this.passo(), h = this.hist; if (!s || !/^(ninho|defende)$/.test(s.k)) return this.p; let b = this.p, m = 1e9; this.pts(s).forEach((q, i) => { if (h.g.includes(i)) return; const o = quem(q), l = D2(o, q); if (l < m) { m = l; b = o; } }); return b; },
    avanca() { if (this.guest && this.net) { if (this.locM && CH.v && !CH.v.foiG) { CH.v.foiG = 1; op('a', CH.key); } return; } return meu(() => avanca.call(this)); },
    cumpre(m) { if (dono()) Z.RN.fx('C', this.hist.m); return cumpre.call(this, m); },
    abre() { if (this.guest && this.net) { this.hist.oi = 1; return; } return abre.call(this); },
    conta(k, n) { if (this.guest && this.net) return; return conta.call(this, k, n); },
    solta(...a) { return this.guest && this.net ? {} : solta.apply(this, a); },
    diz(L) { if (this.net && this.guest && !this.locM) return; if (dono() && !this.locM && L && L.length) Z.RN.fx('R', L.map(([q, t]) => [q, String(t).slice(0, 300)])); return diz.call(this, L); },
    fere(n, d) { if (!(this.guest && this.net)) return meu(() => fere.call(this, n, d)); n.h = 1; const F = this.rd.nf = this.rd.nf || {}; F[n.i] = (F[n.i] || 0) + d; },
    keep() { return meu(() => keep.call(this)); },
    dorme() { if (this.guest && this.net) { op('d'); return; } return dorme.call(this); },
    dormem(dt) { if (this.guest && this.net) return; if (!dono()) return dormem.call(this, dt); let b = this.p, m = 1e9; const L = gente(); for (const q of this.zs) if (q.dorm && !q.dead) for (const P of L) { const l = dist(P, q); if (l < m) { m = l; b = P; } } como(b, () => dormem.call(this, dt)); },
    cenaVai(S, fim) { if (dono() && S) { const T = S.map(q => q.x).filter(Boolean); if (T.length) this.diz(T.map(t => ['nar', t])); } return cenaVai.call(this, S, fim); },
    pgFixo(k) { pgFixo.call(this, k); if (!this.net) return; const c = this.cars.find(c => c.id === k); if (c && c.qb === undefined) { c.qb = this.pg.v[k] === 1 ? 0 : 1; c.q = null; } },
    ride() { const c = this.net && !this.car && this.pgCar(); if (c && c.qb) return toast('Ainda está quebrado', 0, 'bad'); return ride.call(this); },
    bped(w) { return this.net ? '' : bped.call(this, w); },
    ladoVai(m, o) { return this.net ? undefined : ladoVai.call(this, m, o); },
    xinit(im) { xinit.call(this, im); this.FACE.nar = this.FACE.bia; try { VOZ.nar = VOZ.bia; } catch (e) {} },
    xstep(dt) {
      xstep.call(this, dt); if (!this.net || !this.guest || !this.rd) return; const F = this.rd.nf; if (F && (this.nfT = (this.nfT || 0) - dt) < 0) { this.nfT = 0.25; for (const i in F) op('n', +i, Math.round(F[i])); this.rd.nf = null; }
    },

    // ---------- a parte de cada um ----------
    coLugar() { const L = [[this.rd.slot, 0], ...[...this.rd.pl.values()].filter(P => P.on).map(P => [P.slot, P])].sort((a, b) => a[0] - b[0]); return { i: L.findIndex(q => !q[1]), n: L.length, o: (L.find(q => q[1]) || [])[1] }; },
    // com vários alvos, cada um recebe os seus: 1 e 3 para um, 2 para o outro
    alvo() {
      const s = dupla() && this.passo(); if (!s || !/^(pecas|ninho|alvos)$/.test(s.k) || this.foco && this.foco() !== CH) return alvo.call(this); const { i, n } = this.coLugar(), g = this.hist.g; if (n < 2) return alvo.call(this); const T = this.pts(s).map((q, j) => [q[0], q[1], D2(this.p, q), j]).filter(q => !g.includes(q[3])); if (T.length < 2) return alvo.call(this); const M = T.filter(q => q[3] % n === i); return (M.length ? M : T).sort((a, b) => a[2] - b[2])[0];
    },
    coPapel() {
      const s = dupla() && this.passo(); if (!s) return null; const { i, n, o } = this.coLugar(); if (n < 2 || !o) return null; const v = CH.v || {}, eu = i % 2, ele = o.nome, c = this.car, R = (a, b) => [eu ? b : a, `${ele}: ${eu ? a : b}`], dirijo = c && this.carP === null, vou = c && this.carP !== null, B = this.hist.g.length;
      if (v.fal) return [v.fal === this.rd.nome ? 'chegue até o ponto marcado, estão te esperando' : 'segure o lugar', v.fal === this.rd.nome ? '' : `Esperando ${v.fal} chegar`];
      const via = (a, b) => dirijo ? [a, `${ele}: ${b}`] : vou ? [b, `${ele}: ${a}`] : R(a, b);
      switch (s.k) {
        case 'faz': return s.bau ? R('abrir o baú', 'vigiar a porta da casa') : s.conta ? ['cortar madeira', `${ele}: cortar outra árvore. A madeira dos dois soma`] : R('pegar os molotovs', 'dar cobertura');
        case 'alvos': return ['acertar as garrafas do seu lado', `${ele}: as do outro lado`];
        case 'usa': return s.seg ? v.i >= 0 ? R('ficar na caixa até 100%', 'segurar os zumbis que vierem') : R('ligar a caixa de luz', 'ir na frente com a lanterna') : s.at && s.pula ? ['conferir a base e descansar', `${ele}: também`] : R(`${s.t && typeof s.t === 'string' ? s.t : (s.o || 'mexer no alvo').toLowerCase()}`, 'dar cobertura');
        case 'conversa': return R('falar com a pessoa', 'vigiar em volta');
        case 'cerco': return R('atacar pela frente', 'dar a volta e atacar por trás');
        case 'quieto': return R('entrar agachado e pegar a maleta', 'vigiar de longe e avisar se acordarem');
        case 'resgate': return (v.lid === undefined ? !eu : v.lid === this.rd.slot) ? ['guiar a pessoa até o acampamento', `${ele}: ir na frente limpando`] : ['ir na frente matando quem aparecer', `${ele}: guiar a pessoa`];
        case 'pecas': return [`buscar a peça marcada para você (${B} de ${s.at.length})`, `${ele}: buscar outra peça`];
        case 'conserta': return ['encostar e consertar', v.nn > 1 ? 'Os dois juntos: duas vezes mais rápido' : `${ele}: ajudar. Com dois é mais rápido`];
        case 'persegue': return via('dirigir e bater nele', 'ir de carona e atirar');
        case 'vai': return s.voo ? via('pilotar', 'ir na torreta e atirar') : R('ir na frente', 'cobrir as costas');
        case 'escolta': return R('ir na frente e limpar o caminho', v.hp <= 0 ? 'encostar no carro para consertar' : 'ficar do lado do carro');
        case 'ninho': return ['destruir o ninho marcado para você', `${ele}: destruir outro ninho`];
        case 'constroi': return ['colocar duas peças', `${ele}: colocar outras duas`];
        case 'noite': return R('defender a frente da base', 'defender os fundos da base');
        case 'defesa': return v.f === 'prep' ? R('construir paredes', 'montar torretas') : R('defender a frente do gerador', 'defender os fundos do gerador');
        case 'defende': return R('segurar a subida', 'segurar as costas da antena');
        case 'areia': return ['seguir o apito', `${ele}: também. Fiquem juntos para não se perder`];
        case 'nevasca': return B % 2 === eu ? ['acender a próxima fogueira', `${ele}: matar os lobos`] : ['matar quem aparecer', `${ele}: acender a próxima fogueira`];
        case 'desaba': return ['correr sem parar', `${ele}: correr também`];
        case 'chefao': return v.es ? [`quebrar a antena ${eu ? 'da direita' : 'da esquerda'}`, `${ele}: quebrar a outra`] : R('chamar a atenção do Coronel', 'atirar na mochila das costas dele');
        case 'escolha': return this.guest ? ['ajudar a decidir', `${ele} está escolhendo`] : ['escolher', '']; default: return null;
      }
    },
  });
  const K = PASSOS.conserta, ac = K.acao; K.acao = (...a) => Z.net ? 'Encoste no veículo e fique perto até terminar' : ac(...a);
}