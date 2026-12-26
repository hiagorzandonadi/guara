// Plantas: folhas em cartões com transparência (desenhadas em canvas na abertura), palmeiras com folíolos, copas cheias, pinheiros, capim.
// Três níveis de detalhe por árvore. A sombra vem de uma malha simples que só a câmera do sol enxerga (camada 1).
const Flora = { lods: {}, sombra: [] };
{
  // ---------- atlas de folhas: 4 x 2 quadros. R = tom, G = puxa para o amarelo, B = 0 folha, .5 flor, 1 galho ----------
  const NOMES = ['larga', 'miuda', 'pinho', 'palma', 'capim', 'seca', 'samam', 'trigo'];
  Flora.quadro = k => { const i = NOMES.indexOf(k), e = 0.004; return [(i % 4) / 4 + e, (i >> 2) / 2 + e * 2, (i % 4 + 1) / 4 - e, ((i >> 2) + 1) / 2 - e * 2]; }; // u0, v0 (topo), u1, v1 (pé)
  const desenha = S => {
    const c = document.createElement('canvas'); c.width = S * 4; c.height = S * 2; const x = c.getContext('2d', { willReadFrequently: true }), R = mulberry(771), cor = (l, g = 0, b = 0) => `rgb(${clamp(l, 0, 1) * 255 | 0},${clamp(g, 0, 1) * 255 | 0},${b * 255 | 0})`;
    const folha = (px, py, a, L, W, l, g, b = 0, nerv = 1) => { // folha com nervura e meia face mais clara
      x.save(); x.translate(px, py); x.rotate(a); for (const s of [1, -1]) { x.fillStyle = cor(l + s * 0.07, g, b); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(L * 0.25, s * W, L * 0.7, s * W * 0.9, L, 0); x.closePath(); x.fill(); } if (nerv) { x.strokeStyle = cor(l + 0.2, g, b); x.lineWidth = Math.max(W * 0.09, 0.0016); x.beginPath(); x.moveTo(0, 0); x.lineTo(L * 0.93, 0); x.stroke(); } x.restore();
    }, ramo = (P, w, l = 0.4) => { x.strokeStyle = cor(l, 0.3, 1); x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(P[0][0], P[0][1]); for (const p of P.slice(1)) x.lineTo(p[0], p[1]); x.stroke(); };
    const Q = (k, f) => { const i = NOMES.indexOf(k); x.save(); x.beginPath(); x.rect((i % 4) * S, (i >> 2) * S, S, S); x.clip(); x.translate((i % 4) * S, (i >> 2) * S); x.scale(S, S); f(); x.restore(); };
    for (const [k, n, L, W] of [['larga', 330, 0.115, 0.03], ['miuda', 640, 0.07, 0.02]]) Q(k, () => {
      for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + R(), r = 0.34 + R() * 0.08; ramo([[0.5, 0.5], [0.5 + Math.cos(a) * r * 0.5, 0.5 + Math.sin(a) * r * 0.45], [0.5 + Math.cos(a + 0.2) * r, 0.5 + Math.sin(a + 0.2) * r]], 0.008); }
      for (let i = 0; i < n; i++) { const t = i / n, a = R() * 6.283, f = 0.36 + 0.09 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 7), r = Math.pow(R(), 0.6) * f, d = a + (R() - 0.5) * 2.4; folha(0.5 + Math.cos(a) * r, 0.5 + Math.sin(a) * r, d, L * (0.7 + R() * 0.55), W * (0.8 + R() * 0.5), 0.2 + t * 0.42 + R() * 0.2, R() * 0.5 * (R() < 0.15 ? 2 : 1)); }
    });
    Q('pinho', () => { // galho visto de cima: o pé fica embaixo
      const g = (ax, ay, bx, by, n, L) => { ramo([[ax, ay], [bx, by]], 0.011, 0.3); const dx = bx - ax, dy = by - ay, a = Math.atan2(dy, dx); for (let i = 0; i < n; i++) { const t = i / n, s = i % 2 ? 1 : -1, px = ax + dx * t, py = ay + dy * t, b = a + s * (0.55 + R() * 0.55), l = L * (0.75 + R() * 0.5) * (1 - t * 0.35); x.strokeStyle = cor(0.22 + R() * 0.5, R() * 0.35); x.lineWidth = 0.0062; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(b) * l, py + Math.sin(b) * l); x.stroke(); } };
      for (let i = 0; i < 9; i++) { const t = 0.06 + i * 0.095, y = 0.98 - t * 0.95, L = 0.43 * Math.pow(1 - t, 0.65) + 0.05; for (const s of [1, -1]) g(0.5, y, 0.5 + s * L, y - L * (0.55 + R() * 0.15), 74, 0.075); } g(0.5, 0.99, 0.5, 0.06, 170, 0.085);
    });
    Q('palma', () => { // meia folha: a nervura é a borda de baixo, o pé à esquerda
      for (let i = 0; i < 62; i++) { const t = i / 62, l = (0.32 + 0.62 * Math.sin(Math.PI * (t * 0.8 + 0.12))) * (0.9 + R() * 0.14), a = -1.12 + t * 0.5 + (R() - 0.5) * 0.06; folha(t * 0.93, 0.985, a, l, 0.013 + R() * 0.004, 0.32 + R() * 0.35, R() * 0.45); } x.strokeStyle = cor(0.75, 0.7); x.lineWidth = 0.02; x.beginPath(); x.moveTo(0, 0.99); x.lineTo(1, 0.99); x.stroke();
    });
    const lam = (px, h, w, dx, l, g, b = 0) => { const gr = x.createLinearGradient(0, 1, 0, 1 - h); gr.addColorStop(0, cor(l * 0.45, g, b)); gr.addColorStop(0.6, cor(l, g, b)); gr.addColorStop(1, cor(l + 0.18, g + 0.3, b)); x.fillStyle = gr; x.beginPath(); x.moveTo(px - w, 1); x.quadraticCurveTo(px - w * 0.7 + dx * 0.25, 1 - h * 0.6, px + dx, 1 - h); x.quadraticCurveTo(px + w * 0.7 + dx * 0.25, 1 - h * 0.6, px + w, 1); x.closePath(); x.fill(); };
    Q('capim', () => { for (let i = 0; i < 105; i++) { const p = 0.5 + (R() + R() - 1) * 0.3, e = 1 - Math.abs(p - 0.5) * 1.5; lam(p, (0.3 + R() * 0.66) * e, 0.005 + R() * 0.006, (p - 0.5) * 0.85 + (R() - 0.5) * 0.24, 0.3 + R() * 0.45, R() * 0.5 + (R() < 0.12 ? 0.5 : 0)); } });
    Q('trigo', () => { for (let i = 0; i < 74; i++) { const p = 0.5 + (R() + R() - 1) * 0.28; lam(p, 0.25 + R() * 0.48, 0.0055, (p - 0.5) * 0.9 + (R() - 0.5) * 0.24, 0.35 + R() * 0.35, 0.5 + R() * 0.4); } for (let i = 0; i < 20; i++) { const p = 0.36 + R() * 0.28, h = 0.62 + R() * 0.3, dx = (p - 0.5) * 1.3 + (R() - 0.5) * 0.22; ramo([[p, 1], [p + dx * 0.4, 1 - h * 0.55], [p + dx, 1 - h]], 0.004, 0.6); for (let j = 0; j < 14; j++) { const t = 1 - j * 0.02; folha(p + dx * t, 1 - h * t, -1.57 + dx + (j % 2 ? 0.5 : -0.5), 0.045, 0.007, 0.6 + R() * 0.3, 0.9, 0, 0); } } });
    Q('seca', () => { const g = (px, py, a, l, w, n) => { const ex = px + Math.cos(a) * l, ey = py + Math.sin(a) * l; ramo([[px, py], [ex, ey]], w, 0.35 + R() * 0.35); if (n) for (let i = 0; i < 3; i++) g(px + (ex - px) * (0.45 + i * 0.27), py + (ey - py) * (0.45 + i * 0.27), a + (R() - 0.5) * 1.5, l * (0.5 + R() * 0.2), w * 0.66, n - 1); else if (R() < 0.35) folha(ex, ey, a, 0.035, 0.008, 0.6 + R() * 0.3, 1, 0, 0); }; for (let i = 0; i < 11; i++) g(0.5 + (R() - 0.5) * 0.1, 1, -1.57 + (i - 5) * 0.17 + (R() - 0.5) * 0.1, 0.29, 0.011, 4); });
    Q('samam', () => { ramo([[0.5, 1], [0.5, 0.03]], 0.012, 0.6); for (let i = 0; i < 34; i++) { const t = i / 34, l = 0.44 * Math.sin(Math.PI * (t * 0.86 + 0.12)); for (const s of [1, -1]) { const py = 0.95 - t * 0.9, a = -1.57 + s * (1.15 - t * 0.3); for (let j = 0; j < 15; j++) { const u = j / 15, px = 0.5 + Math.cos(a) * l * u, qy = py + Math.sin(a) * l * u; folha(px, qy, a + (j % 2 ? 0.75 : -0.75), 0.052 * (1 - u * 0.6), 0.011, 0.35 + R() * 0.35, R() * 0.4, 0, 0); } } } });
    const d = x.getImageData(0, 0, S * 4, S * 2), D = d.data, o = new Uint8Array(D.length);
    for (let q = 0; q < 8; q++) { // fundo com a cor média do quadro: sem halo escuro na borda
      const X = (q % 4) * S, Y = (q >> 2) * S; let a = 0, b = 0, e = 0, n = 0; for (let j = 0; j < S; j += 3) for (let i = 0; i < S; i += 3) { const k = ((Y + j) * S * 4 + X + i) * 4; if (D[k + 3] > 200) { a += D[k]; b += D[k + 1]; e += D[k + 2]; n++; } } a /= n; b /= n; e /= n;
      for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = ((Y + j) * S * 4 + X + i) * 4, t = Math.min(D[k + 3] / 160, 1); o[k] = D[k] * t + a * (1 - t); o[k + 1] = D[k + 1] * t + b * (1 - t); o[k + 2] = D[k + 2] * t + e * (1 - t); o[k + 3] = D[k + 3]; }
    }
    const t = new THREE.DataTexture(o, S * 4, S * 2, THREE.RGBAFormat); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t;
  };

  // ---------- material das folhas ----------
  Flora.material = () => {
    const S = Mat.leve ? 256 : 512, tex = desenha(S), base = { uni: Object.assign({ t_folha: { value: tex } }, Mat.usa('casca')) }, VH = 'attribute float mt; attribute vec2 uvf; varying vec2 vuv; varying float vmt,vid;\n', VM = `vuv=uvf;vmt=mt;vid=0.;
#ifdef USE_INSTANCING
vid=fract(instanceMatrix[3].x*.137+instanceMatrix[3].z*.311);
#endif
`;
    const FH = Mat.decl('folha', 'casca') + `varying vec2 vuv; varying float vmt,vid; float al0;
void surf(){
  al0=1.; if(vmt<.5){vec4 t=texture2D(t_casca,vuv); vec3 c=vcm*(.35+1.35*t.a); c=mix(c,vec3(.27,.31,.16)*(.5+t.a),smoothstep(.55,.8,noise(vuv*2.3+vid*9.)+.25*smoothstep(1.2,0.,lp.y))*.45); vcm=c; vgm=.6; return;}
  if(vmt>3.5){float tr=pow(max(dot(normalize(wp-cameraPosition),uSun),0.),3.)*(1.-uNight); vcm*=mix(vec3(1.),vec3(1.6,1.5,.8),tr*.7); nm=normalize(n+uSun*tr*1.1); vec3 Vv=normalize(wp-cameraPosition); nm=normalize(nm-Vv*max(.45-dot(nm,-Vv),0.)); vgm=1.; return;}
  vec4 t=texture2D(t_folha,vuv); vec2 px=vuv*vec2(${S * 4}.,${S * 2}.),dx=dFdx(px),dy=dFdy(px); float lod=.5*log2(max(max(dot(dx,dx),dot(dy,dy)),1.)); al0=t.a*(1.+lod*.3); if(al0<.36)discard; al0=clamp((al0-.5)/max(fwidth(al0),.0001)+.5,.0,1.);
  vec3 V=normalize(wp-cameraPosition); float tr=pow(max(dot(V,uSun),0.),3.)*(1.-uNight);
  vec3 c=vcm*(.95+.18*(vid-.5)); c=mix(c,c*vec3(1.28,1.1,.74),t.g*.55+(vid-.5)*.3); c*=.42+1.12*t.r;
  c=mix(c,vec3(.33,.25,.17)*(.4+t.r),smoothstep(.75,.95,t.b));
  if(vmt>1.5&&vmt<2.5)c=mix(c,vec3(.9,.94,1.),smoothstep(.34,.62,t.r*.45+noise(lp.xz*2.6+lp.y*1.3)*.62+.12*n.y)); // neve em cima do galho
  if(vmt>2.5)c*=vec3(1.);
  c*=mix(vec3(1.),vec3(1.55,1.45,.75),tr*.7); vcm=c; nm=normalize(n+uSun*tr*1.1); nm=normalize(nm-V*max(.45-dot(nm,-V),0.)); vgm=1.;
}`;
    M.folha = Mat.deriva({ vh: VH, vm: VM, fh: FH, uni: base.uni, fim: 'gl_FragColor.a=al0;', liso: 1, op: { alphaToCoverage: true } });
  };

  // ---------- construtor de malha ----------
  const Malha = () => {
    const P = [], N = [], C = [], W = [], T = [], F = [], o = {
      v(p, n, c, w, t, u, v) { P.push(p[0], p[1], p[2]); N.push(n[0], n[1], n[2]); C.push(c[0], c[1], c[2]); W.push(w); T.push(t); F.push(u, v); },
      quad(a, b, c, d, na, nb, nc, nd, col, w, t, uv, k = [1, 1, 1, 1]) { const q = [[a, na, 0], [b, nb, 1], [c, nc, 2], [a, na, 0], [c, nc, 2], [d, nd, 3]]; for (const [p, n, i] of q) o.v(p, n, col.map(v => v * k[i]), w(p), t, uv[i][0], uv[i][1]); },
      // cartão: centro, meio-vetor para o lado e para cima
      card(m, U, V, k, col, w, nf, t = 1, dob = 0) {
        const [u0, v0, u1, v1] = Flora.quadro(k), at = (a, b, z = 0) => [m[0] + U[0] * a + V[0] * b, m[1] + U[1] * a + V[1] * b + z, m[2] + U[2] * a + V[2] * b], uv = (a, b) => [lerp(u0, u1, a * 0.5 + 0.5), lerp(v1, v0, b * 0.5 + 0.5)];
        const f = (a0, b0, a1, b1, z0, z1) => { const p = [at(a0, b0, z0), at(a1, b0, z0), at(a1, b1, z1), at(a0, b1, z1)]; o.quad(...p, ...p.map(nf), col, w, t, [uv(a0, b0), uv(a1, b0), uv(a1, b1), uv(a0, b1)]); };
        if (dob) { f(-1, -1, 1, 0, 0, 0); f(-1, 0, 1, 1, 0, dob); } else f(-1, -1, 1, 1, 0, 0);
      },
      tubo(L, R, n, col, w, esc = 1) { // tronco: lista de pontos e raios
        let y0 = 0; for (let i = 0; i < L.length - 1; i++) {
          const a = V3(...L[i]), b = V3(...L[i + 1]), h = a.distanceTo(b), d = b.clone().sub(a).normalize(), e = Math.abs(d.y) < 0.95 ? V3(0, 1, 0) : V3(1, 0, 0), X = e.clone().cross(d).normalize(), Y = d.clone().cross(X);
          for (let j = 0; j < n; j++) { const s = [j, j + 1].map(q => { const g = q / n * 6.2832; return X.clone().multiplyScalar(Math.cos(g)).add(Y.clone().multiplyScalar(Math.sin(g))); }), p = (c, r, v) => [c.x + v.x * r, c.y + v.y * r, c.z + v.z * r], u = Math.max(Math.round(R[0] * 6.28 / esc * 1.4), 1) / n, k = q => typeof col === 'function' ? col(q) : col, c0 = k(i), c1 = k(i + 1);
            const A = p(a, R[i], s[0]), B = p(a, R[i], s[1]), Cc = p(b, R[i + 1], s[1]), D = p(b, R[i + 1], s[0]), n0 = s[0].toArray(), n1 = s[1].toArray(), v0 = y0 / esc, v1 = (y0 + h) / esc; for (const [q, m, c, U, V] of [[A, n0, c0, j * u, v0], [B, n1, c0, (j + 1) * u, v0], [Cc, n1, c1, (j + 1) * u, v1], [A, n0, c0, j * u, v0], [Cc, n1, c1, (j + 1) * u, v1], [D, n0, c1, j * u, v1]]) o.v(q, m, c, w(q), 0, U, V); }
          y0 += h;
        }
      },
      geo() { const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', P, 3], ['normal', N, 3], ['col', C, 3], ['wing', W, 1], ['mt', T, 1], ['uvf', F, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); return g; },
      P, W,
    }; return o;
  };
  Flora.Malha = Malha; const cor = h => { const c = C3(h); return [c.x, c.y, c.z]; }, nz = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
  Flora.cor = cor; Flora.nz = nz;
  // sombra: um losango menor no lugar de cada cartão, e o tronco como está
  const sombraDe = (g, k = 0.6) => {
    const P = g.attributes.position, W = g.attributes.wing, T = g.attributes.mt, p = [], w = []; for (let i = 0; i < P.count; i += 6) {
      const q = [0, 1, 2, 5].map(j => [P.getX(i + j), P.getY(i + j), P.getZ(i + j)]); if (T.getX(i) < 0.5) { for (const j of [0, 1, 2, 3, 4, 5]) { p.push(P.getX(i + j), P.getY(i + j), P.getZ(i + j)); w.push(W.getX(i + j)); } continue; }
      const m = [0, 1, 2].map(a => (q[0][a] + q[1][a] + q[2][a] + q[3][a]) / 4), e = [[0, 1], [1, 2], [2, 3], [3, 0]].map(([a, b]) => [0, 1, 2].map(c => m[c] + ((q[a][c] + q[b][c]) / 2 - m[c]) * k * 1.5)); for (const j of [0, 1, 2, 0, 2, 3]) { p.push(...e[j]); w.push(W.getX(i)); }
    } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.setAttribute('wing', new THREE.Float32BufferAttribute(w, 1)); return o;
  };

  // ---------- árvores de copa ----------
  const FORMA = {
    copa: { h: 4.1, r: 0.3, B: [[0, 6.4, 0, 1.75], [1.75, 5.5, 0.5, 1.4], [-1.55, 5.6, -0.8, 1.45], [-0.5, 5.2, 1.7, 1.35], [0.6, 5.3, -1.75, 1.3], [0.7, 7.3, -0.4, 1.2], [-0.9, 6.9, 0.7, 1.15]], C: ['#3f5128', '#4a5d2c', '#354624', '#566735'], q: 'larga' },
    alta: { h: 5.6, r: 0.27, B: [[0, 8.9, 0, 1.4], [0.9, 7.5, 0.6, 1.25], [-1, 7.7, -0.4, 1.25], [0.2, 6.5, -1.1, 1.05], [-0.4, 6.1, 1, 1], [0.3, 10, 0.1, 0.95]], C: ['#485a34', '#54663c', '#3d4e2a', '#5f6d42'], q: 'miuda' },
    ipe: { h: 4.3, r: 0.25, B: [[0, 6.5, 0, 1.5], [1.4, 5.9, 0.4, 1.15], [-1.3, 6, -0.6, 1.2], [-0.3, 5.6, 1.4, 1.1], [0.5, 5.8, -1.5, 1.1], [0.3, 7.4, 0.2, 1]], C: ['#e0a81e', '#efbe2f', '#d0921a', '#b8a02c'], q: 'miuda' },
  };
  const arvore = (f, lod) => {
    const F = FORMA[f], R = mulberry(f.length * 97 + 5), m = Malha(), n = [210, 84, 26][lod], z = [1, 1.42, 2.25][lod], tr = cor(f === 'alta' ? '#8d7f6c' : '#6a5542'), w = v => -10 - Math.max((v[1] - 0.8) / 7.4, 0) ** 1.25, top = F.h + 1.2, tort = y => [Math.sin(y * 0.7) * 0.12, y, Math.cos(y * 0.6) * 0.1 - 0.1];
    const ys = lod === 2 ? [-0.5, 2.5, top] : lod === 1 ? [-0.5, 0.4, 2, 3.6, top] : [-0.5, 0, 0.35, 0.9, 1.7, 2.6, 3.5, F.h, top]; m.tubo(ys.map(tort), ys.map(y => F.r * (y < 0.05 ? 1.75 : y < 0.4 ? 1.28 : 1.02 - y / top * 0.5)), [11, 7, 4][lod], tr, w, 0.9);
    if (lod < 2) { for (const [x, y, zz, r] of F.B) { const a = tort(F.h - 0.6 + R() * 0.7), b = [x * 0.55, lerp(a[1], y, 0.62), zz * 0.55]; m.tubo([a, b, [x * 0.95, y - r * 0.1, zz * 0.95]], [0.115, 0.075, 0.03], lod ? 3 : 6, tr, w, 0.6); } if (!lod) for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.4; m.tubo([[Math.cos(a) * F.r * 0.7, 0.42, Math.sin(a) * F.r * 0.7], [Math.cos(a) * F.r * 2.2, -0.12, Math.sin(a) * F.r * 2.2]], [0.1, 0.05], 5, tr, w, 0.6); } }
    const tot = F.B.reduce((s, b) => s + b[3] ** 2, 0), cy = F.B.reduce((s, b) => s + b[1], 0) / F.B.length;
    for (const [x, y, zz, r] of F.B) for (let i = 0, k = Math.max(Math.round(n * r * r / tot), 2); i < k; i++) {
      const t = (i + 0.5) / k, ph = Math.acos(1 - 1.86 * t), th = i * 2.4 + R(), d = [Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)], e = r * (0.62 + R() * 0.4), p = [x + d[0] * e, y + d[1] * e * 0.82, zz + d[2] * e], s = (0.62 + R() * 0.24) * z * (f === 'copa' ? 1.08 : 0.95);
      const D = V3(d[0] + (R() - 0.5) * 1.1, d[1] + 0.25 + (R() - 0.5) * 1.1, d[2] + (R() - 0.5) * 1.1).normalize(), U = V3(R() - 0.5, R() - 0.5, R() - 0.5).cross(D).normalize(), V = D.clone().cross(U); const fund = clamp((p[1] - (y - r)) / (2 * r), 0, 1), alt = clamp((p[1] - cy + 2) / 4, 0, 1), k2 = (0.5 + 0.3 * fund + 0.32 * alt) * (0.9 + R() * 0.2);
      m.card(p, U.multiplyScalar(s).toArray(), V.multiplyScalar(s).toArray(), F.q, cor(F.C[R() * 4 | 0]).map(v => v * k2), w, q => nz((q[0] - x) * 0.8 + q[0] * 0.35, (q[1] - y) * 0.9 + (q[1] - cy) * 0.35 + 0.55, (q[2] - zz) * 0.8 + q[2] * 0.35), 1);
    } return m.geo();
  };
  // ---------- pinheiro ----------
  const pinho = (neve, lod) => {
    const m = Malha(), R = mulberry(31), H = 9.2, w = v => -10 - Math.max((v[1] - 0.8) / 8, 0) ** 1.25, n = [19, 13, 8][lod], C = ['#33462f', '#3c5136', '#2c3e2a'], tr = cor('#574334'); m.tubo(lod === 2 ? [[0, -0.5, 0], [0, H * 0.7, 0]] : [[0, -0.5, 0], [0, 0.3, 0], [0.03, 3, 0], [0, 6, 0.02], [0, H - 0.3, 0]], lod === 2 ? [0.27, 0.05] : [0.36, 0.25, 0.19, 0.11, 0.02], [10, 6, 4][lod], tr, w, 0.8);
    for (let i = 0; i < n; i++) { const t = i / (n - 1), y = 1.5 + t * (H - 2.1), L = lerp(2.35, 0.42, t ** 0.86) * (i % 2 ? 0.9 : 1), k = Math.max(Math.round(lerp([11, 8, 5][lod], [5, 4, 3][lod], t)), 3); for (let j = 0; j < k; j++) { const a = j / k * 6.283 + i * 1.7 + R() * 0.3, c = Math.cos(a), s = Math.sin(a), l = L * (0.88 + R() * 0.2), dr = lerp(0.72, -0.1, t) + R() * 0.3, W = l * [0.55, 0.7, 0.95][lod], A = [c * 0.05, y, s * 0.05], co = cor(C[(i + j) % 3]).map(v => v * lerp(0.75, 1.15, t) * (0.9 + R() * 0.2)), B = [c * l * 0.55, y - dr * l * 0.32, s * l * 0.55], E = [c * l, y - dr * l * 0.95 + (t > 0.9 ? 0.3 : 0), s * l], sd = [-s * W, 0, c * W], q = Flora.quadro('pinho'), um = lerp(q[3], q[1], 0.55), nf = p => nz(p[0] * 0.75, 0.75 + (neve ? 0.35 : 0), p[2] * 0.75), e = (P, u) => [P[0] + sd[0] * u, P[1] - Math.abs(u) * 0.12 * l, P[2] + sd[2] * u];
      const fx = (P, Q, v0, v1, ka, kb) => { const L4 = [e(P, -1), e(P, 1), e(Q, 1), e(Q, -1)]; m.quad(...L4, ...L4.map(nf), co, w, neve ? 2 : 1, [[q[0], v0], [q[2], v0], [q[2], v1], [q[0], v1]], [ka, ka, kb, kb]); }; if (lod === 2) fx(A, E, q[3], q[1], 0.7, 1.1); else { fx(A, B, q[3], um, 0.5, 0.95); fx(B, E, um, q[1], 0.95, 1.2); } } }
    for (const a of [0.3, 1.35, 2.4]) { const c = Math.cos(a), s = Math.sin(a), q = Flora.quadro('pinho'), z = lod ? 1 : 0.62, um = (q[0] + q[2]) / 2, F = 5; for (let i = 0; i < F; i++) { const t0 = i / F, t1 = (i + 1) / F, X = t => z * 2.1 * (1 - t) ** 0.9 + 0.05, Y = t => 1.1 + t * (H - 1.2), V = t => lerp(q[3], q[1], 0.25 + (t * 2.2) % 0.6), P = [[-c * X(t0), Y(t0) - 0.25, -s * X(t0)], [c * X(t0), Y(t0) - 0.25, s * X(t0)], [c * X(t1), Y(t1), s * X(t1)], [-c * X(t1), Y(t1), -s * X(t1)]], u = (q[2] - q[0]) / 2 * 0.86, v0 = lerp(q[3], q[1], 0.28), v1 = lerp(q[3], q[1], 0.72); m.quad(...P, ...P.map(p => nz(p[0] - s * 0.4, 0.6, p[2] + c * 0.4)), cor(C[i % 3]).map(v => v * (lod ? 0.85 : 0.6)), w, neve ? 2 : 1, [[um - u, v0], [um + u, v0], [um + u * X(t1) / X(t0), v1], [um - u * X(t1) / X(t0), v1]], [0.7, 0.7, 1.05, 1.05]); } }
    for (const a of [0, 1.57]) m.card([0, H - 0.25, 0], [Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], [0, 0.62, 0], 'pinho', cor(C[1]), w, p => nz(p[0], 0.6, p[2]), neve ? 2 : 1); return m.geo();
  };
  // ---------- palmeira ----------
  const palmeira = (lod, alt = 7.6) => {
    const m = Malha(), R = mulberry(52), eixo = y => [((y / alt) ** 2) * 0.75, y, Math.sin(y / alt * 2) * 0.18], w = v => -10 - Math.max((v[1] - 1) / 8.5, 0) ** 1.35, nt = [30, 9, 3][lod], T = eixo(alt), cA = cor('#8c7459'), cB = cor('#6d5843');
    { const L = [], r = []; for (let i = 0; i <= nt; i++) { const y = -0.5 + (alt + 0.6) * i / nt; L.push(eixo(Math.max(y, 0)).map((v, j) => j === 1 ? y : v)); r.push(lerp(0.3, 0.165, clamp(y / alt, 0, 1)) + (y < 0.5 ? (0.5 - y) * 0.16 : 0) + (lod ? 0 : (i % 2) * 0.022)); } m.tubo(L, r, [10, 7, 4][lod], i => (i % 2 ? cA : cB), w, 0.7); }
    const NF = [21, 18, 12][lod], K = ['#48602a', '#567033', '#3d5326', '#647539'];
    for (let i = 0; i < NF; i++) {
      const g = i / NF, seca = lod < 2 && i >= NF - 3, a = i * 2.39996, el = seca ? -1.0 : lerp(1.25, -0.28, g ** 0.8), L = (seca ? 2.3 : lerp(2.5, 3.55, Math.min(g * 1.7, 1))) * (0.93 + R() * 0.14), dr = seca ? 0.5 : lerp(0.9, 2.05, g), c = Math.cos(a), s = Math.sin(a), at = t => { const h = Math.cos(el) * t * L * (1 - 0.1 * t * t); return [T[0] + c * h, T[1] + 0.1 + Math.sin(el) * L * t * 0.95 - dr * t ** 2.3, T[2] + s * h]; }, tw = (R() - 0.5) * 0.5, side = [-s, tw * 0.4, c], co = cor(seca ? '#8f7445' : K[i % 4]).map(v => v * lerp(1.12, 0.78, g)), nf = p => nz((p[0] - T[0]) * 0.32, 0.85, (p[2] - T[2]) * 0.32);
      if (!lod) {
        const E = [0, 0.18, 0.36, 0.54, 0.72, 0.87, 1].map(at); m.tubo(E, [0.05, 0.034, 0.026, 0.02, 0.015, 0.01, 0.004], 4, co.map((v, j) => v * [1.35, 1.2, 0.9][j]), w, 0.6);
        const n = 33; for (let j = 0; j < n; j++) for (const q of [1, -1]) {
          const t = 0.13 + j / n * 0.86, A = at(t), B = at(Math.min(t + 0.02, 1)), f = nz(B[0] - A[0], B[1] - A[1], B[2] - A[2]), l = 0.92 * Math.sin(Math.PI * (t * 0.82 + 0.1)) * (0.85 + R() * 0.25) * (seca ? 0.6 : 1), ab = lerp(1.25, 0.55, t), sx = Math.sin(ab) * q, cx = Math.cos(ab), dir = [side[0] * sx + f[0] * cx, side[1] * sx + f[1] * cx + 0.12, side[2] * sx + f[2] * cx], W = 0.031 * (1.3 - t * 0.5), wv = [f[0] * W, f[1] * W, f[2] * W], cai = 0.3 + R() * 0.28 + (seca ? 0.4 : 0);
          const P0 = A, P1 = [A[0] + dir[0] * l * 0.5, A[1] + dir[1] * l * 0.5 - cai * l * 0.13, A[2] + dir[2] * l * 0.5], P2 = [A[0] + dir[0] * l * 0.97, A[1] + dir[1] * l * 0.9 - cai * l * 0.62, A[2] + dir[2] * l * 0.97], e = (p, k) => [p[0] + wv[0] * k, p[1] + wv[1] * k, p[2] + wv[2] * k], v = R() * 0.3 + 0.85, cl = co.map(x => x * v), N0 = nf(P1), nq = [N0[0] + side[0] * q * 0.25, N0[1], N0[2] + side[2] * q * 0.25];
          const Lq = [e(P0, -0.7), e(P0, 0.7), e(P1, 1), e(P1, -1)]; for (const [z, k] of [[0, 0.7], [1, 0.7], [2, 1], [0, 0.7], [2, 1], [3, 1]]) m.v(Lq[z], nq, cl.map(x => x * k), w(Lq[z]), 4, 0, 0); for (const [z, k] of [[e(P1, -1), 1], [e(P1, 1), 1], [P2, 1.2]]) m.v(z, nq, cl.map(x => x * k), w(z), 4, 0, 0); m.v(P2, nq, cl, w(P2), 4, 0, 0); m.v(P2, nq, cl, w(P2), 4, 0, 0); m.v(P2, nq, cl, w(P2), 4, 0, 0);
        }
      } else { const n = lod === 1 ? 5 : 3, [u0, v0, u1, v1] = Flora.quadro('palma'); for (let j = 0; j < n; j++) { const A = at(j / n), B = at((j + 1) / n), W = 0.98 * L / 3.3; for (const q of [1, -1]) { const o = P => [P[0] + side[0] * W * q, P[1] - W * 0.42, P[2] + side[2] * W * q], L4 = [A, B, o(B), o(A)]; m.quad(...L4, ...L4.map(nf), co, w, 1, [[lerp(u0, u1, j / n), v1], [lerp(u0, u1, (j + 1) / n), v1], [lerp(u0, u1, (j + 1) / n), v0], [lerp(u0, u1, j / n), v0]]); } } }
    }
    if (lod < 2) { const b = []; for (let i = 0; i < 9; i++) { const a = i * 2.4; b.push([T[0] + Math.cos(a) * (0.26 + i % 3 * 0.05), T[1] - 0.18 - (i % 3) * 0.14, T[2] + Math.sin(a) * (0.26 + i % 3 * 0.05), i % 4 ? '#7d8a3c' : '#a5672c']); } for (const [x, y, z, c] of b) { const g = Sph(0.125, lod ? 5 : 8, lod ? 4 : 6).toNonIndexed(), p = g.attributes.position, q = g.attributes.normal, k = cor(c); for (let i = 0; i < p.count; i++) { const v = [x + p.getX(i), y + p.getY(i) * 1.15, z + p.getZ(i)]; m.v(v, [q.getX(i), q.getY(i), q.getZ(i)], k, w(v), 4, 0, 0); } while (m.W.length % 6) { const v = [x, y, z]; m.v(v, [0, 1, 0], k, w(v), 4, 0, 0); } } }
    return m.geo();
  };
  Flora.arvore = arvore; Flora.pinho = pinho; Flora.palmeira = palmeira;

  // ---------- capim ----------
  const touca = (n, h, larg, q, C, esp, extra) => { // cartões cruzados: normal para cima, pé escuro
    const m = Malha(), R = mulberry(n * 31 + h * 100 | 0), w = v => -Math.max(v[1], 0.02) * 0.85; for (let i = 0; i < n; i++) { const a = i / n * 3.1416 + R() * 0.5, r = R() * esp, b = R() * 6.28, x = Math.cos(b) * r, z = Math.sin(b) * r, H = h * (0.75 + R() * 0.45), W = larg * (0.8 + R() * 0.4), t = (R() - 0.5) * 0.5, ca = Math.cos(a), sa = Math.sin(a), [u0, v0, u1, v1] = Flora.quadro(q), P = [[x - ca * W, -0.04, z - sa * W], [x + ca * W, -0.04, z + sa * W], [x + ca * W - sa * t * H, H, z + sa * W + ca * t * H], [x - ca * W - sa * t * H, H, z - sa * W + ca * t * H]], N = nz(0, 1, 0); m.quad(...P, N, N, N, N, cor(C[i % C.length]), w, 3, [[u0, v1], [u1, v1], [u1, v0], [u0, v0]], [0.55, 0.55, 1.12, 1.12]); }
    if (extra) for (let i = 0; i < extra[0]; i++) { const a = R() * 6.28, r = R() * larg, x = Math.cos(a) * r, z = Math.sin(a) * r, H = h * (0.7 + R() * 0.45), k = cor(extra[1][i % extra[1].length]); for (let j = 0; j < 5; j++) { const b = j * 1.2566, e = 0.042, d = 0.55, A = [x, H, z], B = [x + Math.cos(b - d) * e, H + 0.012, z + Math.sin(b - d) * e], D = [x + Math.cos(b + d) * e, H + 0.012, z + Math.sin(b + d) * e]; for (const p of [A, B, D]) m.v(p, [0, 1, 0], k, w(p), 4, 0, 0); } for (let j = 0; j < 3; j++) m.v([x, H, z], [0, 1, 0], k, w([x, H, z]), 4, 0, 0); }
    return m.geo();
  };
  Flora.touca = touca;

  // ---------- trocar as malhas do mundo ----------
  const init = World.init, draw = World.draw, D1 = 40, D2 = 105; Flora.min = 0;
  World.init = function (sc) {
    Mat.assar(renderer); M.sand.uniforms = Object.assign({}, M.sand.uniforms, U, Mat.usa('areia', 'terra', 'mato', 'neve', 'asfalto', 'piso', 'pedra')); M.water.uniforms = Object.assign({}, M.water.uniforms, U, Mat.usa('onda')); Flora.material(); init.call(this, sc);
    const nova = (k, g, n) => { const m = new THREE.InstancedMesh(g, M.folha, n); m.frustumCulled = false; m.count = 0; m.max = n; this.inst[k] = m; sc.add(m); return m; }, sombra = (m, g) => { const s = new THREE.InstancedMesh(g, M.obj, 1); s.instanceMatrix = m.instanceMatrix; s.frustumCulled = false; s.count = 0; s.layers.set(1); s.sol = 1; sc.add(s); Flora.sombra.push([m, s]); };
    const troca = (k, L, n) => { sc.remove(this.inst[k]); this.inst[k].geometry.dispose(); L.forEach((g, i) => { const m = nova(i === 2 ? k : k + i, g, i === 2 ? n : i ? 360 : 110); if (i < 2) sombra(m, sombraDe(L[1], 0.62)); }); };
    troca('tree', [0, 1, 2].map(l => arvore('copa', l)), 700); troca('palm', [0, 1, 2].map(l => palmeira(l)), 420); troca('pine', [0, 1, 2].map(l => pinho(0, l)), 420); troca('spine', [0, 1, 2].map(l => pinho(1, l)), 420);
    for (const f of ['alta', 'ipe']) [0, 1, 2].map(l => arvore(f, l)).forEach((g, l, L) => { const m = nova('tree_' + f + (l === 2 ? '' : l), g, l === 2 ? 420 : l ? 240 : 80); if (l < 2) sombra(m, sombraDe(L[1], 0.62)); });
  };
  Flora.sync = () => { for (const [m, s] of Flora.sombra) { s.count = m.count; s.visible = m.visible && m.count > 0; } };
  World.draw = function (F, T) {
    const X = cam.position.x, Y = cam.position.y, Zc = cam.position.z, z = Math.min(Math.tan(cam.fov * 0.00872665) / 0.674, 1.1), k = GR.n < 0 ? 0.2 : Z.touch || GR.n < 1 ? 0.35 : GR.n < 2 ? 0.6 : 1, a = D1 * k, b = D2 * k;
    for (const e of this.ents) { if (!WOODY[e.t]) continue; const l = Math.hypot(e.x - X, (e.y - Y) * 0.7, -e.d - Zc) * z / (e.s || 1), n = l < a ? '0' : l < b ? '1' : ''; let t = e.t; if (t === 'tree') { if (e.va === undefined) { const h = Math.abs(Math.sin(e.x * 12.9898 + e.d * 78.233) * 43758.5453) % 1; e.va = h < 0.52 ? '' : h < 0.92 ? '_alta' : '_ipe'; } t += e.va; } e.l = t + n; }
    draw.call(this, F, T); Flora.sync();
  };
  const xinit = Z.xinit; Z.xinit = function (im) {
    xinit.call(this, im); if (!this.capim.length) return; const V = ['#5b6b30', '#6a7637', '#4e5f2b'], S = ['#8f7a50', '#7e6c47', '#9a8659'];
    [[7, 0.56, 0.62, 'capim', V, 0.5], [5, 0.5, 0.5, 'trigo', S, 0.34], [6, 0.46, 0.5, 'capim', V, 0.36, [7, ['#d8a93a', '#cf5f4a', '#e9e2d2', '#8d63b0']]], [6, 1.35, 0.62, 'trigo', ['#59662f', '#69703b', '#4d5b2d'], 0.3]].forEach((q, i) => { const m = this.capim[i]; m.geometry.dispose(); m.geometry = touca(...q); m.material = M.folha; });
  };
}
