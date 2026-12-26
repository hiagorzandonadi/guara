// Portas das casas: abrem e fecham com E, seguram zumbi, quebram e podem ser consertadas.
{
  const chave = e => Math.round(e.d) + ',' + Math.round(e.x), TOK = /^porta(\d{1,4})z(-?\d+,-?\d+)$/, HPP = 240, VAO = 0.86;
  const { xinit, xreset, xstep, xdraw, hwalls, hray, near, use, horde } = Z;
  // folha com a dobradiça na origem, fechada ao longo de +x
  const folha = (c, m) => {
    const p = [part(Box(1.6, 2.36, 0.05), m, { p: [0.8, 1.2, 0] })];
    for (let i = 0; i < 5; i++) p.push(part(Box(0.286, 2.2, 0.075), c[i % c.length], { p: [0.2 + i * 0.3, 1.2, 0] }));
    for (const y of [0.32, 1.22, 2.08]) for (const s of [1, -1]) p.push(part(Box(1.52, 0.15, 0.03), m, { p: [0.8, y, s * 0.045] }));
    for (const y of [0.35, 2.05]) p.push(part(Box(0.34, 0.06, 0.11), '#3a3f45', { p: [0.17, y, 0] }), part(Cyl(0.03, 0.03, 0.16, 8), '#3a3f45', { p: [0, y, 0.03] }));
    for (const s of [1, -1]) p.push(part(Box(0.07, 0.2, 0.02), '#8d7a45', { p: [1.46, 1.1, s * 0.065] }), part(Cyl(0.016, 0.016, 0.07, 8), '#c9a227', { p: [1.46, 1.12, s * 0.09], r: [1.5708, 0, 0] }), part(Box(0.15, 0.03, 0.03), '#d9b440', { p: [1.4, 1.12, s * 0.125] }));
    return merge(p);
  };
  const COR = { house: 0, house2: 1, hcab: 2, hcab2: 3, hbruxa: 4 };
  Object.assign(Z, {
    portN: new Map(), portR: [null, -1],
    xinit(im) {
      xinit.call(this, im);
      [[['#4f86ab', '#467a9e', '#5590b6'], '#33617f'], [['#5f7f64', '#557459', '#69896e'], '#3f5a45'], [['#8a5c36', '#7a4e2c', '#976a41'], '#5a3a22'], [['#8a4034', '#7a352a', '#96493c'], '#5e261d'], [['#4a3b56', '#3f3249', '#544360'], '#241b2c'], [['#b9bec2', '#aeb4b8', '#c4c9cc'], '#6d757b']]
        .forEach(([c, m], i) => { this.misc['porta' + i] = im(folha(c, m), 40); });
    },
    xreset() { xreset.call(this); this.portR = [null, -1]; },
    // o estado anda junto com a lista de coisas abertas: salva no mundo e viaja no online. Resto da conta por 3: 0 aberta, 1 fechada, 2 quebrada
    portE(e) {
      const M = this.mem; if (!M) return 0; if (this.portR[0] !== M || this.portR[1] !== M.open.size) { this.portN = new Map(); for (const k of M.open) { const m = TOK.exec(k); if (m) this.portN.set(m[2], Math.max(+m[1], this.portN.get(m[2]) || 0)); } this.portR = [M, M.open.size]; }
      return (this.portN.get(chave(e)) || 0) % 3;
    },
    portMuda(o, v) {
      const e = o.e, k = chave(e); if (this.portE(e) === v) return; let n = this.portN.get(k) || 0; const a = n; do n++; while (n % 3 !== v); if (a) this.mem.open.delete(`porta${a}z${k}`); this.mem.open.add(`porta${n}z${k}`); this.portR[1] = -1; e.phm = HPP;
      if (v === 1) { const p = this.p, [x, b] = this.loc(o, p.x, p.z); if (Math.abs(x) < 1 && Math.abs(b - HD) < 0.46) [p.x, p.z] = this.wor(o, x, HD + (b >= HD ? 0.48 : -0.48)); }
    },
    portPerto() {
      const p = this.p, s = -Math.sin(p.yaw), c = -Math.cos(p.yaw); for (const o of this.hs) {
        if (Math.abs(p.x - o.x) > 7 || Math.abs(p.z - o.z) > 7 || Math.abs(p.y - o.y) > 1.7) continue; const ab = this.portE(o.e) !== 1; let r = 0; // aceita olhar para o vão ou para a folha aberta
        for (const q of ab ? [[0, HD], [-0.95, HD + 0.9]] : [[0, HD]]) { const [x, z] = this.wor(o, ...q), a = x - p.x, b = z - p.z, l = Math.hypot(a, b); if (l < 2.7 && (l < 0.7 || (a * s + b * c) / l > (ab ? 0.7 : 0.45))) r = 1; } if (r) return o;
      } return null;
    },
    near() {
      const n = near.call(this), p = this.p; if (this.demo || this.car || this.fly || this.build || this.climb || this.G.board || n && !/^(chest|nowolf|jan|bird)$/.test(n.k)) return n; const o = this.hs.length ? this.portPerto() : null; if (!o) return n; const v = this.portE(o.e);
      if (n && n.k === 'chest' && v !== 1) { const [x, z] = this.wor(o, -2.3, -1.85), a = x - p.x, b = z - p.z; if ((a * -Math.sin(p.yaw) + b * -Math.cos(p.yaw)) / (Math.hypot(a, b) || 1) > 0.5) return n; }
      return v === 2 ? { k: 'casaP', o, b: 'Consertar', t: 'consertar a porta (6 de madeira)' } : v === 1 ? { k: 'casaP', o, b: 'Abrir', t: 'abrir a porta' } : { k: 'casaP', o, b: 'Fechar', t: 'fechar a porta' };
    },
    use(...a) {
      const n = this.near(); if (!n || n.k !== 'casaP') return use.apply(this, a); const v = this.portE(n.o.e), p = this.p;
      if (v === 2) { if (p.wood < 6) return toast('Faltam ' + (6 - p.wood) + ' de madeira', 0, 'bad'); p.wood -= 6; n.o.e.pa = 0; this.portMuda(n.o, 1); Snd.play('chop'); toast('Porta consertada', 0, 'good'); return; }
      this.portMuda(n.o, v ? 0 : 1); Snd.play('porta', v);
    },
    hwalls(q, r) {
      let hit = hwalls.call(this, q, r); for (const o of this.hs) {
        if (Math.abs(q.x - o.x) > 5 || Math.abs(q.z - o.z) > 5 || q.y > o.y + 2.5 || q.y < o.y - 4 || this.portE(o.e) !== 1) continue; const [a, b] = this.loc(o, q.x, q.z), R = Math.min(r, 0.6); if (Math.abs(a) > VAO + 0.1 || Math.abs(b - HD) > R) continue; [q.x, q.z] = this.wor(o, a, HD + (b >= HD ? R : -R)); hit = hit || o;
      } return hit;
    },
    hray(ox, oy, oz, dx, dy, dz, end) {
      end = hray.call(this, ox, oy, oz, dx, dy, dz, end); for (const o of this.hs) {
        if (this.portE(o.e) !== 1) continue; const [a, b] = this.loc(o, ox, oz), [c, d] = this.loc(o, ox + dx, oz + dz), v = d - b; if (Math.abs(v) < 1e-5) continue; const t = (HD - b) / v, y = oy - o.y + dy * t; if (t > 0.05 && t < end && Math.abs(a + (c - a) * t) < VAO && y > -1 && y < 2.4) end = t;
      } return end;
    },
    // zumbi que dá de cara com a porta fechada bate até arrombar
    horde(dt) {
      horde.call(this, dt); if (this.guest || !dt) return; for (const o of this.hs) {
        const e = o.e; if (this.portE(e) !== 1) continue; for (const q of this.zs) {
          if (q.dead || q.rise > 0.3 || q.cal || Math.abs(q.x - o.x) > 6 || Math.abs(q.z - o.z) > 6 || q.y > o.y + 2.5) continue; const [a, b] = this.loc(o, q.x, q.z), p = this.foe(q), d = this.loc(o, p.x, p.z)[1] - HD; if (Math.abs(a) > 1.1 || Math.abs(b - HD) > 0.5 * Math.max(q.s, 1) + 0.35 || d * (b - HD) > 0) continue;
          e.phm = (e.phm === undefined ? HPP : e.phm) - dt * KIND[q.k].dmg * 1.3; if (!q.atk && q.cd <= 0) { q.atk = 0.43; q.cd = 0.3; e.pt = 1; if (Math.hypot(p.x - o.x, p.z - o.z) < 30) Snd.play('chop', 1); }
          if (e.phm <= 0) { this.portMuda(o, 2); const [x, z] = this.wor(o, 0, HD); for (let i = 0; i < 16; i++) this.bit('chip', x + rnd(1.4), o.y + 0.4 + Math.random() * 1.8, z + rnd(1.4), rnd(5), 1 + Math.random() * 3, rnd(5), 3); Snd.play('crack'); shake = Math.max(shake, 0.35); if (Math.hypot(this.p.x - x, this.p.z - z) < 25) toast('Arrombaram a porta!', 0, 'bad'); break; }
        }
      }
    },
    xstep(dt) { xstep.call(this, dt); for (const o of this.hs) { const e = o.e, v = this.portE(e) === 1 ? 0 : 1; e.pa = e.pa === undefined ? v : e.pa + (v - e.pa) * (1 - Math.exp(-8 * dt)); e.pt = (e.pt || 0) * Math.exp(-7 * dt); } },
    xdraw(o, put, F) {
      xdraw.call(this, o, put, F); const p = this.p; for (const h of this.hs) {
        const e = h.e, v = this.portE(e); if (Math.hypot(h.x - p.x, h.z - p.z) > 170) continue; const a = e.pa === undefined ? (v === 1 ? 0 : 1) : e.pa, [x, z] = this.wor(h, -0.8, HD + 0.02), k = 'porta' + (COR[e.t] === undefined ? 5 : COR[e.t]);
        o.position.set(x, h.y + 0.02, z); o.scale.setScalar(1); if (v === 2) { o.position.y = h.y - 0.02; o.rotation.set(-1.5708 + 0.08, e.r + 0.35, 0, 'YXZ'); o.position.y += 0.18; } else o.rotation.set(0, e.r - a * 1.75 + Math.sin(this.t * 55) * 0.02 * (e.pt || 0), 0, 'YXZ'); put(this.misc[k], k); o.rotation.set(0, 0, 0, 'XYZ');
      }
    },
  });
}
