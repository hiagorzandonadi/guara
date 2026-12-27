// Fogueira: você escolhe o lugar vendo como ela fica, e ela não cai mais solta no chão.
{
  const { place, xstep, keep } = Z, IG = PLANS.length; BHP.fogueira = 140; TRAP.fogueira = 1; MOVEIS.fogueira = [0.45, 0.7]; PLANS.push(['Fogueira', 'fogueira', 8, 0]);
  PIECE.fogueira = () => { const p = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.2832; p.push(part(Sph(0.17, 8, 6), i % 2 ? '#7d7a74' : '#96928a', { p: [Math.cos(a) * 0.62, 0.08, Math.sin(a) * 0.62], s: [1.1, 0.8, 1] })); } for (let i = 0; i < 5; i++) { const a = i * 1.2566; p.push(log([Math.cos(a) * 0.45, 0.06, Math.sin(a) * 0.45], [Math.cos(a) * 0.05, 0.52, Math.sin(a) * 0.05], 0.065, '#6b4527')); } for (const s of [1, -1]) p.push(log([s * 0.72, 0, 0], [s * 0.72, 1.0, 0], 0.035, '#4a3220')); p.push(log([-0.8, 0.98, 0], [0.8, 0.98, 0], 0.028, '#4a3220'), glowPart(Sph(0.2, 10, 8), GLOW(2.6, 0.9, 0.2), { p: [0, 0.22, 0], s: [1.2, 0.9, 1.2] })); return merge(p); };
  { const A = ABAS.find(a => a[0] === 'Móveis'); A[1].splice(1, 0, 'fogueira'); }
  Object.assign(Z, {
    // o botão abre a construção já com a fogueira na mão
    fogueira() { const p = this.p; if (mode !== 'zplay' || this.demo || this.car || this.fly || p.air) return; if (this.build && this.plan === IG) return this.toggle(false); if (p.wood < 8) return toast('A fogueira pede 8 de madeira', 0, 'bad'); this.plan = IG; this.brot = 0; if (!this.build) this.toggle(true); this.plan = IG; if (this.build) toast(this.touch ? 'Escolha o lugar e toque em Colocar' : 'Escolha o lugar e clique para colocar', 0, 'good'); },
    place() {
      const f = PLANS[this.plan][1] === 'fogueira', n = this.builds.length; if (f) { const g = this.ghosts()[0]; if (g && Terrain.h(-g.z, g.x) < 0.1 && g.y < 0.3) { this.p.cd = 0.3; return toast('Na água não acende', 0, 'bad'); } } place.call(this); if (!f || this.builds.length <= n) return;
      Snd.play('acende'); this.fogB(); this.toggle(false); toast(this.p.crua > 0 ? (this.touch ? 'Fogueira acesa. Chegue perto e toque em Assar' : 'Fogueira acesa. Chegue perto e aperte ' + kn('KeyE') + ' para assar') : 'Fogueira acesa. Ela esquenta, ilumina e assa carne', 0, 'good');
    },
    fogB() { if (!this.fogs) return; const S = new Set(); for (const b of this.builds) if (b.k === 'fogueira') { if (!b.fg) b.fg = { x: b.x, y: b.y, z: b.z, n: 0, ok: 0, t: 0, l: 0, meu: 1, px: 1, deB: 1 }; b.fg.y = b.y; S.add(b.fg); if (!this.fogs.includes(b.fg)) this.fogs.push(b.fg); } if (this.fogs.some(f => f.deB && !S.has(f))) this.fogs = this.fogs.filter(f => !f.deB || S.has(f)); },
    xstep(dt) { if (!this.demo && (this.fgT = (this.fgT || 0) - dt) <= 0) { this.fgT = 0.4; this.fogB(); } xstep.call(this, dt); },
    keep() { const F = this.fogs; if (F) this.fogs = F.filter(f => !f.deB); try { keep.call(this); } finally { this.fogs = F; } },
  });
}
