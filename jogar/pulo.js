// Pular a janela: apoia as duas mãos no parapeito, passa uma perna, passa a outra e cai do outro lado.
{
  const { draw, xdraw } = Z, eu = new THREE.Euler(), qt = new THREE.Quaternion(), sm = x => x * x * (3 - 2 * x), fx = (u, a, b) => sm(clamp((u - a) / (b - a), 0, 1));
  Object.assign(Z, {
    janP(v, u) { // caminho do corpo: apoia, sobe, atravessa, cai
      const p = this.p, e = fx(u, 0.02, 0.2) * 0.2 + fx(u, 0.26, 0.78) * 0.8; p.x = lerp(v.a[0], v.b[0], e); p.z = lerp(v.a[2], v.b[2], e); p.y = lerp(v.a[1], v.b[1], fx(u, 0.6, 0.86)) + (fx(u, 0.12, 0.42) - fx(u, 0.6, 0.86)) * 0.62 - Math.sin(clamp((u - 0.84) / 0.16, 0, 1) * Math.PI) * 0.16;
      if (!v.s1 && u > 0.16) { v.s1 = 1; Snd.play('passo', 1); } if (!v.s2 && u > 0.84) { v.s2 = 1; Snd.play('land'); }
    },
    draw(dt) {
      const v = this.vau, p = this.p; if (!v || v.k !== 'jan' || mode !== 'zplay') return draw.call(this, dt); const u = clamp(v.t / v.d, 0, 1), pit = p.pit, inc = this.incl, k = calm ? 0.35 : 1, s = Math.sin(u * Math.PI);
      p.pit = lerp(pit, -0.42, s * 0.8 * k); this.incl = (inc || 0) + (fx(u, 0.18, 0.42) - fx(u, 0.58, 0.9)) * 0.2 * k; draw.call(this, dt); p.pit = pit; this.incl = inc;
    },
    xdraw(o, put, F) {
      xdraw.call(this, o, put, F); const v = this.vau; if (!v || v.k !== 'jan' || mode !== 'zplay') return; const u = clamp(v.t / v.d, 0, 1), M = this.misc; this.gun.visible = false; if (this.fa) this.fa.visible = this.fist.visible = false;
      const perto = (k, x, y, z, a, b, c) => { o.scale.setScalar(1); o.position.set(x, y, z).applyMatrix4(cam.matrixWorld); o.quaternion.copy(cam.quaternion).multiply(qt.setFromEuler(eu.set(a, b, c))); put(M[k], k); };
      const ch = fx(u, 0, 0.16), vai = fx(u, 0.22, 0.62), sai = fx(u, 0.6, 0.78), y = lerp(-0.62, -0.2, ch) - vai * 0.12 - sai * 0.4, z = lerp(-0.4, -0.64, ch) + vai * 0.26 + sai * 0.1; if (u < 0.8) { perto('maoz', 0.2, y, z, -0.5 + vai * 0.2, 0.05, -0.1); perto('maoz', -0.2, y - 0.01, z, -0.5 + vai * 0.2, -0.05, 0.1); }
      for (const [i, a] of [[1, 0.24], [-1, 0.38]]) { const w = fx(u, a, a + 0.24), d = fx(u, a + 0.26, a + 0.46); if (w > 0 && d < 1) perto('bota', 0.15 * i + (1 - w) * 0.42, -0.72 + w * 0.5 - d * 0.6, -0.5 - w * 0.42 + d * 0.1, 0.62 - w * 0.34 + d * 0.3, 0.1 * i + (1 - w) * 0.55, (1 - w) * -0.6); }
      o.rotation.set(0, 0, 0, 'XYZ'); o.scale.setScalar(1);
    },
  });
}