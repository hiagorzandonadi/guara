// Arma com nome no chão e na mão do amigo, com o corpo e as cores dela. Só monta a peça na hora em que ela aparece.
{
  const { draw, step } = Z, MT = new Map(), GD = {}, GX = {}, PO = []; let usa = 0;
  const cor = s => { const c = new THREE.Color(s); return new THREE.Vector3(c.r, c.g, c.b); };
  const mat = (k, c) => { const id = k + c.join(''); let m = MT.get(id); if (!m) { if (MT.size > 60) return M.armaC; m = M.arma.clone(); m.uniforms = Object.assign({}, M.arma.uniforms, { uSk: { value: k }, uHot: { value: 0 }, uMz: { value: new THREE.Vector3(0, -999, 0) }, uSa: { value: cor(c[0]) }, uSb: { value: cor(c[1]) }, uSc: { value: cor(c[2]) } }); MT.set(id, m); } return m; };
  const cara = m => { const u = m && UNI[m.uni], P = m && m.per; if (!u && !P) return null; const k = P && P.k !== undefined ? P.k : u && u.k || 0; return k ? mat(k, P && P.c || u && u.c || ['#6a6f76', '#b9c2cc', '#22262c']) : M.armaC; };
  const deita = g => { g = g.clone(); g.rotateZ(1.508); g.scale(1.12, 1.12, 1.12); g.computeBoundingBox(); const b = g.boundingBox; g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); g.computeBoundingBox(); g.computeBoundingSphere(); return g; };
  Object.assign(Z, {
    // [geometria deitada, material] da arma no chão, ou null se for comum
    chaoU(it) { if (it.k !== 'gun' || !it.m) return null; const u = this.formaDe(it.m), t = cara(it.m); if (!u && !t) return null; return [u ? GD[u] || (GD[u] = deita(this.formaCheia(u))) : null, t || M.armaC]; },
    // arma do amigo; devolve false quando é arma comum
    maoU(uni, m4) {
      const m = { uni }, u = uni && UNI[uni] && this.formaDe(m); if (!u) return false; let q = PO[usa]; if (!q) { if (PO.length > 7) return false; q = new THREE.Mesh(this.formaCheia(u), M.armaC); q.matrixAutoUpdate = false; q.layers.enable(1); q.frustumCulled = false; scene.add(q); PO.push(q); }
      usa++; q.geometry = GX[u] || (GX[u] = this.formaCheia(u)); q.material = cara(m) || M.armaC; q.visible = true; q.matrix.copy(m4); q.matrixWorld.copy(m4); return true;
    },
    draw(...a) { usa = 0; for (const q of PO) q.visible = false; return draw.apply(this, a); },
    // zumbis passando ao longe na tela de início
    step(dt) {
      step.call(this, dt); if (!this.demo || !this.capaO || EU.on || save.q === 'min') return; if (!this.capZ || this.capZ.o !== this.capaO) { const L = []; for (const [k, d, l, v] of [['walk', 25, -9, 0.55], ['walk', 31, 6, -0.5], ['run', 38, -15, 0.7], ['brute', 44, 14, -0.45], ['walk', 35, 19, -0.6]]) { const n = this.zs.length; try { this.spawn(k, this.p.x, this.p.z - 30); } catch (e) { break; } const q = this.zs[n]; this.zs.length = n; if (!q) continue; q.rise = 0; q.cd = d; q.cl = l; q.cv = v; L.push(q); } this.capZ = { o: this.capaO, L }; }
      const a = CAPA.L.a, O = this.capaO; for (const q of this.capZ.L) { q.cl += q.cv * dt; if (Math.abs(q.cl) > 22) q.cl = -Math.sign(q.cl) * 21.5; q.x = O[0] - Math.sin(a) * q.cd + Math.cos(a) * q.cl; q.z = O[1] - Math.cos(a) * q.cd - Math.sin(a) * q.cl; q.y = this.g(q.x, q.z); q.yaw = Math.atan2(Math.cos(a) * q.cv, -Math.sin(a) * q.cv); q.ph += dt * (1.6 + Math.abs(q.cv)); this.zs.push(q); }
    },
  });
}
