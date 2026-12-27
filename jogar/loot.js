// Pistola, munição limitada, itens no chão, inventário de 6 espaços com arrastar, acessórios, baú da base, câmera lenta e marca no mapa.
const AMMO = { leve: ['Munição leve', 600, 30, '#d9a441'], fuzil: ['Munição de fuzil', 540, 30, '#7fa04a'], cart: ['Cartuchos', 140, 8, '#c8402c'], snp: ['Munição de sniper', 80, 6, '#5f8fc0'], fog: ['Foguetes', 14, 1, '#8a5fc0'] }; // nome, limite, pacote, cor
const AMT = { pistola: 'leve', metranca: 'leve', fuzil: 'fuzil', escopeta: 'cart', sniper: 'snp', bazuca: 'fog' };
const MODS = {
  ponto: { n: 'Mira ponto vermelho', s: 'mira', t: 'Mirando, o tiro sai bem mais certo' }, luneta: { n: 'Luneta', s: 'mira', t: 'Aproxima para acertar de longe' },
  comp: { n: 'Compensador', s: 'cano', t: 'Coice 45% menor' }, cano: { n: 'Cano longo', s: 'cano', t: '+20% de dano' },
  pente: { n: 'Pente alongado', s: 'pente', t: '+50% de balas no pente' }, punho: { n: 'Empunhadura', s: 'punho', t: 'Sem mirar, espalha 45% menos' },
};
const MSLOT = { mira: 'Mira', cano: 'Cano', pente: 'Pente', punho: 'Punho' }, TOOLS = ['picareta', 'karambit', 'prancha'], TKEY = ['F', 'V', 'X'], CAPK = 6, CAPN = 10;
const gunBy = id => GUNS.find(g => g.id === id), fits = (mod, gun) => gun !== 'bazuca' && AMT[gun] && !(gun === 'sniper' && MODS[mod].s === 'mira');

GUNS.push({ id: 'pistola', n: 'Pistola', t: 'A primeira arma. Certeira e econômica.', dmg: 0.95, rate: 0.42, mag: 0.375, rel: 0.75, kick: 0.34, fz: -0.25, sy: 0.082, side: 1 });
gunBy('fuzil').sy = 0.12; gunBy('metranca').sy = 0.128;
GM.pistola = () => { const K = '#262c34', G = '#4a535e'; return merge([part(Box(0.036, 0.05, 0.27), G, { p: [0, 0.035, -0.08] }), part(Box(0.032, 0.03, 0.22), K, { p: [0, -0.004, -0.06] }), part(Cyl(0.011, 0.011, 0.04, 10), K, { p: [0, 0.035, -0.23], r: [1.5708, 0, 0] }), part(Box(0.034, 0.14, 0.058), '#3a2a20', { p: [0, -0.075, 0.075], r: [0.24, 0, 0] }), part(new THREE.TorusGeometry(0.026, 0.005, 6, 16), K, { p: [0, -0.034, -0.005], r: [0, 1.5708, 0] }), part(Box(0.005, 0.02, 0.012), K, { p: [0, 0.07, -0.2] }), part(Box(0.009, 0.02, 0.012), K, { p: [0.012, 0.07, 0.04] }), part(Box(0.009, 0.02, 0.012), K, { p: [-0.012, 0.07, 0.04] }), glowPart(Sph(0.0028, 6, 5), GLOW(2.4, 2.2, 1.6), { p: [0, 0.079, -0.193] }), ...[0, 1, 2, 3].map(i => part(Box(0.038, 0.034, 0.005), K, { p: [0, 0.038, 0.02 + i * 0.011] }))]); };

