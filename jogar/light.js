// Luz dentro das casas e da sua base, e a foto de cada peça na barra de construir.
{
  const xinit = Z.xinit, xstep = Z.xstep, lit = [null, null];
  const icon = (g, a = 0.95) => { g = g.clone(); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.max(p.getY(i), -0.25)); g.rotateY(a); g.rotateZ(0.32); return gunIcon(g, 88, 64); };
  Object.assign(Z, {
    xinit(im) { xinit.call(this, im); for (const k in PIECE) ICON['p_' + k] = icon(PIECE[k]()); ICON.p_casa = icon(Models.house('#cf9558', '#e2301c'), 2.3); },
    xstep(dt) {
      xstep.call(this, dt); const p = this.p, n = U.uNight.value, L = U.uLamp.value; let h = null, m = 26; for (const o of this.hs) { const l = Math.hypot(o.x - p.x, o.z - p.z); if (l < m && o.y !== undefined) { m = l; h = o; } }
      const B = this.builds.filter(b => !TRAP[b.k] && Math.hypot(b.x - p.x, b.z - p.z) < 14), t = B.length ? { base: 1, x: B.reduce((s, b) => s + b.x, 0) / B.length, y: Math.min(...B.map(b => b.by)) + 2.3, z: B.reduce((s, b) => s + b.z, 0) / B.length } : null;
      [h && { k: h, x: h.x, y: h.y + 2.5, z: h.z, w: 0.75 + n * 0.35 }, t && { k: 1, x: t.x, y: t.y, z: t.z, w: 0.12 + n * 1.0 }].forEach((g, i) => {
        const v = L[i], same = g && lit[i] === g.k; if (!same) { v.w = Math.max(v.w - dt * 4, 0); if (v.w === 0 && g) { lit[i] = g.k; v.set(g.x, g.y, g.z, 0); } return; }
        const f = 1 - Math.exp(-5 * dt); v.x += (g.x - v.x) * f; v.y += (g.y - v.y) * f; v.z += (g.z - v.z) * f; v.w += (g.w - v.w) * f;
      });
    },
  });
}
