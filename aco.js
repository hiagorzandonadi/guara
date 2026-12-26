// Acabamento das armas: quina arredondada que brilha, sombra nos vãos, aço gasto, polímero áspero, madeira envernizada, vidro de luneta e pele viva.
const LAPIDA = {}; // ferramentas de acabamento usadas por modelos.js
{
  // cores de base: o preto fosco vira cinza de arma de verdade, que pega luz
  AM.k[0] = '#50545b'; AM.g[0] = '#83878c'; AM.s[0] = '#9da2a7'; AM.c[0] = '#474c54'; AM.p[0] = '#3a3d42'; AM.q[0] = '#4b5057'; AM.w[0] = '#7a4524'; AM.W[0] = '#955c2c'; AM.o[0] = '#66724a'; AM.r[0] = '#b03322'; AM.n[0] = '#2c2e31'; AM.x[0] = '#131518'; AM.l = ['#0d141c', 6]; AM.a = ['#9a8763', 0]; AM.e = ['#e8e2d2', 3]; AM.m = ['#6d5a3c', 1];

  // ---------- geometria: normais pesadas pela área, quinas marcadas para o desgaste ----------
  const COS = Math.cos(0.9), trata = g => {
    const P = g.attributes.position.array, N = g.attributes.normal.array, W = g.attributes.wing.array, C = g.attributes.col.array, n = P.length / 9, F = new Float32Array(n * 4), liso = new Uint8Array(n), H = new Map(), key = i => Math.round(P[i] * 8000) * 73856093 ^ Math.round(P[i + 1] * 8000) * 19349663 ^ Math.round(P[i + 2] * 8000) * 83492791 ^ Math.round(C[i] * 255) * 7919;
    for (let t = 0; t < n; t++) {
      const i = t * 9, ax = P[i + 3] - P[i], ay = P[i + 4] - P[i + 1], az = P[i + 5] - P[i + 2], bx = P[i + 6] - P[i], by = P[i + 7] - P[i + 1], bz = P[i + 8] - P[i + 2], cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx, l = Math.hypot(cx, cy, cz) || 1e-12, L = Math.max(Math.hypot(ax, ay, az), Math.hypot(bx, by, bz), Math.hypot(ax - bx, ay - by, az - bz)); F[t * 4] = cx / l; F[t * 4 + 1] = cy / l; F[t * 4 + 2] = cz / l; F[t * 4 + 3] = l;
      const d = Math.abs(N[i] - N[i + 3]) + Math.abs(N[i + 1] - N[i + 4]) + Math.abs(N[i + 2] - N[i + 5]) + Math.abs(N[i] - N[i + 6]) + Math.abs(N[i + 1] - N[i + 7]) + Math.abs(N[i + 2] - N[i + 8]); if (d > 0.004 || C[i] > 1.2) continue; liso[t] = 1; if (l / L < 0.0062) liso[t] = 2;
      for (let k = 0; k < 3; k++) { const h = key(i + k * 3); let q = H.get(h); if (!q) H.set(h, q = []); q.push(t); }
    }
    for (let t = 0; t < n; t++) if (liso[t]) for (let k = 0; k < 3; k++) {
      const i = t * 9 + k * 3, q = H.get(key(i)); let x = 0, y = 0, z = 0, big = 0; for (const j of q) { const o = j * 4; if (F[o] * F[t * 4] + F[o + 1] * F[t * 4 + 1] + F[o + 2] * F[t * 4 + 2] < COS) continue; const a = F[o + 3]; x += F[o] * a; y += F[o + 1] * a; z += F[o + 2] * a; if (a > big) big = a; } const l = Math.hypot(x, y, z); if (l > 1e-12) { N[i] = x / l; N[i + 1] = y / l; N[i + 2] = z / l; } if (big > F[t * 4 + 3] * 3) liso[t] |= 4;
    }
    for (let t = 0; t < n; t++) if (liso[t] === 6) { const m = W[t * 3]; if (m < 4) W[t * 3] = W[t * 3 + 1] = W[t * 3 + 2] = m + 0.3; } return g;
  };

  LAPIDA.trata = trata;

  // ---------- sombra dos vãos: a arma vira uma nuvem de cubinhos borrada, lida por ponto ----------
  const VAO = new WeakMap(), VZ0 = new THREE.DataTexture3D(new Uint8Array(1), 1, 1, 1), QT = 0.008; VZ0.format = THREE.RedFormat; VZ0.unpackAlignment = 1; VZ0.needsUpdate = true;
  const vaos = g => {
    g.computeBoundingBox(); const b = g.boundingBox, m = b.min, D = ['x', 'y', 'z'].map(k => Math.ceil((b.max[k] - m[k]) / QT) + 8), [X, Y, ZZ] = D, O = [m.x - 4 * QT, m.y - 4 * QT, m.z - 4 * QT]; let A = new Float32Array(X * Y * ZZ); const P = g.attributes.position.array;
    for (let i = 0; i < P.length; i += 9) { const ax = P[i + 3] - P[i], ay = P[i + 4] - P[i + 1], az = P[i + 5] - P[i + 2], bx = P[i + 6] - P[i], by = P[i + 7] - P[i + 1], bz = P[i + 8] - P[i + 2], nu = Math.ceil(Math.hypot(ax, ay, az) / QT * 1.3) + 1, nv = Math.ceil(Math.hypot(bx, by, bz) / QT * 1.3) + 1; for (let u = 0; u <= nu; u++) for (let v = 0; v <= nv; v++) { const a = u / nu, c = v / nv; if (a + c > 1.001) break; const x = (P[i] + ax * a + bx * c - O[0]) / QT | 0, y = (P[i + 1] + ay * a + by * c - O[1]) / QT | 0, z = (P[i + 2] + az * a + bz * c - O[2]) / QT | 0; A[x + X * (y + Y * z)] = 1; } }
    let B = new Float32Array(A.length); for (let r = 0; r < 2; r++) for (const s of [1, X, X * Y]) { for (let i = s; i < A.length - s; i++) B[i] = A[i] * 0.5 + (A[i - s] + A[i + s]) * 0.25; [A, B] = [B, A]; }
    const T = new THREE.DataTexture3D(new Uint8Array(A.length), X, Y, ZZ); for (let i = 0; i < A.length; i++) T.image.data[i] = Math.min(A[i] * 255, 255); T.format = THREE.RedFormat; T.type = THREE.UnsignedByteType; T.minFilter = T.magFilter = THREE.LinearFilter; T.unpackAlignment = 1; T.needsUpdate = true; return { T, O: V3(...O), S: V3(1 / (X * QT), 1 / (Y * QT), 1 / (ZZ * QT)) };
  };
  Object.assign(AU, { uAo: { value: VZ0 }, uAoO: { value: V3() }, uAoS: { value: V3(1, 1, 1) }, uAoK: { value: 0 }, uMol: { value: 0 }, uSg: { value: 0 } });
  const usa = g => { const v = VAO.get(g); AU.uAoK.value = v ? 1 : 0; if (v) { AU.uAo.value = v.T; AU.uAoO.value.copy(v.O); AU.uAoS.value.copy(v.S); } else AU.uAo.value = VZ0; };

  for (const id in ARMA) { const mk = GM[id]; GM[id] = () => { mk(); const P = PECA[id]; for (const k in P) trata(P[k]); return joinG(P.b, ...Object.keys(P).filter(k => k !== 'b' && k !== 'solt').map(k => P[k])); }; }

  // ---------- material ----------
  const troca = (s, a, b) => { if (!s.includes(a)) { console.error('aco: trecho do material não achado', a.slice(0, 60)); return s; } return s.replace(a, () => b); }; let F = M.arma.fragmentShader;
  F = troca(F, 'uniform float uSk,uHot;', `
#ifdef TEM3D
precision highp sampler3D; uniform sampler3D uAo; uniform vec3 uAoO,uAoS;
#endif
uniform float uAoK,uMol,uSg; uniform float uSk,uHot;
// o que o metal enxerga em volta: céu com nuvem, linha de morros, chão com manchas
vec3 volta(vec3 R,float ro){float s=.03+ro*.55,a=atan(R.x,R.z); float mor=.05+.09*noise(vec2(a*2.1+3.,1.))+.05*noise(vec2(a*6.,4.)); vec3 ceu=skyBase(normalize(vec3(R.x,max(R.y,.03),R.z))); float nu=smoothstep(.45,.75,noise(R.xz/(abs(R.y)+.25)*1.6))*(1.-ro*.6); ceu=mix(ceu,mix(cHor,vec3(1.),.55)*1.12,nu*.55*(1.-uNight*.7));
  vec3 cao=cSand*cShade*(1.05+.45*noise(R.xz/(abs(R.y)+.18)*2.3)*(1.-ro)); vec3 lon=mix(cSand*cShade*.62,cHor,.18); vec3 e=mix(cao,lon,smoothstep(-.13-s,-.02,R.y)); return mix(e,ceu,smoothstep(mor-s*.6,mor+s*.75+.01,R.y));}`);
  F = troca(F, 'float id=floor(vm+.5),', 'float qn=clamp((fract(vm+.5)-.5)*3.4,0.,1.); float id=floor(vm+.5),');
  F = troca(F, 'if(id==2.&&!pint){float gn=noise(vec2(lp.z*7.,lp.y*95.+noise(lp.zy*vec2(9.,30.))*5.+lp.x*60.)),g2=noise(vec2(lp.z*22.,lp.y*240.));al*=.62+.5*gn+.2*g2;}', `
  float vao=1.;
#ifdef TEM3D
  if(uAoK>.5){vec3 no=normalize(on); float o1=texture(uAo,(lp+no*.013-uAoO)*uAoS).r,o2=texture(uAo,(lp+no*.03-uAoO)*uAoS).r; vao=(1.-.62*smoothstep(.2,.62,o1))*(1.-.42*smoothstep(.04,.34,o2));}
#endif
  if(id==2.&&!pint){float on1=noise(lp.zy*vec2(3.1,11.)+7.),an1=lp.y*62.+on1*7.+noise(lp.zy*vec2(16.,44.))*1.1+lp.x*38.,ve=.5+.5*sin(an1*2.4),po=noise(vec2(lp.z*36.,lp.y*520.+lp.x*300.)); al=mix(al*.55,al*1.32,ve*.62+on1*.38); al*=.82+.3*po; al=mix(al,al*vec3(.42,.36,.33),smoothstep(.74,.9,noise(vec2(lp.z*15.,lp.y*330.)))*.75); ro=.3+.18*po;}`);
  F = troca(F, 'if(id==0.)al*=.9+.2*noise(u*520.);', `if(id==0.){float ps=noise(u*900.)*.6+noise(u*430.)*.4; al*=.82+.34*ps; ro=.52+.2*ps;}
  if(id==4.){float nd=noise(lp.xz*38.+lp.y*31.),pr=noise(lp.xz*420.+lp.y*300.); al=mix(al,al*vec3(1.16,.78,.7),nd*.55); al*=.86+.22*pr; al=mix(vec3(dot(al,vec3(.35,.5,.15))),al,.66)*vec3(.98,.95,.97); ro=.5+.14*pr;}
  if(id==5.){vec2 t=u*760.; float tr=.5+.5*sin(t.x)*sin(t.y),rg=noise(u*26.); al*=.7+.42*tr+.22*(rg-.5);}`);
  F = troca(F, 'else if(me>.5){float sc=noise(vec2(u.x*14.,u.y*420.));al*=.86+.2*sc+.12*noise(u*60.);ro+=.1*noise(u*90.);}', `else if(me>.5){float sc=noise(vec2(u.x*14.,u.y*620.)),ma=noise(u*23.)*.6+noise(u*71.)*.4,gr=noise(u*1100.); al*=.8+.2*sc+.26*ma; al=mix(al,al*vec3(.9,.97,1.12),ma); ro=mix(ro,.52,smoothstep(.55,.2,dot(vc,vec3(.33)))*.55)+.2*(ma-.5)+.1*(gr-.5);}
  if(!pint&&id<3.5||id>6.5){ // quina gasta até o metal claro, sujeira e óleo nos vãos
    float dt=noise(u*70.)*.6+noise(u*210.)*.4,ga=qn*smoothstep(.36,.66,dt); if(id==2.)al=mix(al,al*1.75+.05,ga*.6);else if(id==0.)al=mix(al,al*1.7+.05,ga*.55);else{al=mix(al,vec3(.66,.66,.64),ga*.8);ro=mix(ro,.24,ga);if(id==3.)me=ga*.9;} al*=mix(vec3(.62,.58,.52),vec3(1.),smoothstep(.25,.85,vao+noise(u*48.)*.25));}`);
  F = troca(F, 'vec3 R=reflect(V,N); vec3 e=mix(cSand*cShade*.95,skyBase(normalize(vec3(R.x,max(R.y,.02),R.z))),smoothstep(-.22-ro*.5,.2+ro*.5,R.y)); e+=mix(cHor,vec3(1.),.4)*smoothstep(.72,.97,dot(R,normalize(vec3(-.35,.85,.25))))*(1.-ro)*.55;', `if(id==6.){ // lente: escura por dentro, película colorida e janela de céu
    vec3 R2=reflect(V,N); float fr=.09+.9*pow(1.-nv,4.),r=length(lp.xy-vec2(0.,uSg)); vec3 pel=mix(vec3(.16,.42,.62),vec3(.5,.2,.55),smoothstep(-.3,.6,R2.y+R2.x*.5)); vec3 cg=vec3(.012,.02,.028)+volta(R2,.04)*(fr+pel*.38)+day*pow(max(dot(N,normalize(uSun-V)),0.),420.)*1.6*sd; cg*=mix(1.,.35,smoothstep(.016,.027,r)); gl_FragColor=vec4(fogged(cg*mix(1.,.7,uNight),wp),1.); return;}
  vec3 R=reflect(V,N); vec3 e=volta(R,ro); e+=mix(cHor,vec3(1.),.5)*smoothstep(.6,.96,dot(R,normalize(vec3(-.4,.82,.3))))*(1.-ro*.8)*.5*(1.-uNight*.7);`);
  F = troca(F, 'c+=e*F*(1.-ro*.62)*(.5+.5*sd)*mix(1.,.75,uNight);', 'c*=mix(.55,1.,vao); c+=e*F*(1.-ro*.5)*(.58+.42*sd)*mix(1.,.75,uNight)*vao*mix(1.,1.25,me);');
  F = troca(F, 'c*=mix(.68,1.,smoothstep(-1.,.35,N.y));', 'c*=mix(.66,1.,smoothstep(-1.,.35,N.y)); if(id==5.||id==0.)c+=al*mix(cHor,vec3(1.),.4)*pow(1.-nv,3.)*(id==5.?.9:.35)*(.4+.6*sd)*(1.-uNight*.6); if(uMol>.02&&id!=4.){c*=1.-uMol*.22; c+=mix(cTop,cHor,.6)*uMol*.3*pow(1.-nv,2.)*smoothstep(.35,.6,noise(u*90.+vec2(0.,uT*.6)));}');
  F = troca(F, 'if(id==4.)c+=al*vec3(.5,.16,.08)*pow(1.-nv,2.)*(.3+lit);', 'if(id==4.){c+=al*vec3(.4,.2,.13)*pow(1.-nv,1.6)*(.35+lit); c+=al*vec3(.18,.05,.03)*smoothstep(.45,0.,abs(dot(N,uSun)))*sd*(1.-uNight);}');
  F = troca(F, 'mix(vec3(.045),al*1.9+.07,me)', 'mix(vec3(.045),min(al*1.65+.05,vec3(.7)),me)');
  F = troca(F, 'al=mix(al,al+vec3(.16),wr*.4*(uSk>9.5?0.:1.));', 'al=mix(al,al+vec3(.16),wr*(id==0.?.1:.3)*(uSk>9.5?0.:1.));');
  M.arma.fragmentShader = F; const m0 = M.arma; M.mao = m0.clone(); M.mao.uniforms = Object.assign({}, AU, { uAoK: { value: 0 }, uAo: { value: VZ0 }, uSk: { value: 0 } });

  const tirar = FOTO.tirar; FOTO.tirar = function (gs, ...r) { const g = gs[0].g || gs[0], a = [AU.uAoK.value, AU.uAo.value, AU.uAoO.value.clone(), AU.uAoS.value.clone()]; usa(g); try { return tirar.call(this, gs, ...r); } finally { AU.uAoK.value = a[0]; AU.uAo.value = a[1]; AU.uAoO.value.copy(a[2]); AU.uAoS.value.copy(a[3]); } };

  const { xinit, xdraw } = Z; let ult = null;
  Object.assign(Z, {
    vaoDe: usa,
    xinit(im) {
      const w2 = post.r.capabilities.isWebGL2; if (w2) for (const m of [M.arma, M.mao]) { m.defines = { TEM3D: 1 }; m.needsUpdate = true; } xinit.call(this, im);
      for (const k in LAPIDA.ferr) if (this.gm[k]) this.cheia[k] = this.gm[k].geometry = LAPIDA.ferr[k](); for (const k in LAPIDA.acess) if (this.mm[k]) { const g = this.mm[k].geometry = trata(merge(LAPIDA.acess[k]())); this.misc['m_' + k].geometry = LISO(g); } for (const k in this.mm) this.mm[k].material = M.mao;
      const [hm, gr] = this.nh.children; hm.geometry = this.mp.geometry; hm.material = M.mao; hm.scale.set(-1.05, 1.05, 1.05); hm.position.set(0, 0, 0); hm.rotation.set(0.25, 0, 0); gr.position.set(0.004, 0.036, -0.014); gr.scale.setScalar(0.34); const bn = this.nb0 = new THREE.Mesh(this.be.geometry, M.mao); bn.frustumCulled = false; bn.position.set(-0.02, -0.024, 0.078); bn.rotation.set(0.55, -0.12, 0); this.nh.add(bn);
      for (const k in this.cheia) if (w2) VAO.set(this.cheia[k], vaos(this.cheia[k]));
      for (const m of [this.md, this.ma, this.mp, this.bd, this.be, this.ct]) m.material = M.mao; for (const m of [this.fist, this.fa]) m.material = M.mao; ult = null;
    },
    xdraw(o, put, F) { xdraw.call(this, o, put, F); const id = this.G.id; if (ult !== id) { ult = id; usa(this.cheia[id]); AU.uSg.value = 0.147; } AU.uMol.value = this.wet || 0; },
  });
}
