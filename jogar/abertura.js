// Filme de abertura: 9 planos com hora do dia, horda de verdade nas ruas e o despertar na areia.
{
  const { cenaVai, corta, frame, stop, xdraw, xstep } = Z, hora = LUZ.hora; let H = null, G = [], tit = null;
  LUZ.hora = function (t) { return hora.call(this, H === null ? t : H); };
  const solta = L => { Z.zs = Z.zs.filter(q => !G.includes(q)); G = []; for (const [k, x, d, yaw, v] of L || []) { try { const n = Z.zs.length; Z.spawn(k, x, -d); const q = Z.zs[Z.zs.length - 1]; if (Z.zs.length <= n || !q) continue; Z.zs.length = n + 1; q.x = x; q.z = -d; q.y = Math.max(Z.g(x, -d), 0); q.rise = 0; q.yaw = yaw; q.fv = v; G.push(q); } catch (e) { } } };
  // bando em volta de um ponto, todos virados para o mesmo lado
  const bando = (T, x, d, yaw, v, n, lx, ld) => { const R = mulberry(n * 7 + 3); return Array.from({ length: n }, (_, i) => [T[i % T.length], x + (R() - 0.5) * lx, d + (R() - 0.5) * ld, yaw + (R() - 0.5) * 0.35, v * (0.75 + R() * 0.5)]); };
  const PLANOS = () => {
    const [cx, cd] = CID, p = Z.p, A = ANT(), mx = p.x, mz = p.z, ye = p.yaw, fx = -Math.sin(ye), fz = -Math.cos(ye);
    return [
      { t: 4.4, h: 1.9, x: 'Faz trinta dias que a cidade caiu.', de: [-60, -250, 30], ate: [40, -290, 17], olha: [250, -430, 14], olha2: [280, -430, 12], som: 'missao' },
      { t: 2.6, h: 2.3, de: [cx - 1.5, -cd + 17, 0.9], ate: [cx + 1, -cd + 12.5, 1.1], olha: [cx, -cd - 10, 1.9], z: bando(['walk', 'run', 'walk', 'brute', 'walk'], cx, cd + 6, 0, 1.2, mobile() ? 9 : 18, 11, 17) },
      { t: 4.6, h: 2.6, x: 'O Coronel Ferrão trancou as estradas e deixou todo mundo para trás.', de: [206, -421, 1.6], ate: [226, -421, 5], olha: [cx, -cd, 8], olha2: [cx, -cd, 13], z: bando(['walk', 'walk', 'run', 'walk', 'armor'], 246, 421, -1.5708, 0.8, 12, 26, 9) },
      { t: 2.2, h: 3.4, de: [150, -416, 1.2], ate: [153, -416, 1.6], olha: [175, -420, 1.7], z: bando(['run', 'dog', 'run', 'walk'], 170, 416, -1.5708, 4.2, 12, 16, 7), som: 'ninho' },
      { t: 4.4, h: 3.9, x: 'No alto do morro tem uma antena. Se ela ligar, alguém vem buscar.', de: [A[0] - 46, -A[1] + 44, 6], ate: [A[0] - 24, -A[1] + 30, 14], olha: [A[0] + 2, -A[1] + 2, 9], olha2: [A[0] + 2, -A[1] + 2, 15] },
      { t: 2.4, h: 4.6, de: [mx + fx * 5 + fz * 2.5, mz + fz * 5 - fx * 2.5, 1.3], ate: [mx + fx * 1.2, mz + fz * 1.2, 0.35], olha: [mx + fx * 30, mz + fz * 30, 3], som: 'bipe' },
      { t: 4.6, h: null, ac: 1, x: 'Você acordou com uma pistola, doze balas e uma noite pela frente.', de: [mx, mz, 0.22], ate: [mx, mz, Z.eh], olha: [mx + fx * 8 + fz * 2, mz + fz * 8 - fx * 2, 5.5], olha2: [mx + fx * 20, mz + fz * 20, Z.eh] },
      { t: 2.6, h: null, tt: 1, de: [mx, mz, Z.eh], olha: [mx + fx * 20, mz + fz * 20, Z.eh], som: 'missao' },
    ];
  };
  const mobile = () => Z.touch || save.q === 'low' || save.q === 'min';
  Object.assign(Z, {
    // helicóptero caído perto da mochila, só nas primeiras missões da história
    destroco() { const h = this.hist; if (this.demo || this.net || this.x1 || !h || h.off || h.m > 4 || !this.misc.heli) return null; if (!this.dstQ || this.dstQ.s !== World.oseed) { const [x, z] = this.lugar ? this.lugar(-17, 317) : [-17, -317]; this.dstQ = { s: World.oseed, x, z, y: this.g(x, z) }; } const D = this.dstQ; return Math.hypot(D.x - this.p.x, D.z - this.p.z) < 260 ? D : null; },
    xstep(dt) {
      xstep.call(this, dt); const D = this.destroco(); if (!D || !(dt > 0)) return; const sai = q => { const a = q.x - D.x, b = q.z - D.z, l = Math.hypot(a, b); if (l < 2.7 && q.y < D.y + 2.6) { const k = l || 1; q.x = D.x + (a || 1) / k * 2.7; q.z = D.z + b / k * 2.7; } }; if (!this.car && !this.fly) sai(this.p); for (const q of this.zs) if (!q.dead) sai(q);
      if ((this.dstT = (this.dstT || 0) - dt) < 0) { this.dstT = 0.09; const f = Math.random() < 0.55; puff(D.x + rnd(0.7), D.y + 2.4, D.z + rnd(0.7), 0.5 + rnd(0.3), f ? 1.6 : 2.6, rnd(0.3), f ? 0.5 : 1.7, f ? 0.6 : 4.2, f ? 5 : 6, f ? -0.6 : -0.3, f ? 1 : 0.75); }
    },
    xdraw(...a) { const r = xdraw.apply(this, a), c = this.cenaA, D = this.destroco(); if (D) { const [o, put] = a; o.position.set(D.x, D.y - 0.35, D.z); o.rotation.set(0.24, 0.9, 0.42, 'YXZ'); o.scale.setScalar(1); put(this.misc.heli, 'heli'); o.position.set(D.x + 4.6, D.y + 0.35, D.z + 3.2); o.rotation.set(0.35, 0.5, 0.2, 'YXZ'); put(this.misc.rotor, 'rotor'); o.rotation.set(0, 0, 0, 'XYZ'); } if (mode === 'zcena' && c && !(c.S[Math.max(c.i, 0)] || {}).tt) { this.gun.visible = false; if (this.fa) this.fa.visible = this.fist.visible = false; } return r; },
    roda() { if (this.net || this.demo) return; this.abre9 = 1; cenaVai.call(this, PLANOS(), null); },
    corta() { const f = this.abre9; if (f) { this.abre9 = 0; H = null; solta(); if (tit) { tit.className = ''; $('zfilme').classList.remove('ab'); } } return corta.call(this); },
    stop() { this.abre9 = 0; H = null; solta(); if (tit) { tit.className = ''; $('zfilme').classList.remove('ab'); } return stop.call(this); },
    frame(dt) {
      if (!this.abre9 || mode !== 'zcena' || !this.cenaA) return frame.call(this, dt); const c = this.cenaA, a = c.i, r0 = c.S[a]; if (r0) H = r0.h; for (const q of G) { q.x += Math.sin(q.yaw) * q.fv * dt; q.z += Math.cos(q.yaw) * q.fv * dt; q.y = Math.max(this.g(q.x, q.z), 0); q.ph += dt * (2.2 + q.fv * 1.5); }
      const r = frame.call(this, dt); if (this.cenaA !== c || c.i === a) return r; const s = c.S[c.i]; H = s.h; solta(s.z); if (!tit) { tit = document.createElement('div'); tit.id = 'zabre'; tit.innerHTML = '<i></i><i></i><strong>Guará</strong><span>A Última Revoada</span>'; $('zfilme').prepend(tit); } $('zfilme').classList.add('ab'); tit.className = ''; void tit.offsetWidth; tit.className = s.ac ? 'ac' : s.tt ? 'tt' : 'co'; return r;
    },
  });
  const st = document.createElement('style'); st.textContent = '#zabre{position:absolute;inset:0;display:grid;place-content:center;text-align:center;pointer-events:none;overflow:hidden;color:#FFF4DC}#zabre strong,#zabre span{opacity:0}#zabre strong{font:400 clamp(64px,13vw,190px)/1 Chango,sans-serif;text-shadow:0 6px 40px rgba(20,8,20,.55)}#zabre span{font:700 clamp(18px,2.4vw,34px)/1.3 Figtree,system-ui,sans-serif;text-shadow:0 2px 14px rgba(20,8,20,.7)}#zabre i{position:absolute;left:-10%;right:-10%;height:52%;background:#000;display:none}#zabre i:nth-child(1){top:0;border-radius:0 0 50% 50%/0 0 34% 34%}#zabre i:nth-child(2){bottom:0;border-radius:50% 50% 0 0/34% 34% 0 0}#zabre.co{animation:zabc .35s ease-out}#zabre.ac i{display:block}#zabre.ac i:nth-child(1){animation:zabp 3s ease-in-out both}#zabre.ac i:nth-child(2){animation:zabq 3s ease-in-out both}#zabre.tt strong{animation:zabt 2.6s ease-out both}#zabre.tt span{animation:zabt 2.6s .35s ease-out both}@keyframes zabc{from{background:rgba(0,0,0,.85)}to{background:transparent}}@keyframes zabp{0%{transform:none}30%{transform:translateY(-22%)}45%{transform:translateY(-3%)}100%{transform:translateY(-102%)}}@keyframes zabq{0%{transform:none}30%{transform:translateY(22%)}45%{transform:translateY(3%)}100%{transform:translateY(102%)}}@keyframes zabt{0%{opacity:0;transform:scale(1.12)}25%,80%{opacity:1;transform:none}100%{opacity:0}}@media(prefers-reduced-motion:reduce){#zabre.ac i{display:none}}'; document.head.append(st);
}
