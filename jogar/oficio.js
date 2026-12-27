// Arma difícil de achar, minigun fabricada, gente contratada, gasolina e posto que explode.
KEEP.push('pgir', 'equipe', 'miniO');
{
  const { rgun, near, use, xstep, xreset, xdraw, drive, step, keep, marcaF, miniI, vencePico, ev, alvosX, blast, achaProj, hud } = Z, NOMES = ['Tonho', 'Dirce', 'Bené', 'Marlene', 'Juca', 'Neide', 'Chico', 'Zuleica'], PECAS = 5, SUC = 220;
  const COFRE = [{ x: -425, z: -285, n: 'na Mina Velha' }, { x: PICO.x - 7, z: -PICO.d - 5, n: 'no topo do Pico Gelado' }], voa = c => c.alt > 0 || Z.tipoCarro(c).voa || Z.tipoCarro(c).ar, aereo = c => { const M = Z.tipoCarro(c); return !!(M.voa || M.ar || M.aer) || c.alt !== undefined; };
  const tanque = c => { if (c.gas === undefined) { let h = 7; for (const k of String(c.id)) h = h * 31 + k.charCodeAt(0) >>> 0; c.gas = 45 + h % 50; } return c.gas; };
  Object.assign(Z, {
    // ---------- armas ----------
    rgun(k) { for (let i = 0; i < 6; i++) { const id = rgun.call(this, k); if (id === 'giratoria') continue; const cara = /^(sniper|bazuca|chamas|carabina|thompson|fal|ak)$/.test(id); if (cara && Math.random() < Math.max(0.72 - this.wave * 0.03, 0.35)) continue; return id; } return Math.random() < 0.5 ? 'escopeta' : 'metranca'; },
    daMini() { const p = this.p, g = gunBy('giratoria'); this.spill({ k: 'gun', id: 'giratoria', a: this.mg(g), m: { rar: 2 } }, p.x, p.y + 1.3, p.z); this.spill(this.pack(AMT.giratoria, 3), p.x, p.y + 1.3, p.z); },
    fabMini() { const p = this.p; if (p.pgir < PECAS) return toast(`Faltam ${PECAS - p.pgir} peças de minigun. Chefes e bases inimigas têm`, 0, 'bad'); if (p.metal < SUC) return toast(`Faltam ${SUC - p.metal} sucatas`, 0, 'bad'); p.pgir -= PECAS; p.metal -= SUC; this.painel(null); this.daMini(); toast('Minigun fabricada', 0, 'big'); Snd.play('build'); this.keep(); },
    daPeca(n = 1) { if (this.demo || this.x1) return; this.p.pgir = (this.p.pgir || 0) + n; toast(`+${n} ${n > 1 ? 'peças' : 'peça'} de minigun (${this.p.pgir} de ${PECAS})`, 0, 'good'); },
    ev(k, ...a) { if (k === 'boss') this.daPeca(); return ev.call(this, k, ...a); }, vencePico(...a) { vencePico.apply(this, a); this.daPeca(2); },

    // ---------- contratados ----------
    xreset() { this.trab = []; this.resg = null; this.tanqT = 0; this.posto = null; this.empC = null; this.pumT = 0; xreset.call(this); const p = this.p; for (const [k, v] of [['pgir', 0], ['equipe', []], ['miniO', 0]]) if (p[k] === undefined || p[k] === null) p[k] = v; p.equipe = p.equipe.map(q => ({ ...q })); const W = this.load; this.postoQ = W && W.postoQ || -99; },
    keep() { keep.call(this); if (!this.demo && save.world && this.p.hp > 0) { save.world.postoQ = this.postoQ; store(); } },
    recruta() {
      const p = this.p; this.painel(null); if (this.net) return toast('Contratar gente só no jogo sozinho', 0, 'bad'); if (p.equipe.length >= 4) return toast('Sua equipe já tem 4 pessoas', 0, 'bad'); if (this.resg) return toast('Tem alguém esperando ajuda: veja o ponto laranja no mapa', 0, '');
      for (let i = 0; i < 40; i++) { const a = Math.random() * 6.283, l = 150 + Math.random() * 130, x = p.x + Math.sin(a) * l, z = p.z + Math.cos(a) * l; if (Terrain.h(-z, x) < 0.6 || this.hs.length && this.hin(x, z) || Math.hypot(x - PICO.x, z + PICO.d) < PICO.r + 20) continue; const nome = NOMES.find(n => !p.equipe.some(q => q.n === n)) || 'Zé'; this.resg = { x, z, y: 0, n: nome, yaw: a, t: 0, sl: 1 + (Math.random() * 3 | 0) }; toast(nome + ' está cercado por zumbis', 0, 'big'); toast('Vá até o ponto laranja no mapa e salve', 0, 'good'); return; } toast('Ninguém por perto agora. Tente de outro lugar', 0, 'bad');
    },
    mandaG() {
      const p = this.p, L = p.equipe.filter(q => !q.v); this.painel(null); if (!p.equipe.length) return toast('Você ainda não contratou ninguém', 0, 'bad'); if (!L.length) return toast('Todo mundo já está na rua', 0, 'bad'); const com = ['milho', 'assada', 'coco'].find(k => p[k] >= 2); if (p.metal < 40 || !com) return toast('Cada viagem custa 40 de sucata e 2 de comida', 0, 'bad'); p.metal -= 40; p[com] -= 2; const q = L[0]; q.v = 210 + Math.random() * 120; toast(q.n + ' saiu para buscar arma', 0, 'big'); toast('Volta em uns 4 minutos, se tudo der certo', 0, ''); this.keep();
    },
    volta1(q) {
      const p = this.p, r = Math.random(); q.v = 0; if (r < 0.14) { p.equipe = p.equipe.filter(e => e !== q); toast(q.n + ' não voltou', 0, 'bad'); } else if (r < 0.36) toast(q.n + ' voltou ferido e sem nada', 0, 'bad'); else { q.xp = (q.xp || 0) + 1; const id = this.rgun(), g = gunBy(id); this.spill({ k: 'gun', id, a: this.mg(g), m: { rar: Math.random() < 0.15 + q.xp * 0.05 ? 2 : 1 } }, p.x + 1, p.y + 1.3, p.z); this.spill(this.pack(AMT[id], 2), p.x + 1, p.y + 1.3, p.z); if (Math.random() < 0.12) this.daPeca(); toast(`${q.n} voltou com: ${g.n}`, 0, 'big'); Snd.play('perfect'); } this.keep();
    },
    equipeStep(dt) {
      const p = this.p; for (const q of [...p.equipe]) if (q.v > 0 && (q.v -= dt) <= 0) this.volta1(q); const R = this.resg; if (!R) return; const l = Math.hypot(R.x - p.x, R.z - p.z); R.y = this.g(R.x, R.z);
      if (!R.on && l < 60) { R.on = 1; const n = Math.min(5 + (this.wave >> 1), 12), L = this.left; for (let i = 0; i < n; i++) { const k = this.zs.length; this.spawn(i % 3 ? 'walk' : 'run'); const q = this.zs[k]; if (!q) continue; const a = i / n * 6.283; q.x = R.x + Math.sin(a) * 7; q.z = R.z + Math.cos(a) * 7; q.y = this.g(q.x, q.z); q.rise = 0; q.resg = 1; } this.left = L; toast('Acabe com os zumbis em volta', 0, 'bad'); }
      if (R.on) R.livre = !this.zs.some(q => q.resg && !q.dead && Math.hypot(q.x - R.x, q.z - R.z) < 45);
    },

    // ---------- gasolina ----------
    drive(dt, mx, mz) {
      const c = this.car; if (!c || this.demo || this.x1 || aereo(c)) return drive.call(this, dt, mx, mz); const g = tanque(c); if (g <= 0) { mz = 0; c.v -= c.v * 0.5 * dt; if (this.t > (this.avG || 0)) { this.avG = this.t + 9; toast('Acabou a gasolina. Desça e empurre até um posto ou oficina', 0, 'bad'); } } else { c.gas = Math.max(g - dt * (0.06 + Math.abs(c.v) * 0.034), 0); if (g >= 20 && c.gas < 20) toast('Gasolina no fim. Ache um posto ou uma oficina', 0, 'bad'); } return drive.call(this, dt, mx, mz);
    },
    bombaP(x, z) { const P = this.posto; if (P && this.wave - this.postoQ >= 4) for (const b of P) if (Math.hypot(b.x - x, b.z - z) < 6.5) return { n: 'posto', $: 8 }; for (const g of this.garages) if (Math.hypot(g.x - x, -g.d - z) < 10) return { n: 'oficina', $: 16 }; if (Math.hypot(ACP[0] - x, -ACP[1] - z) < 34) return { n: 'acampamento', $: 16 }; return null; },
    near() {
      const p = this.p; if (this.demo || this.fly || this.build || this.x1) return near.call(this);
      if (this.empC) return { k: 'solta', b: 'Soltar', t: 'soltar o carro' }; const c = this.car || this.cars.find(c => Math.hypot(c.x - p.x, c.z - p.z) < 3 && !c.qb);
      if (c && !aereo(c) && !(c.q && c.q.length) && Math.abs(c.v) < 2) { const g = tanque(c), B = g < 90 && this.bombaP(c.x, c.z); if (B && (!this.car || g < 90)) return { k: 'gasol', c, B, b: 'Abastecer', t: `abastecer: ${B.$} de sucata (tanque em ${Math.round(g)}%)` }; if (!this.car && g <= 0) return { k: 'empu', c, b: 'Empurrar', t: 'empurrar o carro sem gasolina' }; }
      const n = near.call(this); if (n && n.k !== 'nowolf' || this.car) return n; const R = this.resg; if (R && R.livre && Math.hypot(R.x - p.x, R.z - p.z) < 2.8) return { k: 'recr', b: 'Contratar', t: 'contratar ' + R.n };
      for (let i = 0; i < 2; i++) if (!(p.miniO >> i & 1) && !this.net && Math.hypot(COFRE[i].x - p.x, COFRE[i].z - p.z) < 3) return { k: 'mini', i, b: 'Pegar', t: 'pegar a minigun escondida' }; return n;
    },
    use(...a) {
      const n = mode === 'zplay' && this.near(), p = this.p; if (!n || !/^(solta|gasol|empu|recr|mini)$/.test(n.k)) return use.apply(this, a);
      if (n.k === 'solta') { this.empC = null; return; } if (n.k === 'empu') { this.empC = n.c; toast('Ande para a frente para empurrar. A e D viram', 0, 'good'); return; }
      if (n.k === 'gasol') { if (p.metal < n.B.$) return toast(`Abastecer custa ${n.B.$} de sucata`, 0, 'bad'); p.metal -= n.B.$; n.c.gas = 100; Snd.play('bomba'); return toast('Tanque cheio', 0, 'good'); }
      if (n.k === 'recr') { p.equipe.push({ n: this.resg.n, v: 0, xp: 0, sl: this.resg.sl }); toast(this.resg.n + ' agora trabalha para você', 0, 'big'); toast('Fale com o pessoal do acampamento para mandar buscar arma', 0, 'good'); this.gxp(60); this.resg = null; Snd.play('perfect'); return this.keep(); }
      p.miniO |= 1 << n.i; this.daMini(); toast('Você achou uma das 2 miniguns do mapa', 0, 'big'); this.keep();
    },
    step(dt) {
      const c = this.empC, p = this.p; if (!c || this.demo) return step.call(this, dt); const K = this.keys; if (this.car || !this.cars.includes(c) || p.hp <= 0 || mode !== 'zplay') { this.empC = null; return step.call(this, dt); }
      const J = this.joy, f = K.KeyW || K.ArrowUp || J && (J.y < -0.2 || J[1] < -0.2) ? 1 : 0, v = (K.KeyA ? 1 : 0) - (K.KeyD ? 1 : 0), g = this.keys; this.keys = {}; const j = this.joy; this.joy = null; step.call(this, dt); if (this.keys && !Object.keys(this.keys).length) this.keys = g; if (!this.joy) this.joy = j; c.v = 0;
      if (f) { c.yaw += v * dt * 0.55; const s = -Math.sin(c.yaw), q = -Math.cos(c.yaw), sob = (this.g(c.x + s * 2, c.z + q * 2) - this.g(c.x, c.z)) / 2, w = clamp(2.1 - sob * 4, 0.4, 3.4), nx = c.x + s * w * dt, nz = c.z + q * w * dt; if (!this.obs.some(o => !o.home && Math.hypot(o.x - nx, o.z - nz) < o.r + 1.3) && Terrain.h(-nz, nx) > -0.2) { c.x = nx; c.z = nz; } c.y = Math.max(this.g(c.x, c.z), 0); }
      p.x = c.x + Math.sin(c.yaw) * 2.9; p.z = c.z + Math.cos(c.yaw) * 2.9; p.y = this.floorY(p.x, p.z, this.g(p.x, p.z) + 0.6); p.vx = p.vz = 0;
    },

    // ---------- posto de gasolina ----------
    bombas(dt) {
      if ((this.pumT -= dt) > 0) return; this.pumT = 2; const P = this.lpl && this.lpl('posto'); if (!P || Math.hypot(P.x - this.p.x, P.z - this.p.z) > 220) { this.posto = null; return; } if (this.posto) return; const a = P.r || 0, s = Math.sin(a), c = Math.cos(a); this.posto = [-4.5, 0.5].map((x, i) => ({ i, x: P.x + x * c + 3.6 * s, z: P.z - x * s + 3.6 * c, hp: 160 })); for (const b of this.posto) b.y = this.g(b.x, b.z) + 1.1;
    },
    postoF(i) { const P = this.posto; if (!P || this.wave - this.postoQ < 4) return; this.postoQ = this.wave; toast('O posto explodiu!', 0, 'big'); shake = 1; P.forEach((b, k) => setTimeout(() => { if (!this.on || this.demo) return; this.semA = 1; this.blast(b.x, b.y, b.z, 17, 1500); this.semA = 0; if (this.net && this.RN && !this.guest) this.RN.fx('e', Math.round(b.x), Math.round(b.y), Math.round(b.z), 12, 2, 0); for (let n = 0; n < 5; n++) this.fogoC.push({ x: b.x + rnd(9), z: b.z + rnd(9), y: this.g(b.x, b.z), t: 26 }); const l = Math.hypot(this.p.x - b.x, this.p.z - b.z); if (l < 17) this.bite(120 * (1 - l / 17), b.x, b.z); for (const c of [...this.cars]) if (Math.hypot(c.x - b.x, c.z - b.z) < 13) this.batC(c, 400, b.x, b.z); }, k * 380)); },
    alvosX() { const L = alvosX.call(this); if (this.posto && this.wave - this.postoQ >= 4 && !this.x1) for (const b of this.posto) L.push(this.alvoB(b)); return L; },
    alvoB(b) { const q = b.alv || (b.alv = { alv: 1, k: 'walk', s: 1, dead: 0, rise: 0, hp: 1, mx: 1, sp: 0, yaw: 0, hit: 0, st: 0, r: 1.05, f: d => { b.hp -= d; for (let i = 0; i < 6; i++) puff(b.x + rnd(0.6), b.y + rnd(1), b.z + rnd(0.6), rnd(5), 3, rnd(5), 0.07, 0.4, 5, 9, 1); if (b.hp <= 0) this.postoF(b.i); } }); { const a = this.p.x - b.x, c = this.p.z - b.z, l = Math.hypot(a, c) || 1; q.x = b.x + a / l * 0.75; q.y = b.y - 0.9; q.z = b.z + c / l * 0.75; } return q; },
    xstep(dt) {
      xstep.call(this, dt); if (this.demo || !(dt > 0) || this.x1) return; this.bombas(dt); if (!this.net) this.equipeStep(dt); const p = this.p; for (let i = 0; i < 2 && !this.net; i++) { const C = COFRE[i]; if (!(p.miniO >> i & 1) && !C.av && Math.hypot(C.x - p.x, C.z - p.z) < 26) { C.av = 1; toast('Tem algo muito bom escondido aqui perto', 0, 'good'); } }
    },
    xdraw(o, put, F) {
      xdraw.call(this, o, put, F); if (this.demo) return; const p = this.p, G = []; if (this.resg && this.resg.y) G.push([this.resg.x, this.resg.y, this.resg.z, this.resg.yaw, this.resg.sl]); const b = this.builds.find(b => b.k === 'bau'); if (b && !this.net) p.equipe.forEach((q, i) => { if (!q.v) G.push([b.x + 2 + i * 1.3, b.y, b.z + 1.8, 0.3 * i, q.sl || 1]); });
      G.forEach((g, i) => { if (Math.hypot(g[0] - cam.position.x, g[2] - cam.position.z) > 90) return; const S = this.trab[i] || (this.trab[i] = { slot: 1, eu: '', euN: 0 }); S.slot = g[4]; S.x = g[0]; S.y = g[1]; S.z = g[2]; S.yaw = g[3]; S.pit = 0; S.arma = 'pistola'; S.mira = 0; S.qd = 0; this.corpoJ(S, o, put); });
      if (!this.net) for (let i = 0; i < 2; i++) { const C = COFRE[i]; if (p.miniO >> i & 1 || Math.hypot(C.x - p.x, C.z - p.z) > 90) continue; o.position.set(C.x, this.g(C.x, C.z), C.z); o.rotation.set(0, 0.6, 0, 'XYZ'); o.scale.setScalar(1.3); put(this.misc.crate, 'crate'); } o.scale.setScalar(1); o.rotation.set(0, 0, 0, 'XYZ');
    },
    hud() { hud.call(this); const c = this.car; if (this.demo || !c || aereo(c) || this.x1) { if (this.ui.gas) { this.ui.gas = ''; $('zgas').hidden = true; } return; } let e = $('zgas'); if (!e) { const s = document.createElement('style'); s.textContent = '#zgas{position:absolute;left:50%;bottom:182px;transform:translateX(-50%);display:flex;align-items:center;gap:8px;padding:5px 12px;border-radius:8px;background:rgba(16,22,30,.62);color:#fff;font-weight:700;font-size:13px;pointer-events:none;white-space:nowrap}#zgas[hidden]{display:none}#zgas i{display:block;width:110px;height:7px;border-radius:4px;background:rgba(255,255,255,.22);overflow:hidden}#zgas b{display:block;height:100%}'; document.head.append(s); e = document.createElement('div'); e.id = 'zgas'; e.innerHTML = '<span>Gasolina</span><i><b></b></i>'; $('zhud').append(e); } const g = Math.round(tanque(c)), h = 'g' + g; if (this.ui.gas === h) return; this.ui.gas = h; e.hidden = false; const b = e.querySelector('b'); b.style.width = g + '%'; b.style.background = g < 20 ? '#ff4a2e' : '#7fd35a'; },
    miniI(P, bola, S) { miniI.call(this, P, bola, S); if (this.resg) { const [a, b] = P(this.resg.x, this.resg.z); bola(clamp(a, 10, S - 10), clamp(b, 10, S - 10), 9, '#ff9a2e', '#fff'); } },
    marcaF(P, fora, bola, txt) { marcaF.call(this, P, fora, bola, txt); const R = this.resg; if (R) { const [u, w] = P(R.x, R.z); if (!fora(u, w)) { bola(u, w, 10, '#ff9a2e', '!', '#22180c'); txt('Salve ' + R.n, u, w + 25, 13); } } },
  });
}
