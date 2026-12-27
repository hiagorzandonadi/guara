// Mãos no volante, pistola pela janela, grau na moto, guará com fôlego, motor em níveis, munição fabricada, tiro na prancha e sniper certeira.
AMMO.torre = ['Munição da torreta', 360, 60, '#c98a2e'];
PARTS[3][2] = 'Atira sozinha nos zumbis perto e gasta munição própria';
const NVEL = [[10, 20], [10, 35], [15, 55], [20, 80], [25, 110]]; // madeira e sucata de cada nível do motor
const FABR = [['leve', 6, 0], ['fuzil', 9, 0], ['cart', 8, 0], ['snp', 10, 0], ['flecha', 3, 4], ['gas', 8, 0], ['fog', 16, 0], ['torre', 12, 0]]; // tipo, sucata, madeira
const MOTO_CAI = 1.32, MOTO_EQ = 1.26; // ângulo em que cai para trás e ponto em que ela não volta mais sozinha

{ // vento contínuo no voo e no grau
  Snd.vento = function (vol, f = 500) {
    if (!this.ctx || this.ctx.state !== 'running') return; let r = this.vtn; if (!r) { if (vol < 0.001) return; const c = this.ctx, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; s.loop = true; b.type = 'bandpass'; b.Q.value = 0.6; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(this.out); s.start(); r = this.vtn = { b, g }; }
    const t = this.ctx.currentTime; r.g.gain.setTargetAtTime(vol, t, 0.12); r.b.frequency.setTargetAtTime(f, t, 0.12);
  };
  const play = Snd.play; Snd.play = function (k, n = 0) {
    if (k !== 'batida') return play.call(this, k, n); if (!this.ctx || this.ctx.state !== 'running') return; const t = this.ctx.currentTime, o = this.out; this.hiss(t, 0.2, 0.3, 330, 'lowpass', o); this.hiss(t + 0.03, 0.12, 0.09, 1500, 'bandpass', o);
  };
}
{
  const { xinit, xreset, xstep, xdraw, xbind, ride, drive, carro, near, shoot, bullet, ray, equip, turnSlot, sentry, flystep, frame, step, hud, parts, fit, shop, onBoard, offBoard, rgun, openChest, reload, swing, dropHeld } = Z, Q0 = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E0 = new THREE.Euler(), A0 = V3(), A1 = V3(), A2 = V3(), ZF = V3(0, 0, 1);
  const curta = g => !!g && (g.id === 'pistola' || g.id === 'revolver' || g.id === 'pistolao' || g.id === 'mini' || g.id === 'rajada'), naAsa = () => !!Z.car && Z.carP !== null && Z.carP !== undefined && Z.carB > 0 && Z.aeroDe(Z.car) === 1, noAr = () => !!Z.car && !!Z.aeroDe(Z.car) && !naAsa(), cabe = g => !noAr() && (curta(g) || !!g && Z.carP !== null && Z.carP !== undefined && !!AMT[g.id]), olho = (c, M, a) => a === 1 ? [0, 1.8, 0.3] : a === 2 ? [-0.45, 1.8, -0.05] : [M.mx || 0, 1.82 + (M.my || 0), 0.35 + (M.mz || 0)], roda = M => { const e = olho(0, M, 0); return [e[0], e[1] - 0.4, e[2] - 0.62]; };
  Z.olhoV = c => olho(c, Z.tipoCarro(c), Z.aeroDe(c));
  // de carona no avião ou no helicóptero, você é o atirador
  const tor = () => Z.carP !== null && Z.carP !== undefined && noAr(), TOR = () => { const g = gunBy('metranca'); return TOR.g || (TOR.g = Object.assign({}, g, { id: 'metranca', dmg: 1.5, spread: 0.004, tight: 1, pierce: 1 })); };
  const ladeira = c => { const s = Math.sin(c.yaw), q = Math.cos(c.yaw); return [Math.atan2(Z.g(c.x - s * 1.3, c.z - q * 1.3) - Z.g(c.x + s * 1.3, c.z + q * 1.3), 2.6), Math.atan2(Z.g(c.x + q, c.z - s) - Z.g(c.x - q, c.z + s), 2)]; };
  const deita = c => (c.dir || 0) * clamp((c.v || 0) / 14, 0, 1) * 0.42, fundo = () => 13 + Math.min(save.voo ? Math.floor(save.voo / 45) : 0, 9) * 3;
  // gira a moto em volta do pneu de trás: quanto o centro anda em y e z
  const empina = (a0, a1) => [0.82 * (Math.sin(a1) - Math.sin(a0)), 0.82 * (Math.cos(a0) - Math.cos(a1))];

  Object.defineProperty(Z, 'G', { configurable: true, enumerable: true, get() { const q = this.guns[this.p.w], e = this.eff(q); if (!this.surf || e.board) return e; if (q.sB !== e) { q.sB = e; q.sG = Object.assign({}, e, { board: 1 }); } return q.sG; } });

  Object.assign(Z, {
    surf: 0, sac: 0, sacT: 0, ocup: 0, dirG: null, bat: 0, longe: 0, vdA: 0, voB: 0, fabO: 0,
    xinit(im) {
      xinit.call(this, im); const K = '#1b2027', C = '#c9ced6', obj = p => merge(p), rim = [part(new THREE.TorusGeometry(0.185, 0.017, 10, 40), K), part(Cyl(0.045, 0.052, 0.04, 20), K, { r: [1.5708, 0, 0] }), part(Cyl(0.024, 0.024, 0.046, 16), '#b8352a', { r: [1.5708, 0, 0] }), part(new THREE.TorusGeometry(0.185, 0.0185, 10, 8, 0.24), '#b8352a', { r: [0, 0, 1.45] }), log([0, 0, -0.01], [0, -0.02, -0.42], 0.026, K)];
      for (const a of [0, Math.PI, -1.5708]) rim.push(part(Box(0.15, 0.026, 0.012), C, { p: [Math.cos(a) * 0.105, Math.sin(a) * 0.105, 0], r: [0, 0, a] })); this.misc.vola = im(obj(rim), 14);
      const bar = [log([-0.36, 0.03, 0.05], [-0.13, 0, 0], 0.015, C), log([0.36, 0.03, 0.05], [0.13, 0, 0], 0.015, C), log([-0.13, 0, 0], [0.13, 0, 0], 0.018, C), part(Cyl(0.055, 0.05, 0.05, 20), K, { p: [0, 0.045, 0.0], r: [0.5, 0, 0] }), glowPart(Cyl(0.045, 0.045, 0.004, 20), GLOW(0.5, 1.1, 1.3), { p: [0, 0.071, 0.014], r: [0.5, 0, 0] }), part(Box(0.004, 0.006, 0.034), '#e2301c', { p: [0.004, 0.076, 0.014], r: [0.5, 0.6, 0] })];
      for (const s of [1, -1]) bar.push(log([s * 0.4, 0.034, 0.058], [s * 0.25, 0.016, 0.027], 0.024, K), log([s * 0.36, 0.02, -0.02], [s * 0.2, 0.01, -0.03], 0.007, C), log([s * 0.2, 0.01, 0], [s * 0.27, 0.19, -0.02], 0.007, K), part(Cyl(0.055, 0.055, 0.014, 20), K, { p: [s * 0.29, 0.22, -0.02], r: [1.5708, 0, 0] })); this.misc.guid = im(obj(bar), 14);
      this.misc.pim = im(merge([part(Sph(0.15, 18, 14), '#5a4030', { p: [0, 0, 0.1], s: [0.95, 1.08, 1.1] }), part(Sph(0.13, 16, 12), '#c98a5e', { p: [0, -0.03, 0.06], s: [0.9, 1.05, 1] }), part(Box(0.23, 0.06, 0.05), '#16202c', { p: [0, 0.02, -0.055] }), part(Cyl(0.06, 0.07, 0.12, 12), '#c98a5e', { p: [0, -0.18, 0.12] }), part(new THREE.TorusGeometry(0.1, 0.05, 8, 18), '#f2ead8', { p: [0, -0.2, 0.12], r: [1.4, 0, 0] }), part(Sph(0.24, 16, 12), '#4a5638', { p: [0, -0.46, 0.18], s: [0.95, 1.15, 0.62] }), part(Sph(0.2, 14, 10), '#2e3a48', { p: [0, -0.78, 0.22], s: [0.95, 0.75, 1] }), ...[1, -1].flatMap(s => [log([s * 0.2, -0.32, 0.14], [s * 0.36, -0.5, -0.32], 0.065, '#4a5638'), log([s * 0.36, -0.5, -0.32], [s * 0.325, -0.35, -0.76], 0.05, '#4a5638'), part(Sph(0.055, 10, 8), '#23282d', { p: [s * 0.325, -0.34, -0.79] }), log([s * 0.1, -0.8, 0.16], [s * 0.2, -0.78, -0.28], 0.085, '#2e3a48'), log([s * 0.2, -0.78, -0.28], [s * 0.19, -1.18, -0.02], 0.065, '#2e3a48'), part(Box(0.1, 0.1, 0.26), '#23282d', { p: [s * 0.19, -1.22, -0.08] })])]), 2);
      this.misc.pil = im(merge([part(Sph(0.15, 18, 14), '#5a4030', { p: [0, 0, 0.1], s: [0.95, 1.08, 1.1] }), part(Sph(0.13, 16, 12), '#c98a5e', { p: [0, -0.03, 0.06], s: [0.9, 1.05, 1] }), part(Box(0.23, 0.06, 0.05), '#16202c', { p: [0, 0.02, -0.055] }), part(Cyl(0.06, 0.07, 0.12, 12), '#c98a5e', { p: [0, -0.18, 0.12] }), part(new THREE.TorusGeometry(0.1, 0.05, 8, 18), '#f2ead8', { p: [0, -0.2, 0.12], r: [1.4, 0, 0] }), part(Sph(0.24, 16, 12), '#4a5638', { p: [0, -0.46, 0.18], s: [0.95, 1.15, 0.62] }), ...[1, -1].flatMap(s => [log([s * 0.21, -0.32, 0.16], [s * 0.27, -0.6, 0.0], 0.065, '#4a5638'), log([s * 0.27, -0.6, 0.0], [s * 0.05, -0.48, -0.32], 0.05, '#4a5638'), part(Sph(0.055, 10, 8), '#23282d', { p: [s * 0.04, -0.47, -0.36] })])]), 2);
      const mk = (g, m, p) => { const q = new THREE.Mesh(g, m); q.frustumCulled = false; p.add(q); return q; }, vg = this.vg = new THREE.Group(); vg.visible = false; scene.add(vg);
      this.hd = mk(MAOS.punho(0), M.arma, vg); this.he = mk(this.hd.geometry, M.arma, vg); this.he.scale.set(-1, 1, 1); this.bd2 = mk(MAOS.braco(0), M.arma, vg); this.be2 = mk(MAOS.braco(1), M.arma, vg);
      this.manche = mk(merge([log([0, 0, 0], [0, 0.34, 0], 0.014, C), part(Cyl(0.024, 0.02, 0.13, 16), K, { p: [0, 0.37, 0] }), part(Sph(0.027, 14, 10), K, { p: [0, 0.44, 0] }), part(Cyl(0.008, 0.008, 0.01, 10), '#e2301c', { p: [0, 0.466, 0] }), part(Cyl(0.035, 0.06, 0.06, 16), K)]), M.obj, vg); this.manete = mk(merge([log([0, -0.3, 0.06], [0, 0, 0], 0.012, C), part(Cyl(0.022, 0.022, 0.12, 14), K)]), M.obj, vg);
      // guará de perto: corpo, pernas que você segura e asas em duas partes
      const R = '#ef3a22', R2 = '#d62a17', N = '#1d1216', pn = '#d98a86', gb = this.gbg = new THREE.Group(); gb.visible = false; scene.add(gb); const corpo = [part(Sph(0.2, 22, 16), R, { p: [0, 0, 0], s: [0.9, 0.85, 2.2] }), part(Sph(0.13, 18, 12), R, { p: [0, 0.03, -0.38], s: [0.8, 0.8, 1.4] }), log([0, 0.05, -0.45], [0, 0.16, -0.78], 0.06, R), part(Sph(0.085, 16, 12), R, { p: [0, 0.18, -0.84], s: [0.85, 0.9, 1.15] }), part(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V3(0, 0.18, -0.9), V3(0, 0.17, -1.14), V3(0, 0.0, -1.3)), 14, 0.02, 9), '#3a2024')];
      for (const s of [1, -1]) corpo.push(part(Sph(0.013, 8, 6), '#111', { p: [s * 0.07, 0.2, -0.87] }), log([s * 0.06, -0.08, 0.2], [s * 0.1, -0.34, 0.42], 0.026, R2), log([s * 0.1, -0.34, 0.42], [s * 0.16, -0.95, 0.52], 0.015, pn), part(Sph(0.024, 10, 8), pn, { p: [s * 0.1, -0.34, 0.42] }), ...[-0.4, 0, 0.4].map(a => log([s * 0.16, -0.95, 0.52], [s * 0.16 + Math.sin(a) * 0.1, -1.03, 0.52 - Math.cos(a) * 0.05], 0.009, pn)));
      for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.13; corpo.push(part(tri([[Math.sin(a) * 0.1, 0.02, 0.34], [Math.sin(a) * 0.42 - 0.045, 0.0, 0.8], [Math.sin(a) * 0.42 + 0.045, 0.0, 0.8]]), i % 2 ? R : R2)); } mk(merge(corpo), M.obj, gb);
      const pena = (x0, z0, x1, z1, w, y, c) => { const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz), a = -dz / l * w, b = dx / l * w; return part(tri([[x0 - a * 0.5, y, z0 - b * 0.5], [x0 + a * 0.5, y, z0 + b * 0.5], [x1 + a * 0.55, y - 0.012, z1 + b * 0.55], [x0 - a * 0.5, y, z0 - b * 0.5], [x1 + a * 0.55, y - 0.012, z1 + b * 0.55], [x1 - a * 0.4, y - 0.012, z1 - b * 0.4]]), c); };
      const dentro = s => { const p = [log([0, 0, -0.1], [s * 0.85, 0.02, -0.2], 0.042, R)]; for (let i = 0; i < 9; i++) p.push(pena(s * i * 0.1, -0.12, s * (i * 0.1 + 0.05), 0.44, 0.13, -0.005 - i % 2 * 0.006, i % 2 ? R : R2)); for (let i = 0; i < 8; i++) p.push(pena(s * i * 0.11, -0.16, s * (i * 0.11 + 0.03), 0.14, 0.14, 0.02, '#ff5a3c')); return merge(p); };
      const fora = s => { const p = [log([0, 0.02, -0.1], [s * 0.6, 0, 0.0], 0.03, R)]; for (let i = 0; i < 9; i++) { const a = i / 8; p.push(pena(s * (0.02 + a * 0.55), -0.08 + a * 0.08, s * (0.08 + a * 1.0), 0.42 - a * 0.28, 0.12, -0.006 * (i % 2), a > 0.55 ? N : i % 2 ? R : R2)); } for (let i = 0; i < 5; i++) p.push(pena(s * i * 0.11, -0.13, s * (i * 0.13 + 0.05), 0.12, 0.13, 0.02, '#ff5a3c')); return merge(p); };
      this.asas = [1, -1].map(s => { const a = new THREE.Group(), b = new THREE.Group(); a.position.set(s * 0.13, 0.07, -0.12); b.position.set(s * 0.85, 0.02, -0.1); gb.add(a); a.add(b); mk(dentro(s), M.obj, a); mk(fora(s), M.obj, b); return { a, b, s }; });
      // faixa de fôlego, grau e torreta; seção de munição na oficina
      const st = document.createElement('style'); st.textContent = `#zvol{position:absolute;left:50%;bottom:266px;transform:translateX(-50%);padding:7px 16px 9px;border-radius:12px;background:rgba(16,28,46,.72);color:#fff;font-weight:800;font-size:17px;text-align:center;min-width:210px;max-width:92vw}#zvol[hidden]{display:none}#zhud.noar :is(#zslots,#zgbox,#zammo,#zscope,#zbb,#zbp,#zbg){display:none!important}#zhud.noar:not(.tor) :is(#zcross,#zmark){display:none!important}#zvol s{display:block;position:relative;height:9px;margin-top:6px;border-radius:9px;background:rgba(255,255,255,.2);text-decoration:none;overflow:hidden}#zvol s b{position:absolute;inset:0 auto 0 0;background:#ffb03a;border-radius:9px}#zvol s u{position:absolute;top:0;bottom:0;left:57%;width:25%;background:rgba(95,220,120,.55)}#zvol[data-k=grau] s{overflow:visible}#zvol[data-k=grau] s b{width:6px;top:-4px;bottom:-4px;right:auto;left:0;background:#fff}@media(min-width:861px) and (min-height:561px){#zhud.noar #zaer{bottom:22px}#zhud.noar #zvol{bottom:66px}#zhud.noar #ztip{bottom:112px}}#zfab{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(170px,100%),1fr));gap:10px}#zfab button{display:grid;grid-template-columns:52px 1fr;gap:0 10px;align-items:center;text-align:left;padding:10px 14px;font-size:15px}#zfab[hidden]{display:none}#zfab img{width:52px;grid-row:span 3}#zfab em{font-style:normal;font-weight:700}#zfab button:disabled{opacity:.55}#zshop.fab>div>*:not(.fz){display:none!important}@media(max-width:860px),(max-height:560px){#zvol{bottom:38px;font-size:14px;min-width:170px;padding:5px 12px 7px}}@media(max-width:560px){#zvol{bottom:146px;left:36%}}`; document.head.append(st);
      const e = document.createElement('div'); e.id = 'zvol'; e.hidden = true; e.innerHTML = '<span></span><s><u></u><b></b></s>'; $('zhud').append(e); const h = document.createElement('h2'), f = document.createElement('div'), tl = $('zloja').previousElementSibling; h.textContent = 'Fabricar munição'; h.style.fontSize = '20px'; h.className = 'fz'; f.id = 'zfab'; f.className = 'fz'; tl.before(h, f); const cx = $('zshopx').parentElement; cx.classList.add('fz'); cx.parentElement.firstElementChild.classList.add('fz');
      
    },
    xreset() {
      const W = this.load; this.surf = 0; this.sac = this.sacT = this.ocup = 0; this.dirG = null; this.vdA = 0; xreset.call(this); const p = this.p; if (this.demo || !p.am) return; if (save.car && save.car.gun && !(W && W.p.am && W.p.am.torre !== undefined)) p.am.torre = 120;
    },

    // ---------- dirigindo ou voando só cabe a pistola, numa mão ----------
    ocupa(v) {
      const p = this.p; this.ocup = v ? 1 : 0; this.sac = this.sacT = 0;
      if (v) { this.dirG = this.guns[p.w]; if (noAr()) { p.relT = 0; return; } if (cabe(this.dirG.g)) return; let i = -1; for (const s of this.slots) if (s && s.g && cabe(s.g)) { const n = this.guns.indexOf(s); if (i < 0 || this.guns[i].a <= 0 && s.a > 0) i = n; } if (i >= 0) equip.call(this, i); else if (this.car && !this.semP) { this.semP = 1; toast('Sem pistola não dá para atirar dirigindo', 0, 'bad'); } }
      else { const i = this.guns.indexOf(this.dirG); this.dirG = null; if (i >= 0 && i !== p.w) equip.call(this, i); }
    },
    equip(i) { const q = this.guns[i]; if (this.ocup && (this.car || this.fly) && q && !cabe(q.g)) { if (!noAr() && this.t > (this.avP || 0)) { this.avP = this.t + 2; toast(this.car ? 'Dirigindo, só dá para usar a pistola' : 'Voando, só dá para usar a pistola', 0, 'bad'); } return; } return equip.call(this, i); },
    turnSlot(d) { if (this.ocup && (this.car || this.fly)) { const L = this.slots.filter(s => s && s.g && cabe(s.g)), i = L.indexOf(this.guns[this.p.w]), q = L.length && L[(i + d + L.length) % L.length]; if (q && q !== this.guns[this.p.w]) this.equip(this.guns.indexOf(q)); return; } return turnSlot.call(this, d); },
    shoot() {
      if (this.ocup && !this.demo && (this.car || this.fly)) { const p = this.p; if (!cabe(this.G)) { p.cd = 0.3; return; } this.sacT = 1.5; if (this.sac < 0.95) { p.cd = 0.02; if (!this.fire && !this.touch) this.clk = 0.2; return; } } return shoot.call(this);
    },
    step(dt) { const v = !this.demo && noAr(), f = this.fire, k = this.clk; if (v) { this.fire = this.aim = false; this.clk = 0; } step.call(this, dt); if (v && tor() && mode === 'zplay') { this.fire = f; this.clk = Math.max(k - dt, 0); this.torreta(dt, f || k > 0); } if (v) this.p.ads = 0; else if (this.ocup) this.p.ads = Math.min(this.p.ads, 0.35); },
    // munição da torreta não acaba, mas o cano esquenta
    torreta(dt, f) {
      this.tcd = (this.tcd || 0) - dt; this.tq = Math.max((this.tq || 0) - dt * (f && !this.tqx ? 0.05 : 0.45), 0); if (this.tqx && this.tq < 0.15) this.tqx = 0; const p = this.p; if (!this.camC || this.tqx || this.tcd > 0) return;
      if (!f && this.touch && save.auto !== 0) { const d = cam.getWorldDirection(new THREE.Vector3()), o = cam.position; this.longe = 1; const r = this.ray(o.x + d.x, o.y + d.y, o.z + d.z, d.x, d.y, d.z, 0.5); this.longe = 0; f = r.hits.length > 0; } if (!f) return;
      this.tcd = 0.085; this.tq += 0.032; if (this.tq >= 1) { this.tqx = 1; toast('O cano esquentou: espere esfriar', 0, 'bad'); } const m = this.tqm || V3(p.x, p.y, p.z), n = this.tr.length, e = this.bullet(TOR(), 0); for (let i = n; i < this.tr.length; i++) { const t = this.tr[i], b = t.a.clone().add(t.d); t.a = m.clone(); t.d = b.sub(m); }
      const d = cam.getWorldDirection(new THREE.Vector3()); puff(m.x, m.y, m.z, d.x * 4, d.y * 4, d.z * 4, 0.3, 0.06, 5, 0, 1); if (e) { this.mark = e; Snd.play(e > 1 ? 'headshot' : 'hit'); } shake = Math.max(shake, 0.05); Snd.play('turret', 0); if (this.rd) this.rd.tiros++;
    },
    // câmera do atirador: por baixo do avião voando, por cima no chão
    camTor(dt) {
      const c = this.car, p = this.p, a = this.aeroDe(c), por = cam.aspect < 0.8, k = r => 1 - Math.exp(-r * dt); let C = this.camC; if (!C || C.c !== c || !C.tor) C = this.camC = { c, tor: 1, d: 0, h: 0 }; this.camA = null; p.pit = clamp(p.pit, -1.35, 0.45); C.h += (clamp(((c.alt || 0) - 1.5) / 4, 0, 1) - C.h) * k(4);
      if (a === 1) { p.pit = clamp(p.pit, -1, 1.3); const T = this.torP(c), q = Math.cos(p.pit), d = V3(-Math.sin(p.yaw) * q, Math.sin(p.pit), -Math.cos(p.yaw) * q), s = calm ? 0 : shake * 0.06; C.d = 1; cam.position.set(T.x - d.x * 1.5 + rnd(s), Math.max(T.y + 0.62 - d.y * 1.1 + rnd(s), this.g(T.x, T.z) + 0.6), T.z - d.z * 1.5); cam.rotation.set(p.pit, p.yaw, 0, 'YXZ'); cam.fov += ((por ? 82 : 72) - cam.fov) * k(8); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return; } const cp = Math.cos(p.pit), dx = -Math.sin(p.yaw) * cp, dy = Math.sin(p.pit), dz = -Math.cos(p.yaw) * cp, b = (1 - C.h) * 5, y = c.y + lerp(3.6, a === 2 ? -0.35 : -0.15, C.h), s = calm ? 0 : shake * 0.08; cam.position.set(c.x - dx * b + rnd(s), Math.max(y - dy * b * 0.4 + rnd(s), this.g(c.x, c.z) + 0.6), c.z - dz * b); cam.rotation.set(p.pit, p.yaw, 0, 'YXZ'); cam.fov += ((por ? 80 : 68) - cam.fov) * k(8); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    },
    // cano da torreta: x, y, z é onde ele gira
    cano(o, put, x, y, z, yaw, pit, s = 1) { Q0.setFromEuler(E0.set(pit, yaw, 0, 'YXZ')); A1.set(0, -2.62 * s, 0).applyQuaternion(Q0); o.position.set(x + A1.x, y + A1.y, z + A1.z); o.quaternion.copy(Q0); o.scale.setScalar(s); put(this.misc.cgun, 'cgun'); o.scale.setScalar(1); o.rotation.set(0, 0, 0, 'XYZ'); return V3(0, 0.05, -1.1 * s).applyQuaternion(Q0).add(A2.set(x, y, z)); },
    torP(c) { const q = this.noBanco(c, [0, 1.95 + 1.7, 2.3]); return V3(q[0], q[1], q[2]); },
    reload() { if (this.demo || !noAr()) return reload.call(this); },
    swing() { if (this.demo || !noAr()) return swing.call(this); },
    dropHeld() { if (!noAr()) return dropHeld.call(this); },

    // ---------- prancha: em cima dela você continua armado ----------
    onBoard() {
      const era = this.guns[this.p.w]; onBoard.call(this); if (!this.G.board) return; const arma = era && AMT[era.g.id] ? era : this.slots.find(s => s && s.g && AMT[s.g.id]); if (!arma) return; this.surf = 1; this.equip(this.guns.indexOf(arma)); if (!save.dsurf) { save.dsurf = 1; store(); toast('Na prancha também dá para atirar', 0, 'good'); }
    },
    offBoard() { if (!this.surf) return offBoard.call(this); const p = this.p, i = this.guns.findIndex(q => q.g.board); this.foot = this.guns[p.w]; this.surf = 0; this.foot.a = p.ammo; p.w = i; offBoard.call(this); },

    // ---------- tiro: a bala vai para onde a mira aponta ----------
    ray(...a) {
      const r = ray.apply(this, a); if (!this.longe || r.end < 139.5) return r; const [x, y, z, dx, dy, dz, f] = a, D = 138, k = ray.call(this, x + dx * D, y + dy * D, z + dz * D, dx, dy, dz, f), tem = new Set(r.hits.map(h => h.q)), m = { ob: k.ob, end: k.end + D, hits: [...r.hits, ...k.hits.filter(h => !tem.has(h.q)).map(h => Object.assign({}, h, { t: h.t + D }))] }; this.lr = { a, r: m }; return m;
    },
    bullet(G, i) {
      const p = this.p, y0 = p.yaw, t0 = p.pit; this.longe = 1; if ((this.deFora() || tor()) && this.camC) { const d = cam.getWorldDirection(new THREE.Vector3()), o = cam.position.clone().addScaledVector(d, this.camC.d + 0.8), r = this.ray(o.x, o.y, o.z, d.x, d.y, d.z), t = Math.max(r.hits[0] ? r.hits[0].t : r.end, 3); o.addScaledVector(d, t); const x = o.x - p.x, y = o.y - p.y - this.eh, z = o.z - p.z; p.yaw = Math.atan2(-x, -z); p.pit = Math.atan2(y, Math.hypot(x, z)) - p.rec; }
      try { return bullet.call(this, G, i); } finally { this.longe = 0; p.yaw = y0; p.pit = t0; }
    },
    // a luneta mede a distância até 120 m e corrige a queda; dali para a frente a bala cai de verdade
    slug(G) {
      const p = this.p, V = 300, v = Math.hypot(p.vx, p.vz), sp = p.ads > 0.6 ? 0 : (0.0035 + Math.min(v * 0.0011, 0.012)) * (1 - p.duck * 0.6), yaw = p.yaw + rnd(sp * 2), pit = p.pit + p.rec + rnd(sp * 2), c = Math.cos(pit), dx = -Math.sin(yaw) * c, dy = Math.sin(pit), dz = -Math.cos(yaw) * c, r = this.ray(p.x, p.y + this.eh, p.z, dx, dy, dz), d = Math.min(r.hits[0] ? r.hits[0].t : r.end, 120); if (this.slugs.length > 11) this.slugs.shift();
      this.slugs.push({ x: p.x, y: p.y + this.eh, z: p.z, vx: dx * V, vy: dy * V + 5 * d / V + 0.08, vz: dz * V, n: p.pierce + 1 + (G.pierce || 0), dmg: p.dmg * G.dmg, l: 3, hit: new Set(), tr: [] }); return 0;
    },

    // ---------- direção: motor em níveis, banco preso no carro e o grau ----------
    ride() { const a = this.car; ride.call(this); const c = this.car; if (c && c !== a) { c.gra = c.grv = 0; this.grt = 0; } },
    drive(dt, mx, mz) {
      const c = this.car, p = this.p, M = this.tipoCarro(c), a = this.aeroDe(c), nv = (save.car && save.car.vel) || 0; if (nv && mz && !(c.alt > 0)) c.v += mz * nv * 0.07 * (save.car.turbo ? 25 : 17) * (M.ac || 1) * dt; const g0 = c.gra || 0; drive.call(this, dt, g0 > 0.15 ? mx * 0.55 : mx, mz); if (this.car !== c || a === 2 || c.alt > 0) return;
      if (M.moto && this.grau(c, dt, mz)) return; const [sl, rl] = ladeira(c), gr = c.gra || 0, [ey, ez] = empina(sl, sl + gr), L = olho(c, M, a), s = Math.sin(c.yaw), k = Math.cos(c.yaw), rz = rl + (M.moto ? deita(c) : 0); A0.set(...L).applyQuaternion(Q0.setFromEuler(E0.set(sl + gr, c.yaw, rz, 'YXZ'))); p.x = c.x + s * ez + A0.x; p.z = c.z + k * ez + A0.z; p.y = c.y - 0.02 + ey + A0.y - 1.68; this.incl = lerp(this.incl || 0, rz * (calm ? 0.2 : 0.6), 1 - Math.exp(-10 * dt)); if (gr !== g0) p.pit = clamp(p.pit + (gr - g0) * 0.55, -1.35, 1.35);
    },
    // segura para levantar a frente e dá toques para equilibrar; passou do ponto, cai para trás
    grau(c, dt, mz) {
      const p = this.p, h = this.keys.KeyC && c.v > 4; let a = c.gra || 0, w = c.grv || 0; if (a <= 0 && !h) { c.gra = c.grv = 0; this.grcT = (this.grcT || 0) - dt; if (this.grcT <= 0) this.grc = 0; return 0; }
      w += ((h ? 4.6 : 0) + (a - MOTO_EQ) * 2.6 + (mz < 0 ? -5 : 0) - (c.v < 4 ? 5 : 0) - w * 2.2) * dt; a += w * dt;
      if (a >= MOTO_CAI) { c.gra = c.grv = 0; c.v *= 0.15; this.grt = 0; this.grc = 0; shake = 1; Snd.play('land'); Snd.play('bump' in Snd ? 'bump' : 'chop'); this.ride(); p.vy = 5; p.air = true; p.vx = -Math.sin(c.yaw) * 5; p.vz = -Math.cos(c.yaw) * 5; toast('Passou do ponto e caiu da moto', 0, 'bad'); this.bite(18, c.x, c.z); for (let i = 0; i < 16; i++) puff(c.x + rnd(2), c.y + 0.4, c.z + rnd(2), rnd(7), 1 + Math.random() * 3, rnd(7), 0.7, 0.9); return 1; }
      if (a > 0.3) { this.grt = (this.grt || 0) + dt; if (Math.random() < 0.5) puff(c.x + Math.sin(c.yaw) * 0.9, c.y + 0.1, c.z + Math.cos(c.yaw) * 0.9, rnd(1.5) + Math.sin(c.yaw) * 3, 0.8 + Math.random(), rnd(1.5) + Math.cos(c.yaw) * 3, 0.4, 0.7, 0, 3, 0.45); }
      if (a <= 0) { const t = this.grt || 0; if (w < -1.6) shake = Math.max(shake, 0.25); Snd.play('land'); a = w = 0; if (t > 0.8) { const n = this.grc = Math.min((this.grc || 0) + 1, 5), v = Math.round(t * 120 * (1 + Math.floor(t / 3)) * n); this.grcT = 4; this.score += v; toast('Grau de ' + t.toFixed(1).replace('.', ',') + ' s' + (n > 1 ? ', combo ×' + n : ''), v, 'big'); if (this.gxp) this.gxp(Math.min(v / 30, 60)); if (t > (save.grau || 0)) { if (save.grau) toast('Seu recorde de grau', 0, 'good'); save.grau = Math.round(t * 10) / 10; store(); } } this.grt = 0; }
      c.gra = a; c.grv = w; return 0;
    },
    near() { const n = near.call(this), c = this.car; if (n && n.k === 'car' && c && this.tipoCarro(c).moto) return { ...n, t: this.touch ? 'Segure Grau para empinar e solte para equilibrar' : `${kn('KeyC')} empina: segure, solte e equilibre. ${kn('KeyE')} sai` }; return n; },

    // ---------- torreta gasta bala ----------
    sentry(x, y, z, r, d) {
      const c = this.car, p = this.p; if (!c || x !== c.x || z !== c.z) return sentry.call(this, x, y, z, r, d); if (this.tipoCarro(c).moto) return null; if (!(p.am.torre > 0)) { if (!this.semT) { this.semT = 1; toast('Torreta sem munição', 0, 'bad'); toast('Fabrique com ' + (this.touch ? 'Itens' : kn('Comma')), 0, ''); } return null; }
      const q = sentry.call(this, x, y, z, r, d); if (q) { this.semT = 0; p.am.torre--; c.tg = Math.atan2(c.x - q.x, c.z - q.z) - c.yaw; } return q;
    },
    openChest(o) { const n = this.opened; openChest.call(this, o); if (this.opened !== n && save.car && save.car.gun && Math.random() < 0.3) { const p = this.p; this.spill(this.pack('torre', 1), p.x, p.y + 1.3, p.z); } },
    rgun(k) { const tem = this.slots.some(s => s && s.g && s.g.id === 'thompson'); return Math.random() < (tem ? 0.02 : 0.12) ? 'thompson' : rgun.call(this, k); },

    // ---------- fabricar munição: só com o Tião, na base ----------
    fabrica() { if (mode !== 'zplay' || this.demo) return; if (this.build) this.toggle(false); this.fabO = 1; $('zshop').classList.add('fab'); $('zshop').querySelector('h2').textContent = 'Fabricar munição'; this.shop(true); },
    shop(v) { shop.call(this, v); if (!v && this.fabO) { this.fabO = 0; $('zshop').classList.remove('fab'); $('zshop').querySelector('h2').textContent = 'Oficina'; } },
    parts() {
      parts.call(this); const p = this.p, C = save.car, n = C.vel || 0, N = NVEL[n], b = document.createElement('button'); b.id = 'part-vel'; b.dataset.v = 1; if (N) b.disabled = p.wood < N[0] || p.metal < N[1]; else b.className = 'use'; b.innerHTML = `<strong>Motor nível ${n}</strong><span>${N ? `Sobe para o nível ${n + 1}: todo carro corre 7% mais` : 'No máximo: todo carro corre 35% mais'}</span><em>${N ? `${N[0]} madeira, ${N[1]} sucata` : 'Completo'}</em>`; $('zparts').append(b);
      const k = 0.6; $('zfab').hidden = $('zfab').previousElementSibling.hidden = !this.fabO; $('zfab').innerHTML = FABR.map(([t, m, w], i) => { const A = AMMO[t], q = Math.max(Math.round(A[2] * k), 1), h = p.am[t] || 0; return `<button data-f="${i}" ${p.metal < m || p.wood < w || h >= A[1] ? 'disabled' : ''}><img alt="" src="${ICON['a_' + t]}"><strong>${A[0]} +${q}</strong><span>${h >= A[1] ? 'Cheio' : `Você tem ${h} de ${A[1]}`}</span><em>${m} sucata${w ? `, ${w} madeira` : ''}</em></button>`; }).join(''); $('zfab').previousElementSibling.textContent = 'O Tião troca sucata e madeira por balas';
    },
    fabriq(i) { const F = FABR[i], p = this.p; if (!F || !this.fabO || p.metal < F[1] || p.wood < F[2]) return; const A = AMMO[F[0]], h = p.am[F[0]] || 0; if (h >= A[1]) return; p.metal -= F[1]; p.wood -= F[2]; p.am[F[0]] = Math.min(h + Math.max(Math.round(A[2] * 0.6), 1), A[1]); if (F[0] === 'torre') this.semT = 0; Snd.play('bomba'); this.parts(); },
    fit(i) { const t = save.car[PARTS[i][0]]; fit.call(this, i); if (PARTS[i][0] === 'gun' && !t && save.car.gun) { this.p.am.torre = Math.max(this.p.am.torre || 0, 120); toast('Torreta com 120 tiros', 0, 'good'); this.parts(); } },
    motor() { const C = save.car, N = NVEL[C.vel || 0], p = this.p; if (!N || p.wood < N[0] || p.metal < N[1]) return; p.wood -= N[0]; p.metal -= N[1]; C.vel = (C.vel || 0) + 1; store(); Snd.play('build'); this.ev('pimp'); this.parts(); },

    // ---------- voo no guará: bate asa, deita na curva e cansa ----------
    flystep(dt, mx, mz) {
      const p = this.p, y0 = this.vyaw === undefined ? p.yaw : this.vyaw, gira = clamp(Math.atan2(Math.sin(p.yaw - y0), Math.cos(p.yaw - y0)) / Math.max(dt, 0.001), -3, 3); this.vyaw = p.yaw; this.vdA = lerp(this.vdA, clamp(gira * 0.3 - mx * 0.34, -0.75, 0.75), 1 - Math.exp(-3.4 * dt));
      const era = this.flyT, sobe = clamp(p.vy / 8, -1, 1), forca = this.flyT <= 0 ? 1 : clamp(0.42 + sobe * 0.6 + (this.keys.Space ? 0.4 : 0) + (mz > 0 ? 0.25 : 0), 0.1, 1); this.voB = lerp(this.voB, forca, 1 - Math.exp(-3 * dt)); const b0 = this.bat; this.bat += dt * (4.6 + this.voB * 4.6); if (Math.floor(b0 / 6.2832) !== Math.floor(this.bat / 6.2832) && this.voB > 0.3) Snd.play('batida');
      flystep.call(this, dt, mx, mz); if (!this.fly) return; save.voo = (save.voo || 0) + dt; const nv = Math.floor(Math.min(save.voo / 45, 9)); if (nv > (save.vooN || 0)) { save.vooN = nv; store(); this.flyT += 3; toast('Guará mais resistente: voa ' + fundo() + ' s', 0, 'big'); } if (era > 0 && this.flyT <= 0) toast('O guará cansou e vai descer', 0, 'bad');
      if (!calm && Math.random() < 0.55) { const s = Math.sin(p.yaw), c = Math.cos(p.yaw), l = rnd(9), u = rnd(5); puff(p.x - s * 11 + c * l, p.y + 1.6 + u, p.z - c * 11 - s * l, p.vx * 0.15, p.vy * 0.15, p.vz * 0.15, 0.045, 0.5, 3, 0, 0.35); }
    },
    xstep(dt) {
      xstep.call(this, dt); if (this.demo) return; const p = this.p, oc = !!(this.car || this.fly) && !naAsa(); if (oc !== !!this.ocup) this.ocupa(oc); if (this.fly && this.fly !== this.flyA) { this.flyT = fundo(); this.vyaw = undefined; this.vdA = 0; this.voB = 1; } this.flyA = this.fly;
      if (oc) { this.sacT -= dt; if (this.aim && curta(this.G)) this.sacT = Math.max(this.sacT, 0.5); const on = this.sacT > 0 && p.relT <= 0 && cabe(this.G); this.sac = clamp(this.sac + (on ? dt / 0.24 : -dt / 0.3), 0, 1); }
      if (this.fly) { this.incl = this.vdA * (calm ? 0.2 : 0.55); this.eh += (calm ? 0.02 : 0.075) * (0.3 + this.voB) * -Math.sin(this.bat - 0.7); }
    },
    frame(dt) { frame.call(this, dt); const p = this.p, on = mode === 'zplay' && !this.demo && p, v = on ? Math.hypot(p.vx, p.vy, p.vz) : 0, c = this.car; Snd.vento(on && this.fly ? 0.05 + v * 0.006 : on && c && c.gra > 0.2 ? 0.08 : 0, 380 + v * 26); },

    // ---------- faixa na tela ----------
    hud() {
      hud.call(this); const ar = noAr(); if (this.ui.ar !== ar) { this.ui.ar = ar; $('zhud').classList.toggle('noar', ar); } const tr = tor(); if (this.ui.tor !== tr) { this.ui.tor = tr; $('zhud').classList.toggle('tor', tr); } const c = this.car, M = c && this.tipoCarro(c), p = this.p, e = $('zvol'); let k = '', t = '', w = 0; if (tr) { k = 'arma'; t = this.tqx ? 'Cano quente: espere' : this.touch ? 'Você é o atirador: mire nos zumbis' : 'Você é o atirador: segure o clique'; w = clamp(this.tq || 0, 0, 1); } else if (this.fly) { const T = fundo(); k = 'voo'; t = this.flyT > 0 ? 'Fôlego do guará: ' + Math.ceil(this.flyT) + ' s' : 'O guará cansou'; w = clamp(this.flyT / T, 0, 1); } else if (M && M.moto) { if (c.gra > 0.05) { k = 'grau'; t = c.gra > 1.12 ? 'Solta!' : 'Grau: ' + (this.grt || 0).toFixed(1).replace('.', ',') + ' s'; w = clamp(c.gra / MOTO_CAI, 0, 1); } else if (!save.grau) { k = 'dica'; t = this.touch ? 'Segure Grau e mantenha no verde' : `Segure ${kn('KeyC')} andando para dar grau`; } } else if (M && save.car.gun) { k = 'tor'; t = 'Torreta: ' + (p.am.torre || 0) + ' tiros'; }
      const on = !!k; if (e.hidden === on) e.hidden = !on; if (on) { if (this.ui.vk !== k) { this.ui.vk = k; e.dataset.k = k; e.children[1].hidden = k === 'tor' || k === 'dica'; e.children[1].style.display = k === 'tor' || k === 'dica' ? 'none' : ''; e.querySelector('u').style.display = k === 'grau' ? '' : 'none'; } if (this.ui.vt !== t) e.firstElementChild.textContent = this.ui.vt = t; const b = e.querySelector('s b'), l = Math.round(w * 100) + '%'; if (this.ui.vw !== k + l) { this.ui.vw = k + l; b.style[k === 'grau' ? 'left' : 'width'] = l; b.style[k === 'grau' ? 'width' : 'left'] = ''; } }
      if (M && M.moto) this.set('zbc', 'Grau'); if (ar && c.m === 8) this.set('zbc', 'Descer'); if (ar && c.m === 7) this.set('zbc', 'Giro'); this.set('zbj', ar ? 'Subir' : 'Pular');
    },

    // ---------- desenho ----------
    carro(c, o, put) {
      const M = this.tipoCarro(c), a = this.aeroDe(c), eu = c === this.car && !this.demo; if (M.moto && c.gra > 0) { const x = o.rotation.x, [ey, ez] = empina(x, x + c.gra); o.position.x += Math.sin(c.yaw) * ez; o.position.z += Math.cos(c.yaw) * ez; o.position.y += ey; o.rotation.x = x + c.gra; }
      carro.call(this, c, o, put); A0.copy(o.position); Q0.copy(o.quaternion); const poe = (x, y, z, q, k) => { o.position.set(x, y, z).applyQuaternion(Q0).add(A0); o.quaternion.copy(Q0).multiply(q); put(this.misc[k], k); }, vr = (c.dir || 0) * 1.25;
      if (M.moto) poe(0, 1.24, -0.42, Q1.setFromEuler(E0.set(0, (c.dir || 0) * 0.36, 0, 'XYZ')), 'guid'); else if (!a) { const v = roda(M); poe(v[0], v[1], v[2], Q1.setFromEuler(E0.set(-0.5, 0, 0, 'XYZ')).multiply(Q2.setFromEuler(E0.set(0, 0, vr, 'XYZ'))), 'vola'); }
      o.position.copy(A0); o.quaternion.copy(Q0); if (eu && !a) { if (this.deFora()) { this.motora(c, 'eu', this.carP != null ? this.carB + 1 : 0, o, put); o.position.copy(A0); o.quaternion.copy(Q0); } else if (this.carP == null) this.maosV(c, M, a, vr); } if (eu && a && !tor() && !naAsa()) { this.motora(c, 'eu', 0, o, put); o.position.copy(A0); o.quaternion.copy(Q0); }
    },
    // as duas mãos no volante, no guidão ou no manche; a esquerda sai quando pega a pistola
    maosV(c, M, a, vr) {
      const g = this.vg, p = this.p, L = olho(c, M, a), D = this.hd, S = this.he; g.visible = !(mode === 'zover' || mode === 'zdown'); g.position.copy(A0); g.quaternion.copy(Q0); this.manche.visible = this.manete.visible = !!a; const vib = Math.sin(this.t * 47) * 0.0014 * Math.min(Math.abs(c.v || 0) / 12, 1);
      if (M.moto) { const t = (c.dir || 0) * 0.36, s = Math.sin(t), k = Math.cos(t), P = (x, y, z) => [x * k + z * s, 1.24 + y, -0.42 - x * s + z * k]; D.position.set(...P(0.325, 0.028 + vib, 0.043)); D.rotation.set(-0.25, t - 0.2, 1.42, 'YXZ'); S.position.set(...P(-0.325, 0.028 + vib, 0.043)); S.rotation.set(-0.25, t + 0.2, -1.42, 'YXZ'); }
      else if (!a) { const v = roda(M), W = (H, th, m) => { A1.set(Math.cos(th) * 0.187, Math.sin(th) * 0.187, 0).applyQuaternion(Q1.setFromEuler(E0.set(-0.5, 0, 0, 'XYZ'))); H.position.set(v[0] + A1.x, v[1] + A1.y + vib, v[2] + A1.z); H.quaternion.copy(Q1).multiply(Q2.setFromEuler(E0.set(0, 0, m, 'XYZ'))); }; const x = clamp(vr, -1.15, 1.15); W(D, 0.28 + x, 0.28 + x); W(S, Math.PI - 0.28 + x, -0.28 + x); }
      else { const bx = a === 2 ? -0.45 : 0, by = a === 2 ? 1.17 : 1.13, bz = L[2] - 0.62, rx = clamp((c.pt || 0) * 0.5 + (this.keys.Space ? 0.14 : 0), -0.3, 0.3), rz = clamp((c.rl || 0) * 0.55, -0.35, 0.35); this.manche.position.set(bx, by, bz); this.manche.rotation.set(rx, 0, rz); A1.set(0.004, 0.375, 0).applyEuler(this.manche.rotation); D.position.set(bx + A1.x, by + A1.y + vib, bz + A1.z); D.rotation.set(rx - 0.1, 0, rz); const th = a === 2 ? clamp((c.vy || 0) * 0.02, -0.1, 0.12) : 0, ty = 1.46 + th, tz = L[2] - 0.55 - (a === 1 ? clamp(((c.v || 0) - 10) * 0.004, 0, 0.12) : 0); this.manete.position.set(bx - 0.34, ty, tz); S.position.set(bx - 0.34, ty, tz); S.rotation.set(-0.15, 0, 0); }
      const u = clamp(this.sac * 2.6, 0, 1), r = p.relT > 0 ? Math.sin(clamp((1 - p.relT / p.relD) * 1.1, 0, 1) * Math.PI) : 0; if (u > 0) S.position.lerp(A1.set(L[0] - 0.3, L[1] - 0.85, L[2] - 0.25), u); if (r > 0) D.position.lerp(A1.set(L[0] + 0.18, L[1] - 0.8, L[2] - 0.3), Math.min(r * 1.8, 1)); S.visible = u < 0.98; D.visible = true;
      this.liga(this.bd2, D, L[0] + 0.34, L[1] - 0.62, L[2] - 0.02); this.liga(this.be2, S, L[0] - 0.34, L[1] - 0.62, L[2] - 0.02); this.be2.visible = S.visible; g.updateMatrixWorld(true);
    },
    liga(B, H, x, y, z) { H.updateMatrix(); A1.set(0.02, -0.024, 0.078).applyMatrix4(H.matrix); A2.set(x, y, z).sub(A1); const l = A2.length() || 1; B.position.copy(A1); B.quaternion.setFromUnitVectors(ZF, A2.divideScalar(l)); B.scale.set(1, 1, Math.max(l / 0.62, 1)); B.visible = true; },
    // ---------- avião e helicóptero em terceira pessoa ----------
    livreAte(T, d, L) {
      const w = { x: 0, y: 0, z: 0 }, hs = this.hs; this.hs = []; let r = L; for (let l = 1.5; l <= L; l += 0.5) {
        const x = T.x + d.x * l, y = T.y + d.y * l, z = T.z + d.z * l; let b = y < this.g(x, z) + 0.5; if (!b) for (const o of this.obs) if (!WOODY[o.e.t] && o.r > 1 && y < o.y + o.h + 0.5 && Math.hypot(x - o.x, z - o.z) < o.r + 0.4) { b = 1; break; } if (!b && this.bx.length) { w.x = x; w.y = y; w.z = z; b = this.hwalls(w, 0.5); } if (b) { r = Math.max(l - 0.7, 3.2); break; }
      } this.hs = hs; return r;
    },
    camAr(dt) {
      const c = this.car, p = this.p, a = noAr() && this.aeroDe(c), por = cam.aspect < 0.8, k = r => 1 - Math.exp(-r * dt), dif = (x, y) => Math.atan2(Math.sin(x - y), Math.cos(x - y)); let C = this.camA; if (!C || C.c !== c) C = this.camA = { c, y: c.yaw, p: -0.05, r: 0, d: 7.5 };
      C.y += dif(c.yaw + dif(p.yaw, c.yaw) * 0.45, C.y) * k(5); C.p += ((a === 1 ? (c.man === 'l' ? 0 : c.pt || 0) * 0.6 + p.pit * 0.3 : p.pit * 0.75) - 0.16 - C.p) * k(4.5); C.r += ((a === 1 ? c.rb || 0 : c.rl || 0) * (calm ? 0.08 : 0.38) - C.r) * k(5);
      const cp = Math.cos(C.p), T = A0.set(c.x, c.y + (a === 1 ? 2.1 : 2.3) - (por ? 2.4 : 0), c.z), d = A1.set(Math.sin(C.y) * cp, -Math.sin(C.p), Math.cos(C.y) * cp), L = (a === 1 ? 11 : 12) + (por ? 5 : 0) + clamp(Math.abs(c.v || 0) - 12, 0, 40) * 0.05, l = this.livreAte(T, d, L); C.d = l < C.d ? lerp(C.d, l, k(18)) : lerp(C.d, l, k(2.6)); const s = calm ? 0 : shake * 0.12;
      cam.position.copy(T).addScaledVector(d, C.d); cam.position.y = Math.max(cam.position.y, this.g(cam.position.x, cam.position.z) + 0.7) + rnd(s); cam.position.x += rnd(s); cam.rotation.set(C.p, C.y, C.r, 'YXZ'); cam.fov = (por ? 74 : 62) + (calm ? 0 : clamp((c.v || 0) - 25, 0, 27) * 0.25); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    },
    // ---------- carro e moto vistos de fora: a câmera gira com o mouse e a mira continua valendo ----------
    deFora() { return !!this.car && !this.demo && !this.filme && !noAr() && !naAsa() && save.fora !== 0 && mode !== 'zover' && mode !== 'zdown'; },
    camCar(dt) {
      const c = this.car, p = this.p, M = this.tipoCarro(c), por = cam.aspect < 0.8, k = r => 1 - Math.exp(-r * dt), dif = (x, y) => Math.atan2(Math.sin(x - y), Math.cos(x - y)); let C = this.camC; if (!C || C.c !== c) C = this.camC = { c, y: p.yaw, p: p.pit, d: 4 };
      C.y += dif(p.yaw, C.y) * k(16); C.p += (clamp(p.pit, -1.1, 0.7) - 0.1 - C.p) * k(18); const cp = Math.cos(C.p), T = A0.set(c.x, c.y + (M.moto ? 1.9 : 2.35) - (por ? 0.9 : 0), c.z), d = A1.set(Math.sin(C.y) * cp, -Math.sin(C.p), Math.cos(C.y) * cp), L = (M.moto ? 4.6 : 5.4 + Math.max(1, ...(Array.isArray(M.r) ? M.r : []).map(q => Math.abs(q[1]) || 0)) * 0.9) + (por ? 2.5 : 0) + Math.min(Math.abs(c.v || 0) * 0.045, 1.6), l = this.livreAte(T, d, L); C.d = lerp(C.d, l, k(l < C.d ? 18 : 3));
      const s = calm ? 0 : shake * 0.1; cam.position.copy(T).addScaledVector(d, C.d); cam.position.y = Math.max(cam.position.y, this.g(cam.position.x, cam.position.z) + 0.6) + rnd(s); cam.position.x += rnd(s); cam.rotation.set(C.p + p.rec * 0.5, C.y, 0, 'YXZ'); const fv = (por ? 74 : 64) + (calm ? 0 : clamp(Math.abs(c.v || 0) * 0.3, 0, 9)) - p.ads * 20; cam.fov += (fv - cam.fov) * k(8); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    },
    guaraV() {
      const p = this.p, G = this.gbg, g = this.vg, w = this.bat, f = 0.25 + this.voB * 0.6, cansa = this.flyT <= 0 ? 0.15 : 0; G.visible = g.visible = !(mode === 'zover' || mode === 'zdown'); this.manche.visible = this.manete.visible = false; Q0.setFromEuler(E0.set(clamp(p.pit, -0.9, 0.6) * 0.6, p.yaw, this.vdA * 0.9, 'YXZ')); g.position.copy(cam.position); g.quaternion.copy(Q0); const up = Math.sin(w - 0.7) * 0.045 * f;
      const D = this.hd, S = this.he, u = clamp(this.sac * 2.6, 0, 1), Y = 0.17 + up; D.position.set(0.125, Y, -0.64); D.rotation.set(0.18, 0, -0.1); S.position.set(-0.125, Y, -0.64); S.rotation.set(0.18, 0, 0.1); if (u > 0) S.position.lerp(A1.set(-0.3, -0.7, -0.3), u); S.visible = u < 0.98; D.visible = true; this.liga(this.bd2, D, 0.4, -0.55, -0.08); this.liga(this.be2, S, -0.4, -0.55, -0.08); this.be2.visible = S.visible; g.updateMatrixWorld(true);
      A1.set(0, 0.92 + up, -1.1).applyQuaternion(Q0); G.position.copy(cam.position).add(A1); G.quaternion.copy(Q0).multiply(Q1.setFromEuler(E0.set(clamp(p.vy * 0.025, -0.25, 0.3) - cansa, 0, Math.sin(this.t * 1.3) * 0.03, 'XYZ'))); for (const { a, b, s } of this.asas) { const t = Math.sin(w) * f + 0.1, q = Math.sin(w - 0.95) * f * 0.95 - 0.08; a.rotation.set(Math.cos(w) * 0.16 * f, 0, s * t * 0.95); b.rotation.set(Math.cos(w - 0.95) * 0.2 * f, 0, s * q); } G.updateMatrixWorld(true);
    },
    xdraw(o, put, F) {
      const p = this.p, morto = mode === 'zover' || mode === 'zdown', oc = this.ocup && (this.car || this.fly) && !this.demo; this.vg.visible = this.gbg.visible = false; if (!this.demo && !morto && !this.filme && noAr()) { if (tor()) { this.camTor(this.ddt || 0.016); const d = cam.getWorldDirection(new THREE.Vector3()), q = cam.position; if (this.aeroDe(this.car) === 1) { const T = this.torP(this.car); this.car.gunT = this.t; this.tqm = this.cano(o, put, T.x, T.y, T.z, p.yaw, p.pit, 0.8); } else this.tqm = this.cano(o, put, q.x + d.x * 0.95, q.y + d.y * 0.95 - 0.36, q.z + d.z * 0.95, p.yaw, p.pit, 0.34); } else this.camAr(this.ddt || 0.016); this.gun.visible = false; } else this.camA = null; if (tor() && !morto) ; else if (!morto && this.deFora()) { this.camCar(this.ddt || 0.016); this.gun.visible = false; } else this.camC = null; if (this.surf && !this.car && !this.demo) this.gun.visible = !morto && !((this.G.zoom || this.G.lens) && p.ads > 0.72);
      const n = F.length; xdraw.call(this, o, put, F); if (this.G.zoom) $('zscope').style.setProperty('--k', 0.5556 / (2 * Math.tan(cam.fov * 0.00872665)) + 'vh');
      if (this.fly && !this.demo) { for (let i = F.length - 1; i >= n; i--) if (F[i].rx !== undefined && Math.hypot(F[i].x - p.x, F[i].z - p.z) < 2) { F.splice(i, 1); break; } this.guaraV(); }
      if (!oc) return; if (noAr() || this.deFora()) { this.gun.visible = this.fa.visible = false; return; } const g = this.gun, k = this.sac, id = this.G.id, H = MODO[id]; this.fa.visible = false; g.visible = k > 0.02 && !morto && curta(this.G) && !!this.mk; if (!g.visible) return;
      // pistola na mão esquerda: sobe do colo, dá a volta para fora e aponta para a mira
      const m = this.mk, u = k * k * (3 - 2 * k), v = clamp((k - 0.35) / 0.65, 0, 1), lx = Math.min(0.46, 0.62 * Math.tan(cam.fov * 0.00872665) * cam.aspect * 0.62), arco = Math.sin(u * Math.PI), wb = Math.sin(this.t * 9) * 0.002 * Math.min(Math.hypot(p.vx, p.vz), 3), x = -lerp(0.24, lx, u) - arco * 0.16, y = lerp(-0.72, -0.155, u) + m.y.x * 0.4 + wb, z = lerp(-0.34, -0.66, u) + m.z.x; g.position.set(x, y, z); g.quaternion.setFromEuler(E0.set(lerp(1.0, 0, v) + m.rx.x * 1.25, -Math.atan2(lx, 26) * v + lerp(-0.9, 0, v) + m.ry.x, 0.1 + lerp(0.7, 0, v) + m.rz.x, 'YXZ')); g.scale.setScalar(1); g.updateMatrix(); A1.set(-0.78 * Math.min(lx / 0.4, 1), -0.62, 0.06).applyMatrix4(Q2m.copy(g.matrix).invert()); g.matrix.premultiply(cam.matrixWorld); g.matrix.decompose(g.position, g.quaternion, g.scale);
      this.ma.visible = this.mp.visible = this.bd.visible = this.lh.visible = false; const R = this.md, r = H.r; R.scale.set(-1, 1, 1); R.position.set(-r[0], r[1], r[2]); R.rotation.set(-r[3], 0, 0); R.visible = true; const ex = A1.x, ey = A1.y, ez = A1.z; this.liga(this.be, R, ex, ey, ez); g.updateMatrixWorld(true); AU.uMz.value.set(0, H.my, this.G.fz - 0.05).applyMatrix4(g.matrixWorld);
    },
    xbind() {
      xbind.call(this); $('zparts').addEventListener('click', e => { if (e.target.closest('[data-v]')) this.motor(); }); $('zfab').onclick = e => { const b = e.target.closest('[data-f]'); if (b) this.fabriq(+b.dataset.f); };
      const b = $('zbc'), moto = () => this.car && (this.tipoCarro(this.car).moto || this.aeroDe(this.car)); b.addEventListener('pointerdown', () => { if (moto()) this.keys.KeyC = 1; }); for (const t of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(t, () => { if (moto()) this.keys.KeyC = 0; }); [150, 200, 300].forEach((d, i) => { const u = $('zscope').querySelectorAll('u')[i]; if (u) { u.textContent = d; u.style.setProperty('--n', [0.33, 0.8, 1.8][i]); } });
    },
  });
  const Q2m = new THREE.Matrix4();
  // ---------- picareta: duas mãos, arco largo, peso no corpo e rastro ----------
  {
    const { swing, arm, xinit } = Z, E2 = new THREE.Euler(), M4 = new THREE.Matrix4(), P = V3(), D = V3(), ZF = V3(0, 0, 1); Object.assign(POSE.picareta, { rest: [0.26, -0.34, -0.7, 0.05, 0.24, 0.16], up: [0.27, -0.17, -0.6, 0.78, 0.1, -0.3], hit: [0.1, -0.19, -0.74, -0.95, 0.24, 0.3], miss: [0.02, -0.36, -0.7, -1.4, 0.32, 0.42] });
    Object.assign(Z, {
      xinit(im) { xinit.call(this, im); this.fi2 = new THREE.Mesh(this.fist.geometry, M.obj); this.fa2 = new THREE.Mesh(this.fa.geometry, M.obj); for (const m of [this.fi2, this.fa2]) { m.frustumCulled = false; m.visible = false; m.scale.x = -1; scene.add(m); } },
      swing() { swing.call(this); const w = this.sw; if (!w || w.id !== 'picareta') return; const f = w.d / 0.45; w.d = 0.58 * f; w.hit = 0.25 * f; this.p.cd = Math.max(this.p.cd, w.d); },
      arm() {
        const w = this.sw, id = this.G.id, on = id === 'picareta' && this.gun.visible && !!w; if (on && !calm) { const u = w.t / w.hit, k = u < 0.62 ? 0.035 * Math.sin(u / 0.62 * 1.5708) : u < 1 ? lerp(0.035, -0.07, (u - 0.62) / 0.38) : -0.07 * Math.exp(-(w.t - w.hit) * 9); cam.rotateX(k); cam.rotateZ(-k * 0.55); cam.updateMatrixWorld(true); }
        arm.call(this); const v = id === 'picareta' && this.gun.visible; this.fi2.visible = this.fa2.visible = v; if (!v) return; for (const [a, b] of [[this.fi2, this.fist], [this.fa2, this.fa]]) { a.geometry = b.geometry; a.material = b.material; } this.gun.updateMatrixWorld(true);
        M4.copy(this.gun.matrixWorld); this.fi2.position.set(0, 0.2, 0); this.fi2.quaternion.setFromEuler(E2.set(GRIP.picareta[1], 0, 0)); this.fi2.scale.set(-1, 1, 1); this.fi2.updateMatrix(); this.fi2.matrix.premultiply(M4); P.setFromMatrixPosition(this.fi2.matrix); this.fi2.matrix.decompose(this.fi2.position, this.fi2.quaternion, this.fi2.scale);
        D.set(-0.34, -0.95, 0.1).applyMatrix4(cam.matrixWorld).sub(P); const L = D.length(); this.fa2.position.copy(P); this.fa2.quaternion.setFromUnitVectors(ZF, D.divideScalar(L)); this.fa2.scale.set(1, 1, Math.max(L, 0.95));
      },
    });
    const si = Sh.init; Sh.init = function () { si.call(this); Z.fi2.layers.set(0); Z.fa2.layers.set(0); };
  }
  { const si = Sh.init; Sh.init = function () { si.call(this); Z.vg.traverse(o => o.layers.set(0)); }; }
}
