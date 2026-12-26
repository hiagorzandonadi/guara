// Prancha de verdade: joga no chão, sobe em cima, desce e ela fica onde parou.
{
  const xreset = Z.xreset, xstep = Z.xstep, xdraw = Z.xdraw, near = Z.near, use = Z.use, equip = Z.equip;
  Object.assign(Z, {
    brd: null, foot: null,
    xreset() { this.brd = null; this.foot = null; xreset.call(this); },
    putBoard(v, up) { const p = this.p, s = -Math.sin(p.yaw), c = -Math.cos(p.yaw), d = v ? 0.6 : 0; this.brd = { x: p.x + s * d, y: p.y + up, z: p.z + c * d, vx: s * v + p.vx * 0.6, vy: v ? 2.4 : 0, vz: c * v + p.vz * 0.6, yaw: p.yaw, spin: v ? 1 : 0, on: 0 }; },
    board() {
      this.toggle(false); if (this.car || this.fly) return; if (this.G.board) return this.offBoard();
      if (this.brd) { this.brd = null; Snd.play('swap'); toast('Prancha guardada', 0, ''); return; }
      this.putBoard(2.6, 1.1); this.p.swap = 1; Snd.play('swap');
    },
    onBoard() { const p = this.p, i = this.guns.findIndex(q => q.g.board); if (i < 0) return; this.foot = this.guns[p.w]; this.brd = null; p.slide = 0; this.btilt = 0; this.bvy = undefined; equip.call(this, i); shake = Math.max(shake, 0.12); },
    offBoard() { const i = this.guns.indexOf(this.foot); this.equip(i >= 0 && !this.foot.g.board ? i : this.guns.findIndex(q => !q.g.board)); },
    equip(i) { const was = this.G.board; equip.call(this, i); if (was && !this.G.board && !this.demo) this.putBoard(0, 0.15); },
    near() {
      const n = near.call(this), p = this.p, b = this.brd; if (this.demo || this.car || this.fly || n && n.k !== 'nowolf') return n;
      if (b && b.on && Math.hypot(b.x - p.x, b.z - p.z) < 2.6 && Math.abs(b.y - p.y) < 1.5) return { k: 'brd', b: 'Subir', t: 'subir na prancha' };
      return this.G.board && Math.hypot(p.vx, p.vz) < 4 ? { k: 'unbrd', b: 'Descer', t: 'descer da prancha' } : n;
    },
    use(...a) { const n = this.near(); if (n && n.k === 'brd') return this.onBoard(); if (n && n.k === 'unbrd') return this.offBoard(); return use.apply(this, a); },
    xstep(dt) {
      xstep.call(this, dt); if (this.demo) return; if (this.G.board && (this.car || this.fly)) this.offBoard(); const b = this.brd; if (!b) return;
      if (!b.on) { b.vy -= 14 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; this.hwalls(b, 0.6); this.walls(b, 0.6, b.y, b.y + 0.4); }
      const g = this.floorY(b.x, b.z, b.y + 0.6); if (b.y <= g || b.on) { if (!b.on) { for (let i = 0; i < 9; i++) puff(b.x + rnd(0.7), g + 0.1, b.z + rnd(0.7), rnd(2), 0.8 + Math.random() * 1.4, rnd(2), 0.4, 0.6, 0, 12, 0.5); Snd.play('land'); b.on = 1; b.spin = 0; } b.y = g; }
    },
    xdraw(o, put, F) {
      xdraw.call(this, o, put, F); const b = this.brd; if (!b) return; const s = Math.sin(b.yaw), c = Math.cos(b.yaw), G = (x, z) => this.floorY(x, z, b.y + 0.6);
      const f = b.on ? Math.atan2(G(b.x - s, b.z - c) - G(b.x + s, b.z + c), 2) : b.spin * b.vy * 0.12, r = b.on ? Math.atan2(G(b.x + c * 0.4, b.z - s * 0.4) - G(b.x - c * 0.4, b.z + s * 0.4), 0.8) : 0;
      o.position.set(b.x, b.y + 0.1, b.z); o.rotation.set(f, b.yaw, r, 'YXZ'); o.scale.setScalar(1); put(this.misc.board, 'board'); o.rotation.set(0, 0, 0, 'XYZ');
    },
  });
}
