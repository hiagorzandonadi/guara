// Testar tudo: um mapa separado com todas as armas penduradas, os carros, as máquinas e zumbis para atirar.
// Nada daqui é salvo: enquanto ele está aberto o jogo não grava, e na saída o progresso volta como estava.
{
  const CX = 0, CZ = -300, ALT = 3, RP = 200, AZ = -328, A = 13, B = 12, h0 = Terrain.h;
  // chão reto em volta do centro; fica antes da escavadeira na ordem dos arquivos, então dá para cavar aqui também
  Terrain.h = function (d, x) { const y = h0.call(this, d, x); if (!Z.tst || !this.arena) return y; const r = Math.hypot(d + CZ, x - CX); return r > RP + 50 ? y : lerp(ALT, y, sstep(RP, RP + 50, r)); };
  addEventListener('guarapronto', () => {
    const O = {}; for (const k of ['start', 'region', 'nextWave', 'waves', 'supply', 'sunAt', 'keep', 'over', 'bite', 'near', 'xstep', 'pause', 'hvista', 'lpiso', 'extras2', 'robjs']) O[k] = Z[k];
    const cell = World.cell, grava = Storage.prototype.setItem, F = '"Barlow Semi Condensed",Figtree,sans-serif';
    const AJ = ['sens', 'mute', 'vol', 'keys', 'troQ', 'graf', 'nivel', 'gx', 'fps', 'bri', 'auto', 'ajuda', 'fora', 'nohelp', 'voz', 'song', 'hud', 'res'];
    const AC = [...ACP]; let foto = null, ped = 0, grupo = null, VIT = [], noite = 0, KZ = [];
    Storage.prototype.setItem = function (k, v) { if (Z.tst && this === localStorage && k === KEY) return; return grava.call(this, k, v); };
    World.cell = function (ci, cj) { if (!Z.tst) return cell.call(this, ci, cj); return ci === Math.floor(-AZ / 60) && cj === 0 ? [{ t: 'tgal', d: -AZ, x: CX, y: ALT + 0.06, r: 0, s: 1, lg: 'galeria' }] : []; };

    // os lugares da história ficam longe daqui, para nada invisível atrapalhar
    const lugares = World.lugares; let lg = null; World.lugares = function (...a) { const L = lugares.apply(this, a); if (!Z.tst) return L; if (lg && lg[0] === L) return lg[1]; const N = {}; for (const k in L) N[k] = L[k] && typeof L[k] === 'object' ? { ...L[k], x: L[k].x + 9e4 } : L[k]; lg = [L, N]; return N; };

    // ---------- o closet das armas ----------
    LUG.tgal = (() => {
      const o = OBRA(), M1 = '#8a6238', M2 = '#6f4a28', F1 = '#d9b98a', L = GLOW(2.4, 2, 1.4); o.f.push([-A, A, -B, B, 0]); o.cx(-A - 0.3, A + 0.3, -3, 0, -B - 0.3, B + 0.3, '#b08a5c', 0);
      for (let i = -6; i <= 6; i++) o.p.push(part(Box(1.94, 0.02, B * 2), i & 1 ? '#a87f50' : '#b98f5f', { p: [i * 2, 0.01, 0] }));
      const painel = (x0, x1, z0, z1) => { o.cx(x0, x1, 0, 3, z0, z1, F1); const lx = x1 - x0 > z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, l = z1 - z0; for (const [y, h] of [[0.12, 0.24], [3.05, 0.14]]) o.p.push(part(Box(w + 0.16, h, l + 0.16), M2, { p: [cx, y, cz] })); o.p.push(part(Box(w + (lx ? 0 : 0.5), 0.1, l + (lx ? 0.5 : 0)), M1, { p: [cx, 2.86, cz] })); for (const s of [1, -1]) o.p.push(glowPart(Box(lx ? w - 0.4 : 0.06, 0.04, lx ? 0.06 : l - 0.4), L, { p: [lx ? cx : cx + s * (w / 2 + 0.2), 2.79, lx ? cz + s * (l / 2 + 0.2) : cz] })); };
      painel(-A, -A + 0.3, -B, B - 1); painel(A - 0.3, A, -B, B - 1); painel(-A + 0.3, A - 0.3, -B, -B + 0.3); for (const s of [1, -1]) painel(s * 4.3 - 0.15, s * 4.3 + 0.15, -7.6, 9.6);
      for (const s of [1, -1]) o.cx(s * (A - 0.15) - 0.2, s * (A - 0.15) + 0.2, 0, 4.6, B - 0.6, B - 0.2, M2); o.cx(-A, A, 4.4, 4.7, B - 0.6, B - 0.2, M2);
      return { ...o, r: 20, hx: A + 1, dentro: [], porta: [0, 0, 0], lam: [], cx: [], sx: A + 1, z0: -B - 1, z1: B + 1 };
    })();
    Models.tgal = () => { const D = LUG.tgal, g = merge(D.p); D.p = null; return g; };
    // vagas na parede: x, z e para onde a arma olha
    const vagas = () => { const V = []; for (let i = 0; i < 12; i++) V.push([-A + 0.42, 9.6 - i * 1.72, Math.PI / 2]); for (let i = 0; i < 13; i++) V.push([-10.9 + i * 1.817, -B + 0.42, 0]); for (let i = 0; i < 12; i++) V.push([A - 0.42, -9.3 + i * 1.72, -Math.PI / 2]); for (const s of [-1, 1]) for (const l of [-1, 1]) for (let i = 0; i < 10; i++) V.push([s * 4.3 + l * 0.27, 8.7 - i * 1.7, l * Math.PI / 2]); return V; };

    // ---------- letras: um desenho só para todas as plaquinhas ----------
    const placas = (L, w, h, px, py, cols) => {
      const c = document.createElement('canvas'), li = Math.ceil(L.length / cols), x = (c.width = px * cols, c.height = py * li, c.getContext('2d')), P = [], U = [], I = [];
      L.forEach((q, i) => {
        const a = i % cols * px, b = (i / cols | 0) * py; x.fillStyle = q.c || '#15202c'; x.fillRect(a, b, px, py); x.fillStyle = q.c ? '#fff' : '#fff1d6'; x.textAlign = 'center'; x.textBaseline = 'middle'; let t = py * 0.62; do { x.font = `800 ${t}px ${F}`; t -= 2; } while (x.measureText(q.t).width > px * 0.92 && t > 10); x.fillText(q.t, a + px / 2, b + py * 0.53);
        const s = Math.sin(q.r), k = Math.cos(q.r), n = P.length / 3; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(q.x + k * u * w / 2, q.y + v * h / 2, q.z - s * u * w / 2); U.push((a + (u + 1) / 2 * px) / c.width, 1 - (b + (1 - v) / 2 * py) / c.height); } I.push(n, n + 1, n + 2, n, n + 2, n + 3);
      });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide })); m.frustumCulled = false; return m;
    };

    // ---------- pátio ----------
    const CAR = CARROS.map((c, i) => { const av = c.aero, k = av ? i - 7 : i > 8 ? i - 9 : i; return { i, n: c.n, x: av ? 30 + k * 22 : i > 8 ? -20 - k * 9 : 22 + (i % 4) * 8, z: av ? -258 : i > 8 ? -318 : i < 4 ? -320 : -304, yaw: av ? Math.PI : Math.PI }; });
    const PEC = [['turret', 'Torreta'], ['holof', 'Holofote'], ['spike', 'Espinhos'], ['bancada', 'Fabricação'], ['banarma', 'Bancada de armas'], ['poco', 'Poço'], ['bebedouro', 'Bebedouro'], ['churras', 'Churrasqueira'], ['radiola', 'Radiola'], ['tv', 'Televisão'], ['lareira', 'Lareira'], ['trofeu', 'Troféu zumbi']].map(([k, n], i) => ({ k, n, x: -24 - (i % 6) * 6, z: i < 6 ? -300 : -291 }));
    const TR = { x0: -57, n: 12, z: -279 }, BOT = [{ t: 'Soltar zumbis', x: -4, z: -293, c: '#b3281a', f: () => solta() }, { t: 'Tirar zumbis', x: 0, z: -293, c: '#1f6b46', f: () => { Z.zs = []; toast('Zumbis fora', 0, 'good'); } }, { t: 'Dia ou noite', x: 4, z: -293, c: '#24508a', f: () => { noite = noite ? 0 : 1; toast(noite ? 'Noite' : 'Dia', 0, 'good'); } }];
    let rodada = 0; const solta = () => { if (Z.zs.filter(q => !q.dead).length > 24) return toast('Já tem zumbi demais. Mate alguns', 0, 'bad'); for (let i = 0; i < 6; i++) { Z.spawn(KZ[rodada++ % KZ.length]); const q = Z.zs[Z.zs.length - 1]; q.x = -10 + i * 4; q.z = -252 + (i % 2) * 5; q.y = Z.g(q.x, q.z); q.tst = 1; } toast('Seis zumbis vindo de trás', 0, 'big'); Snd.play('horn'); };

    const monta = () => {
      if (grupo) return; grupo = new THREE.Group(); scene.add(grupo); const m = new THREE.InstancedMesh(Models.tgal(), M.obj, 1); m.frustumCulled = false; m.count = 0; m.max = 1; World.inst.tgal = m; scene.add(m);
      KZ = ['walk', 'run', 'walk', 'brute', 'dog', 'spit', 'scream'].filter(k => KIND[k]);
      const IT = [...GUNS.filter(g => AMT[g.id]).map(g => ({ k: 'gun', id: g.id, m: { rar: 0, pg: 1 } })), ...Object.keys(UNI).map(u => ({ k: 'gun', id: UNI[u].b, m: { uni: u, rar: 3, pg: 1 } })), ...Object.keys(MODS).map(id => ({ k: 'mod', id })), { k: 'nade', n: 5 }, { k: 'slow' }], V = vagas(), y = ALT + 0.06, L = [];
      VIT = IT.slice(0, V.length).map((it, i) => { const [x, z, r] = V[i], v = { it, n: nameOf(it).replace(/ ×.*/, ''), x: CX + x, z: AZ + z, y: y + 1.6, r, fx: Math.sin(r), fz: Math.cos(r) }; L.push({ t: v.n, x: v.x - v.fx * 0.1, y: y + 1.02, z: v.z - v.fz * 0.1, r }); return v; });
      VIT.forEach(v => { const U = Z.chaoU && Z.chaoU(v.it), g = U && U[0] || Z.saqG[v.it.k === 'gun' ? 'g_' + v.it.id : v.it.k === 'mod' ? 'm_' + v.it.id : v.it.k]; if (!g) { v.sem = 1; return; } g.computeBoundingBox(); const b = g.boundingBox, q = new THREE.Mesh(g, U && U[1] || M.armaC), s = Math.min(1.45 / Math.max(b.max.x - b.min.x, b.max.z - b.min.z), v.it.k === 'gun' ? 1.7 : 2.4), c = new THREE.Group(); q.rotation.x = Math.PI / 2; q.position.set(-(b.min.x + b.max.x) / 2 * s, (b.min.z + b.max.z) / 2 * s, 0); q.scale.setScalar(s); if (b.max.z - b.min.z > b.max.x - b.min.x) { const e = new THREE.Group(); e.rotation.z = Math.PI / 2; e.add(q); c.add(e); } else c.add(q); c.position.set(v.x - v.fx * 0.06, v.y, v.z - v.fz * 0.06); c.rotation.y = v.r; grupo.add(c); });
      grupo.add(placas(L, 1.5, 0.28, 320, 60, 6));
      const p = [], G = [], poste = (x, z, h, w) => { for (const s of w > 3 ? [1, -1] : [0]) p.push(part(Box(0.14, h, 0.14), '#6f4a28', { p: [x + s * (w / 2 - 0.3), ALT + h / 2, z - 0.09] })); };
      const S = [['ARMAS', CX, AZ + B - 0.17, 5.3], ['CARROS', 34, -326, 4], ['AVIÕES', 41, -268, 4], ['MÁQUINAS', -36, -326, 4], ['TREM', -42, -283, 3.4], ['BASE', -39, -304.5, 4]].map(([t, x, z, h]) => { if (t !== 'ARMAS') poste(x, z, h + 0.5, 6); return { t, x, y: ALT + h, z, r: 0, c: '#c8321f' }; }); grupo.add(placas(S, 6, 1.3, 512, 111, 3));
      for (const c of CAR) if (c.i < 7 || c.i > 8) { G.push({ t: c.n, x: c.x, y: ALT + 1.1, z: c.z - 3.6, r: 0 }); poste(c.x, c.z - 3.6, 1, 1); } else { G.push({ t: c.n, x: c.x - 6, y: ALT + 1.1, z: c.z - 6, r: 0 }); poste(c.x - 6, c.z - 6, 1, 1); }
      for (const q of PEC) { G.push({ t: q.n, x: q.x, y: ALT + 0.7, z: q.z + 2.2, r: 0 }); poste(q.x, q.z + 2.2, 0.6, 1); } grupo.add(placas(G, 1.9, 0.4, 320, 67, 5));
      for (const b of BOT) { p.push(part(Box(0.5, 1, 0.5), '#3a3f46', { p: [b.x, ALT + 0.5, b.z] }), part(Cyl(0.19, 0.21, 0.12, 16), b.c, { p: [b.x, ALT + 1.06, b.z] })); poste(b.x, b.z - 0.2, 2.2, 1); } grupo.add(placas(BOT.map(b => ({ t: b.t, x: b.x, y: ALT + 1.9, z: b.z - 0.1, r: 0, c: b.c })), 2.2, 0.5, 320, 73, 3));
      const o = new THREE.Mesh(merge(p), M.obj); o.frustumCulled = false; grupo.add(o);
    };
    const pecas = () => { const mk = (k, x, z, r = 0) => { const X = Math.round(x / 3) * 3, W = Math.round(z / 3) * 3, y = Z.g(X, W) + 0.05; Z.builds.push({ k, r, hp: 1e6, max: 1e6, cx: X, cz: W, by: y, y, x: X, z: W, am: 200 }); }; for (const q of PEC) mk(q.k, q.x, q.z); for (let i = 0; i < TR.n; i++) mk('trilho', TR.x0 + i * 3, TR.z, 1); Z.bv++; };
    const carros = () => { for (const c of CAR) if (!Z.cars.some(q => q.id === 'tst' + c.i)) Z.cars.push({ id: 'tst' + c.i, m: c.i, p: c.i % PAINT.length, x: c.x, z: c.z, y: Z.g(c.x, c.z), yaw: c.yaw, v: 0, gas: 100 }); };

    // a arma vai direto para a mão: usa uma das três vagas e, com as três cheias, troca pela que está na mão
    const pega = v => {
      const it = JSON.parse(JSON.stringify(v.it)), p = Z.p, G = Z.guns[p.w];
      if (it.k === 'nade') { p.nades = 10; Snd.play('swap'); return toast('Granadas cheias', 0, 'good'); }
      if (it.k === 'mod') { if (!fits(it.id, G.g.id)) return toast('Não serve na arma que está na mão', 0, 'bad'); G.m = Object.assign({}, G.m, { [MODS[it.id].s]: it.id }); Z.bv++; Snd.play('swap'); return toast(v.n + ' na arma', 0, 'good'); }
      if (it.k !== 'gun') return Z.grabItem({ it });
      let i = [0, 1, 2].find(i => !Z.slots[i]); if (i === undefined) { i = Z.slots.indexOf(G); if (i < 0 || i > 2) i = 0; } const q = { g: gunBy(it.id), a: 1, m: it.m }, vj = Z.slots[i]; Z.slots[i] = q; const j = vj ? Z.guns.indexOf(vj) : -1;
      if (j < 0) { Z.guns.push(q); Z.equip(Z.guns.length - 1); } else { Z.guns[j] = q; if (p.w === j) { p.relT = 0; p.cd = 0.28; p.swap = 1; Snd.play('swap'); } else Z.equip(j); } p.relT = 0; p.ammo = q.a = Z.mg(q.g); Z.bv++; if (Z.ui) Z.ui.gk = -1; toast(v.n, 0, 'good');
    };

    // ---------- entrar e sair ----------
    const limpaChao = () => { World.chunks.forEach(c => { c.i = null; }); };
    const sai = () => { if (!Z.tst) return; Z.tst = 0; ACP[0] = AC[0]; document.body.classList.remove('tston'); if (grupo) grupo.visible = false; if (foto) { const v = JSON.parse(foto), g = {}; for (const k of AJ) if (save[k] !== undefined) g[k] = save[k]; for (const k of Object.keys(save)) delete save[k]; Object.assign(save, v, g); foto = null; store(); } limpaChao(); };
    const entra = () => { if (Z.rd || Z.tst) return; foto = JSON.stringify(save); Z.tst = ped = 1; ACP[0] = AC[0] + 9e4; noite = 0; rodada = 0; save.livre = 1; save.tut = 99; Z.load = null; document.body.classList.add('tston'); try { Z.play(); } catch (e) { sai(); throw e; } toast('Pegue o que quiser: aqui nada acaba', 0, 'big'); };
    Object.assign(Z, {
      start(demo) {
        if (!demo && ped) { ped = 0; limpaChao(); this.semente = 777; try { O.start.call(this, demo); } finally { this.semente = 0; } monta(); grupo.visible = true; World.cells = new Map(); World.key = ''; World.open(-AZ, CX); this.zs = []; this.wild = []; this.items = []; if (this.aveM) this.aveM = Array(9).fill(1e9); if (this.hist) this.hist.off = 1; this.region(); pecas(); const p = this.p; Object.assign(p, { x: CX, z: CZ - 1, yaw: 0, pit: 0, tut: 99, kits: 5, nades: 10, mol: 5 }); p.y = this.g(p.x, p.z); return; }
        sai(); return O.start.call(this, demo);
      },
      region() { O.region.call(this); if (!this.tst) return; this.cars = this.cars.filter(c => /^tst/.test(c.id)); carros(); this.obs = []; this.hs = []; this.bx = []; this.drops = []; this.garages = []; this.lcx = []; this.ucs = []; if (this.cabs) this.cabs = []; },
      nextWave() { if (!this.tst) return O.nextWave.call(this); this.wave = 6; this.boss = false; this.left = 0; this.total = 1; this.prep = true; this.spawnT = 150; this.sup = null; },
      waves(dt) { if (!this.tst) return O.waves.call(this, dt); this.prep = true; this.spawnT = 150; }, supply(...a) { if (!this.tst) return O.supply.apply(this, a); this.sup = null; },
      sunAt() { return this.tst && !this.demo ? noite ? 3 : 1.5 : O.sunAt.call(this); }, keep() { if (!this.tst) return O.keep.call(this); }, over() { if (!this.tst) return O.over.call(this); this.p.hp = this.p.max; }, bite(...a) { if (!this.tst) return O.bite.apply(this, a); },
      pause(v) { const r = O.pause.call(this, v), t = document.querySelector('#zpause .zpl p'), q = $('zquit'); if (t) t.textContent = this.tst ? 'Mapa de teste: nada aqui mexe no seu mundo.' : 'Seu mundo já foi salvo.'; if (q) q.textContent = this.tst ? 'Voltar ao menu' : 'Salvar e sair'; return r; },
      extras2(...a) { return this.tst ? [] : O.extras2.apply(this, a); }, robjs(...a) { return this.tst ? [] : O.robjs.apply(this, a); },
      hvista(...a) { return this.tst ? null : O.hvista.apply(this, a); }, lpiso(x, z) { return this.tst && Math.hypot(x - CX, z - CZ) < 80 || O.lpiso.call(this, x, z); }, naArm(x, z) { return this.tst && Math.abs(x - CX) < 17 && Math.abs(z - AZ) < 16; },
      near() {
        if (!this.tst || this.demo || this.car || this.fly || this.build || this.vagEu) return O.near.call(this); const p = this.p, c = Math.cos(p.pit), dx = -Math.sin(p.yaw) * c, dy = Math.sin(p.pit), dz = -Math.cos(p.yaw) * c, oy = p.y + (this.eh || 1.68);
        for (const b of BOT) if (Math.hypot(b.x - p.x, b.z - p.z) < 1.9) return { k: 'lug', b: 'Apertar', t: b.t.toLowerCase(), f: b.f };
        let m = 1, v = null; for (const q of VIT) { const x = q.x - p.x, y = q.y - 0.2 - oy, z = q.z - p.z; if (x * x + z * z > 9 || x * q.fx + z * q.fz > 0) continue; const t = x * dx + y * dy + z * dz; if (t < 0.1) continue; const f = Math.hypot(x - dx * t, y - dy * t, z - dz * t) / 0.95; if (f < m) { m = f; v = q; } }
        if (v) return { k: 'lug', b: 'Pegar', t: 'pegar: ' + v.n, f: () => pega(v) }; return O.near.call(this);
      },
      xstep(dt) {
        O.xstep.call(this, dt); if (!this.tst || this.demo) return; const p = this.p; p.hp = p.max; if (!this.zs.some(q => q.k === 'scream')) this.zs = this.zs.filter(q => q.tst); p.fome = p.agua = 100; p.frioP = p.inf = 0; for (const k in p.am) p.am[k] = Math.max(p.am[k], AMMO[k] ? AMMO[k][1] : 90); p.wood = Math.max(p.wood, 900); p.metal = Math.max(p.metal, 900); p.nades = Math.max(p.nades, 3); p.kits = Math.max(p.kits, 2); if (this.items.length > 14) this.items = this.items.slice(-14);
        for (const c of this.cars) { c.gas = 100; if (c.max) c.vd = c.max; } for (const b of this.builds) if (b.k === 'turret') b.am = 200;
        if (this.vags && !this.vags.length && (this.tvg = (this.tvg || 0) - dt) < 0) { this.tvg = 3; this.vags.push({ id: 'vtst', c: (TR.x0 / 3 + 1) + ',' + TR.z / 3, a: null, t: 0.5, v: 0 }); }
      },
    });
    const st = document.createElement('style'); st.textContent = 'body.tston :is(#zobj,#zlal,#zguia,#zalvo,#zradar,#zsup,#zlv,#zdia,#zpts,#zres,#zpint,#zctrb,#zguiab,#zpsal,#zlocal,#zbus,#ztuv,#zfoco){display:none!important}@media(orientation:portrait) and (max-width:760px){#menu #mnav .abas #mtst{grid-column:1/-1}}'; document.head.append(st);
    const b = document.createElement('button'); b.id = 'mtst'; b.type = 'button'; b.textContent = 'Testar tudo'; b.onclick = () => { Snd.play('ui'); entra(); }; $('mnav').append(b); Z.testaTudo = entra;
  });
}