const MM = {
  ponto: () => merge([part(Box(0.034, 0.055, 0.06), '#20262e', { p: [0, 0.086, 0] }), part(new THREE.TorusGeometry(0.031, 0.005, 9, 26), '#20262e', { p: [0, 0.147, 0.012] }), part(new THREE.TorusGeometry(0.031, 0.005, 9, 26), '#20262e', { p: [0, 0.147, -0.014] }), glowPart(Sph(0.0034, 8, 6), GLOW(3, 0.2, 0.1), { p: [0, 0.147, -0.014] })]),
  luneta: () => merge([part(Box(0.03, 0.06, 0.12), '#20262e', { p: [0, 0.085, -0.02] }), part(Cyl(0.024, 0.024, 0.24, 18), '#20262e', { p: [0, 0.147, -0.02], r: [1.5708, 0, 0] }), part(Cyl(0.034, 0.026, 0.07, 18), '#2b323b', { p: [0, 0.147, -0.16], r: [-1.5708, 0, 0] }), part(Cyl(0.03, 0.024, 0.05, 18), '#2b323b', { p: [0, 0.147, 0.12], r: [1.5708, 0, 0] }), part(Cyl(0.012, 0.012, 0.03, 10), '#e2301c', { p: [0, 0.18, -0.02] })]),
  comp: () => merge([part(Cyl(0.026, 0.026, 0.13, 14), '#14181d', { p: [0, 0, 0], r: [1.5708, 0, 0] }), ...[0, 1, 2].map(i => part(Box(0.056, 0.012, 0.014), '#5b6672', { p: [0, 0.006, -0.035 + i * 0.035] }))]),
  cano: () => merge([part(Cyl(0.017, 0.017, 0.26, 14), '#2b323b', { p: [0, 0, -0.08], r: [1.5708, 0, 0] }), part(Cyl(0.023, 0.023, 0.05, 14), '#14181d', { p: [0, 0, -0.2], r: [1.5708, 0, 0] })]),
  pente: () => merge([part(Box(0.034, 0.1, 0.055), '#20262e', { p: [0, 0, 0] }), part(Box(0.038, 0.018, 0.06), '#ffd23f', { p: [0, -0.055, 0] })]),
  punho: () => merge([part(Cyl(0.02, 0.024, 0.11, 12), '#20262e', { p: [0, -0.055, 0] }), part(Box(0.034, 0.02, 0.06), '#39424d', { p: [0, 0.004, 0] })]),
};
const IM = { // malhas dos itens soltos
  am: c => merge([part(Box(0.42, 0.24, 0.28), '#4d5b34', { p: [0, 0.12, 0] }), part(Box(0.44, 0.07, 0.3), c, { p: [0, 0.2, 0] }), part(Box(0.12, 0.05, 0.05), '#20262e', { p: [0, 0.27, 0] })]),
  slow: () => merge([part(Cyl(0.13, 0.13, 0.035, 18), '#d9a441', { p: [0, 0.42, 0] }), part(Cyl(0.13, 0.13, 0.035, 18), '#d9a441', { p: [0, 0.02, 0] }), glowPart(new THREE.ConeGeometry(0.1, 0.19, 16), GLOW(0.4, 1.5, 2.4), { p: [0, 0.12, 0] }), glowPart(new THREE.ConeGeometry(0.1, 0.19, 16), GLOW(0.4, 1.5, 2.4), { p: [0, 0.31, 0], r: [Math.PI, 0, 0] })]),
};
PIECE.bau = () => { const W = '#5b4634', Y = '#8b9298', p = [part(Box(1.1, 0.55, 0.7), W, { p: [0, 0.28, 0] }), part(Cyl(0.35, 0.35, 1.1, 14), W, { p: [0, 0.55, 0], r: [0, 0, 1.5708], s: [0.7, 1, 1] }), part(Box(0.16, 0.22, 0.06), '#e2301c', { p: [0, 0.52, 0.36] })]; for (const s of [1, -1]) p.push(part(Box(0.1, 0.6, 0.75), Y, { p: [s * 0.4, 0.3, 0] })); return merge(p); };
PLANS.splice(8, 0, ['Baú da base', 'bau', 20, 5]); BHP.bau = 9999; TRAP.bau = 1; KEEP.push('am');

const kindOf = it => it.g ? 'gun' : it.k, idOf = it => it.g ? it.g.id : it.id;
const nameOf = it => { const k = kindOf(it); return k === 'gun' ? (Z.nomeU ? Z.nomeU(it) : gunBy(idOf(it)).n) : k === 'mod' ? MODS[it.id].n : k === 'am' ? AMMO[it.t][0] + ' ×' + it.n : k === 'kit' ? 'Kit de vida ×' + it.n : k === 'nade' ? 'Granada ×' + it.n : 'Câmera lenta'; };
const iconOf = it => { const k = kindOf(it); if (k === 'gun' && it.m && (it.m.uni || it.m.per) && Z.iconeU) return Z.iconeU(it); return ICON[k === 'gun' ? idOf(it) : k === 'mod' ? 'm_' + it.id : k === 'am' ? 'a_' + it.t : k]; };

