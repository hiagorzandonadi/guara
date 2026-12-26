// Noites mais bravas: guarás malignos, golpes variados, zumbi que derruba, empurrão, vozes gritadas, Natal na neve e passos por tipo de chão.
Object.assign(KIND, {
  guara: { n: 'Guará maligno', hp: 26, sp: 9, dmg: 5, s: 1, pts: 140 }, duende: { n: 'Duende zumbi', hp: 48, sp: 5.6, dmg: 4, s: 0.62, pts: 90 }, noel: { n: 'Papai Noel Zumbi', hp: 1200, sp: 3.1, dmg: 22, s: 2.2, pts: 7000 },
});
const NOVO = { 2: 'cães zumbis e guarás malignos no céu', 3: 'cuspidores e brutamontes', 4: 'gritadores, inchados e bandos correndo', 5: 'blindados e o Gigante' }; // o que estreia em cada noite
const REVOA = w => w > 1 && w % 5 !== 0 && (w % 4 === 2 || (w > 6 && w % 4 === 0)); // noites com guarás malignos

// ---------- vozes: garganta distorcida, ar e grito, uma para cada tipo ----------
// [altura da voz, boca (formantes), distorção, ar, tremor em Hz, volume]
const GOELA = {
  walk: [1, 1, 5, 0.5, 26, 1], run: [1.35, 1.12, 8, 0.6, 32, 1.05], brute: [0.72, 0.74, 9, 0.45, 19, 1.25], spit: [0.92, 0.85, 4, 1, 11, 1], scream: [1.6, 1.3, 12, 0.7, 38, 1.2], bomb: [0.66, 0.68, 4, 0.9, 9, 1.1],
  armor: [0.82, 0.62, 7, 0.35, 23, 1.1], dog: [1, 1.1, 6, 0.6, 40, 1], coronel: [0.95, 0.8, 11, 0.4, 21, 1.35], boss: [0.8, 0.62, 12, 0.6, 16, 1.5], duende: [2.5, 1.75, 5, 0.4, 44, 0.75], noel: [0.95, 0.66, 11, 0.7, 17, 1.45],
};
Object.assign(Snd.VZ, { atk: [0.8, 1.35, 1.6, 2.9, 1.2, 560, 1080], bravo: [1.25, 1.3, 1.5, 3.3, 1.5, 600, 1200], grito: [1.8, 1.9, 2.6, 4.6, 2.1, 850, 1600], die: [1.2, 0.95, 1.9, 1.7, 0.45, 760, 300] });
Snd.voz = function (k, d, pan, pit, slow) {
  const c = this.ctx, V0 = this.VZ[k]; if (!c || !V0 || c.state !== 'running' || this.nv > 6 || (this.nv > 3 && (k === 'groan' || k === 'bravo'))) return;
  const [L, V, a, b, z, m0, m1] = V0, [gp, gm, gd, ga, gt, gv] = GOELA[this.qk] || GOELA.walk, R = Math.random, t = c.currentTime + 0.01, len = L * (0.85 + R() * 0.4) * (slow ? 1.7 : 1) * (pit < 60 ? 1.3 : 1), f = pit * gp * (slow ? 0.62 : 1) * (0.94 + R() * 0.12), vol = V * gv * 0.6 / (1 + (d / 7) ** 1.5), calmo = k === 'groan', w = gm * (slow ? 0.8 : 1);
  const G = c.createGain(), lp = c.createBiquadFilter(), src = c.createGain(), rt = c.createGain(), sh = c.createWaveShaper(), out = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); if (out.pan) out.pan.value = pan * 0.75; lp.type = 'lowpass'; lp.frequency.value = Math.max(5200 - d * 130, 700);
  const dr = Math.round(calmo ? gd * 0.6 : gd * 1.3); this.cv = this.cv || {}; if (!this.cv[dr]) { const q = this.cv[dr] = new Float32Array(513); for (let i = 0; i < 513; i++) { const x = i / 256 - 1; q[i] = Math.tanh(x * dr + 0.12 * dr * x * x) / Math.tanh(dr); } } sh.curve = this.cv[dr];
  G.gain.setValueAtTime(0.0001, t); G.gain.linearRampToValueAtTime(vol, t + len * (calmo ? 0.22 : 0.06)); G.gain.setValueAtTime(vol * 0.92, t + len * 0.6); G.gain.exponentialRampToValueAtTime(0.0001, t + len);
  const S = [['sawtooth', 1, 1], ['sawtooth', 1.017, 0.8], ['square', 0.5, 0.45]].map(([y, m, g]) => { const o = c.createOscillator(), h = c.createGain(); o.type = y; h.gain.value = g; o.connect(h); h.connect(src); o.m = m; return o; }), N = calmo ? 4 : 9;
  for (const o of S) o.frequency.setValueAtTime(f * a * o.m, t); for (let i = 1; i <= N; i++) { const u = i / N, base = u < 0.4 ? lerp(a, b, u / 0.4) : b * (z / b) ** ((u - 0.4) / 0.6), j = 1 + (R() - 0.5) * (calmo ? 0.06 : 0.2); for (const o of S) o.frequency.linearRampToValueAtTime(Math.max(f * base * j * o.m, 20), t + len * u); }
  const n = c.createBufferSource(), ng = c.createGain(), bf = c.createBiquadFilter(), bg0 = c.createGain(), r = c.createOscillator(), rg = c.createGain(); n.buffer = this.nb; n.loop = true; ng.gain.value = ga * (calmo ? 0.6 : 1); n.connect(ng); ng.connect(src); bf.type = 'bandpass'; bf.Q.value = 0.8; bf.frequency.value = 1900 * Math.min(gm, 1.4); bg0.gain.value = ga * (calmo ? 0.22 : 0.3); n.connect(bf); bf.connect(bg0); bg0.connect(lp);
  src.gain.value = 0.5; r.type = 'square'; r.frequency.setValueAtTime(gt * (0.85 + R() * 0.3), t); r.frequency.linearRampToValueAtTime(gt * 0.65, t + len); rg.gain.value = 0.38; r.connect(rg); rg.connect(rt.gain); rt.gain.value = 0.6; src.connect(rt);
  for (const [x, q, g] of [[1, 5, 1.5], [2.3, 7, 1.05], [5.2, 8, 0.55]]) { const e = c.createBiquadFilter(), h = c.createGain(); e.type = 'bandpass'; e.Q.value = q; e.frequency.setValueAtTime(m0 * x * w, t); e.frequency.linearRampToValueAtTime(m1 * x * w, t + len * 0.4); e.frequency.linearRampToValueAtTime(m0 * x * w * 0.85, t + len); h.gain.value = g * 1.5; rt.connect(e); e.connect(h); h.connect(sh); }
  sh.connect(lp); lp.connect(G); G.connect(out); out.connect(this.out); this.nv++; for (const q of [...S, r]) { q.start(t); q.stop(t + len + 0.03); } n.start(t, R()); n.stop(t + len + 0.03); r.onended = () => { this.nv--; out.disconnect(); };
};
{ // passos por chão, baú, golpes, guará maligno e sino
  const play = Snd.play; Snd.play = function (k, n = 0) {
    if (!/^(passo|bau|tapa|soco|agarra|crocito|hoho|chute|sino|queda)$/.test(k)) return play.call(this, k, n); if (!this.ctx || this.ctx.state !== 'running') return; const t = this.ctx.currentTime, o = this.out, R = Math.random, f = 0.88 + R() * 0.24, H = (d, l, v, q, y = 'bandpass') => this.hiss(t + d, l, v, q * f, y, o), T = (q, d, l, v, y, to) => this.tone(q * f, t + d, l, v, y, to * f, o);
    if (k === 'passo') {
      const c = n === 0 || n === 1 ? Z.chao(n) : n;
      if (c === 2) { for (let i = 0; i < 7; i++) H(i * 0.021 + R() * 0.012, 0.045, 0.62 - i * 0.05, 2300 + R() * 2600); H(0, 0.2, 0.7, 520, 'lowpass'); H(0.07, 0.13, 0.4, 1150); } // neve: esmaga e range
      else if (c === 0) { H(0, 0.26, 0.85, 620, 'lowpass'); H(0.02, 0.2, 0.24, 3000); } // areia: fofo e arrastado
      else if (c === 4) { H(0, 0.06, 0.42, 1900); H(0.035, 0.15, 0.34, 4300); H(0.09, 0.09, 0.24, 5600); T(95, 0, 0.07, 0.22, 'sine', 55); } // mato: folha roçando
      else if (c === 5) { T(165, 0, 0.1, 0.4, 'triangle', 92); T(420, 0, 0.035, 0.12, 'triangle', 260); H(0, 0.03, 0.24, 900); if (R() < 0.14) T(310, 0.05, 0.16, 0.05, 'sawtooth', 390); } // madeira: oca
      else if (c === 3) { H(0, 0.12, 0.5, 900); H(0.04, 0.2, 0.36, 2600); T(420, 0.05, 0.09, 0.05, 'sine', 900); } else { H(0, 0.025, 0.45, 2900); T(130, 0, 0.05, 0.22, 'triangle', 70); H(0.045, 0.03, 0.1, 1700); } // água, asfalto
    }
    if (k === 'bau') { H(0, 0.02, 0.5, 3200); T(900, 0, 0.03, 0.16, 'square', 500); for (let i = 0; i < 9; i++) T(150 + i * 16 + R() * 20, 0.08 + i * 0.045, 0.05, 0.07, 'sawtooth', 190 + i * 14); H(0.08, 0.4, 0.12, 700); T(120, 0.5, 0.16, 0.45, 'triangle', 60); H(0.5, 0.07, 0.4, 800, 'lowpass'); }
    if (k === 'tapa') { H(0, 0.05, 0.75, 2100); H(0.004, 0.09, 0.4, 950); } if (k === 'soco') { T(150, 0, 0.14, 0.75, 'sine', 48); H(0, 0.06, 0.6, 520, 'lowpass'); } if (k === 'agarra') { H(0, 0.16, 0.4, 1300); H(0.07, 0.12, 0.35, 700); T(110, 0.02, 0.14, 0.4, 'triangle', 70); }
    if (k === 'chute') { H(0, 0.1, 0.35, 900); T(120, 0.07, 0.2, 0.9, 'sine', 40); H(0.07, 0.09, 0.6, 700, 'lowpass'); } if (k === 'queda') { T(90, 0.12, 0.3, 0.9, 'sine', 34); H(0.12, 0.25, 0.5, 420, 'lowpass'); H(0.14, 0.3, 0.2, 1500); }
    if (k === 'crocito') { const v = 0.34 / (1 + (n / 14) ** 1.4); for (let i = 0; i < 3; i++) { T(1150 - i * 120, i * 0.17, 0.15, v, 'sawtooth', 560); T(1190 - i * 120, i * 0.17, 0.15, v * 0.8, 'square', 520); H(i * 0.17, 0.13, v * 1.2, 2300); } }
    if (k === 'hoho') for (let i = 0; i < 3; i++) { const q = i * 0.42; T(118 - i * 12, q, 0.34, 0.6, 'sawtooth', 62); T(121 - i * 12, q, 0.34, 0.45, 'square', 60); H(q, 0.3, 0.4, 420); H(q, 0.12, 0.25, 1300); }
    if (k === 'sino') for (let i = 0; i < 6; i++) { T([2100, 2650, 3150][i % 3], i * 0.11, 0.3, 0.05, 'sine', [2100, 2650, 3150][i % 3]); H(i * 0.11, 0.05, 0.05, 7000, 'highpass'); }
  };
}
{
  const xinit = Z.xinit, xreset = Z.xreset, xbind = Z.xbind, xdraw = Z.xdraw, step = Z.step, horde = Z.horde, waves = Z.waves, spawn = Z.spawn, ray = Z.ray, hurt = Z.hurt, draw = Z.draw, hud = Z.hud, voz = Z.voz, bite = Z.bite, near = Z.near, use = Z.use, region = Z.region, keep = Z.keep, over = Z.over, nextWave = Z.nextWave, base = { openChest: Z.openChest, openCab: Z.openCab, openBox: Z.openBox };
  const ave = q => q.k === 'guara', kf = (u, K) => { for (let i = 1; i < K.length; i++) if (u <= K[i][0]) { const t = clamp((u - K[i - 1][0]) / (K[i][0] - K[i - 1][0]), 0, 1); return lerp(K[i - 1][1], K[i][1], t * t * (3 - 2 * t)); } return K[K.length - 1][1]; }, OUT = [0, 0, 0], giro = a => Math.atan2(Math.sin(a), Math.cos(a));
  const pega = q => !q.dead && q.rise <= 0 && q.s < 1.35 && !q.crawl && /^(walk|run|spit|scream|armor)$/.test(q.k), hN = e => Math.abs(Math.round(e.d) * 73 + Math.round(e.x) * 151) % 12, kP = e => 'presente' + Math.round(e.d) + ',' + Math.round(e.x), qt = new THREE.Quaternion(), eu = new THREE.Euler();
  Object.assign(Z, {
    agar: null, queda: 0, mal: [], natal: [], rev: null, frio: 0, noelw: 0,
    xinit(im) {
      const add = (k, c, pt, sk, n, tx, hx) => { this.sets[k] = { torso: im(joinG(ZM.torso(c, pt), merge(tx)), n), head: im(joinG(ZM.head(sk, 0), merge(hx)), n), arm: im(ZM.arm(c, sk), n * 2), leg: im(ZM.leg(pt, sk), n * 2) }; };
      const VM = '#b3201c', BR = '#e6e2d8', PT = '#17130f', OU = '#d6a531', gorro = (h, t) => [part(Cyl(0.25, 0.25, 0.09, 18), BR, { p: [0, 0.36, 0] }), part(new THREE.ConeGeometry(0.225, h, 16), VM, { p: [t * 0.12, 0.38 + h / 2, -0.03], r: [-0.1, 0, -t * 0.35] }), part(Sph(0.075, 12, 9), BR, { p: [t * 0.3, 0.36 + h * 0.96, -0.06] })];
      add('noel', VM, '#8f1a17', '#8d9a72', 2, [part(Sph(0.37, 20, 14), VM, { p: [0, 1.12, 0.1], s: [1, 0.95, 0.9] }), part(Cyl(0.385, 0.385, 0.1, 22), PT, { p: [0, 1.02, 0.07], s: [1, 1, 0.95] }), part(Box(0.15, 0.13, 0.05), OU, { p: [0, 1.02, 0.44] }), part(Box(0.1, 0.44, 0.05), BR, { p: [0, 1.32, 0.38], r: [-0.42, 0, 0] }), part(Cyl(0.27, 0.3, 0.1, 18), BR, { p: [0, 1.55, 0] }), part(Sph(0.36, 16, 12), '#6b4a2c', { p: [0.12, 1.3, -0.42], s: [1, 1.15, 0.9] }), part(Cyl(0.06, 0.12, 0.2, 10), '#5a3d24', { p: [0.16, 1.74, -0.4], r: [0.2, 0, -0.2] }), part(Box(0.14, 0.03, 0.02), '#5b0d0c', { p: [-0.16, 1.18, 0.41], r: [0, 0, 0.5] }), part(Box(0.2, 0.03, 0.02), '#5b0d0c', { p: [-0.14, 1.26, 0.4], r: [0, 0, 0.5] })],
        [...gorro(0.52, 1), part(Sph(0.18, 16, 12), BR, { p: [0, 0.03, 0.12], s: [1.05, 1.35, 0.75] }), part(Sph(0.08, 10, 8), '#f4f1e8', { p: [0.08, 0.13, 0.21], s: [1.4, 0.6, 0.7], r: [0, 0, -0.3] }), part(Sph(0.08, 10, 8), '#f4f1e8', { p: [-0.08, 0.13, 0.21], s: [1.4, 0.6, 0.7], r: [0, 0, 0.3] }), part(Box(0.13, 0.04, 0.03), '#3a0806', { p: [0, 0.075, 0.25] })]);
      add('duende', '#2c6a35', '#7c1f1a', '#9aa86e', 14, [part(Cyl(0.26, 0.3, 0.09, 16), PT, { p: [0, 1.0, 0], s: [1, 1, 0.8] }), part(Box(0.1, 0.1, 0.04), OU, { p: [0, 1.0, 0.24] }), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => part(new THREE.ConeGeometry(0.07, 0.15, 5), VM, { p: [Math.cos(i * 0.785) * 0.23, 1.5, Math.sin(i * 0.785) * 0.18], r: [3.14, 0, 0] }))], [...gorro(0.62, -1), ...[1, -1].map(s => part(new THREE.ConeGeometry(0.06, 0.26, 7), '#9aa86e', { p: [s * 0.27, 0.23, 0], r: [0, 0, -s * 1.25] }))]);
      // guará maligno: penas pretas rasgadas, osso à mostra, olho aceso
      const K = '#241417', C = '#6e1512', B = '#cfc3a6', w = v => Math.abs(v[0]) > 0.12 ? Math.abs(v[0]) * 1.15 : 0, asa = s => [part(tri([[0.1 * s, 0.02, -0.34], [0.95 * s, 0.05, -0.4], [0.1 * s, 0, 0.34], [0.95 * s, 0.05, -0.4], [0.86 * s, 0, 0.3], [0.1 * s, 0, 0.34]]), C, {}, w), part(tri([[0.95 * s, 0.05, -0.4], [1.7 * s, 0, -0.18], [0.86 * s, 0, 0.3]]), K, {}, w), ...[0, 1, 2, 3, 4, 5].map(i => part(tri([[(0.35 + i * 0.22) * s, 0, 0.18 - i * 0.05], [(0.53 + i * 0.22) * s, 0, 0.14 - i * 0.05], [(0.5 + i * 0.26) * s, -0.02, 0.62 - i * 0.05]]), K, {}, w)), part(Box(0.9, 0.035, 0.035), B, { p: [s * 0.52, 0.045, -0.36] }, w)];
      const bico = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V3(0, 0.22, -0.98), V3(0, 0.24, -1.32), V3(0, -0.06, -1.5)), 8, 0.042, 7);
      this.misc.gmal = im(merge([part(Sph(0.22, 16, 12), C, { s: [0.85, 0.85, 2.05] }), ...[0, 1, 2, 3].map(i => part(new THREE.TorusGeometry(0.19, 0.016, 6, 14, 3.4), B, { p: [0, -0.01, -0.22 + i * 0.13], r: [0, 0, 3.0] })), part(Cyl(0.05, 0.1, 0.6, 10), C, { p: [0, 0.12, -0.6], r: [-1.2, 0, 0] }), part(Sph(0.125, 14, 10), K, { p: [0, 0.22, -0.9] }), part(bico, '#120b0c'), ...[1, -1].flatMap(s => [glowPart(Sph(0.034, 9, 7), GLOW(2.6, 0.3, 0.08), { p: [s * 0.095, 0.26, -0.96] }), log([s * 0.07, -0.12, 0.25], [s * 0.1, -0.42, 0.4], 0.016, B), part(tri([[s * 0.04, -0.42, 0.34], [s * 0.16, -0.42, 0.34], [s * 0.1, -0.5, 0.2]]), PT)]), part(tri([[-0.16, 0.01, 0.35], [0.16, 0.01, 0.35], [0.05, 0, 0.9], [-0.16, 0.01, 0.35], [0.05, 0, 0.9], [-0.1, 0, 0.8]]), K), ...[0, 1, 2].map(i => part(new THREE.ConeGeometry(0.02, 0.15, 5), K, { p: [0, 0.36, -0.86 + i * 0.06], r: [0.5, 0, 0] })), ...asa(1), ...asa(-1)]), 14);
      // Natal: pisca-pisca em duas metades que alternam, estrela, presentes, boneco de neve, cabana enfeitada
      const raio = y => { let r = 0.12; for (let i = 0; i < 6; i++) { const u = (y - 1.125 - i * 1.02) / 1.75; if (u >= 0 && u <= 1) r = Math.max(r, (1.95 - i * 0.29) * (1 - u)); } return r + 0.03; }, LZ = [GLOW(2.6, 0.35, 0.25), GLOW(0.4, 2.3, 0.5), GLOW(0.45, 0.9, 2.7), GLOW(2.6, 1.8, 0.4)], luz = m => { const p = []; for (let i = m; i < 88; i += 2) { const t = i / 88, y = 1.25 + t * 6.3, a = t * 34, r = raio(y), q = glowPart(Sph(0.075, 6, 5), LZ[(i >> 1) % 4], { p: [Math.cos(a) * r, y, Math.sin(a) * r] }); q.wing = VENTO; p.push(q); } return merge(p); };
      this.misc.nluz0 = im(luz(0), 70); this.misc.nluz1 = im(luz(1), 70); const est = []; for (let i = 0; i < 10; i++) { const a = i * 0.6283, b = a + 0.6283, r = i % 2 ? 0.17 : 0.42, s = i % 2 ? 0.42 : 0.17; for (const z of [0.1, -0.1]) est.push([0, 0, z], [Math.sin(a) * r, Math.cos(a) * r, 0], [Math.sin(b) * s, Math.cos(b) * s, 0]); } const eg = glowPart(tri(est), GLOW(2.7, 2, 0.5), { p: [0, 8.15, 0] }); eg.wing = VENTO; this.misc.nest = im(merge([eg]), 70);
      const cx = (c, f) => merge([part(Box(0.62, 0.46, 0.62), c, { p: [0, 0.23, 0] }), part(Box(0.68, 0.12, 0.68), c, { p: [0, 0.5, 0] }), part(Box(0.12, 0.575, 0.7), f, { p: [0, 0.285, 0] }), part(Box(0.7, 0.575, 0.12), f, { p: [0, 0.285, 0] }), ...[1, -1].map(s => part(new THREE.TorusGeometry(0.1, 0.032, 7, 14), f, { p: [s * 0.1, 0.65, 0], r: [0, 0.3 * s, s * 0.5] })), part(Sph(0.05, 9, 7), f, { p: [0, 0.6, 0] })]); this.misc.pres0 = im(cx(VM, OU), 40); this.misc.pres1 = im(cx('#246b3a', BR), 40);
      const NV = '#eef3f8', cv = '#1c1814', bn = [part(Sph(0.62, 20, 14), NV, { p: [0, 0.48, 0] }), part(Sph(0.44, 18, 12), NV, { p: [0, 1.24, 0] }), part(Sph(0.3, 16, 12), NV, { p: [0, 1.82, 0] }), part(new THREE.ConeGeometry(0.05, 0.34, 8), '#e5762a', { p: [0, 1.8, 0.42], r: [1.5708, 0, 0] }), part(Cyl(0.3, 0.3, 0.09, 18), VM, { p: [0, 1.58, 0] }), part(Box(0.12, 0.42, 0.05), VM, { p: [0.14, 1.4, 0.38], r: [-0.2, 0, 0.1] }), part(Cyl(0.32, 0.32, 0.04, 18), cv, { p: [0, 2.06, 0] }), part(Cyl(0.2, 0.21, 0.32, 16), cv, { p: [0, 2.22, 0] }), part(Cyl(0.215, 0.215, 0.06, 16), VM, { p: [0, 2.11, 0] }), log([0.38, 1.35, 0], [0.95, 1.7, 0.1], 0.028, '#4d3522'), log([-0.38, 1.35, 0], [-0.95, 1.55, 0.15], 0.028, '#4d3522')]; for (const s of [1, -1]) bn.push(part(Sph(0.04, 8, 6), cv, { p: [s * 0.11, 1.9, 0.27] })); for (let i = 0; i < 3; i++) bn.push(part(Sph(0.04, 8, 6), cv, { p: [0, 1.08 + i * 0.15, 0.43 - Math.abs(i - 1) * 0.02] })); this.misc.boneco = im(merge(bn), 24);
      const fio = (L, passo) => { const p = []; let n = 0; for (const [a, b] of L) { const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), q = Math.round(l / passo); for (let i = 0; i <= q; i++, n++) { const t = i / q; p.push(glowPart(Sph(0.065, 6, 5), LZ[n % 4], { p: [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - Math.sin(t * Math.PI * 3) ** 2 * 0.14, lerp(a[2], b[2], t)] })); } } return p; }, h = CAB.h;
      const guir = (x, y, z) => [part(new THREE.TorusGeometry(0.34, 0.11, 8, 20), '#2f5a34', { p: [x, y, z] }), ...[0, 1, 2, 3, 4, 5].map(i => part(Sph(0.055, 8, 6), VM, { p: [x + Math.cos(i * 1.047) * 0.34, y + Math.sin(i * 1.047) * 0.34, z + 0.09] })), part(Box(0.3, 0.12, 0.06), VM, { p: [x, y - 0.36, z + 0.08] })];
      this.misc.ncab = im(merge([...fio([[[-3.2, h + 2.45, 2.95], [3.2, h + 2.45, 2.95]], [[-3.2, h + 2.45, -2.95], [3.2, h + 2.45, -2.95]], [[-3.25, h + 2.45, 2.95], [-3.25, h + 3.55, 0]], [[-3.25, h + 3.55, 0], [-3.25, h + 2.45, -2.95]], [[3.25, h + 2.45, 2.95], [3.25, h + 3.55, 0]], [[3.25, h + 3.55, 0], [3.25, h + 2.45, -2.95]], [[2.72, h + 1.05, -2.6], [2.72, h + 1.05, 2.6]], [[-2.72, h + 1.05, -2.6], [-2.72, h + 1.05, 2.6]]], 0.42), ...guir(0, h + 0.55, -2.78), ...guir(1.7, h + 0.55, 2.72), ...[1, -1].map(s => part(Box(6.5, 0.09, 2.95), NV, { p: [0, h + 3.12, s * 1.5], r: [s * 0.37, 0, 0] }))]), 10);
      this.misc.ncasa = im(merge(fio([[[-3.3, 3.5, 2.8], [3.3, 3.5, 2.8]], [[3.3, 3.5, 2.8], [3.3, 3.5, -2.8]], [[3.3, 3.5, -2.8], [-3.3, 3.5, -2.8]], [[-3.3, 3.5, -2.8], [-3.3, 3.5, 2.8]]], 0.5)), 24);
      // braços e bota de quem está no chão
      const S = '#8a5230'; this.misc.maoz = im(joinG(ARM(), merge([part(Box(0.085, 0.1, 0.035), S, { p: [0, 0.03, -0.005] }), ...[0, 1, 2, 3].map(i => part(Cyl(0.0105, 0.012, 0.085, 8), '#9a6240', { p: [-0.032 + i * 0.0215, 0.115, -0.012], r: [-0.25, 0, (1.5 - i) * 0.07] })), part(Cyl(0.012, 0.015, 0.07, 8), S, { p: [0.055, 0.04, -0.01], r: [0, 0, -0.8] })])), 2);
      this.misc.bota = im(merge([part(Box(0.13, 0.34, 0.045), '#120f0c', { p: [0, 0.02, 0] }), ...[0, 1, 2, 3, 4].map(i => part(Box(0.12, 0.028, 0.03), '#2a251f', { p: [0, -0.1 + i * 0.062, -0.028] })), part(Sph(0.085, 14, 10), '#33281d', { p: [0, 0.11, 0.06], s: [0.78, 1, 0.9] }), part(Box(0.115, 0.2, 0.12), '#33281d', { p: [0, 0, 0.075] }), part(Cyl(0.072, 0.07, 0.3, 14), '#33281d', { p: [0, -0.07, 0.24], r: [1.5708, 0, 0] }), part(Cyl(0.085, 0.13, 0.8, 16), '#4b5240', { p: [0, -0.1, 0.75], r: [1.62, 0, 0] })]), 1);
      xinit.call(this, im); this.misc.maoz.layers.set(0); this.misc.bota.layers.set(0);
    },
    xreset() { const W = this.load; this.agar = null; this.queda = 0; this.colado = 0; this.agcd = 8; this.empt = -9; this.chut = -9; this.imu = 0; this.mal = []; this.natal = []; this.rev = null; this.frio = 0; this.fora = 0; this.bandow = 0; this.revw = 0; this.erap = null; this.noelw = W && W.nw || 0; if ($('zsolta')) $('zsolta').hidden = true; xreset.call(this); },
    keep() { keep.call(this); if (this.demo || this.guest || this.p.hp <= 0 || !save.world) return; save.world.nw = this.noelw; store(); },
    xbind() {
      const s = document.createElement('style'); s.textContent = '#zsolta{position:absolute;left:50%;bottom:12%;transform:translateX(-50%);width:min(340px,78vw);min-height:76px;padding:12px 18px 14px;border:3px solid #fff6e4;border-radius:18px;background:rgba(140,20,16,.9);color:#fff6e4;font:800 20px/1.2 Figtree,sans-serif;pointer-events:auto;touch-action:manipulation;z-index:6}#zsolta[hidden]{display:none}#zsolta i{display:block;height:12px;margin-top:9px;border-radius:9px;background:rgba(0,0,0,.45);overflow:hidden}#zsolta i b{display:block;height:100%;width:0;background:#ffd23f}#zsolta:active{transform:translateX(-50%) scale(.96)}'; document.head.append(s);
      const b = document.createElement('button'); b.id = 'zsolta'; b.hidden = true; b.append(document.createElement('span'), document.createElement('i')); b.lastChild.append(document.createElement('b')); $('zhud').append(b); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); this.forca(); }); for (const t of ['touchstart', 'touchend', 'pointerup', 'click']) b.addEventListener(t, e => e.stopPropagation()); xbind.call(this);
    },

    // ---------- que chão é este: 0 areia, 1 asfalto, 2 neve, 3 água, 4 mato, 5 madeira ----------
    chao(n) { const p = this.p; if (!p) return n; const w = Terrain.bw(-p.z, p.x); if (this.hs && this.hs.length && this.hin(p.x, p.z) || p.y > this.g(p.x, p.z) + 0.6 && w[1] < 0.5) return 5; return n === 0 && w[0] > 0.4 ? 4 : n; },
    openChest(o) { Snd.play('bau'); return base.openChest.call(this, o); }, openCab(o) { Snd.play('bau'); return base.openCab.call(this, o); }, openBox(b) { Snd.play('bau'); return base.openBox.call(this, b); },
    voz(q, k) {
      if (this.demo || mode !== 'zplay') return; const l = Math.hypot(q.x - this.p.x, q.z - this.p.z); if (ave(q)) { if (k !== 'pain') Snd.play('crocito', l); return; } if (q.k === 'noel' && k === 'groan') { if (l < 45) Snd.play('hoho'); return; }
      if (k === 'groan' && l < 24 && Math.random() < 0.45 && q.k !== 'dog') k = 'bravo'; Snd.qk = q.k; voz.call(this, q, k); Snd.qk = null;
    },

    // ---------- braço de cada golpe: tapa, soco e agarrão ----------
    golpe(q, s) {
      const u = clamp(q.atk / 0.85, 0, 1), e = Math.min(u / 0.12, 1) * Math.min((1 - u) / 0.18, 1), big = q.s > 1.3, bx = big ? -0.9 : -1.42; let x, z;
      if (q.gp === 2) { x = kf(u, [[0, -1.4], [0.3, -2.3], [0.48, -1.5], [0.8, -1.45], [1, -1.4]]); z = s * kf(u, [[0, 0.1], [0.3, 0.95], [0.48, -0.24], [0.8, -0.24], [1, 0.1]]); }
      else if (s !== q.gm) { x = q.gp ? -1.05 : -0.8; z = s * 0.32; } else if (q.gp) { x = kf(u, [[0, -1], [0.3, 0.7], [0.47, -1.66], [0.65, -1.5], [1, -1.3]]); z = s * kf(u, [[0, 0.1], [0.3, 0.25], [0.47, -0.16], [1, 0]]); }
      else { x = -1.5; z = s * kf(u, [[0, 0.1], [0.3, 2], [0.5, -0.75], [0.7, -0.6], [1, 0.1]]); }
      OUT[0] = lerp(bx, x, e); OUT[2] = lerp(s * 0.1, z, e); return OUT;
    },
    bite(n, x, z) {
      if (this.demo || mode !== 'zplay') return bite.call(this, n, x, z); if (this.t < this.imu) return; if (this.agar && !this.agar.eu) n *= 0.3; bite.call(this, n, x, z); let b = null, m = 3.2; for (const q of this.zs) { if (q.dead || !q.atk || ave(q)) continue; const l = Math.hypot(q.x - x, q.z - z); if (l < m) { m = l; b = q; } } if (b && !this.agar) Snd.play(['tapa', 'soco', 'agarra'][b.gp || 0]);
    },

    // ---------- empurrão, chute e o zumbi que derruba ----------
    hurt(q, dmg, head, dx, dz, quiet) {
      const v = q.dead, f = Math.hypot(dx || 0, dz || 0), x = q.x, z = q.z; hurt.call(this, q, dmg, head, dx, dz, quiet); if (v || q.dead || this.demo) return;
      const k = f > 12 && f < 13 ? 11 : f > 5.9 && f < 6.1 && Math.hypot(x - this.p.x, z - this.p.z) < 3.4 ? 6.5 : 0; if (k && !ave(q)) { const m = k / Math.max(q.s, 0.7) ** 2; q.ex = dx / f * m; q.ez = dz / f * m; if (q.s < 1.35) { q.st = Math.max(q.st, k > 7 ? 1.1 : 0.55); q.atk = 0; q.cd = Math.max(q.cd, 0.5); } }
    },
    perto1() { const p = this.p, s = -Math.sin(p.yaw), c = -Math.cos(p.yaw); let b = null, m = 2.1; for (const q of this.zs) { if (q.dead || q.rise > 0.3 || ave(q) || Math.abs(q.y - p.y) > 1.6) continue; const a = q.x - p.x, d = q.z - p.z, l = Math.hypot(a, d), e = l - (q.s - 1) * 0.6; if (e < m && (a * s + d * c) / (l || 1) > 0.45) { m = e; b = q; } } return b; },
    empurra() {
      const p = this.p; if (this.t < this.empt + 0.85) return; this.empt = this.t; p.sprint = 0; Snd.play('chute'); shake = Math.max(shake, 0.15); const s = -Math.sin(p.yaw), c = -Math.cos(p.yaw); for (const q of [...this.zs]) { if (q.dead || q.rise > 0.3 || ave(q)) continue; const a = q.x - p.x, d = q.z - p.z, l = Math.hypot(a, d) || 1; if (l < 2.3 + (q.s - 1) * 0.6 && Math.abs(q.y - p.y) < 1.8 && (a * s + d * c) / l > 0.35) this.hurt(q, 8, false, s * 12.5, c * 12.5); }
    },
    near() {
      if (this.agar) return null; const n = near.call(this), p = this.p; if (n && n.k !== 'nowolf' || this.demo || this.car || this.fly || this.climb) return n; if (this.t > this.empt + 0.85 && this.perto1()) return { k: 'emp', b: 'Empurrar', t: 'empurrar o zumbi' };
      for (const a of this.natal) if (a.g && Math.hypot(a.gx - p.x, a.gz - p.z) < 2 && !this.mem.open.has(a.k)) return { k: 'pres', b: 'Abrir', t: 'abrir o presente', a }; return n;
    },
    use(...a) { if (this.agar) return this.forca(); const n = this.near(); if (n && n.k === 'emp') return this.empurra(); if (n && n.k === 'pres') return this.presente(n.a); return use.apply(this, a); },
    tombaP(q) {
      const p = this.p; if (this.agar || !q) return; this.toggle(false); this.agar = { q, t: 0, f: 0.12, d: 0.7, x: p.x, z: p.z, yaw: p.yaw, to: Math.atan2(p.x - q.x, p.z - q.z) }; this.colado = 0; p.slide = 0; p.relT = 0; this.fire = this.aim = false; this.clk = 0; Snd.play('queda'); this.voz(q, 'bravo'); shake = Math.max(shake, 0.9); $('zsolta').firstChild.textContent = this.touch ? 'Toque aqui sem parar para empurrar' : 'Aperte ' + kn('KeyE') + ' várias vezes para empurrar'; $('zsolta').hidden = false;
    },
    forca() { const A = this.agar; if (!A || mode !== 'zplay') return; A.f += Math.max(0.135 - this.wave * 0.002, 0.095); A.e = 1; shake = Math.max(shake, 0.2); Snd.play('passo', 0); if (A.f >= 1) this.levanta1(true); },
    levanta1(chuta) {
      const A = this.agar, p = this.p; if (!A) return; this.agar = null; this.agcd = 13; this.imu = this.t + 1.4; $('zsolta').hidden = true; const s = -Math.sin(p.yaw), c = -Math.cos(p.yaw), q = A.q; if (!q.dead) { q.x = p.x + s * 1.3; q.z = p.z + c * 1.3; q.atk = 0; } if (!chuta) return; this.chut = this.t; Snd.play('chute'); shake = Math.max(shake, 0.6); if (!q.dead) this.hurt(q, 30 + this.wave * 6, false, s * 12.5, c * 12.5);
      for (const o of [...this.zs]) if (o !== q && !o.dead && !ave(o) && Math.hypot(o.x - p.x, o.z - p.z) < 2.6) { const a = o.x - p.x, b = o.z - p.z, l = Math.hypot(a, b) || 1; this.hurt(o, 4, false, a / l * 12.5, b / l * 12.5); }
    },
    over() { this.agar = null; $('zsolta').hidden = true; over.call(this); },
    grude(dt) {
      const p = this.p, A = this.agar; this.queda += clamp((A ? 1 : 0) - this.queda, -dt * 2.6, dt * 3.4); if (A) {
        const q = A.q; if (mode === 'zdown' || mode === 'zover' || q.dead || !this.zs.includes(q) || this.car || this.fly || this.climb) return this.levanta1(false); A.t += dt; A.e = (A.e || 0) * Math.exp(-9 * dt); A.f = Math.max(A.f - 0.15 * dt, 0); A.d -= dt; if (A.d <= 0) { A.d = 0.7; A.eu = 1; this.bite(2.2 + Math.min(this.wave * 0.15, 3), q.x, q.z); A.eu = 0; if (Math.random() < 0.5) this.voz(q, 'atk'); if (!this.agar) return; }
        if (A.t > 6) { toast('Ele se cansou, levante!', 0, 'good'); return this.levanta1(true); } $('zsolta').lastChild.firstChild.style.width = Math.min(A.f, 1) * 100 + '%'; return;
      }
      this.agcd -= dt; if (mode !== 'zplay' || this.agcd > 0 || this.car || this.fly || this.climb || this.vau || this.gan || this.asa || p.air || this.G.board) { this.colado = Math.max((this.colado || 0) - dt, 0); return; }
      let b = null, m = 1.85; for (const q of this.zs) { if (!pega(q) || Math.abs(q.y - p.y) > 1 || q.st > 0.5) continue; const l = Math.hypot(q.x - p.x, q.z - p.z); if (l < m && !this.blocked(q.x, q.z, p.x, p.z, q.y) && !this.hblock(q, p)) { m = l; b = q; } } this.colado = b ? (this.colado || 0) + dt * (b.gp === 2 && b.atk ? 1.6 : 1) : Math.max((this.colado || 0) - dt * 1.5, 0); if (b && this.colado > Math.max(3.6 - this.wave * 0.08, 2.4)) this.tombaP(b);
    },
    prende() { // o zumbi que derrubou fica em cima
      const A = this.agar; if (!A) return; const p = this.p, q = A.q, l = 0.78 + 1.85 * q.s * 0.82 + (A.e || 0) * 0.16; q.x = p.x - Math.sin(p.yaw) * l; q.z = p.z - Math.cos(p.yaw) * l; q.y = p.y; q.yaw = p.yaw; q.atk = 0; q.cd = 1; q.st = 0; q.ex = q.ez = 0;
    },
    step(dt) {
      if (this.demo) return step.call(this, dt); this.grude(dt); const A = this.agar, p = this.p;
      if (A) { const K = this.keys, J = this.joy; this.keys = {}; this.joy = null; this.fire = this.aim = this.aimN = this.dash = false; this.clk = 0; p.vx = p.vz = 0; p.slide = 0; A.yaw += giro(A.to - A.yaw) * (1 - Math.exp(-12 * dt)); p.yaw = A.yaw; step.call(this, dt); if (this.agar === A && mode === 'zplay') { this.keys = K; this.joy = J; p.x = A.x; p.z = A.z; p.yaw = A.yaw; } } else step.call(this, dt);
      this.avisos(); this.frioN(dt); for (const q of this.zs) { if (ave(q) && q.dead) { q.qv = (q.qv || 0) + 20 * dt; q.y = Math.max(this.g(q.x, q.z) + 0.15, q.y - q.qv * dt); } if (q.k === 'noel' && q.dead && !q.pago) { q.pago = 1; this.premioN(q); } }
    },

    // ---------- noites: aviso do perigo, bando no meio e guarás malignos ----------
    nextWave() { nextWave.call(this); if (!this.demo && NOVO[this.wave] && !this.guest) toast('Hoje à noite: ' + NOVO[this.wave], 0, 'bad'); },
    avisos() {
      if (this.erap && !this.prep && this.wave) { toast('Perigo ' + Math.min(this.wave, 10) + ' de 10', 0, 'bad'); } this.erap = this.prep; if (this.revw !== this.wave && this.zs.some(q => ave(q) && !q.dead)) { this.revw = this.wave; toast('Guarás malignos! Atire para o alto', 0, 'big'); Snd.play('crocito', 4); }
    },
    spawn(k, x, z) { const r = spawn.call(this, k, x, z), w = this.wave, q = this.zs[this.zs.length - 1]; if (!this.demo && !k && q) { const m = w === 1 ? 0.88 : w > 10 ? 1 + Math.min((w - 10) * 0.05, 1.5) : 1; q.hp *= m; if (q.mx) q.mx *= m; } return r; },
    novoZ(k, x, z) { this.spawn(k, x, z); const q = this.zs.slice().reverse().find(q => q.k === k); q.x = x; q.z = z; q.y = this.g(x, z); q.mx = q.hp; return q; },
    waves(dt) {
      const era = this.prep; waves.call(this, dt); if (this.demo || this.guest) return; const w = this.wave, p = this.p; if (this.prep) { this.rev = null; return; } if (era && REVOA(w)) this.rev = { n: Math.min(3 + (w >> 1), 10), t: 9 };
      if (w > 3 && this.bandow !== w && this.total && this.left > 0 && this.left <= this.total * 0.5) { this.bandow = w; const a = Math.random() * 6.283, P = this.alvoN(), n = Math.min(2 + (w >> 1), 9); for (let i = 0; i < n; i++) { const q = this.novoZ(w > 8 && i % 4 === 3 ? 'brute' : 'run', P.x + Math.sin(a) * 38 + rnd(5), P.z + Math.cos(a) * 38 + rnd(5)); q.rage = 5; } toast('Um bando vem correndo!', 0, 'bad'); Snd.play('horn'); }
      const R = this.rev; if (!R) return; if (!this.left && !this.zs.some(q => !q.dead)) { this.rev = null; return; } R.t -= dt; if (R.t > 0 || R.n <= 0 || this.zs.filter(q => ave(q) && !q.dead).length > 3) return; R.t = 13; const P = this.alvoN(), a = Math.random() * 6.283, n = Math.min(R.n, 3); R.n -= n; for (let i = 0; i < n; i++) { const q = this.novoZ('guara', P.x + Math.sin(a) * 34 + rnd(6), P.z + Math.cos(a) * 34 + rnd(6)); q.hp = q.mx = Math.min(q.hp, 60); q.rise = 0; q.y = this.g(q.x, q.z) + 13; q.md = 'r'; q.a = a + i; q.t1 = 3 + i * 1.7; q.vida = 45; }
    },
    alvoN() { const A = this.net && this.alguem ? [...this.alguem()] : []; if (mode !== 'zdown' && mode !== 'zover') A.push(this.p); return A[Math.random() * A.length | 0] || this.p; },
    voaG(q, dt) {
      const p = this.foe(q), g = Math.max(this.g(q.x, q.z), 0), dx = p.x - q.x, dz = p.z - q.z, l = Math.hypot(dx, dz) || 1, w = this.wave; q.hit = (q.hit || 0) * Math.exp(-6 * dt); q.st = Math.max(q.st - dt, 0); q.t1 -= dt; q.vida -= dt; q.ph += dt * 6; if (q.atk > 0) { q.atk += dt; if (q.atk > 0.5) q.atk = 0; } if (l > 85) { q.x = p.x - dx / l * 40; q.z = p.z - dz / l * 40; }
      let tx, ty, tz, v = 10; if (q.md === 'm') { tx = p.x; ty = p.y + 1.35; tz = p.z; v = 13 + Math.min(w * 0.25, 4); const e = Math.hypot(dx, ty - q.y, dz); q.mt += dt; if (e < 1.25) { q.md = 's'; q.t1 = 1.3; q.atk = 0.001; if (!this.blocked(q.x, q.z, p.x, p.z, p.y) && mode !== 'zdown') this.mord(p, KIND.guara.dmg * (1 + Math.min(w * 0.03, 0.8)), q.x, q.z); } else if (q.mt > 3.2 || q.st > 0.1 || e < 3.5 && this.hs.length && this.hin(p.x, p.z)) { q.md = 's'; q.t1 = 1.4; } }
      if (q.md === 's') { tx = q.x + Math.sin(q.yaw) * 9; tz = q.z + Math.cos(q.yaw) * 9; ty = g + 10; v = 11; if (q.t1 < 0) { q.md = 'r'; q.a = Math.atan2(q.x - p.x, q.z - p.z); q.t1 = 3.2 + Math.random() * 3; } }
      if (q.md === 'r') { q.a += dt * 0.85; tx = p.x + Math.sin(q.a) * 12; tz = p.z + Math.cos(q.a) * 12; ty = Math.max(g, p.y) + 7.5 + Math.sin(q.ph * 0.2) * 1.2; if (q.vida < 0) { ty = g + 40; if (q.y > g + 24) q.some = 1; } else if (q.t1 < 0 && l < 22 && this.zs.filter(o => o.md === 'm' && !o.dead).length < 2) { q.md = 'm'; q.mt = 0; this.voz(q, 'atk'); } }
      const a = tx - q.x, b = ty - q.y, c = tz - q.z, L = Math.hypot(a, b, c) || 1, m = 1 - Math.exp(-(q.md === 'm' ? 5 : 2.6) * dt); q.vx = (q.vx || 0) + (a / L * v - (q.vx || 0)) * m; q.vy = (q.vy || 0) + (b / L * v - (q.vy || 0)) * m; q.vz = (q.vz || 0) + (c / L * v - (q.vz || 0)) * m; q.x += q.vx * dt; q.y = Math.max(q.y + q.vy * dt, g + 0.5); q.z += q.vz * dt; if (Math.hypot(q.vx, q.vz) > 1) q.yaw += giro(Math.atan2(q.vx, q.vz) - q.yaw) * (1 - Math.exp(-7 * dt)); if ((q.gr -= dt) < 0) { q.gr = 4 + Math.random() * 6; this.voz(q, 'groan'); }
    },
    horde(dt) {
      if (this.guest || this.demo) { horde.call(this, dt); this.prende(); return; } for (const q of this.zs) if (q.ex || q.ez) { q.x += q.ex * dt; q.z += q.ez * dt; const k = Math.exp(-6 * dt); q.ex *= k; q.ez *= k; if (Math.abs(q.ex) + Math.abs(q.ez) < 0.1) q.ex = q.ez = 0; }
      for (const q of this.zs) if (q.k === 'noel' && !q.dead && q.rise <= 0) { const p = this.foe(q), l = Math.hypot(p.x - q.x, p.z - q.z); q.t1 -= dt; if (q.t1 < 0) { const r = q.vez = ((q.vez || 0) + 1) % 3; q.t1 = 3.6; if (r === 1 && l > 7) { const y = q.y + 4.4, T = clamp(l / 16, 0.7, 2); this.rocks.push({ x: q.x, y, z: q.z, vx: (p.x - q.x) / T, vy: (p.y + 0.6 - y) / T + 8 * T, vz: (p.z - q.z) / T, r: 0 }); q.atk = q.atk || 0.001; Snd.play('flip'); } else if (r === 2 && l > 5) { q.dash = 1; this.voz(q, 'bravo'); } else if (this.zs.filter(o => o.k === 'duende' && !o.dead).length < 5) { for (let i = 0; i < 3; i++) this.novoZ('duende', q.x + rnd(6), q.z + rnd(6)); Snd.play('sino'); } } }
      const A = this.zs, G = A.filter(ave); if (!G.length) { horde.call(this, dt); this.prende(); return; } this.zs = A.filter(q => !ave(q)); horde.call(this, dt); for (const q of G) if (q.dead) q.dead += dt; else this.voaG(q, dt); this.zs = this.zs.concat(G.filter(q => q.dead < 3 && !q.some)); this.prende();
    },
    ray(ox, oy, oz, dx, dy, dz, fat = 0) {
      const A = this.zs; if (!A.some(ave)) return ray.call(this, ox, oy, oz, dx, dy, dz, fat); this.zs = A.filter(q => !ave(q)); const r = ray.call(this, ox, oy, oz, dx, dy, dz, fat); this.zs = A; for (const q of A) { if (!ave(q) || q.dead) continue; const a = q.x - ox, b = q.y - oy, c = q.z - oz, t = a * dx + b * dy + c * dz, R = 0.8 + fat; if (t > 0 && t < r.end && a * a + b * b + c * c - t * t < R * R) r.hits.push({ t, q, head: false }); } r.hits.sort((a, b) => a.t - b.t); return r;
    },

    // ---------- Natal na neve ----------
    region() { region.call(this); const N = []; for (const e of World.ents) { if (e.t !== 'spine' && !(e.t === 'cabana' && Terrain.bw(e.d, e.x)[2] > 0.4)) continue; const h = hN(e), cab = e.t === 'cabana', r = cab ? 4.2 : 1.7 * e.s, a = h * 2.4, gx = e.x + Math.sin(a) * r, gz = -e.d + Math.cos(a) * r; if (!cab && h % 3 && h !== 4) continue; N.push({ e, h, cab, luz: !cab && h % 3 === 0, g: cab || h === 0 || h === 6, bon: cab || h === 4, gx, gz, gy: this.g(gx, gz), bx: e.x + Math.sin(a + 2) * (r + 2.4), bz: -e.d + Math.cos(a + 2) * (r + 2.4), k: kP(e) }); } for (const n of N) n.by = this.g(n.bx, n.bz); this.natal = N; },
    presente(a) {
      this.mem.open.add(a.k); this.score += 150; const p = this.p, x = a.gx, z = a.gz, y = a.gy + 0.7, r = Math.random(), out = it => this.spill(it, x, y, z, rnd(2), rnd(2)); Snd.play('bau'); Snd.play('sino'); for (let i = 0; i < 24; i++) puff(x, y, z, rnd(4), 1.5 + Math.random() * 3.5, rnd(4), 0.15, 0.9, i % 2 ? 4 : 3, 6, 1);
      out(this.pack(this.myAmmo(), 1.2)); if (r < 0.12) { const id = this.rgun('casa'); out({ k: 'gun', id, a: this.mg(gunBy(id)), m: {} }); } else if (r < 0.4) out({ k: 'kit', n: 1 }); else if (r < 0.62) out({ k: 'nade', n: 2 }); else if (r < 0.82) out({ k: 'mod', id: Object.keys(MODS)[Math.random() * 6 | 0] }); else if (r < 0.9) out({ k: 'slow' }); save.feathers += 10; store(); toast('Feliz Natal! +10 penas', 0, 'good');
    },
    frioN(dt) {
      if (this.guest || !this.wave) return; const neve = o => Terrain.bw(-o.z, o.x)[2] > 0.6, P = [...(mode === 'zdown' || mode === 'zover' ? [] : [this.p]), ...(this.net && this.alguem ? this.alguem() : [])], a = P.find(neve), q = this.zs.find(q => q.k === 'noel' && !q.dead);
      if (q) { this.fora = a ? 0 : this.fora + dt; if (this.fora > 14 || P.length && P.every(o => Math.hypot(o.x - q.x, o.z - q.z) > 78)) { this.zs = this.zs.filter(o => o.k !== 'noel' && o.k !== 'duende'); this.fora = 0; toast('Papai Noel voltou para a neve', 0, ''); } return; }
      this.frio = a ? this.frio + dt : Math.max(this.frio - dt * 0.5, 0); if (this.noelw >= this.wave) return; if (this.frio > 22 && !this.sinoN) { this.sinoN = 1; Snd.play('sino'); toast('Você ouve sinos na neve...', 0, 'bad'); } if (this.frio < 32 || !a) { if (this.frio < 5) this.sinoN = 0; return; }
      this.noelw = this.wave; this.frio = 0; this.sinoN = 0; const s = -Math.sin(a.yaw || 0), c = -Math.cos(a.yaw || 0), n = this.novoZ('noel', a.x + s * 21, a.z + c * 21); n.hp = n.mx = (900 + 330 * this.wave) * (1 + 0.4 * (P.length - 1)); n.sp = KIND.noel.sp * (1 + Math.min(this.wave * 0.015, 0.25)); n.t1 = 4; for (let i = 0; i < 5; i++) this.novoZ('duende', n.x + Math.sin(i * 1.26) * 4, n.z + Math.cos(i * 1.26) * 4); toast('Papai Noel Zumbi acordou!', 0, 'big'); Snd.play('hoho'); shake = Math.max(shake, 0.6);
    },
    premioN(q) { // cada pessoa por perto ganha o seu
      if (Math.hypot(q.x - this.p.x, q.z - this.p.z) > 70) return; const p = this.p, x = q.x, y = q.y + 1.4, z = q.z, out = it => this.spill(it, x, y, z, rnd(4), rnd(4)), id = ['fuzil', 'sniper', 'escopeta', 'metranca'][Math.random() * 4 | 0]; out({ k: 'gun', id, a: this.mg(gunBy(id)), m: { rar: this.wave > 6 ? 3 : 2 } }); out(this.pack(AMT[id] || 'leve', 2)); out(this.pack(this.myAmmo(), 2)); for (let i = 0; i < 2; i++) { out({ k: 'kit', n: 1 }); out({ k: 'mod', id: Object.keys(MODS)[Math.random() * 6 | 0] }); } out({ k: 'nade', n: 3 }); out({ k: 'slow' });
      p.wood += 60; p.metal += 60; save.feathers += 80; store(); toast('+60 madeira, +60 sucata, +80 penas', 0, 'good'); Snd.play('fly'); Snd.play('sino');
    },
    hud() {
      hud.call(this); if (this.agar) $('ztip').hidden = true; const b = this.zs.find(q => q.k === 'noel' && !q.dead && q.rise < 0.6); if (!b) return; const e = $('zboss'); e.hidden = false; if (this.ui.zbon !== KIND.noel.n) { this.ui.zbon = KIND.noel.n; e.firstElementChild.textContent = KIND.noel.n; } e.querySelector('.zb div').style.width = clamp(b.hp / b.mx, 0, 1) * 100 + '%';
    },

    // ---------- desenho ----------
    draw(dt) {
      const A = this.zs, p = this.p, f = this.demo ? 0 : this.queda * this.queda * (3 - 2 * this.queda), G = this.agar; this.mal = A.filter(ave); this.zs = this.mal.length ? A.filter(q => !ave(q)) : A;
      for (const q of this.zs) { if (q.atk > 0) { if (!q.ga) { q.ga = 1; q.gp = Math.random() * 3 | 0; q.gm = Math.random() < 0.5 ? 1 : -1; } const u = Math.min(q.atk / 0.85, 1); q.tor = q.gp === 2 ? 0 : q.gm * kf(u, [[0, 0], [0.3, 0.5], [0.5, -0.6], [1, 0]]); } else { q.ga = 0; q.tor = 0; } }
      const y = p.y, pit = p.pit, inc = this.incl; if (f > 0) { p.y -= 1.22 * f; p.pit = lerp(pit, 0.72, f) + (G && G.e || 0) * 0.05; this.incl = (inc || 0) + f * 0.1 + Math.sin(this.t * 7) * 0.025 * f; } let q = null; if (G) { q = G.q; q.st = -1.37 * f + (G.e || 0) * 0.22; q.atk = 0.41; q.gp = 2; q.tor = Math.sin(this.t * 11) * 0.12; q.ga = 1; q.y = y; }
      draw.call(this, dt); if (q) { q.st = 0; q.atk = 0; } if (f > 0) { p.y = y; p.pit = pit; this.incl = inc; } this.zs = A;
    },
    xdraw(o, put, F) {
      xdraw.call(this, o, put, F); if (this.demo) return; const p = this.p, T = this.t, M = this.misc; if (this.agar || this.queda > 0.25 || T < this.empt + 0.3) { this.gun.visible = false; if (this.fa) this.fa.visible = this.fist.visible = false; }
      for (const q of this.mal) { const f = q.dead ? Math.min(q.dead * 4, 1) : 0, vy = q.oy === undefined ? q.vy || 0 : (q.y - (q.ly === undefined ? q.y : q.ly)) * 40; q.ly = q.y; q.pt = lerp(q.pt || 0, clamp(vy / 13, -1, 0.7), 0.15); o.position.set(q.x, q.y + (q.dead ? 0 : Math.sin(q.ph) * 0.12), q.z); o.rotation.set(q.pt + (q.atk ? Math.sin(q.atk * 12) * 0.4 : 0) + (q.hit || 0) * 0.5, q.yaw + Math.PI, f * 2.6 + q.dead * 3 * (q.y > this.g(q.x, q.z) + 0.3 ? 1 : 0), 'YXZ'); o.scale.setScalar(1.25); put(M.gmal, 'gmal'); }
      o.rotation.set(0, 0, 0, 'XYZ'); o.scale.setScalar(1);
      for (const a of this.natal) {
        const e = a.e, l = Math.hypot(e.x - p.x, -e.d - p.z); if (l > 110) continue; if (a.luz && !e.gone && !e.wob && !e.tilt) { o.position.set(e.x, e.y, -e.d); o.rotation.set(0, e.r, 0); o.scale.setScalar(e.s); const b = (T * 1.6 + a.h) % 3; if (b < 2) put(M.nluz0, 'nluz0'); if (b > 1) put(M.nluz1, 'nluz1'); put(M.nest, 'nest'); }
        if (a.cab) { o.position.set(e.x, e.y, -e.d); o.rotation.set(0, e.r, 0); o.scale.setScalar(1); put(M.ncab, 'ncab'); } if (l > 75) continue; if (a.g && !this.mem.open.has(a.k)) { o.position.set(a.gx, a.gy - 0.03, a.gz); o.rotation.set(0, a.h, 0); o.scale.setScalar(1.1); const k = 'pres' + (a.h % 4 ? 1 : 0); put(M[k], k); } if (a.bon) { o.position.set(a.bx, a.by - 0.05, a.bz); o.rotation.set(0, a.h * 1.7, 0); o.scale.setScalar(1); put(M.boneco, 'boneco'); }
      }
      for (const h of this.hs) if (Terrain.bw(-h.z, h.x)[2] > 0.5 && Math.hypot(h.x - p.x, h.z - p.z) < 90) { o.position.set(h.x, h.y, h.z); o.rotation.set(0, h.e.r, 0); o.scale.setScalar(1); put(M.ncasa, 'ncasa'); }
      if (this.rocks.length && this.zs.some(q => q.k === 'noel')) for (const r of this.rocks) { o.position.set(r.x, r.y - 0.5, r.z); o.rotation.set(r.r, r.r, 0); o.scale.setScalar(2.9); put(M.pres0, 'pres0'); }
      // mãos empurrando e a bota
      const perto = (k, x, y, z, a, b, c) => { o.scale.setScalar(1); o.position.set(x, y, z).applyMatrix4(cam.matrixWorld); o.quaternion.copy(cam.quaternion).multiply(qt.setFromEuler(eu.set(a, b, c))); put(M[k], k); }, A = this.agar, em = (T - this.empt) / 0.3, ch = (T - this.chut) / 0.42;
      if (mode === 'zplay' && A && this.queda > 0.4) { const e = A.e || 0, w = Math.sin(T * 13) * 0.012; perto('maoz', 0.17, -0.2 + w + e * 0.05, -0.47 - e * 0.13, 0.25, 0.22, -0.15); perto('maoz', -0.17, -0.2 - w + e * 0.05, -0.47 - e * 0.13, 0.25, -0.22, 0.15); } else if (mode === 'zplay' && em >= 0 && em < 1) { const e = Math.sin(em * Math.PI); perto('maoz', 0.15, -0.26 + e * 0.08, -0.3 - e * 0.38, 0.2, 0.2, -0.1); perto('maoz', -0.15, -0.26 + e * 0.08, -0.3 - e * 0.38, 0.2, -0.2, 0.1); }
      if (mode === 'zplay' && ch >= 0 && ch < 1) { const e = Math.sin(Math.min(ch * 1.25, 1) * Math.PI); perto('bota', 0.05, -0.42 + e * 0.3, -0.35 - e * 0.75, 0.25 - e * 0.2, 0.05, 0.05); } o.rotation.set(0, 0, 0, 'XYZ'); o.scale.setScalar(1);
    },
  });
}
