// Suspense: luz que treme, coração, passos atrás de você, alguém te seguindo no escuro e susto na hora certa.
{
  const { xstep, draw, xreset, sunAt, openCab, openChest } = Z, R = Math.random, GR = {}, gr = k => { if (!Snd.ctx) return null; const q = GR[k]; if (q) return q.b || null; const e = GR[k] = { b: null }; fetch('voz/z_' + k + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(a => new Promise((s, n) => Snd.ctx.decodeAudioData(a, s, n))).then(b => { e.b = b; }).catch(() => {}); return null; };
  // ---------- garganta gravada dos zumbis, misturada com a sintetizada ----------
  const VOZG = { groan: ['g1', 'g2', 'g3'], bravo: ['g3', 'a3', 'a1'], atk: ['a1', 'a2', 'a3', 'a4'], pain: ['a3', 'a4'], die: ['a4', 'a2'], grito: ['a5'] }, VOLG = { groan: 0.5, bravo: 0.6, atk: 0.75, pain: 0.6, die: 0.6, grito: 0.95 }, voz = Snd.voz;
  Snd.voz = function (k, d, pan, pit, slow) {
    const L = VOZG[k], tp = this.qk; if (!L || tp === 'dog' || tp === 'duende' || tp === 'noel' || R() < 0.2) return voz.apply(this, arguments); const b = gr(L[R() * L.length | 0]); if (!b) return voz.apply(this, arguments);
    if (this.nv > (matchMedia('(pointer:coarse)').matches || GR.n < 2 ? 4 : 7) || this.nv > 3 && (k === 'groan' || k === 'bravo') && d > 10) return; const G = GOELA[tp] || GOELA.walk, z = this.vq, tras = z && Z.p && this.onde(z.x, z.z).tras, s = this.toca('', { buf: b, v: VOLG[k] * Math.min(G[5], 1.2), d, ref: 7, pan, tras, r: clamp(Math.sqrt(G[0]) * clamp(pit / 92, 0.75, 1.25), 0.6, 1.4) * (slow ? 0.6 : 1) * (0.92 + R() * 0.16), eco: 0.2 }); if (s) { this.nv++; s.addEventListener('ended', () => this.nv--); }
  };
  // ---------- chão grave que cresce com o perigo ----------
  let dr = null; const drone = v => { const c = Snd.ctx; if (!c || c.state !== 'running') return; if (!dr || dr.c !== c) { if (v < 0.01) return; const g = c.createGain(), f = c.createBiquadFilter(); g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 150; for (const [h, a] of [[41, 0.5], [43.4, 0.5], [61.7, 0.22]]) { const o = c.createOscillator(), e = c.createGain(); o.type = 'sawtooth'; o.frequency.value = h; e.gain.value = a; o.connect(e); e.connect(f); o.start(); } f.connect(g); g.connect(Snd.out); dr = { c, g, f }; } dr.g.gain.setTargetAtTime(v * 0.2, c.currentTime, 0.8); dr.f.frequency.setTargetAtTime(110 + v * 190, c.currentTime, 0.8); };
  const livre = () => mode === 'zplay' && !Z.demo && !Z.car && !Z.fly && !Z.fal && !Z.boss && !Z.build, breu = () => { const s = Z.passo && !Z.semH && Z.passo(); return s && (s.breu || s.noite) ? s : null; }, tras = (d, l = 0) => { const p = Z.p, a = p.yaw + l; return [p.x + Math.sin(a) * d, p.z + Math.cos(a) * d]; };
  const RUIDO = [
    () => { const b = gr('a5'); if (b) Snd.toca('', { buf: b, v: 0.5, d: 40, ref: 24, pan: rnd(1), r: 0.8 + R() * 0.3, eco: 0.9 }); },
    () => { const s = R() < 0.5 ? -0.8 : 0.8; for (let i = 0; i < 4; i++) Snd.toca('p' + (Z.chao ? Z.chao(1) : 1), { v: 0.4, d: 7 - i, ref: 6, pan: s, tras: 1, t: i * 0.42, eco: 0.3 }); },
    () => { Snd.toca(R() < 0.5 ? 'galho' : 'range', { v: 0.5, d: 9, ref: 8, pan: rnd(1), tras: 1, eco: 0.5 }); },
    () => { const b = gr('g' + (1 + (R() * 3 | 0))); if (b) Snd.toca('', { buf: b, v: 0.5, d: 14, ref: 9, pan: rnd(1), tras: 1, r: 0.75, eco: 0.6 }); },
    () => { Snd.toca('ferro_longe', { v: 0.5, d: 18, ref: 14, pan: rnd(1), eco: 0.7 }); },
    () => { for (let i = 0; i < 3; i++) Snd.toca('soco', { v: 0.55, d: 8, ref: 8, pan: 0.6, t: i * 0.5, lp: 900, eco: 0.5 }); },
  ];
  Object.assign(Z, {
    medoN: 0, medoP: 0,
    susto(f = 1) { if (this.demo) return; const b = gr('a' + (R() < 0.6 ? 5 : 2)); if (b) Snd.toca('', { buf: b, v: 0.95 * f, r: 1.02, eco: 0.35 }); Snd.toca('tambor_f', { v: 0.9 * f, fixo: 1, r: 0.6, eco: 0.5 }); this.medoP = Math.max(this.medoP, f); this.medoL = 1.4; if (!calm) shake = Math.max(shake, 0.35 * f); },
    apaga(t = 3) { this.medoL = t; Snd.toca('trava', { v: 0.6, eco: 0.4 }); },
    vulto(k = 'walk', d = 13) { if (this.guest || this.zs.length > 22) return null; const [x, z] = tras(d, rnd(0.5)); if (Terrain.h(-z, x) < 0.3) return null; const q = this.novoZ(k, x, z); if (q && q.sp !== undefined) { q.segue = 1; q.rise = 0; } return q; },
    xreset() { xreset.call(this); this.medoN = this.medoP = this.medoL = 0; this.medoT = 30; this.medoS = 70; this.medoC = 0; this.medoB = 0; },
    sunAt() { const s = sunAt.call(this), C = !this.demo && !this.semH && this.passo && this.passo(); return C && C.breu ? Math.floor(s / 5) * 5 + 3 : s; },
    xstep(dt) {
      xstep.call(this, dt); if (this.demo || mode !== 'zplay' && mode !== 'zdown') { drone(0); return; } const p = this.p, n = U.uNight.value, B = breu(), casa = this.hs.length && this.hin(p.x, p.z); this.medoL = Math.max((this.medoL || 0) - dt, 0); this.medoP = Math.max((this.medoP || 0) - dt * 0.35, 0);
      if ((this.medoC = (this.medoC || 0) - dt) < 0) { this.medoC = 0.25; let a = 0; for (const q of this.zs) if (!q.dead && !q.cal) { const l = Math.hypot(q.x - p.x, q.z - p.z); if (l < 26) a += (q.dorm ? 0.09 : 0.14) * (1 - l / 32); } const alvo = clamp(a * (0.5 + n * 0.6) + (B ? 0.22 : 0) + (n > 0.5 ? 0.1 : 0) + (casa && n > 0.4 ? 0.14 : 0) + (p.hp < p.max * 0.35 ? 0.2 : 0) + this.medoP * 0.5, 0, 1); this.medoN += (alvo - this.medoN) * (alvo > this.medoN ? 0.3 : 0.06); drone(this.car || this.fly ? 0 : Math.max(this.medoN - 0.15, 0)); }
      if (this.medoN > 0.5 && p.hp > p.max * 0.35 && !this.car && (this.medoB = (this.medoB || 0) - dt) < 0) { this.medoB = lerp(1.15, 0.55, this.medoN); Snd.toca('coracao', { v: 0.2 + this.medoN * 0.35, eco: 0, fixo: 1 }); }
      if (!livre() || n < 0.45) return; let per = 0; for (const q of this.zs) { if (q.dead) continue; const l = Math.hypot(q.x - p.x, q.z - p.z); if (l < 16) per++; if (q.segue === 1 && l < 7.5) { const c = -((q.x - p.x) * Math.sin(p.yaw) + (q.z - p.z) * Math.cos(p.yaw)) / l; if (c > 0.55) { q.segue = 2; this.susto(0.9); } else if (l < 3.2) { q.segue = 2; this.susto(0.6); } } }
      if ((this.medoT -= dt) < 0) { this.medoT = (B ? 16 : 34) + R() * 26; if (!per) { RUIDO[R() * RUIDO.length | 0](); if (R() < 0.35 && casa) this.medoL = 1.6; } }
      if ((this.medoS -= dt) < 0) { this.medoS = 75 + R() * 70; if (B && this.hist.m > 9 && !per && p.hp > p.max * 0.5) this.vulto(R() < 0.6 ? 'walk' : 'run'); }
    },
    // lâmpada falhando e noite mais funda, só no desenho
    draw(dt) {
      const L = U.uLamp.value, a = L[0].w, b = L[1].w, ex = LUZ.ex, n = this.demo ? 0 : U.uNight.value, t = this.t || 0; let f = 1; if (!this.demo) { if (this.medoL > 0) f = this.medoL > 1.6 ? 0.03 : calm ? 0.4 : R() < 0.45 ? 0.08 : 0.9; else if (this.medoN > 0.3 && n > 0.4 && !calm && Math.sin(t * 1.7) * Math.sin(t * 0.61) > 0.72) f = 0.35 + 0.65 * Math.abs(Math.sin(t * 23)); }
      L[0].w = a * f; if (n > 0.3) LUZ.ex = ex * (1 - n * (breu() ? 0.3 : 0.16)); try { draw.call(this, dt); } finally { L[0].w = a; LUZ.ex = ex; }
    },
    // armário de casa fechada, de noite: às vezes alguém ouviu
    openCab(o) { const r = openCab.call(this, o); if (!this.guest && !this.demo && U.uNight.value > 0.4 && this.hist && this.hist.m > 9 && R() < 0.4) { this.apaga(3); setTimeout(() => { if (mode !== 'zplay' || !Z.hin(Z.p.x, Z.p.z)) return; const [x, z] = Z.wor(o, 0.1, 4.4), q = Z.novoZ('run', x, z); if (q) q.segue = 1; Snd.toca('porta_abre', { v: 0.8, tras: 1, r: 0.8, eco: 0.5 }); }, 1500); } return r; },
    openChest(o) { const r = openChest.call(this, o), s = !this.demo && !this.semH && this.passo && this.passo(); if (s && s.bau) for (let i = 0; i < 3; i++) Snd.toca('soco', { v: 0.8, d: 5, ref: 8, tras: 1, t: 2 + i * 0.55, lp: 1200, eco: 0.6 }); return r; },
  });
}
// Sons gravados de mexer na arma: pente, ferrolho, cartucho, bomba e o clique de arma vazia. Sem o arquivo, toca o sintetizado.
{
  // a: gravação de cada arma; quem não tem a sua usa a de uma parecida, mais grave ou mais aguda
  const A = { pistola: ['pente_sai', 'pente_entra', 'tapa_pente', 'ferro_tras', 'ferro_frente'], fuzil: ['pente_sai', 'pente_entra', 'tapa_pente', 'ferro_tras', 'ferro_frente'], escopeta: ['cart_entra', 'bomba_tras', 'bomba_frente'], revolver: ['tambor_abre', 'capsulas', 'cart_entra', 'tambor_gira', 'tambor_fecha'], sniper: ['trava', 'ferro_tras', 'pente_sai', 'pente_entra', 'ferro_frente', 'tapa_pente'], thompson: ['pente_sai', 'pente_entra', 'tapa_pente', 'ferro_tras', 'ferro_frente'], carabina: ['pente_sai', 'pente_entra', 'ferro_frente'] }, IRMA = { ak: ['fuzil', 0.9], fal: ['fuzil', 0.82], dupla: ['escopeta', 0.9], pistolao: ['pistola', 0.8], mini: ['pistola', 1.12], tatico: ['fuzil', 1.05], bull: ['pistola', 0.9], pesada: ['fuzil', 0.74], autoesc: ['fuzil', 0.86], rajada: ['pistola', 1.06], metranca: ['pistola', 0.84], giratoria: ['fuzil', 0.78], carabina: ['fuzil', 1.1] };
  const { toca } = Snd, RE = {}, N = ['pente_sai', 'pente_entra', 'tapa_pente', 'ferro_tras', 'ferro_frente', 'cart_entra', 'bomba_tras', 'bomba_frente', 'seco', 'saque', ...Object.keys(A).flatMap(a => A[a].map(n => a + '_' + n))]; let foi = 0;
  const busca = c => { foi = 1; for (const n of N) fetch('voz/s_' + n + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(a => new Promise((s, e) => c.decodeAudioData(a, s, e))).then(b => { RE[n] = b; }).catch(() => {}); };
  Snd.gravados = N; Snd.reais = RE; Snd.toca = function (nome, o = {}) { if (!foi && this.ctx && this.ctx.state === 'running') busca(this.ctx); if (o.buf) return toca.call(this, nome, o); const id = Z.G && Z.G.id, ir = IRMA[id], p = RE[id + '_' + nome], q = !p && ir && RE[ir[0] + '_' + nome], b = p || q || RE[nome]; return toca.call(this, nome, b ? Object.assign({}, o, { buf: b, r: (o.r || 1) * (q ? ir[1] : 1) }) : o); };
}