{
  const xinit = Z.xinit, xreset = Z.xreset, xstep = Z.xstep, xdraw = Z.xdraw, xbind = Z.xbind, near = Z.near, use = Z.use, reload = Z.reload, hurt = Z.hurt, horde = Z.horde, keep = Z.keep, hud = Z.hud, paintMap = Z.paintMap, chew = Z.chew, inv = Z.inv;
  Object.assign(Z, {
    slots: [0, 0, 0, 0, 0, 0], items: [], bv: 0, box: null, sel: 'b0', slowT: 0, gside: 0,
    xinit(im) {
      this.misc.slow = im(IM.slow(), 6); for (const k in AMMO) this.misc['a_' + k] = im(IM.am(AMMO[k][3]), 30); this.misc.nadei = im(ZM.nade(), 12); for (const g of GUNS) if (AMT[g.id]) this.misc['g_' + g.id] = im(this.gm[g.id].geometry, 12); const mg = {}; for (const k in MM) { mg[k] = MM[k](); this.misc['m_' + k] = im(mg[k], 12); }
      this.mm = {}; for (const k in MM) { const m = this.mm[k] = new THREE.Mesh(mg[k], M.obj); m.visible = false; this.gun.add(m); } this.misc.flag = im(merge([glowPart(Box(0.5, 120, 0.5), GLOW(0.3, 1.6, 2.2), { p: [0, 60, 0] })]), 1);
      xinit.call(this, im); this.misc.flag.layers.set(0); const turn = (g, a) => g.clone().rotateY(a); for (const k in MM) ICON['m_' + k] = gunIcon(turn(mg[k], k === 'ponto' ? 1.15 : 0), 90, 70); for (const k in AMMO) ICON['a_' + k] = gunIcon(this.misc['a_' + k].geometry, 90, 70); ICON.slow = gunIcon(this.misc.slow.geometry, 90, 70); ICON.kit = gunIcon(turn(this.misc.kit.geometry, 1.5708), 90, 70); ICON.nade = gunIcon(this.misc.nade.geometry, 90, 70);
    },
    xreset() {
      const W = this.load; this.items = []; this.slots = [0, 0, 0, 0, 0, 0]; this.box = null; this.sel = 'b0'; this.slowT = 0; this.mark2 = null; this.nT = 0; this.gside = 0; this.bv++; this.p.am = { leve: 72, fuzil: 0, cart: 0, snp: 0, fog: 0 }; xreset.call(this); if (this.demo) return;
      const mk = (id, a = 1, m = {}) => ({ g: gunBy(id), a, m }), p = this.p; if (!W) { this.guns = [...TOOLS.map(t => mk(t)), mk('pistola', 12)]; this.slots[0] = this.guns[3]; p.w = 3; p.ammo = 12; return; }
      const cur = W.guns[W.p.w] ? W.guns[W.p.w][0] : ''; this.guns = W.guns.filter(q => gunBy(q[0])).map(q => mk(q[0], q[1], Object.assign({}, q[2]))); for (const t of TOOLS) if (!this.guns.some(q => q.g.id === t)) this.guns.push(mk(t)); const arms = this.guns.filter(q => AMT[q.g.id]);
      if (W.bag) this.slots = W.bag.map(s => !s ? 0 : s.i !== undefined ? this.guns[s.i] || 0 : s); else arms.slice(0, 6).forEach((q, i) => this.slots[i] = q); p.am = W.p.am ? Object.assign({}, W.p.am) : { leve: 90, fuzil: 120, cart: 24, snp: 12, fog: 3 }; p.w = Math.max(this.guns.findIndex(q => q.g.id === cur), 0); this.items = (W.items || []).map(i => Object.assign({ vx: 0, vy: 0, vz: 0 }, i)); this.mark2 = W.mark || null;
    },
    keep() { keep.call(this); if (this.demo || this.p.hp <= 0 || !save.world) return; const W = save.world; W.guns = this.guns.map(q => [q.g.id, q.a, q.m || {}]); W.bag = this.slots.map(s => !s ? 0 : s.g ? { i: this.guns.indexOf(s) } : s); W.items = this.items.slice(-40).map(i => ({ it: i.it, x: i.x, y: i.y, z: i.z })); W.mark = this.mark2; store(); },

    // ---------- arma com acessórios ----------
    eff(q) { const m = q.m; if (!m || !(m.mira || m.cano || m.pente || m.punho)) return q.g; if (q.e) return q.e; const G = q.e = Object.assign({}, q.g); if (m.mira) G.sy = 0.147; if (m.mira === 'ponto') G.dot = 0.35; if (m.mira === 'luneta') { G.lens = 20; G.dot = 0.25; } if (m.cano === 'comp') G.kick *= 0.55; if (m.cano === 'cano') G.dmg *= 1.2; if (m.pente) G.mag *= 1.5; if (m.punho) G.hold = 0.55; return G; },
    res() { return this.p.am[AMT[this.G.id]] || 0; },
    loaded() { const p = this.p, m = this.mg(); if (this.demo || this.G.melee) { p.ammo = m; return; } const t = AMT[this.G.id], n = Math.min(m - p.ammo, p.am[t]); p.ammo += Math.max(n, 0); p.am[t] -= Math.max(n, 0); },
    reload() { const p = this.p; if (this.demo || this.G.melee || p.relT > 0 || p.ammo >= this.mg() || this.res() > 0) return reload.call(this); if (p.ammo <= 0 && this.t > this.nT) { this.nT = this.t + 3; toast('Acabou: ' + AMMO[AMT[this.G.id]][0].toLowerCase(), 0, 'bad'); toast('Procure nos baús das casas', 0, 'bad'); Snd.play('pin'); } },
    trim() { const p = this.p, m = this.mg(); if (!this.G.melee && p.ammo > m) { p.am[AMT[this.G.id]] += p.ammo - m; p.ammo = m; } },
    attach(q, id) { const s = MODS[id].s, m = q.m || (q.m = {}), old = m[s]; m[s] = id; q.e = null; if (q.g) this.trim(); return old ? { k: 'mod', id: old } : null; },

    // ---------- barra e troca ----------
    pickSlot(i) { if (TOOLS[i - 6] === 'prancha') return this.board(); if (i > 5) { const n = this.guns.findIndex(q => q.g.id === TOOLS[i - 6]); if (n >= 0) this.equip(n); return; } const s = this.slots[i]; if (!s) return; if (s.g) this.equip(this.guns.indexOf(s)); else if (s.k === 'slow') this.useSlow(); else toast('Abra o inventário para encaixar', 0, ''); },
    turnSlot(d) { const L = this.slots.map((s, i) => s && s.g ? i : -1).filter(i => i >= 0); if (!L.length) return; const c = L.indexOf(this.slots.indexOf(this.guns[this.p.w])); this.pickSlot(L[c < 0 ? 0 : (c + d + L.length) % L.length]); },
    barHtml() { const cur = this.guns[this.p.w]; return this.slots.map((s, i) => `<button id="slot-${i}" data-s="${i}" class="${s && s === cur ? 'on' : ''}${s ? '' : ' vaz'}" aria-label="${s ? nameOf(s) : 'Espaço vazio'}"><small>${i + 1}</small>${s ? `<img alt="" src="${iconOf(s)}">` : ''}</button>`).join('') + TOOLS.map((t, i) => `<button id="tool-${i}" data-s="${i + 6}" class="tl ${cur && cur.g.id === t ? 'on' : ''}" aria-label="${gunBy(t).n}"><small>${kn(['KeyF', 'KeyV', 'KeyX'][i])}</small><img alt="" src="${ICON[t]}"></button>`).join(''); },

    // ---------- itens soltos no mundo ----------
    spill(it, x, y, z, dx = rnd(3), dz = rnd(3), l) { if (!it) return; this.items.push({ it, x, y, z, vx: dx, vy: 3.2, vz: dz, l }); if (this.items.length > 60) this.items.shift(); },
    toss1(it) { const p = this.p, s = -Math.sin(p.yaw), c = -Math.cos(p.yaw); this.spill(it, p.x + s * 0.7, p.y + 1.2, p.z + c * 0.7, s * 4.5, c * 4.5); Snd.play('swap'); },
    dropHeld() { const i = this.slots.indexOf(this.guns[this.p.w]); if (i < 0) return toast('Essa não dá para jogar fora', 0, 'bad'); const n = nameOf(this.slots[i]); this.toss1(this.take('b' + i)); toast(n + ' no chão', 0, ''); },
    pack(t, k = 1) { return { k: 'am', t, n: Math.round(AMMO[t][2] * k) }; },
    myAmmo() { const L = this.slots.filter(s => s && s.g).map(s => AMT[s.g.id]); return L.length && Math.random() < 0.75 ? L[Math.random() * L.length | 0] : ['leve', 'leve', 'fuzil', 'cart', 'snp'][Math.random() * 5 | 0]; },
    rgun(first) { const L = first ? [['fuzil', 3], ['metranca', 2], ['escopeta', 2]] : [['fuzil', 3], ['escopeta', 3], ['metranca', 3], ['sniper', 1.6], ['bazuca', 0.8]]; for (const e of L) if (this.slots.some(s => s && s.g && s.g.id === e[0])) e[1] *= 0.3; let r = Math.random() * L.reduce((s, e) => s + e[1], 0); for (const [id, w] of L) if ((r -= w) <= 0) return id; return 'fuzil'; },
    gain() { const p = this.p, id = this.rgun(), s = -Math.sin(p.yaw) * 1.6, c = -Math.cos(p.yaw) * 1.6, g = gunBy(id); this.spill({ k: 'gun', id, a: this.mg(g), m: Math.random() < 0.4 ? this.rmod(id) : {} }, p.x + s, p.y + 1, p.z + c); this.spill(this.pack(AMT[id], 1.5), p.x + s, p.y + 1, p.z + c); toast(g.n + ' no chão', 0, 'big'); return true; },
    rmod(gun) { const L = Object.keys(MODS).filter(m => fits(m, gun)), k = L[Math.random() * L.length | 0]; return k ? { [MODS[k].s]: k } : {}; },
    supplies(n) { const p = this.p; for (let i = 0; i < n; i++) this.spill(this.pack(this.myAmmo(), 1.6), p.x, p.y + 1.4, p.z); this.spill({ k: 'mod', id: Object.keys(MODS)[Math.random() * 6 | 0] }, p.x, p.y + 1.4, p.z); if (Math.random() < 0.25) this.spill({ k: 'slow' }, p.x, p.y + 1.4, p.z); },
    openChest(o) {
      const p = this.p, first = !this.opened; o.e.open = 1; this.mem.open.add(ekey(o.e)); this.opened++; this.score += 250; const [x, z] = this.wor(o, -2.3, -1.85), y = o.y + 0.75, l = Math.hypot(p.x - x, p.z - z) || 1, out = it => this.spill(it, x, y, z, (p.x - x) / l * 2.6 + rnd(2), (p.z - z) / l * 2.6 + rnd(2)); for (let i = 0; i < 26; i++) puff(x, y, z, rnd(3), 1.5 + Math.random() * 3.5, rnd(3), 0.16, 1, 3, 5, 1); Snd.play('fly'); this.ev('chest');
      let gun = null; if (first || Math.random() < 0.2) { gun = this.rgun(first); out({ k: 'gun', id: gun, a: this.mg(gunBy(gun)), m: {} }); out(this.pack(AMT[gun], first ? 2 : 1.3)); } out(this.pack(this.myAmmo(), 1.3)); if (first || Math.random() < 0.55) out({ k: 'mod', id: first ? 'ponto' : Object.keys(MODS)[Math.random() * 6 | 0] }); if (Math.random() < 0.3) out({ k: 'kit', n: 1 }); if (Math.random() < 0.28) out({ k: 'nade', n: 2 }); if (Math.random() < 0.06) out({ k: 'slow' });
      const w = 15 + (Math.random() * 4 | 0) * 5, mt = 8 + (Math.random() * 5 | 0) * 2, f = 5 + (Math.random() * 10 | 0); p.wood += w; p.metal += mt; save.feathers += f; store(); toast(`+${w} madeira, +${mt} sucata, +${f} penas`, 0, 'good'); this.fruit(0.08);
    },
    hurt(q, ...a) { const was = q.dead; hurt.call(this, q, ...a); if (was || !q.dead || this.demo || this.guest) return; const n = q.k === 'boss' ? 5 : q.k === 'brute' ? 1 : Math.random() < 0.16 ? 1 : 0; for (let i = 0; i < n; i++) this.spill(this.pack(this.myAmmo(), q.k === 'boss' ? 1.5 : 0.5), q.x, q.y + 1, q.z, rnd(3), rnd(3), 60); if (q.k === 'boss') { this.spill({ k: 'mod', id: Object.keys(MODS)[Math.random() * 6 | 0] }, q.x, q.y + 1, q.z); if (Math.random() < 0.5) this.spill({ k: 'slow' }, q.x, q.y + 1, q.z); } },
    addCount(it) { const p = this.p, k = it.k, c = k === 'am' ? AMMO[it.t][1] : k === 'kit' ? CAPK : CAPN, h = k === 'am' ? p.am[it.t] : k === 'kit' ? p.kits : p.nades, n = clamp(c - h, 0, it.n); if (k === 'am') p.am[it.t] += n; else if (k === 'kit') p.kits += n; else p.nades += n; return it.n > n ? Object.assign({}, it, { n: it.n - n }) : null; },
    grabItem(e) { // apertou E em cima de uma arma ou acessório
      let i = this.slots.findIndex(s => !s); const cur = this.slots.indexOf(this.guns[this.p.w]), gun = e.it.k === 'gun'; if (i < 0 && gun && cur >= 0) { this.toss1(this.take('b' + cur)); i = cur; } if (i < 0) return toast('Inventário cheio: só cabem 6', 0, 'bad');
      this.items = this.items.filter(q => q !== e); this.give('b' + i, e.it); toast(nameOf(e.it), 0, 'good'); Snd.play('swap'); if (gun) this.equip(this.guns.indexOf(this.slots[i]));
    },

    // ---------- câmera lenta ----------
    useSlow() { const i = this.slots.findIndex(s => s && s.k === 'slow'); if (i < 0) return toast('Você não tem câmera lenta', 0, 'bad'); if (this.slowT > 0) return; this.slots[i] = 0; this.bv++; this.slowT = 9; toast('Câmera lenta', 0, 'big'); Snd.play('over'); },
    horde(dt) { horde.call(this, this.slowT > 0 ? dt * 0.25 : dt); },

    // ---------- espaços: b0-5 com você, c0-17 baú, m:x acessório da arma escolhida, a:x munição, kit, nade, out = chão ----------
    peek(z) { const i = +z.slice(1), p = this.p; if (/^b\d/.test(z)) return this.slots[i] || null; if (/^c\d/.test(z)) return this.box && this.box.items[i] || null; if (z[1] === ':') { const k = z.slice(2); if (z[0] === 'a') return p.am[k] > 0 ? { k: 'am', t: k, n: p.am[k] } : null; const q = this.selGun(), m = q && q.m && q.m[k]; return m ? { k: 'mod', id: m } : null; } if (z === 'kit') return p.kits > 0 ? { k: 'kit', n: p.kits } : null; if (z === 'nade') return p.nades > 0 ? { k: 'nade', n: p.nades } : null; return null; },
    selGun() { const s = /^[bc]\d/.test(this.sel) ? this.peek(this.sel) : null; return s && kindOf(s) === 'gun' ? s : null; },
    take(z) {
      const it = this.peek(z), i = +z.slice(1), p = this.p; if (!it) return null; this.bv++; if (z[0] === 'b') { this.slots[i] = 0; return it.g ? this.unhold(it) : it; } if (/^c\d/.test(z)) { this.box.items[i] = 0; return it; }
      if (z[0] === 'a') p.am[it.t] = 0; else if (z === 'kit') p.kits = 0; else if (z === 'nade') p.nades = 0; else { const q = this.selGun(); delete q.m[z.slice(2)]; q.e = null; if (q.g) this.trim(); } return it;
    },
    unhold(q) { const p = this.p, cur = this.guns[p.w]; if (q === cur) q.a = p.ammo; this.guns = this.guns.filter(g => g !== q); if (q !== cur) p.w = this.guns.indexOf(cur); else { const n = this.slots.find(s => s && s.g); p.w = Math.max(this.guns.indexOf(n || this.guns.find(g => g.g.id === 'karambit')), 0); p.ammo = this.guns[p.w].a; p.relT = 0; p.swap = 1; } return { k: 'gun', id: q.g.id, a: q.a, m: q.m || {} }; },
    can(z, it) { const k = kindOf(it), cnt = k === 'am' || k === 'kit' || k === 'nade'; if (z === 'out' || /^b\d/.test(z)) return true; if (/^c\d/.test(z)) return !!this.box; if (z[0] === 'm') { const q = this.selGun(); return !!q && k === 'mod' && MODS[it.id].s === z.slice(2) && fits(it.id, idOf(q)); } return cnt; },
    give(z, it) { // devolve o que sobrou ou foi trocado
      const i = +z.slice(1), k = it.k; this.bv++; if (z === 'out') { this.toss1(it); return null; } if (z[0] === 'm') return this.attach(this.selGun(), it.id);
      if (/^c\d/.test(z)) { const s = this.box.items[i]; if (s && s.k === k && s.t === it.t && s.n) { s.n += it.n; return null; } if (s && s.k === 'gun' && k === 'mod' && fits(it.id, s.id)) return this.attach(s, it.id); this.box.items[i] = it; return s || null; }
      if (k !== 'gun' && k !== 'mod' && k !== 'slow') return this.addCount(it); const s = this.slots[i]; if (s && s.g && k === 'mod' && fits(it.id, s.g.id)) return this.attach(s, it.id); const was = s && s === this.guns[this.p.w], old = s ? this.take(z) : null; if (k === 'gun') { const q = { g: gunBy(it.id), a: it.a, m: it.m || {} }; this.guns.push(q); this.slots[i] = q; if (was) this.equip(this.guns.length - 1); } else this.slots[i] = it; return old;
    },
    move(a, b) { if (a === b) return; const src = this.peek(a); if (!src) return; if (!this.can(b, src)) { Snd.play('pin'); return; } if (a[0] === 'b' && b[0] === 'b') { const i = +a[1], j = +b[1], t = this.slots[j]; if (!(t && t.g && src.k === 'mod' && fits(src.id, t.g.id))) { this.slots[j] = src; this.slots[i] = t; this.bv++; if (this.sel === a) this.sel = b; Snd.play('swap'); return this.bag(); } } let left = this.give(b, this.take(a)); if (left && !this.peek(a) && this.can(a, left)) left = this.give(a, left); if (left) { const f = this.slots.findIndex(s => !s); if (f >= 0 && /gun|mod|slow/.test(left.k)) this.give('b' + f, left); else this.toss1(left); } if (this.sel === a && /^[bc]\d/.test(b)) this.sel = b; Snd.play('swap'); this.bag(); },

    // ---------- tela ----------
    openBox(b) { if (!b.items) b.items = Array(18).fill(0); this.box = b; this.inv(true); },
    inv(v) { if (v && mode === 'zplay') { const i = this.slots.indexOf(this.guns[this.p.w]); this.sel = 'b' + Math.max(i, 0); } inv.call(this, v); if (mode !== 'zinv') this.box = null; },
    cell(z, it, x = '') { return `<button class="cell ${x} ${z === this.sel ? 'sel' : ''} ${it ? '' : 'vaz'}" id="z-${z.replace(':', '-')}" data-z="${z}" aria-label="${it ? nameOf(it) : 'Vazio'}">${it ? `<img alt="" draggable="false" src="${iconOf(it)}"><span>${nameOf(it)}</span>` : ''}</button>`; },
    bag() {
      const p = this.p, it = this.peek(this.sel), k = it && kindOf(it), box = this.box, q = this.selGun(), bar = (n, v) => `<i><u>${n}</u><s><b style="width:${clamp(v, 0.04, 1) * 100}%"></b></s></i>`; let D = '<p>Clique num item para ver os detalhes. Arraste para trocar de lugar, guardar ou jogar fora.</p>';
      if (q) { const G = this.eff(q.g ? q : { g: gunBy(q.id), m: q.m }); D = `<strong>${G.n}</strong><img class="big" alt="" src="${iconOf(q)}"><div class="mods">${Object.keys(MSLOT).map(s => { const m = q.m && q.m[s]; return `<div>${this.cell('m:' + s, m ? { k: 'mod', id: m } : null, 'mod')}<small>${m ? 'Tirar ' + MSLOT[s].toLowerCase() : MSLOT[s]}</small></div>`; }).join('')}</div>${bar('Dano', p.dmg * G.dmg * (G.pel || 1) / 420)}${bar('Cadência', G.rate / 1.75)}${bar('Pente', this.mg(G) / 60)}${bar('Firmeza', 1 - G.kick * 0.6)}`; }
      else if (it) D = `<strong>${nameOf(it)}</strong><img class="big" alt="" src="${iconOf(it)}"><p>${k === 'mod' ? MODS[it.id].t + '. Arraste para cima de uma arma.' : k === 'slow' ? `Só os zumbis ficam lentos, por 9 segundos. Tecla ${kn('KeyT')} usa na hora. Item raro.` : 'Guarde no baú da base para não perder.'}</p>`;
      const A = []; if (it) { const inBox = /^c\d/.test(this.sel); if (k === 'gun' && !inBox && this.guns[p.w] !== it) A.push(['equip', 'Usar']); if (k === 'mod' && !inBox) A.push(['mount', 'Encaixar na arma']); if (k === 'slow' && !inBox) A.push(['slow', 'Ativar']); if (inBox) A.push(['pull', 'Pegar']); else if (box) A.push(['push', 'Guardar no baú']); A.push(['out', 'Jogar no chão']); }
      $('zbag').innerHTML = `<div class="cols"><section><h3>Com você <small>${this.slots.filter(s => s).length} de 6</small></h3><div class="grid g3">${this.slots.map((s, i) => this.cell('b' + i, s || null)).join('')}</div><h3>Bolsos</h3><div class="grid g4">${Object.keys(AMMO).map(t => `<button class="cell chip ${this.sel === 'a:' + t ? 'sel' : ''} ${p.am[t] ? '' : 'vaz'}" id="z-a-${t}" data-z="a:${t}"><img alt="" draggable="false" src="${ICON['a_' + t]}"><span>${AMMO[t][0]}</span><b>${p.am[t]}/${AMMO[t][1]}</b></button>`).join('')}${[['kit', 'Kit de vida', p.kits, CAPK], ['nade', 'Granada', p.nades, CAPN]].map(([z, n, a, c]) => `<button class="cell chip ${this.sel === z ? 'sel' : ''} ${a ? '' : 'vaz'}" id="z-${z}" data-z="${z}"><img alt="" draggable="false" src="${ICON[z]}"><span>${n}</span><b>${a}/${c}</b></button>`).join('')}</div></section><section class="bench">${D}<div class="row">${A.map(([a, n]) => `<button id="act-${a}" data-a="${a}">${n}</button>`).join('')}</div></section></div>${box ? `<h3>Baú da base <small>${box.items.filter(s => s).length} de 18</small></h3><div class="grid g6">${box.items.map((s, i) => this.cell('c' + i, s || null)).join('')}</div>` : ''}<div class="out" data-z="out">Arraste para cá para jogar no chão</div>`;
      $('zbmis').innerHTML = this.mhtml(); $('zkit').textContent = `Usar kit de vida (${p.kits})`; $('zkit').disabled = p.kits < 1 || p.hp >= p.max; $('zinfo').textContent = `Vida ${Math.ceil(p.hp)}/${p.max}, ${p.wood} madeira, ${p.metal} sucata`;
    },
    unmod(z) { const it = this.peek(z); if (!it) return; let i = this.slots.findIndex(s => !s), to = 'b' + i; if (i < 0 && this.box) { i = this.box.items.findIndex(s => !s); to = 'c' + i; } if (i < 0) return toast('Sem espaço livre: arraste a peça para o chão', 0, 'bad'); this.move(z, to); toast(nameOf(it) + ' saiu da arma', 0, 'good'); },
    doAct(a) { const s = this.sel, it = this.peek(s); if (!it) return; if (a === 'equip') { this.equip(this.guns.indexOf(it)); return this.bag(); } if (a === 'slow') { this.inv(false); return this.useSlow(); } if (a === 'out') return this.move(s, 'out'); if (a === 'mount') { const c = this.slots.indexOf(this.guns[this.p.w]), t = [c, 0, 1, 2, 3, 4, 5].find(i => i >= 0 && this.slots[i] && this.slots[i].g && fits(it.id, this.slots[i].g.id)); if (t === undefined) return toast('Nenhuma arma sua aceita essa peça', 0, 'bad'); this.move(s, 'b' + t); this.sel = 'b' + t; return this.bag(); } if (a === 'push') { let i = this.box.items.findIndex(q => q && q.k === it.k && q.n && q.t === it.t); if (i < 0) i = this.box.items.findIndex(q => !q); if (i >= 0) this.move(s, 'c' + i); return; } if (a === 'pull') { if (it.n) return this.move(s, it.k === 'am' ? 'a:' + it.t : it.k); const i = this.slots.findIndex(q => !q); if (i < 0) return toast('Só cabem 6 com você', 0, 'bad'); this.move(s, 'b' + i); } },

    // ---------- mundo ----------
    near() {
      const n = near.call(this), p = this.p; if (n && (n.k === 'drop' || n.k === 'car' && this.car) || this.demo) return n; let b = null, m = 2.3; for (const e of this.items) { if (e.it.n) continue; const l = Math.hypot(e.x - p.x, e.z - p.z) + Math.abs(e.y - p.y) * 0.4; if (l < m) { m = l; b = e; } } if (b) return { k: 'item', o: b, b: 'Pegar', t: 'pegar: ' + nameOf(b.it) };
      if (n) return n; const c = this.builds.find(b => b.k === 'bau' && Math.hypot(b.x - p.x, b.z - p.z) < 4.2 && Math.abs(b.y - p.y) < 2); return c ? { k: 'bau', o: c, b: 'Baú', t: 'abrir o baú da base' } : null;
    },
    use(...a) { const n = this.near(); if (n && n.k === 'item') return this.grabItem(n.o); if (n && n.k === 'bau') return this.openBox(n.o); return use.apply(this, a); },
    chew(b, d) { if (b.k !== 'bau') chew.call(this, b, d); },
    xstep(dt) {
      xstep.call(this, dt); if (this.demo) return; const p = this.p; this.slowT = Math.max(this.slowT - dt, 0); p.kits = Math.min(p.kits, CAPK); p.nades = clamp(p.nades, 0, CAPN); if (!this.G.melee && p.ammo <= 0 && p.relT <= 0 && !this.build && (this.res() > 0 || this.fire)) this.reload();
      for (const e of this.items) this.itemFis(e, dt);
      this.items = this.items.filter(e => e.l === undefined || e.l > 0);
    },
    xdraw(o, put, F) {
      xdraw.call(this, o, put, F); const p = this.p, T = time; 
      o.scale.setScalar(1); o.rotation.set(0, 0, 0); if (this.mark2) { o.position.set(this.mark2[0], this.g(...this.mark2), this.mark2[1]); put(this.misc.flag, 'flag'); }
      const G = this.G, m = (this.guns[p.w] || {}).m || {}, on = {}; for (const s in m) on[m[s]] = 1; for (const k in this.mm) this.mm[k].visible = !!on[k]; const pi = G.id === 'pistola' || G.id === 'revolver' || G.id === 'pistolao', by = pi ? 0.035 : G.id === 'escopeta' ? 0.03 : G.id === 'sniper' ? 0.018 : 0.012; this.mm.comp.position.set(0, by, G.fz + 0.02); this.mm.cano.position.set(0, by, G.fz + 0.05); this.mm.pente.position.set(0, pi ? -0.175 : -0.09, pi ? 0.1 : -0.03); this.mm.pente.visible = !!on.pente && !!(pi || G.pel); this.mm.punho.position.set(0, -0.04, pi ? -0.1 : -0.42); this.magM.scale.y = on.pente ? 1.45 : 1; if (pi) { this.lh.position.x -= 0.02; this.lh.position.y -= 0.035; this.lh.position.z += 0.4; } this.gun.updateMatrixWorld(true);
    },
    hud() {
      hud.call(this); const p = this.p, k = this.mark2; $('zslow').hidden = this.slowT <= 0; if (this.slowT > 0) this.set('zslowt', 'Câmera lenta ' + Math.ceil(this.slowT) + ' s'); $('zscope').classList.toggle('lens', !this.G.zoom); this.set('zmk', k ? 'Sua marca a ' + fmt(Math.hypot(k[0] - p.x, k[1] - p.z)) + ' m' : '');
      const x = $('zradar').getContext('2d'), s = Math.sin(p.yaw), c = Math.cos(p.yaw), dot = (a, b, r, col) => { const dx = a - p.x, dz = b - p.z, l = Math.hypot(dx, dz), f = l > 42 ? 42 / l : 1; x.fillStyle = col; x.beginPath(); x.arc(60 + (dx * c - dz * s) * f * 1.27, 60 + (dx * s + dz * c) * f * 1.27, r, 0, 7); x.fill(); }; for (const e of this.items) if (!e.it.n && Math.hypot(e.x - p.x, e.z - p.z) < 60) dot(e.x, e.z, 3, '#b9ff7a'); if (k) dot(k[0], k[1], 6, '#5fe0ff');
    },
    paintMap() {
      paintMap.call(this); const x = $('zmapc').getContext('2d'), p = this.p, P = (a, b) => [320 + (a - p.x) / 620 * 320, 320 + (b - p.z) / 620 * 320], tag = (s, a, b, c) => { const [u, v] = P(a, b); if (u < 10 || v < 10 || u > 630 || v > 630) return; x.fillStyle = c; x.strokeStyle = '#16283c'; x.lineWidth = 2; x.beginPath(); x.moveTo(u, v); x.lineTo(u - 8, v - 18); x.lineTo(u + 8, v - 18); x.closePath(); x.fill(); x.stroke(); x.font = '800 16px Figtree,sans-serif'; x.textAlign = 'center'; x.lineWidth = 4; x.strokeStyle = 'rgba(16,28,46,.85)'; x.strokeText(s, u, v - 24); x.fillStyle = '#fff'; x.fillText(s, u, v - 24); };
      for (const b of this.builds) if (b.k === 'bau') { const w = this.builds.filter(q => Math.hypot(q.x - b.x, q.z - b.z) < 60).length > 1; if (!w) tag('Baú', b.x, b.z, '#e2301c'); } if (this.mark2) tag('Marca', ...this.mark2, '#5fe0ff');
    },
    xbind() {
      xbind.call(this); addEventListener('keydown', e => { if (e.repeat) return; if (mode === 'zinv' && e.code === 'KeyE' && this.box) return this.inv(false); if (mode !== 'zplay') return; if (e.code === 'KeyT') this.useSlow(); });
      $('zmapc').onclick = e => { const r = e.currentTarget.getBoundingClientRect(), p = this.p, x = p.x + ((e.clientX - r.left) / r.width * 2 - 1) * 620, z = p.z + ((e.clientY - r.top) / r.height * 2 - 1) * 620; this.mark2 = this.mark2 && Math.hypot(this.mark2[0] - x, this.mark2[1] - z) < 35 ? null : [x, z]; this.paintMap(); };
      const B = $('zbag'), gh = $('zghost'); let d = null; B.onclick = e => { const a = e.target.closest('[data-a]'), c = e.target.closest('[data-z]'); if (a) return this.doAct(a.dataset.a); if (this.skip) { this.skip = 0; return; } if (c && c.dataset.z[0] === 'm') return this.unmod(c.dataset.z); if (c && c.dataset.z !== 'out' && c.dataset.z[0] !== 'm' && this.peek(c.dataset.z)) { this.sel = c.dataset.z; this.bag(); } };
      B.addEventListener('pointerdown', e => { this.skip = 0; const c = e.target.closest('[data-z]'), it = c && this.peek(c.dataset.z); if (!it || e.button) return; d = { z: c.dataset.z, x: e.clientX, y: e.clientY, it, on: 0 }; });
      addEventListener('pointermove', e => { if (!d) return; if (!d.on && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 7) { d.on = 1; gh.src = iconOf(d.it); gh.hidden = false; } if (!d.on) return; gh.style.left = e.clientX + 'px'; gh.style.top = e.clientY + 'px'; const t = this.zoneAt(e); for (const c of B.querySelectorAll('.alvo')) c.classList.remove('alvo'); if (t && this.can(t.dataset.z, d.it)) t.classList.add('alvo'); });
      const up = e => { if (!d) return; const a = d; d = null; gh.hidden = true; if (!a.on || mode !== 'zinv') return; this.skip = 1; setTimeout(() => this.skip = 0, 60); const t = e.type === 'pointerup' && this.zoneAt(e); if (t) this.move(a.z, t.dataset.z); else this.bag(); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
      const ui = () => { for (const i of ['song', 'song2']) $(i).textContent = save.music ? 'Desligar a música' : 'Ligar a música'; Snd.songs = !!save.music; }; $('song').onclick = $('song2').onclick = () => { save.music = !save.music; store(); Snd.start(); ui(); }; ui();
    },
    zoneAt(e) { const t = document.elementFromPoint(e.clientX, e.clientY); return t && t.closest('[data-z]'); },
  });
}
