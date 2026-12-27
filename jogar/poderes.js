// Poderes novos para escolher depois da noite. Cada um tem nível, e o sorteio prefere os que você ainda não tem.
{
  const { hurt, bite, step, choose, sentry, nextWave, foe } = Z, tem = k => Z.p && Z.p.pw && Z.p.pw[k] || 0, da = k => p => { p.pw = p.pw || {}; p.pw[k] = (p.pw[k] || 0) + 1; }, GR2 = q => q.alv || KIND[q.k] && KIND[q.k].pts > 800;
  KEEP.push('pw');
  CARDS.push(
    ['Segunda chance', 'Uma vez por noite você não morre: volta com 40% da vida', da('volta')], ['Couro de jacaré', 'Recebe 12% menos dano', da('couro')],
    ['Bala elétrica', 'A cada 5 acertos, um raio pula para mais 2 zumbis', da('raio')], ['Bala de fogo', '12% de chance de botar fogo no zumbi', da('fogo')],
    ['Bala gelada', '15% de chance de travar o zumbi', da('gelo')], ['Pulo duplo', 'Pule de novo no ar', da('pulo')],
    ['Executor', 'Zumbi comum com menos de 15% de vida cai na hora', da('exec')], ['Embalo', '8 mortes seguidas dão bala infinita por 3 segundos', da('emb')],
    ['Ímã', 'O que cai no chão vem até você', da('ima')], ['Mão de pedreiro', 'Suas construções por perto se consertam sozinhas', da('pedr')],
    ['Torreteiro', 'Torretas com 25% mais dano e que gastam menos bala', da('torr')], ['Catador', 'Mais sucata de cada zumbi que você mata', da('cata')],
    ['Espinho na pele', 'Zumbi que morde você se machuca', da('espi')], ['Último gás', 'Com pouca vida: 40% mais dano e pernas mais rápidas', da('gas')],
    ['Caçador de chefe', '35% mais dano em chefe, avião e OVNI', da('chefe')], ['Farmácia', 'Mais 1 kit de vida por noite', da('farm')],
    ['Praga do céu', 'A cada 12 segundos um raio cai no zumbi mais forte', da('ceu')],
  );
  const faisca = (a, b) => { const A = V3(a.x, a.y + 1.2, a.z), D = V3(b.x, b.y + 1.2, b.z).sub(A); for (let i = 0; i <= 9; i++) puff(A.x + D.x * i / 9 + rnd(0.3), A.y + D.y * i / 9 + rnd(0.3), A.z + D.z * i / 9 + rnd(0.3), 0, 0, 0, 0.12, 0.22, 4.3, 0, 1); };
  Object.assign(Z, {
    temPoder: tem,
    sorteiaC() { const L = CARDS.map(c => { const n = (this.p.pwn || {})[c[0]] || 0; return { c, n, r: Math.pow(Math.random(), 1 + n * 1.6) }; }).sort((a, b) => b.r - a.r).slice(0, 3); return L.map(q => q.n ? [q.c[0], q.c[1] + `. Vai para o nível ${q.n + 1}`, q.c[2], q.c[0]] : [q.c[0], q.c[1], q.c[2], q.c[0]]); },
    choose(i) { const c = mode === 'zcards' && this.pick[i]; if (c) { const M = this.p.pwn = this.p.pwn || {}; M[c[0]] = (M[c[0]] || 0) + 1; } return choose.call(this, i); },
    nextWave() { nextWave.call(this); if (!this.demo) { this.pwV = 0; const n = tem('farm'); if (n) this.p.kits += n; } },
    hurt(q, d, head, dx, dz, quiet, ...a) {
      if (this.demo || quiet || this.deT || this.emPw || !q || !this.p.pw) return hurt.call(this, q, d, head, dx, dz, quiet, ...a);
      const p = this.p, g = GR2(q); if (g && tem('chefe')) d *= 1 + 0.35 * tem('chefe'); if (tem('gas') && p.hp < p.max * 0.35) d *= 1 + 0.4 * tem('gas'); hurt.call(this, q, d, head, dx, dz, quiet, ...a); if (q.alv) return; this.emPw = 1;
      try {
        if (!q.dead) { if (tem('fogo') && Math.random() < 0.12 * tem('fogo')) this.queima(q, 4); if (tem('gelo') && !g && Math.random() < 0.15 * tem('gelo')) { q.st = Math.max(q.st || 0, 1.6); for (let i = 0; i < 6; i++) puff(q.x + rnd(0.6), q.y + 1 + rnd(0.8), q.z + rnd(0.6), rnd(1), 0.6, rnd(1), 0.16, 0.6, 1, 0, 0.9); } if (tem('exec') && !g && q.hp > 0 && q.hp < (q.mx || q.hp) * (0.08 + 0.07 * tem('exec'))) hurt.call(this, q, q.hp + 9, false, dx, dz, true); }
        if (tem('raio') && (this.pwR = (this.pwR || 0) + 1) >= 5) { this.pwR = 0; const L = this.zs.filter(e => e !== q && !e.dead && !(e.rise > 0.4) && Math.hypot(e.x - q.x, e.z - q.z) < 11).slice(0, 1 + tem('raio')); let u = q; for (const e of L) { faisca(u, e); hurt.call(this, e, d * 0.7, false, 0, 0, true); u = e; } if (L.length) Snd.play('chop'); }
        if (q.dead) { if (tem('cata') && Math.random() < 0.35 * tem('cata')) p.metal += 2; if (tem('emb')) { this.pwE = this.t - (this.pwT || -9) < 4 ? (this.pwE || 0) + 1 : 1; this.pwT = this.t; if (this.pwE >= 8) { this.pwE = 0; p.fury = Math.max(p.fury, 2 + tem('emb')); toast('Embalo: bala infinita', 0, 'good'); } } }
      } finally { this.emPw = 0; }
    },
    bite(n, x, z) {
      const p = this.p; if (this.demo || !p.pw || mode !== 'zplay') return bite.call(this, n, x, z); if (tem('couro')) n *= Math.pow(0.88, tem('couro'));
      if (tem('espi')) { const q = this.zs.find(q => !q.dead && Math.hypot(q.x - x, q.z - z) < 0.6 && Math.hypot(q.x - p.x, q.z - p.z) < 4); if (q) hurt.call(this, q, (50 + this.wave * 14) * tem('espi'), false, 0, 0, true); }
      if (tem('volta') && !this.pwV && p.hp - n <= 0) { this.pwV = 1; p.hp = p.max * 0.4; p.hurt = 1; flash = 0.3; this.lastHit = this.t; toast('Segunda chance!', 0, 'big'); Snd.play('perfect'); for (const q of this.zs) if (!q.dead && Math.hypot(q.x - p.x, q.z - p.z) < 6) q.st = Math.max(q.st || 0, 2); return; } return bite.call(this, n, x, z);
    },
    sentry(x, y, z, r, d) { const n = tem('torr'); return sentry.call(this, x, y, z, r, n ? d * (1 + 0.25 * n) : d); },
    step(dt) {
      const p = this.p, on = !this.demo && p.pw && mode === 'zplay', ar = on && p.air, sp = this.keys.Space; if (on && tem('gas') && p.hp < p.max * 0.35) { const s = p.spd, v = p.spd = s * 1.18; step.call(this, dt); if (p.spd === v) p.spd = s; } else step.call(this, dt); if (!on) return;
      if (tem('pulo')) { if (!p.air) this.pwJ = tem('pulo'); else if (ar && sp && !this.pwS && this.pwJ > 0 && !this.car && !this.fly && !this.asa) { this.pwJ--; p.vy = 6.8; Snd.play('flip'); for (let i = 0; i < 8; i++) puff(p.x + rnd(0.6), p.y, p.z + rnd(0.6), rnd(3), -1, rnd(3), 0.4, 0.5); } } this.pwS = sp;
      if (tem('ima')) for (const e of this.drops) { const a = p.x - e.x, b = p.z - e.z, l = Math.hypot(a, b); if (l < 9 + tem('ima') * 5 && l > 0.5) { e.x += a / l * 9 * dt; e.z += b / l * 9 * dt; } }
      if ((this.pwP = (this.pwP || 0) - dt) < 0) { this.pwP = 1; const n = tem('pedr'); if (n && !this.guest) for (const b of this.viz(p.x, p.z, 26)) if (!b.cla && b.hp < b.max) b.hp = Math.min(b.max, b.hp + b.max * 0.012 * n); }
      if (tem('ceu') && !this.prep && (this.pwC = (this.pwC === undefined ? 6 : this.pwC) - dt) < 0) { let q = null; for (const e of this.zs) if (!e.dead && !(e.rise > 0.3) && Math.hypot(e.x - p.x, e.z - p.z) < 40 && (!q || e.hp > q.hp)) q = e; if (q) { this.pwC = 12 / (0.6 + 0.4 * tem('ceu')); for (let i = 0; i < 22; i++) puff(q.x + rnd(0.7), q.y + i * 0.9, q.z + rnd(0.7), 0, 0, 0, 0.3, 0.3, 4.3, 0, 1); flash = Math.max(flash, 0.12); Snd.play('boom', 0.5); hurt.call(this, q, 260 + this.wave * 70, false, 0, 0, true); } }
    },
  });
}
