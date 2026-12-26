// Construir: a peça vai para onde a mira aponta, R gira, Q tira e devolve metade, Esc, B ou botão direito sai.
{
  const xinit = Z.xinit, xreset = Z.xreset, xdraw = Z.xdraw, xbind = Z.xbind, hud = Z.hud, ghosts = Z.ghosts, place = Z.place, toggle = Z.toggle, bstep = Z.bstep, chew = Z.chew, R3 = v => Math.round(v / 3) * 3, UP = PAREDE;
  Object.assign(Z, {
    brot: 0, bpop: [],
    xinit(im) { this.misc.post = im(merge([part(Box(0.2, 1, 0.2), '#7a5230', { p: [0, -0.5, 0] })]), 320); xinit.call(this, im); },
    xreset() { this.brot = 0; this.bpop = []; xreset.call(this); },
    // o que a mira toca: uma peça sua, o chão ou o limite do braço
    aimAt(max) {
      const p = this.p, c = Math.cos(p.pit), dx = -Math.sin(p.yaw) * c, dy = Math.sin(p.pit), dz = -Math.cos(p.yaw) * c, B = this.builds.filter(b => Math.hypot(b.x - p.x, b.z - p.z) < max + 3), y0 = p.y + this.eh; let x = p.x, y = y0, z = p.z;
      for (let t = 0.3; t < max; t += 0.12) {
        x = p.x + dx * t; y = y0 + dy * t; z = p.z + dz * t; for (const b of B) {
          if (UP[b.k]) { const [n, u] = this.side(b, x, z); if (Math.abs(n) < 0.16 && Math.abs(u) < 1.52 && y > b.y - 0.4 && y < b.y + (b.k === 'barri' ? 1.4 : 3) && !(PORTA[b.k] && Math.abs(u) < PORTA[b.k] - 0.02 && y < b.y + 2.3)) return { x, y, z, b }; continue; }
          const a = x - b.cx, d = z - b.cz; if (TRAP[b.k]) { if (Math.hypot(x - b.x, z - b.z) < (b.k === 'spike' ? 1.2 : MOVEIS[b.k] ? Math.max(MOVEIS[b.k][0], 0.5) : 0.65) && y > b.y - 0.05 && y < b.y + (MOVEIS[b.k] ? MOVEIS[b.k][1] : b.k === 'turret' ? 1.5 : b.k === 'bau' ? 0.9 : 0.6)) return { x, y, z, b }; continue; }
          if (Math.abs(a) > 1.5 || Math.abs(d) > 1.5) continue; const [ex, ez] = this.dirv(b.r), h = b.y + (fam(b.k) === 'ramp' ? clamp(a * ex + d * ez + 1.5, 0, 3) : 0); if (Math.abs(y - h) < 0.16) return { x, y, z, b };
        } if (y < this.ground(x, z, y + 0.5)) return { x, y, z, g: 1 };
      } return { x, y, z };
    },
    ghosts() {
      const p = this.p, k = PLANS[this.plan][1], f = this.face(), r = (f + this.brot % (UP[k] ? 2 : 4)) % 4; if (k === 'casa') { const o = ghosts.call(this), F = o.filter(q => q.k === 'floor'), mx = F.reduce((t, q) => t + q.cx, 0) / F.length, mz = F.reduce((t, q) => t + q.cz, 0) / F.length; for (let i = 0; i < this.brot; i++) for (const q of o) { [q.x, q.z, q.cx, q.cz] = [mx + q.z - mz, mz - q.x + mx, mx + q.cz - mz, mz - q.cx + mx]; q.r = (q.r + 1) % 4; } return o; }
      const A = this.aimAt(UP[k] ? 5.4 : 6.5), [dx, dz] = this.dirv(r), [fx, fz] = this.dirv(f), base = { k, r, hp: BHP[k], max: BHP[k] };
      if (TRAP[k]) { let x = A.x, z = A.z; const l = Math.hypot(x - p.x, z - p.z); if (l < 1.8) { x = p.x - Math.sin(p.yaw) * 1.8; z = p.z - Math.cos(p.yaw) * 1.8; } const y = this.floorY(x, z, p.y + 0.8); return [{ ...base, cx: x, cz: z, by: y, y, x, z }]; }
      const grid = (cx, cz) => { let by = null, m = 5.5; for (const b of this.builds) { if (TRAP[b.k]) continue; const l = Math.hypot(b.cx - cx, b.cz - cz); if (l < m) { m = l; by = b.by; } } if (by !== null) return by; let g = this.g(cx, cz); if (k === 'floor') for (const a of [-1.5, 1.5]) for (const b of [-1.5, 1.5]) g = Math.max(g, this.g(cx + a, cz + b)); return g + 0.12; };
      if (UP[k]) {
        const s = A.x * dx + A.z * dz, q = p.x * dx + p.z * dz; let e = Math.round((s - 1.5) / 3) * 3 + 1.5, u = R3(dx ? A.z : A.x); if (r === f || r === (f + 2) % 4) { const w = r === f ? 1 : -1; while ((e - q) * w < 1.3) e += 3 * w; }
        const cx = dx ? (e - 1.5) * dx : u, cz = dz ? (e - 1.5) * dz : u, by = grid(cx, cz), mk = lv => ({ ...base, cx, cz, by, y: by + lv * 3, x: cx + dx * 1.5, z: cz + dz * 1.5 }), foot = Math.max(Math.round((p.y - by) / 3), 0); let lv = Math.max(foot, Math.floor((A.y - by + 0.2) / 3)); if (A.b && UP[A.b.k] && p.pit > 0.12 && this.has(mk(lv))) lv++; while (lv > 0 && !this.holds(mk(lv))) lv--; return [mk(lv)];
      }
      let cx = R3(A.x), cz = R3(A.z); const own = Math.abs(cx - p.x) < 1.5 && Math.abs(cz - p.z) < 1.5; if (k === 'ramp' && own) { cx += fx * 3; cz += fz * 3; }
      if (k === 'floor' && p.pit > 0.3) { cx = R3(p.x - Math.sin(p.yaw) * 2.2); cz = R3(p.z - Math.cos(p.yaw) * 2.2); } const by = grid(cx, cz), foot = Math.max(Math.round((p.y - by) / 3), 0), mk = (a, b, lv) => ({ ...base, cx: a, cz: b, by, y: by + lv * 3, x: a, z: b });
      if (k === 'floor' && p.pit > 0.3) return [mk(cx, cz, foot + 1)]; const lv = Math.max(A.g || A.b ? Math.round((A.y - by) / 3) : foot, 0); let q = mk(cx, cz, lv); if (this.has(q)) q = mk(cx + fx * 3, cz + fz * 3, lv); return [q];
    },
    has(q) { return this.builds.some(b => b.k === q.k && Math.hypot(b.x - q.x, b.z - q.z) < 0.4 && Math.abs(b.y - q.y) < 0.4); },
    // nada flutua: encosta no chão ou em outra peça
    pbox(b) { const w = UP[b.k], z = b.r % 2 === 0; return [b.x, b.z, w && !z ? 0.1 : 1.5, w && z ? 0.1 : 1.5, b.y, b.y + (fam(b.k) === 'floor' ? 0 : b.k === 'barri' ? 1.4 : 3)]; },
    joins(a, b) { const p = this.pbox(a), q = this.pbox(b), e = 0.2; return Math.abs(p[0] - q[0]) < p[2] + q[2] + e && Math.abs(p[1] - q[1]) < p[3] + q[3] + e && p[4] < q[5] + e && q[4] < p[5] + e; },
    firm(q) { return q.y - this.g(q.x, q.z) < 1.9; },
    holds(q) { return !!TRAP[q.k] || this.firm(q) || this.builds.some(b => !TRAP[b.k] && b.k !== 'barri' && this.joins(q, b)); },
    loose() { const L = this.builds.filter(b => !TRAP[b.k]), ok = new Set(L.filter(b => this.firm(b))), Q = [...ok]; while (Q.length) { const a = Q.pop(); if (a.k !== 'barri') for (const b of L) if (!ok.has(b) && this.joins(a, b)) { ok.add(b); Q.push(b); } } return L.filter(b => !ok.has(b)); },
    // tira peças e derruba o que ficou sem apoio
    cave(f) { const was = new Set(this.loose()), n = this.builds.length; f(); if (this.builds.length === n) return; const L = this.loose().filter(b => !was.has(b)); if (!L.length) return; this.builds = this.builds.filter(b => !L.includes(b)); for (const b of L) for (let i = 0; i < 12; i++) puff(b.x + rnd(2.6), b.y + Math.random() * 2.6, b.z + rnd(2.6), rnd(4), -Math.random() * 4, rnd(4), 0.7, 0.9); shake = Math.max(shake, 0.3); if (!this.demo) Snd.play('crack'); },
    chew(b, d) { if (b.hp > d || b.k === 'bau') return chew.call(this, b, d); this.cave(() => chew.call(this, b, d)); },
    popS(b) { const q = this.bpop.find(q => q.b === b); if (!q) return 1; const t = q.t / 0.28; return 1 - (1 - t) ** 2 * 0.45 + Math.sin(t * 3.14) * 0.07; },
    // devolve o motivo quando não dá para colocar
    cant(G) {
      const p = this.p, [, , w, m = 0] = PLANS[this.plan]; if (p.wood < w) return `Falta ${w - p.wood} de madeira. Bata nas árvores com a picareta (${kn('KeyF')})`; if (p.metal < m) return `Falta ${m - p.metal} de sucata. Quebre os carros velhos`; if (G.every(q => this.has(q))) return 'Já tem uma peça aqui'; if (G.length === 1 && !this.holds(G[0])) return 'Encoste no chão ou em outra peça'; if (this.builds.length + G.length > 150) return 'Limite de 150 peças'; return '';
    },
    place() {
      const p = this.p, G = this.ghosts(), no = this.cant(G); if (no) { if (this.clk > 0 || this.touch) Snd.play('swap'); this.bno = 0.5; p.cd = 0.3; return; } const n = this.builds.length; place.call(this); for (const b of this.builds.slice(n)) this.bpop.push({ b, t: 0 }); shake = Math.max(shake, 0.1); p.cd = 0.2;
    },
    unbuild() {
      const b = this.aimAt(7).b; if (!b) return toast('Mire numa peça sua para tirar', 0, 'bad'); if (b.k === 'bau' && (b.items || []).some(s => s)) return toast('Esvazie o baú antes de tirar', 0, 'bad');
      const [, , w, m = 0] = PLANS.find(q => q[1] === b.k), f = clamp(b.hp / b.max, 0, 1) / 2, a = Math.floor(w * f), c = Math.floor(m * f); this.p.wood += a; this.p.metal += c; this.cave(() => { this.builds = this.builds.filter(q => q !== b); }); for (let i = 0; i < 14; i++) puff(b.x + rnd(2), b.y + Math.random() * 2, b.z + rnd(2), rnd(3), 1 + Math.random() * 2, rnd(3), 0.5, 0.6); Snd.play('chop', 1);
    },
    bturn() { this.brot = (this.brot + 1) % (UP[PLANS[this.plan][1]] ? 2 : 4); Snd.play('ui'); },
    toggle(v = !this.build) { if (v === this.build) return; if (v && (this.car || this.fly || this.G.board || this.climb)) return; if (!v) this.bout = performance.now(); this.brot = 0; toggle.call(this, v); },
    bstep(dt) { bstep.call(this, dt); this.bno = Math.max((this.bno || 0) - dt, 0); for (const q of this.bpop) q.t += dt; this.bpop = this.bpop.filter(q => q.t < 0.28); },
    xdraw(o, put, F) {
      xdraw.call(this, o, put, F); const p = this.p; o.rotation.set(0, 0, 0); for (const b of this.builds) { if (fam(b.k) !== 'floor' || Math.abs(b.y - b.by) > 0.3 || Math.hypot(b.x - p.x, b.z - p.z) > 90) continue; for (const a of [-1.35, 1.35]) for (const c of [-1.35, 1.35]) { const h = b.y - this.g(b.x + a, b.z + c); if (h < 0.25) continue; o.position.set(b.x + a, b.y - 0.1, b.z + c); o.scale.set(1, h + 0.4, 1); put(this.misc.post, 'post'); } } o.scale.setScalar(1);
    },
    hud() {
      hud.call(this); const e = $('zbuild'), on = this.build && mode === 'zplay'; e.hidden = !on; $('zslots').classList.toggle('bld', this.build); $('zcross').classList.toggle('bld', this.build); if (!on) return; $('ztip').hidden = true; $('zkeysh').hidden = true;
      const [n, , w, m = 0] = PLANS[this.plan], no = this.cant(this.ghosts()), h = `<div class="bn"><strong>${n}</strong><span class="${this.p.wood < w ? 'neg' : ''}"><img alt="madeira" src="${ICON.r_wood}">${w}</span>${m ? `<span class="${this.p.metal < m ? 'neg' : ''}"><img alt="sucata" src="${ICON.r_metal}">${m}</span>` : ''}</div><p class="${no ? 'neg' : ''}">${no || ''}</p><div class="bk"><button data-b="bturn"><kbd>${kn('KeyR')}</kbd>Girar</button><button data-b="proxAba"><kbd>Tab</kbd>Mais peças</button><button data-b="unbuild"><kbd>${kn('KeyQ')}</kbd>Tirar peça</button><button data-b="exit" class="sair"><kbd>${kn('KeyB')}</kbd>Sair da construção</button></div>`; if (this.ui.bld !== h) { this.ui.bld = h; $('zbtx').innerHTML = h; } e.classList.toggle('no', this.bno > 0);
    },
    xbind() {
      xbind.call(this); const act = a => a === 'exit' ? this.toggle(false) : this[a](); $('zbuild').onclick = e => { const b = e.target.closest('[data-b]'); if (b) act(b.dataset.b); };
      addEventListener('keydown', e => { if (!this.build || mode !== 'zplay') return; const a = { KeyR: 'bturn', KeyQ: 'unbuild', Escape: 'exit' }[e.code]; if (!a) return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) act(a); }, true);
    },
  });
}
