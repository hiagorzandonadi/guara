// Som 100% sintetizado: um baião que ganha camadas conforme o bando cresce, vento e efeitos.
const Snd = {
  on: true, songs: false, ctx: null, level: 0,
  start() {
    if (this.ctx) { this.ctx.resume().catch(() => {}); return; }
    try {
      const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.out = c.createGain(); this.out.gain.value = this.on ? 0.8 : 0; const cp = c.createDynamicsCompressor(); this.out.connect(cp); cp.connect(c.destination);
      this.mus = c.createGain(); this.mus.gain.value = 0.5; this.mus.connect(this.out);
      const dl = c.createDelay(1), fb = c.createGain(), dg = c.createGain(); dl.delayTime.value = 0.42; fb.gain.value = 0.32; dg.gain.value = 0.28; this.mus.connect(dg); dg.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(this.out);
      const b = this.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
      const loop = (type, f, q) => { const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(this.out); s.start(); return { fl, g }; };
      this.wind = loop('bandpass', 500, 0.7); this.slide = loop('highpass', 2600, 0.4); this.storm = loop('lowpass', 160, 0.8);
      this.step = 0; this.t = c.currentTime + 0.1; this.timer = setInterval(() => this.tick(), 60);
    } catch (e) { this.ctx = null; }
  },
  mute(v) { this.on = !v; if (this.ctx) this.out.gain.setTargetAtTime(v ? 0 : 0.8, this.ctx.currentTime, 0.05); },
  sleep(v) { if (this.ctx) (v ? this.ctx.suspend() : this.ctx.resume()).catch(() => {}); },
  tone(f, t, len, vol, type = 'triangle', to, out) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(out || this.mus); o.start(t); o.stop(t + len + 0.02); },
  hiss(t, len, vol, f, type = 'highpass', out) { const c = this.ctx, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; fl.type = type; fl.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(fl); fl.connect(g); g.connect(out || this.mus); s.start(t, Math.random()); s.stop(t + len); },
  // escala nordestina (lídio com sétima menor) em ré
  SC: [0, 2, 4, 6, 7, 9, 10], CH: [0, 0, 5, 0, 0, 4, 5, 0],
  note(i) { const o = Math.floor(i / 7), k = ((i % 7) + 7) % 7; return 146.83 * 2 ** ((this.SC[k] + 12 * o) / 12); },
  tick() {
    const c = this.ctx; if (c.state !== 'running') return; if (!this.songs) { this.t = c.currentTime + 0.05; return; } if (this.t < c.currentTime - 0.3) this.t = c.currentTime + 0.05;
    while (this.t < c.currentTime + 0.2) {
      const s = this.step % 16, bar = Math.floor(this.step / 16), t = this.t, L = this.level, root = this.CH[bar % 8];
      if (s % 8 === 0 || s % 8 === 3) this.tone(s % 8 ? 95 : 120, t, 0.28, 0.6, 'sine', 45);
      if (s % 8 === 6 && L > 0) this.hiss(t, 0.09, 0.22, 1400, 'bandpass');
      if (L > 0) this.hiss(t, 0.04, s % 2 ? 0.05 : 0.09, 7000);
      if (s % 2 === 0 && L > 1) this.tone(s % 4 ? 2450 : 1850, t, 0.07, 0.05, 'square');
      if ([0, 3, 6, 8, 11, 14].includes(s)) this.tone(this.note(root - 7) / 2, t, 0.32, 0.36);
      const pat = [0, 2, 4, 7, 4, 2, 4, 5][(s >> 1)] + root;
      if (s % 2 === 0) this.tone(this.note(pat + 7), t, 0.5, 0.13);
      if (L > 1) { const h = Terrain.h1.call({ seed: 5 }, (bar % 4) * 16 + s + (bar % 8 > 3 ? 64 : 0)); if (h > 0.52 && s % 2 === 0 || h > 0.86) { const f = this.note(root + 14 + Math.floor(h * 97) % 6); this.tone(f, t, 0.32, 0.085, 'sawtooth', f * 0.998); } }
      if (L > 2 && s % 4 === 2) this.tone(this.note(root + 16), t, 0.2, 0.1, 'square');
      this.t += 60 / 112 / 4; this.step++;
    }
  },
  amb(v, ground, water, near) {
    if (!this.ctx) return; const t = this.ctx.currentTime, k = clamp(v / 75, 0, 1);
    this.wind.g.gain.setTargetAtTime(k * k * 0.26, t, 0.1); this.wind.fl.frequency.setTargetAtTime(300 + k * 1100, t, 0.1);
    this.slide.g.gain.setTargetAtTime(ground ? 0.03 + k * 0.07 : 0, t, 0.04); this.slide.fl.frequency.setTargetAtTime(water ? 900 : 2800, t, 0.05); this.storm.g.gain.setTargetAtTime(near * 0.9, t, 0.2);
  },
  // garganta de zumbi: serra + ar rouco passando por três ressonâncias de boca, com lado e distância
  VZ: { groan: [1.5, 0.75, 1, 1.12, 0.74, 330, 560], atk: [0.62, 0.85, 1.35, 2.1, 1.2, 480, 860], pain: [0.26, 0.6, 1.7, 1.9, 1.1, 620, 480], die: [1.25, 0.7, 1.5, 1.6, 0.5, 700, 300] }, nv: 0,
  voz(k, d, pan, pit, slow) {
    const c = this.ctx; if (!c || c.state !== 'running' || this.nv > 6 || (this.nv > 3 && k === 'groan')) return; const [L, V, a, b, z, m0, m1] = this.VZ[k], t = c.currentTime + 0.01, len = L * (0.85 + Math.random() * 0.4) * (slow ? 1.7 : 1) * (pit < 60 ? 1.35 : 1), f = pit * (slow ? 0.62 : 1) * (0.94 + Math.random() * 0.12), vol = V * (pit < 60 ? 1.7 : 1) / (1 + (d / 7) ** 1.5), w = pit < 60 ? 0.8 : 1;
    const G = c.createGain(), lp = c.createBiquadFilter(), src = c.createGain(), rt = c.createGain(), out = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); if (out.pan) out.pan.value = pan * 0.75; lp.type = 'lowpass'; lp.frequency.value = Math.max(4200 - d * 110, 700);
    G.gain.setValueAtTime(0.0001, t); G.gain.linearRampToValueAtTime(vol, t + len * (k === 'groan' ? 0.25 : 0.08)); G.gain.setValueAtTime(vol * 0.9, t + len * 0.55); G.gain.exponentialRampToValueAtTime(0.0001, t + len);
    const o = c.createOscillator(), o2 = c.createOscillator(), n = c.createBufferSource(), ng = c.createGain(), r = c.createOscillator(), rg = c.createGain(); o.type = o2.type = 'sawtooth'; n.buffer = this.nb; n.loop = true; ng.gain.value = k === 'groan' ? 0.3 : 0.5;
    for (const [q, e] of [[o, 1], [o2, 1.013]]) { q.frequency.setValueAtTime(f * a * e, t); q.frequency.linearRampToValueAtTime(f * b * e, t + len * 0.35); q.frequency.exponentialRampToValueAtTime(f * z * e, t + len); q.connect(src); }
    n.connect(ng); ng.connect(src); src.gain.value = 0.55; r.type = 'square'; r.frequency.setValueAtTime(24 + Math.random() * 10, t); r.frequency.linearRampToValueAtTime(15, t + len); rg.gain.value = 0.4; r.connect(rg); rg.connect(rt.gain); rt.gain.value = 0.6; src.connect(rt);
    for (const [x, q, g] of [[1, 5, 1.5], [2.3, 7, 0.95], [5.2, 9, 0.4]]) { const b = c.createBiquadFilter(), bg = c.createGain(); b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(m0 * x * w, t); b.frequency.linearRampToValueAtTime(m1 * x * w, t + len * 0.4); b.frequency.linearRampToValueAtTime(m0 * x * w * 0.85, t + len); bg.gain.value = g * 2.2; rt.connect(b); b.connect(bg); bg.connect(lp); }
    lp.connect(G); G.connect(out); out.connect(this.out); this.nv++; for (const q of [o, o2, r]) { q.start(t); q.stop(t + len + 0.03); } n.start(t, Math.random()); n.stop(t + len + 0.03); o.onended = () => { this.nv--; out.disconnect(); };
  },
  play(k, n = 0) {
    if (!this.ctx || this.ctx.state !== 'running') return; const t = this.ctx.currentTime, o = this.out;
    if (k === 'feather') this.tone(this.note(14 + n % 8), t, 0.18, 0.13, 'triangle', 0, o);
    if (k === 'perfect') [0, 2, 4, 7].forEach((i, j) => this.tone(this.note(14 + i + n % 4), t + j * 0.05, 0.35, 0.16, 'triangle', 0, o));
    if (k === 'flip') this.hiss(t, 0.25, 0.2, 900, 'bandpass', o);
    if (k === 'land') this.tone(130, t, 0.18, 0.4, 'sine', 50, o);
    if (k === 'crash') { this.tone(170, t, 0.4, 0.6, 'sawtooth', 40, o); this.hiss(t, 0.5, 0.5, 700, 'lowpass', o); }
    if (k === 'kite') { this.tone(500, t, 0.3, 0.2, 'triangle', 1500, o); this.hiss(t, 0.2, 0.15, 2000, 'bandpass', o); }
    if (k === 'fly') [0, 4, 7, 9, 11, 14].forEach((i, j) => this.tone(this.note(7 + i), t + j * 0.07, 0.8, 0.17, 'triangle', 0, o));
    if (k === 'over') [7, 4, 2, 0].forEach((i, j) => this.tone(this.note(7 + i), t + j * 0.16, 0.6, 0.17, 'triangle', 0, o));
    if (k === 'chop') { this.tone(n ? 120 : 240, t, n ? 0.4 : 0.1, 0.4, 'triangle', n ? 40 : 110, o); this.hiss(t, n ? 0.5 : 0.09, 0.45, n ? 700 : 1500, 'bandpass', o); }
    if (k === 'build') { for (const d of [0, 0.09]) { this.tone(330, t + d, 0.07, 0.3, 'triangle', 170, o); this.hiss(t + d, 0.05, 0.35, 1900, 'bandpass', o); } }
    if (k === 'swap') { this.hiss(t, 0.05, 0.35, 1800, 'bandpass', o); this.hiss(t + 0.12, 0.05, 0.4, 1100, 'bandpass', o); }
    if (k === 'shot' && n > 0.5) { this.hiss(t, 0.45, 0.8, 520, 'lowpass', o); this.tone(110, t, 0.25, 0.7, 'square', 28, o); }
    if (k === 'shot') { this.hiss(t, 0.16, 0.55, 900 + Math.random() * 300, 'lowpass', o); this.hiss(t, 0.05, 0.4, 2600, 'highpass', o); this.tone(170, t, 0.11, 0.55, 'square', 42, o); this.hiss(t + 0.05, 0.4, 0.07, 500, 'lowpass', o); }
    if (k === 'hit') this.tone(720, t, 0.05, 0.1, 'square', 300, o);
    if (k === 'headshot') { this.tone(1500, t, 0.09, 0.16, 'triangle', 700, o); this.hiss(t, 0.12, 0.25, 1100, 'bandpass', o); }
    if (k === 'die') this.tone(130 + Math.random() * 50, t, 0.45, 0.16, 'sawtooth', 48, o);
    if (k === 'groan') { const big = n > 99, v = clamp(1 - (n % 100) / 24, 0, 1) * 0.13, f = big ? 48 : 75 + Math.random() * 40; this.tone(f, t, 0.9, v, 'sawtooth', f * 0.7, o); this.tone(f * 1.52, t + 0.05, 0.7, v * 0.6, 'sawtooth', f, o); }
    if (k === 'reload') { // trava, pente sai, pente encaixa, ferrolho vai e volta
      const D = n || 1.5, clk = (d, f, v) => { this.hiss(t + d, 0.028, v, f, 'bandpass', o); this.tone(f * 0.55, t + d, 0.03, v * 0.35, 'square', f * 0.3, o); }, ting = d => { for (const [f, v] of [[2740, 0.05], [4130, 0.03], [5870, 0.02]]) this.tone(f, t + d, 0.22, v, 'sine', f * 0.99, o); };
      clk(D * 0.1, 3200, 0.55); this.hiss(t + D * 0.13, 0.14, 0.24, 1300, 'bandpass', o); clk(D * 0.22, 1500, 0.3); this.hiss(t + D * 0.5, 0.1, 0.2, 900, 'bandpass', o); this.tone(230, t + D * 0.6, 0.1, 0.75, 'triangle', 62, o); clk(D * 0.6, 2100, 0.8); ting(D * 0.6);
      this.hiss(t + D * 0.77, 0.09, 0.32, 2300, 'bandpass', o); clk(D * 0.8, 2700, 0.5); this.tone(330, t + D * 0.92, 0.09, 0.7, 'triangle', 85, o); clk(D * 0.92, 3600, 0.95); ting(D * 0.92);
    }
    if (k === 'bubble') { const f = 380 + Math.random() * 520; this.tone(f, t, 0.055, 0.5, 'sine', f * 2.9, o); this.tone(f * 1.7, t + 0.028, 0.035, 0.26, 'sine', f * 4.2, o); this.hiss(t + 0.045, 0.022, 0.2, 5200, 'bandpass', o); if (Math.random() < 0.35) this.tone(f * 0.6, t + 0.04, 0.09, 0.22, 'sine', f * 1.5, o); }
    if (k === 'rocket') { this.hiss(t, 0.9, 0.6, 900, 'bandpass', o); this.hiss(t, 0.18, 0.9, 300, 'lowpass', o); this.tone(90, t, 0.35, 0.8, 'square', 30, o); }
    if (k === 'turret') { const v = clamp(1 - n / 45, 0, 1) * 0.3; if (v > 0.02) { this.hiss(t, 0.09, v, 1500, 'lowpass', o); this.tone(240, t, 0.06, v * 0.7, 'square', 70, o); } }
    if (k === 'pin') { this.hiss(t, 0.09, 0.16, 700, 'bandpass', o); this.hiss(t + 0.16, 0.03, 0.4, 3400, 'bandpass', o); this.tone(3100, t + 0.17, 0.25, 0.06, 'sine', 3050, o); }
    if (k === 'knife') { this.hiss(t, 0.14, 0.3, 3800, 'bandpass', o); this.tone(4300, t + 0.05, 0.4, 0.05, 'sine', 4250, o); }
    if (k === 'boom') { this.hiss(t, 0.06, 0.9 * n, 2600, 'highpass', o); this.hiss(t, 1.7, 1.1 * n, 300, 'lowpass', o); this.hiss(t + 0.05, 0.6, 0.6 * n, 900, 'lowpass', o); this.tone(95, t, 0.9, 1.1 * n, 'sine', 22, o); for (let i = 0; i < 5; i++) this.hiss(t + 0.35 + Math.random() * 0.8, 0.05, 0.1 * n, 1800, 'bandpass', o); }
    if (k === 'bite') { this.hiss(t, 0.15, 0.5, 700, 'bandpass', o); this.tone(210, t, 0.2, 0.35, 'sawtooth', 80, o); }
    if (k === 'horn') { this.tone(110, t, 1.1, 0.3, 'sawtooth', 104, o); this.tone(165, t + 0.05, 1.1, 0.2, 'sawtooth', 155, o); }
    if (k === 'ui') this.tone(this.note(14), t, 0.1, 0.12, 'triangle', 0, o);
  },
};
