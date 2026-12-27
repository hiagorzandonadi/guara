// Luz em movimento: sombras em dois mapas, sol que anda, fogo que ilumina, tempestade de areia, poeira no ar e olho que se acostuma.
{
  const { init, xinit, xreset, xstep, xdraw, draw, sunAt, stop } = Z, sh = setHour, si = Sh.init, foto = FOTO.tirar, A = V3(), B = V3(), C = V3(), Y = V3(0, 1, 0), leve = () => GR.n < 2;
  setHour = function (t) { sh(t); LUZ.fecha(); };
  // a foto das armas não passa pela revelação: usa luz mais baixa
  FOTO.tirar = function (...a) { LUZ.esc = 0.42; const p = U.uPo.value; U.uPo.value = 0; try { return foto.apply(this, a); } finally { LUZ.esc = 1; U.uPo.value = p; setHour(Z.hour === undefined ? 2 : Z.hour); } };

  // assim que o mundo existe, a placa recebe todos os materiais de uma vez e trabalha enquanto o resto carrega
  const mundo = World.init; World.init = function (s) {
    GR.comeca(); mundo.call(this, s); const d = renderer.debug, c = d.checkShaderErrors, g = new THREE.PlaneGeometry(1, 1), k = new THREE.Scene(), so = ['folha', 'obra', 'blob', 'blood', 'hole', 'ring', 'ghost', 'facho'];
    for (const n in M) { if (n === 'obj' || so.includes(n)) k.add(new THREE.InstancedMesh(g, M[n], 1)); if (!so.includes(n)) k.add(/^(puff|po)$/.test(n) ? new THREE.Points(g, M[n]) : new THREE.Mesh(g, M[n])); }
    GR.poe(GR.n); for (const n of ['bright', 'blur', 'aoM', 'aoB', 'fin']) if (post[n]) k.add(new THREE.Mesh(g, post[n]));
    d.checkShaderErrors = false; try { PLACA.seco(renderer, k, cam); } catch (e) {} d.checkShaderErrors = c;
  };

  // ---------- sombras ----------
  Sh.init = function () {
    si.call(this); for (const c of World.chunks) c.s.layers.enable(1); const L = this.lv = leve(), n = L ? 1024 : 2048, mk = n => { const r = new THREE.WebGLRenderTarget(n, n, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); r.depthTexture = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); return r; };
    if (this.rt) { this.rt.depthTexture.dispose(); this.rt.dispose(); } this.rt = mk(n); this.rt2 = mk(n); U.uShN.value.set(n, n); this.k = 0; this.sd = V3(0, -1, 0); const cm = this.cam; cm.near = 1; cm.far = 420;
  };
  // olha do sol para (x, y, z) com meia largura r, preso à grade do mapa para não tremer
  Sh.mira = function (x, y, z, r, n, M4) {
    const c = this.cam, s = this.sd; A.crossVectors(Y, s).normalize(); B.crossVectors(s, A); C.set(x, y, z); const px = 2 * r / n, a = C.dot(A), b = C.dot(B); C.addScaledVector(A, Math.round(a / px) * px - a).addScaledVector(B, Math.round(b / px) * px - b);
    c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); c.position.copy(C).addScaledVector(s, 200); c.up.copy(Y); c.lookAt(C); c.updateMatrixWorld(); M4.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
  };
  // cada mapa de sombra só recebe o que consegue fazer sombra dentro dele: tira da conta o que está longe
  const fora = [], tira = (x, z, R) => {
    const s = U.uSun.value, sy = Math.max(s.y, 0.12), k = Math.min(Math.hypot(s.x, s.z) / sy, 5), V = m => { m.visible = false; fora.push(m); };
    for (const c of World.chunks) if (c.s.visible && c.i !== null) { const a = c.i * CL, d = -z; if (d < a - R - 25 * k || d > a + CL + R + 25 * k) V(c.s); }
    for (const n in World.inst) { const m = World.inst[n]; if (!m.visible || !m.count || !m.isInstancedMesh) continue; const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const b = g.boundingSphere, e = b.radius + b.center.length(), A = m.instanceMatrix.array; if (!(e < 200)) continue; let ok = false; for (let i = 0, o = 0; i < m.count; i++, o += 16) { const q = Math.max(Math.hypot(A[o], A[o + 1], A[o + 2]), Math.hypot(A[o + 4], A[o + 5], A[o + 6])) * e, l = R + q * (1 + k), u = A[o + 12] - x, w = A[o + 14] - z; if (u * u + w * w < l * l) { ok = true; break; } } if (!ok) V(m); }
  }, volta = () => { for (const m of fora) m.visible = true; fora.length = 0; };
  Sh.render = function (p) {
    CORPO.envia(); // manda os corpos do quadro antes de desenhar qualquer coisa
    if (!this.rt2) this.init(); if (this.lv !== leve()) { this.lv = leve(); const n = this.lv ? 1024 : 2048; for (const r of [this.rt, this.rt2]) { r.depthTexture.image.width = r.depthTexture.image.height = n; r.setSize(n, n); r.depthTexture.needsUpdate = true; } U.uShN.value.set(n, n); this.k = 0; }
    const s = U.uSun.value, novo = this.sd.dot(s) < 0.99997, n = U.uShN.value.x, r = post.r, dx = -Math.sin(p.yaw), dz = -Math.cos(p.yaw), G = GR.n > 0, kk = this.k++, far = G && (kk % (this.lv ? 8 : 2) === 0 || novo && !this.lv), rapido = GR.T && GR.T * GR.div() < 9.5, perto = !this.lv ? !rapido || !far || kk < 2 : kk % 3 === 1 || kk < 2; if (novo && (far || !G)) this.sd.copy(s);
    const sol = U.uSC.value.y > 0.004; U.uShO.value = 0; U.uSh.value = U.uS2.value = null; if (!sol || !GR.tem('som')) { U.uSh.value = this.rt.depthTexture; U.uS2.value = this.rt2.depthTexture; return; } scene.overrideMaterial = this.mat; const W = World.ents;
    if (far) { const R = 105, x = p.x + dx * 80, z = p.z + dz * 80; this.mira(x, Math.max(Terrain.h(-z, x), 0) + 2, z, R, n, U.uM2.value); tira(x, z, R * 1.45); r.setRenderTarget(this.rt2); r.clear(); r.render(scene, this.cam); volta(); }
    if (perto) { const R = this.lv ? 14 : 17; this.mira(p.x + dx * (R - 4), p.y + 1, p.z + dz * (R - 4), R, n, U.uShM.value); tira(p.x + dx * (R - 4), p.z + dz * (R - 4), R * 1.45); r.setRenderTarget(this.rt); r.clear(); r.render(scene, this.cam); volta(); }
    scene.overrideMaterial = null; U.uSh.value = this.rt.depthTexture; U.uS2.value = this.rt2.depthTexture; U.uShO.value = 1;
  };

  // vento da tempestade
  Snd.vento = function (v) { const c = this.ctx; if (!c || c.state !== 'running') return; if (!this.vn) { if (!v) return; const s = c.createBufferSource(), a = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; s.loop = true; a.type = 'bandpass'; a.frequency.value = 420; a.Q.value = 0.8; g.gain.value = 0; s.connect(a); a.connect(g); g.connect(this.out); s.start(); this.vn = g; this.vf = a; } this.vn.gain.setTargetAtTime(v, c.currentTime, 0.5); this.vf.frequency.setTargetAtTime(330 + 260 * Math.random(), c.currentTime, 0.9); };

  // ---------- poeira no ar, areia ao vento e brasas ----------
  M.po = mat(`attribute float g; uniform float uPx,uFr; varying vec4 c; void main(){vec3 B3=vec3(22.,9.,22.),v=mix(vec3(.22,.05,.12),vec3(15.,-.4,6.),uPo); float br=step(.9,g)*smoothstep(.6,1.,uNight)*(1.-uPo); v=mix(v,vec3(.5,.7,.25),br);
  vec3 p=position*B3+v*uT*(.7+.6*g)+vec3(sin(uT*.7+g*40.),sin(uT*.5+g*70.)*.6,cos(uT*.6+g*50.))*.5; p=mod(p-cameraPosition+B3*.5,B3)-B3*.5+cameraPosition; vec3 e=p-cameraPosition; float l=length(e); e/=l;
  vec3 li=uSC*(.06+.5*pow(max(dot(e,uSun),0.),6.))+uAC*.18+torch(p,-e)*.35; float a=smoothstep(11.,6.,l)*smoothstep(.4,1.3,l)*mix(.5*uFr,.75,uPo); c=vec4(sqrt(li*mix(vec3(1.,.9,.75),vec3(1.5,1.,.5),uPo)*1.5),a); if(br>.5)c=vec4(2.,.75,.18,a*(.55+.45*sin(uT*9.+g*300.)));
  vec4 q=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; gl_PointSize=clamp((.012+.01*fract(g*7.)+uPo*.022)*uPx/max(-q.z,.4),1.2,26.); if(uWet>.5)c.a*=.2;}`, `varying vec4 c; void main(){float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(c.rgb,c.a*smoothstep(1.,.2,r));}`, { transparent: true, depthWrite: false });
  M.po.uniforms = Object.assign({}, U, { uPx: M.puff.uniforms.uPx, uFr: { value: 1 } });

  Object.assign(Z, {
    // manda preparar todos os materiais de uma vez (a placa faz em paralelo), para nada engasgar no meio do jogo
    init() { const d = renderer.debug, c = d.checkShaderErrors; d.checkShaderErrors = false; init.call(this); const fim = () => { d.checkShaderErrors = false; try { renderer.compile(scene, cam); this.aquece(); } catch (e) {} d.checkShaderErrors = c; }; if (PLACA.abrindo) { try { PLACA.seco(renderer, scene, cam); } catch (e) {} PLACA.guarda(fim); } else fim(); d.checkShaderErrors = c; },
    // desenha tudo uma vez, escondido, no carregamento: a primeira vez de cada coisa não engasga mais no meio do jogo
    aquece() {
      const t = performance.now(), L = []; scene.traverse(o => { L.push([o, o.visible, o.frustumCulled, o.count]); }); try { for (const [o] of L) { o.visible = true; o.frustumCulled = false; if (o.isInstancedMesh && !o.count) o.count = 1; } post.render(scene, cam); if (Sh.rt && Sh.mat && GR.tem('som')) { scene.overrideMaterial = Sh.mat; renderer.setRenderTarget(Sh.rt); renderer.render(scene, Sh.cam); } }
      finally { scene.overrideMaterial = null; renderer.setRenderTarget(null); for (const [o, v, f, n] of L) { o.visible = v; o.frustumCulled = f; if (o.isInstancedMesh) o.count = n; } } this.tAqD = performance.now() - t;
    },
    xinit(im) {
      const n = 900, P = new Float32Array(n * 3), G = new Float32Array(n); for (let i = 0; i < n; i++) { P.set([Math.random(), Math.random(), Math.random()], i * 3); G[i] = Math.random(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('g', new THREE.BufferAttribute(G, 1));
      this.poeira = new THREE.Points(g, M.po); this.poeira.frustumCulled = false; this.poeira.renderOrder = 5; scene.add(this.poeira); xinit.call(this, im);
    },
    xreset() { U.uPo.value = 0; this.poC = false; LUZ.exA = 0; U.uCob.value = 0.25; for (const v of U.uDyn.value) v.w = 0; xreset.call(this); },
    stop() { stop.call(this); if (this.poeira) this.poeira.visible = false; U.uPo.value = 0; Snd.vento(0); LUZ.ex = 0.8; LUZ.tint.set(1, 1, 1); LUZ.sat = 1; post.fin.uniforms.dof.value = 0; for (const v of U.uDyn.value) v.w = 0; },
    // o anoitecer e o nascer do sol levam alguns segundos em vez de um pulo
    sunAt() { const t = sunAt.call(this), h = this.hour, d = t - h; if (this.demo || !(d > 0.35) || d > 3.2) return t; const f = ((h % 5) + 5) % 5; return h + (f > 2.7 && f < 3.9 ? 0.7 : 0.17); },
    xstep(dt) {
      xstep.call(this, dt); const p = this.p, k = r => 1 - Math.exp(-r * dt), w = Terrain.bw(-p.z, p.x), des = w[0] + w[1] + w[2] < 0.3, seg = Math.floor(this.t / 85), on = this.fpo !== undefined ? this.fpo : !this.demo && this.fclima === undefined && this.t > 60 && des && this.wet < 0.1 && Terrain.h1(5501 + seg) > 0.8 ? 1 : 0;
      U.uPo.value += (on - U.uPo.value) * k(0.3); if (on && !this.poC && !this.demo && mode === 'zplay') toast('Tempestade de areia', 0, ''); this.poC = !!on; const cv = 0.16 + 0.3 * Terrain.n1(this.t / 110 + 77); U.uCob.value += (Math.max(cv, this.wet, this.snw * 0.95) - U.uCob.value) * k(0.25);
      this.vt = (this.vt || 0) - dt; if (this.vt < 0) { this.vt = 0.7; Snd.vento(this.demo || mode !== 'zplay' ? 0 : U.uPo.value * (this.abr ? 0.1 : 0.3)); }
      const G = LUZ.solo, D = [0.5, 0.36, 0.2], R = [[0.11, 0.15, 0.055], [0.2, 0.19, 0.18], [0.72, 0.76, 0.84]], f = k(1.5); for (let i = 0; i < 3; i++) { let v = D[i]; for (let j = 0; j < 3; j++) v += (R[j][i] - v) * w[j]; G[i] += (v - G[i]) * f; }
      // cor por lugar: deserto quente, mata verde e funda, cidade fria e apagada, neve azulada
      const T = [[0.97, 1.03, 0.95, 1.06], [0.99, 1, 1.02, 0.9], [0.97, 1, 1.06, 0.95]], v = [1.03, 1, 0.96, 1.05]; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) v[i] += (T[j][i] - v[i]) * w[j]; LUZ.tint.x += (v[0] - LUZ.tint.x) * f; LUZ.tint.y += (v[1] - LUZ.tint.y) * f; LUZ.tint.z += (v[2] - LUZ.tint.z) * f; LUZ.sat += (v[3] * (1 - this.wet * 0.12) - LUZ.sat) * f;
      // o olho se acostuma: dentro de casa e à noite a imagem clareia devagar
      const n = U.uNight.value, o = this.hs.length && this.hin(p.x, p.z), alvo = 0.62 * (1 + 2 * n) * (o && p.y < o.y + 2.7 ? 1.85 - 0.95 * n : this.abr ? 1.25 : 1) * (1 - (0.27 * w[2] + 0.05 * w[0]) * (1 - n)) * (1 + this.wet * 0.35); LUZ.exA = LUZ.exA ? LUZ.exA + (alvo - LUZ.exA) * k(2.2) : alvo; LUZ.ex = LUZ.exA; const cs = U.uCasa.value; if (o) { cs.set(o.x, o.y, o.z, 1); U.uCasB.value.set(Math.cos(o.e.r), Math.sin(o.e.r)); } else { let h = null, m = 12; for (const e of this.hs) { const l = Math.hypot(e.x - p.x, e.z - p.z); if (l < m && e.y !== undefined) { m = l; h = e; } } if (h) { cs.set(h.x, h.y, h.z, 1); U.uCasB.value.set(Math.cos(h.e.r), Math.sin(h.e.r)); } else cs.w = 0; }
    },
    // fogo, explosão e poste viram luz: junta as chamas em até 4 pontos
    luzes(dt) {
      const L = U.uDyn.value, G = this.lgr || (this.lgr = L.map(() => ({ x: 0, y: 0, z: 0, w: 0 }))), p = this.p; let n = 0;
      for (let i = 0; i < PN; i++) { const c = pd[i * 4 + 2]; if (c < 4.5 || c > 7.5 || c > 5.5 && c < 6.5 || pv[i].l <= 0 || pv[i].s < (c > 6.5 ? 0.2 : 0.09)) continue; const s = pv[i].s, e = pd[i * 4 + 1] * Math.min(s * s * 1.6 + s * 0.12, 3), x = pp[i * 3], y = pp[i * 3 + 1], z = pp[i * 3 + 2]; let g = null; for (let j = 0; j < n; j++) if (Math.abs(G[j].x / G[j].w - x) + Math.abs(G[j].z / G[j].w - z) < 5) { g = G[j]; break; } if (!g) { if (n > 3) continue; g = G[n++]; g.x = g.y = g.z = g.w = 0; } const q = e + 1e-4; g.x += x * q; g.y += y * q; g.z += z * q; g.w += q; }
      const N = U.uNight.value; if (N > 0.3 && n < 4) { this.pst = this.pst || []; if ((this.psk = (this.psk || 0) - 1) < 0) { this.psk = 20; this.pst = World.ents.filter(e => e.t === 'lamp' && !e.gone && Math.hypot(e.x - p.x, -e.d - p.z) < 40).map(e => ({ x: e.x + Math.sin(e.r) * 1.5, z: -e.d + Math.cos(e.r) * 1.5, y: e.y + 5.6, d: Math.hypot(e.x - p.x, -e.d - p.z) })).sort((a, b) => a.d - b.d); } for (const e of this.pst) { if (n > 3) break; const g = G[n++], s = 8 * N * (1 - sstep(24, 40, e.d)); g.x = e.x * s; g.y = e.y * s; g.z = e.z * s; g.w = s + 1e-4; } }
      const f = 1 - Math.exp(-14 * dt); for (let j = 0; j < 4; j++) { const v = L[j], g = G[j]; if (j < n) { const w = Math.min(g.w, 8) * (g.w > 2 ? 1 : 0.92 + 0.08 * Math.sin(time * 31 + j)); v.x = g.x / g.w; v.y = g.y / g.w + 0.3; v.z = g.z / g.w; v.w = Math.max(w, v.w + (w - v.w) * f); } else v.w *= 1 - f; }
    },
    xdraw(o, put, F) { xdraw.call(this, o, put, F); const L = leve(); this.poeira.visible = GR.tem('par'); this.poeira.geometry.setDrawRange(0, L ? 260 : 900); M.po.uniforms.uFr.value = this.abr ? 0.6 : 1; U.uLeve.value = L ? 1 : 0; this.luzes(0.016); },
    draw(dt) { const f = post.fin.uniforms, p = this.p, z = this.G && (this.G.zoom || this.G.lens); f.dof.value = calm || leve() || this.demo || this.G.melee ? 0 : p.ads * p.ads * (z ? 0.35 : 1); draw.call(this, dt); },
  });
}