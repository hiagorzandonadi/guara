// Deslizar: impulso, curva com A/D e com o olhar, ladeira acelera, pulo aproveita o embalo, pernas na tela e som de raspar.
Snd.skid = function (v) { // raspada contínua, segue a velocidade
  const c = this.ctx; if (!c || c.state !== 'running') return; if (!this.sk) { if (!v) return; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; s.loop = true; f.type = 'bandpass'; f.Q.value = 0.6; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(this.out); s.start(); this.sk = { f, g }; }
  this.sk.g.gain.setTargetAtTime(v ? 0.1 + v * 0.02 : 0, c.currentTime, v ? 0.03 : 0.07); this.sk.f.frequency.setTargetAtTime(320 + v * 75, c.currentTime, 0.05);
};
{
  const play = Snd.play; Snd.play = function (k, n = 0) {
    if (k !== 'slidein' && k !== 'slideout') return play.call(this, k, n); if (!this.ctx || this.ctx.state !== 'running') return; const t = this.ctx.currentTime, o = this.out;
    if (k === 'slidein') { this.tone(120, t, 0.16, 0.4, 'sine', 48, o); this.hiss(t, 0.24, 0.35, 900, 'bandpass', o); this.hiss(t + 0.03, 0.4, 0.16, 2400, 'bandpass', o); } else { this.tone(95, t, 0.09, 0.22, 'sine', 55, o); this.hiss(t, 0.12, 0.2, 650, 'bandpass', o); }
  };
  const xinit = Z.xinit, xreset = Z.xreset, xstep = Z.xstep, xdraw = Z.xdraw, si = Sh.init;
  const LEGS = () => {
    const P = '#48503e', Q = '#3f4637', B = '#33261d', S = '#17130f', p = [];
    const leg = (h, k, a, r) => p.push(log(h, k, 0.098, P), log(k, a, 0.074, Q), part(Sph(0.092, 12, 9), '#2d3229', { p: k, s: [1, 0.9, 1.1] }), part(Cyl(0.082, 0.078, 0.13, 12), B, { p: [a[0], a[1] + 0.02, a[2] + 0.03], r: [r + 0.9, 0, 0] }), part(Box(0.125, 0.12, 0.27), B, { p: [a[0], a[1] + 0.05, a[2] - 0.08], r: [r, 0, 0] }), part(Box(0.135, 0.035, 0.31), S, { p: [a[0], a[1] - 0.02, a[2] - 0.1], r: [r, 0, 0] }));
    leg([0.15, 0.24, -0.05], [0.17, 0.27, -0.64], [0.15, 0.12, -1.2], 0.85); leg([-0.15, 0.24, -0.05], [-0.27, 0.36, -0.56], [-0.2, 0.1, -0.9], 0.2); return merge(p);
  };
  Sh.init = function () { si.call(this); Z.legs.layers.set(0); };
  Object.assign(Z, {
    sl: null, slk: 0, slr: 0, slf: 0, slb: 0, slm: 0,
    xinit(im) { xinit.call(this, im); this.legs = new THREE.Mesh(LEGS(), M.obj); this.legs.frustumCulled = false; this.legs.visible = false; scene.add(this.legs); },
    xreset() { xreset.call(this); this.sl = null; this.slk = this.slr = this.slf = this.slb = 0; Snd.skid(0); },
    slideGo() {
      const p = this.p, v = Math.hypot(p.vx, p.vz); if (this.car || this.fly || this.climb || this.G.board) return; if (this.sl) { if (this.sl.t > 0.25) this.slideEnd(); return; } if (p.air) { this.slb = this.touch ? 0.3 : 0; return; } if (p.scd > 0 || v < 4.5) return;
      const n = Math.max(v, Math.min(v * 1.25 + 3.2, 15.5 * Math.min(p.spd, 1.4))); p.vx *= n / v; p.vz *= n / v; this.slm = Math.atan2(-p.vx, -p.vz); this.sl = { t: 0, air: 0, lean: 0 }; p.slide = 1; this.slb = 0; this.hits = new Set(); this.ev('slide'); if (!this.demo) Snd.play('slidein');
      for (let i = 0; i < 12; i++) puff(p.x + rnd(0.8), p.y + 0.1, p.z + rnd(0.8), rnd(4) - p.vx * 0.15, 0.8 + Math.random() * 2, rnd(4) - p.vz * 0.15, 0.6, 0.6);
    },
    slideEnd(q) { this.sl = null; this.p.slide = 0; this.p.scd = 0.35; if (!this.demo && !q) Snd.play('slideout'); },
    xstep(dt) {
      const p = this.p; this.slb -= dt; if (this.slb > 0 && !p.air) this.slideGo();
      const vx = p.vx, vz = p.vz, on = this.sl; if (on) p.slide = 5; xstep.call(this, dt); let v = 0, lean = 0;
      if (on) {
        if (this.car || this.fly || this.G.board || this.climb) this.slideEnd(1); else {
          p.slide = 1; p.vx = vx; p.vz = vz; v = Math.hypot(vx, vz) || 0.01; on.t += dt; on.air = p.air ? on.air + dt : 0;
          if (p.air && (p.vy > 3 || on.air > 0.35)) this.slideEnd(1); // pulou: sai voando com o embalo
          else {
            const k = this.keys, mx = clamp((k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0) + (this.joy ? this.joy.x : 0), -1, 1), old = this.slm, dy = Math.atan2(Math.sin(p.yaw - old), Math.cos(p.yaw - old)); let m = Math.atan2(-vx, -vz);
            m += -mx * 1.15 * dt + (Math.abs(dy) < 1.5 ? clamp(dy * 3.2, -1.5, 1.5) * dt : 0); lean = clamp((m - Math.atan2(-vx, -vz)) / dt, -1.6, 1.6);
            const sx = -Math.sin(m), sz = -Math.cos(m), gr = p.air ? 0 : (this.g(p.x + sx * 0.6, p.z + sz * 0.6) - this.g(p.x - sx * 0.6, p.z - sz * 0.6)) / 1.2, wet = this.g(p.x, p.z) < -0.1 ? 9 : 0;
            v = clamp(v - (gr * 15 + (p.air ? 0 : on.t < 0.22 ? 1.5 : 5.2 + Math.min(on.t, 2) * 2.2 + wet)) * dt, 0, 17); p.vx = sx * v; p.vz = sz * v; this.slm = m;
            if (!p.air && Math.random() < dt * 45) { const s = Math.random() < 0.5 ? -1 : 1; puff(p.x + sx * 0.9 - sz * s * 0.3, p.y + 0.08, p.z + sz * 0.9 + sx * s * 0.3, -sz * s * (1 + v * 0.16) + sx * v * 0.3, 0.6 + Math.random() * v * 0.12, sx * s * (1 + v * 0.16) + sz * v * 0.3, 0.35, 0.5); }
            if (v < 4.3 || on.t > (gr < -0.12 ? 2.4 : 1.3)) this.slideEnd();
          }
        }
      }
      const live = !!this.sl, e = r => 1 - Math.exp(-r * dt); this.slk += ((live ? 1 : 0) - this.slk) * e(live ? 13 : 8); this.slr += ((live ? 0.045 + lean * 0.055 : 0) - this.slr) * e(8); this.slf += ((live ? 3 + v * 0.55 : 0) - this.slf) * e(live ? 10 : 6);
      this.eh -= this.slk * 0.13 - (live && !p.air && !calm ? Math.sin(this.t * 41) * 0.006 * Math.min(v / 14, 1) : 0); if (!this.demo) Snd.skid(live && !p.air && mode === 'zplay' ? v : 0);
    },
    xdraw(o, put, F) {
      xdraw.call(this, o, put, F); const p = this.p, k = this.slk, L = this.legs; L.visible = k > 0.06 && !this.demo && !this.car && !this.fly && !this.G.board && mode === 'zplay'; if (!L.visible) { if (mode !== 'zplay') Snd.skid(0); return; }
      const b = (1 - k) * 0.75, d = this.sl ? Math.sin(this.t * 34) * 0.006 : 0; L.rotation.set(-0.02 - (1 - k) * 0.35, this.slm, this.slr * 1.4, 'YXZ'); L.position.set(p.x + Math.sin(this.slm) * b, p.y + 0.03 - (1 - k) * 0.28 + d, p.z + Math.cos(this.slm) * b); L.updateMatrixWorld(true);
    },
  });
}
