// Luz do jogo: sol, céu, luz rebatida, sombras, névoa e a imagem final. Entra antes de shaders.js.
// Convenção: os materiais devolvem cor em "raiz" (cor² = luz de verdade) e podem passar de 1; Post eleva ao quadrado, revela e grava.
const LUZ = {
  // luz do sol, do céu e do chão (já em luz linear), clarão perto do sol, fogos próximos, cobertura de nuvens, tempestade de areia
  u: {
    uSC: { value: new THREE.Vector3(2, 1.8, 1.5) }, uAC: { value: new THREE.Vector3(0.3, 0.4, 0.55) }, uGC: { value: new THREE.Vector3(0.2, 0.16, 0.1) }, uGlo: { value: new THREE.Vector4(1, 0.9, 0.7, 0.2) }, uNuv: { value: new THREE.Vector3(1, 1, 1) },
    uDyn: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, uCasa: { value: new THREE.Vector4() }, uCasB: { value: new THREE.Vector2() }, uCob: { value: 0.25 }, uPo: { value: 0 }, uLeve: { value: 0 }, uNz: { value: null }, uS2: { value: null }, uM2: { value: new THREE.Matrix4() }, uShN: { value: new THREE.Vector2(2048, 2048) },
  },
  esc: 1, ex: 1, solo: [0.5, 0.36, 0.2], tint: new THREE.Vector3(1, 1, 1), sat: 1,
  // hora, altura do sol, topo, horizonte, clarão + força, sol (linear), noite. 0,5 = manhã; 1 = meio-dia; 2,25 = pôr do sol; 3 = noite; 4,5 = nascer
  T: [
    [0, 11, 0.24, 0.44, 0.72, 0.84, 0.76, 0.68, 1.18, 0.78, 0.48, 0.65, 1.75, 1.15, 0.68, 0],
    [0.5, 31, 0.17, 0.38, 0.7, 0.56, 0.7, 0.85, 1.1, 0.92, 0.68, 0.32, 2.35, 1.95, 1.42, 0],
    [1, 62, 0.15, 0.37, 0.71, 0.5, 0.69, 0.87, 1.05, 1, 0.9, 0.12, 2.75, 2.45, 2.02, 0],
    [1.5, 43, 0.16, 0.37, 0.69, 0.55, 0.69, 0.84, 1.1, 0.93, 0.7, 0.28, 2.6, 2.18, 1.62, 0],
    [2, 17, 0.17, 0.34, 0.64, 0.96, 0.72, 0.48, 1.42, 0.8, 0.4, 0.85, 2.2, 1.52, 0.94, 0],
    [2.25, 7, 0.18, 0.26, 0.54, 0.95, 0.6, 0.43, 1.55, 0.72, 0.32, 1, 1.85, 1.08, 0.58, 0.05],
    [2.5, -1, 0.14, 0.17, 0.42, 0.7, 0.42, 0.42, 1.45, 0.5, 0.24, 1, 0.24, 0.13, 0.08, 0.45],
    [2.72, -7, 0.06, 0.09, 0.22, 0.24, 0.2, 0.31, 0.6, 0.26, 0.24, 0.4, 0, 0, 0, 0.85],
    [3, 46, 0.035, 0.065, 0.155, 0.13, 0.19, 0.31, 0.3, 0.38, 0.52, 0.16, 0.36, 0.5, 0.82, 1],
    [3.9, 50, 0.035, 0.065, 0.155, 0.13, 0.19, 0.31, 0.3, 0.38, 0.52, 0.16, 0.36, 0.5, 0.82, 1],
    [4.18, -6, 0.08, 0.12, 0.28, 0.36, 0.28, 0.36, 0.85, 0.42, 0.32, 0.6, 0, 0, 0, 0.7],
    [4.5, 1, 0.18, 0.3, 0.55, 0.88, 0.6, 0.48, 1.4, 0.74, 0.42, 1, 0.75, 0.45, 0.26, 0.12],
    [5, 11, 0.24, 0.44, 0.72, 0.84, 0.76, 0.68, 1.18, 0.78, 0.48, 0.65, 1.75, 1.15, 0.68, 0],
  ],
  k: new Float32Array(16),
  hora(t) { // troca a tabela antiga de cinco luzes
    t = ((t % 5) + 5) % 5; const T = this.T, k = this.k; let i = 0; while (i < T.length - 2 && T[i + 1][0] <= t) i++; const a = T[i], b = T[i + 1]; let f = (t - a[0]) / (b[0] - a[0]); const g = f; f = f * f * (3 - 2 * f); for (let j = 0; j < 16; j++) k[j] = a[j] + (b[j] - a[j]) * (j === 1 ? g : f);
    const lua = t > 2.72 && t < 4.18; if (lua) k[1] = 38 + (t - 2.72) * 12; this.t = t; this.lua = lua;
    U.cTop.value.set(k[2], k[3], k[4]); U.cHor.value.set(k[5], k[6], k[7]); if (lua || t > 2.6 && t < 4.3) U.cSun.value.set(0.72, 0.82, 1); else U.cSun.value.set(1, 0.62 + 0.36 * Math.min(Math.max(k[1], 0) / 45, 1), 0.3 + 0.62 * Math.min(Math.max(k[1], 0) / 55, 1)); U.uNight.value = k[15];
  },
  // depois que a chuva e a lua de sangue mexeram nas cores: direção do sol e força de cada luz
  fecha() {
    const k = this.k, u = this.u, on = Z.on, s = U.uSun.value, w = U.uWet.value, c = u.uCob.value, po = u.uPo.value, E = this.esc, t = this.t || 0, n = U.uNight.value, l = Z.lua || 0;
    if (on) { const e = Math.max(k[1], this.lua ? 30 : 1.2) * 0.01745, A = this.lua ? 0.9 + (t - 3) * 0.5 : (t > 4 ? t - 5 : t) * 1.21 + 0.36; s.set(Math.cos(A) * Math.cos(e), Math.sin(e), -Math.sin(A) * Math.cos(e)); } else s.set(0.2923, 0.2466, -0.9135).normalize();
    const nub = (1 - (0.82 - 0.35 * n) * Math.max(w, Z.snw || 0)) * (1 - 0.6 * po), S = u.uSC.value.set(k[12], k[13], k[14]).multiplyScalar(nub * E); if (l > 0) { S.x *= 1 + l * 0.8; S.y *= 1 - l * 0.4; S.z *= 1 - l * 0.55; }
    const T = U.cTop.value, H = U.cHor.value, q = (a, b) => a * a * 0.42 + b * b * 0.5, dia = 1 - n; u.uAC.value.set(q(T.x, H.x), q(T.y, H.y), q(T.z, H.z)).multiplyScalar((1.22 + w * 0.3 + n * 1.9) * E); u.uAC.value.x += 0.012 * n; u.uAC.value.y += 0.017 * n; u.uAC.value.z += 0.03 * n;
    if (w > 0.01) for (const v of [u.uAC.value, T, H]) { const g = v.x * 0.3 + v.y * 0.55 + v.z * 0.15; v.lerp(V3(g * 0.97, g, g * 1.07), w * 0.72); }
    if (l > 0) u.uAC.value.lerp(V3(0.085, 0.045, 0.062), l * 0.8);
    const A = u.uAC.value, G = this.solo, sy = Math.max(s.y, 0); u.uGC.value.set((S.x * sy * 0.42 + A.x * 0.62) * G[0], (S.y * sy * 0.42 + A.y * 0.62) * G[1], (S.z * sy * 0.42 + A.z * 0.62) * G[2]).addScaledVector(A, 0.24);
    u.uGlo.value.set(k[8], k[9], k[10], k[11] * (1 - w * 0.8) * Math.min(1, Math.abs(t - 2.72) * 6 + 0.001, Math.abs(t - 4.18) * 6 + 0.001)); if (l > 0) u.uGlo.value.set(0.9, 0.2, 0.14, 0.4 * l + k[11] * (1 - l));
    const bx = Math.max(1 - Math.abs(k[1] - 2) / 14, 0) * dia; this.sol = bx; u.uNuv.value.set(k[12] * 0.4 + bx * 0.75, k[13] * 0.4 + bx * 0.3, k[14] * 0.4 + bx * 0.16).multiplyScalar(1 - w * 0.72); if (n > 0.5) u.uNuv.value.lerp(V3(0.05 + l * 0.1, 0.066, 0.1), (n - 0.5) * 2);
    if (po > 0.01) { const m = Math.max(A.x + S.x * 0.35, 0.02); H.lerp(V3(Math.sqrt(m * 0.62), Math.sqrt(m * 0.42), Math.sqrt(m * 0.22)), po * 0.9); T.lerp(V3(Math.sqrt(m * 0.5), Math.sqrt(m * 0.36), Math.sqrt(m * 0.21)), po * 0.8); }
    // areia no sol, na sombra e água, para poeira, rastro, sangue e lagoa seguirem a mesma luz
    const r = Math.sqrt, sd = [0.52, 0.32, 0.135]; U.cSand.value.set(r(sd[0] * (A.x + S.x * sy)), r(sd[1] * (A.y + S.y * sy)), r(sd[2] * (A.z + S.z * sy))); U.cShade.value.set(r(sd[0] * A.x), r(sd[1] * A.y), r(sd[2] * A.z * 1.15));
    const lv = r(A.y + S.y * sy * 0.5); U.cDeep.value.set(0.03, 0.26, 0.36).multiplyScalar(lv); U.cShal.value.set(0.2, 0.62, 0.6).multiplyScalar(lv);
  },
};

// ruído que se repete (nuvens): r = tufos grandes, g = médios, b = finos, a = véu
LUZ.u.uNz.value = (() => {
  const N = 256, D = new Uint8Array(N * N * 4), rn = s => { let n = Math.imul(s, 374761393); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; }, grid = (c, s) => { const g = new Float32Array(c * c); for (let i = 0; i < c * c; i++) g[i] = rn(i * 7 + s * 9176 + 13); return g; }, F = new Float32Array(N * N), out = [];
  const val = (c, s, a) => { const g = grid(c, s), k = c / N; for (let y = 0; y < N; y++) { const v = y * k, j = v | 0, q = v - j, w = q * q * (3 - 2 * q), J = j * c, K = (j + 1) % c * c; for (let x = 0; x < N; x++) { const h = x * k, i = h | 0, p = h - i, u = p * p * (3 - 2 * p), I = (i + 1) % c, A = g[J + i], B = g[K + i]; F[y * N + x] += a * (A + (g[J + I] - A) * u + (B - A + (g[K + I] - g[K + i] - g[J + I] + A) * u) * w); } } };
  const bol = (c, s, a) => { const g = grid(c, s), h = grid(c, s + 50), k = c / N; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x * k, Y = y * k, i = X | 0, j = Y | 0; let m = 9; for (let b = -1; b < 2; b++) for (let e = -1; e < 2; e++) { const q = (j + b + c) % c * c + (i + e + c) % c, dx = i + e + g[q] - X, dy = j + b + h[q] - Y, d = dx * dx + dy * dy; if (d < m) m = d; } F[y * N + x] += a * (1 - Math.min(Math.sqrt(m), 1)); } };
  const fim = ch => { let a = 1e9, b = -1e9; for (const v of F) { if (v < a) a = v; if (v > b) b = v; } for (let i = 0; i < N * N; i++) D[i * 4 + ch] = (F[i] - a) / (b - a) * 255; F.fill(0); };
  val(4, 1, 0.5); val(8, 2, 0.3); bol(8, 3, 0.42); bol(16, 4, 0.2); fim(0); bol(12, 5, 0.5); bol(24, 6, 0.3); val(24, 7, 0.15); fim(1); bol(32, 8, 0.5); bol(64, 9, 0.25); fim(2); val(6, 10, 0.5); val(12, 11, 0.28); val(24, 12, 0.16); val(48, 13, 0.09); fim(3);
  const t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
})();

// pedaço comum a todos os materiais
const LUZ_COMUM = `
uniform vec3 uSC,uAC,uGC,uNuv; uniform vec4 uGlo,uDyn[4]; uniform vec4 uCasa; uniform vec2 uCasB; uniform float uCob,uPo,uLeve;
// sombra das nuvens andando pelo chão
#ifdef POBRE
float cloudS(vec3 w){return 1.-.18*uCob*(1.-uNight);}
#else
float cloudS(vec3 w){return 1.-.5*smoothstep(.52,.8,noise(w.xz*.0065+uT*vec2(.02,.008))*.72+noise(w.xz*.021+uT*.024)*.28+uCob*.12)*(1.-uNight);}
#endif
// lanterna, fogo por perto e clarão do tiro: luz que chega em w (linear)
vec3 torch(vec3 w,vec3 N){if(uTor<.01)return vec3(0.);vec3 L=uTP-w;float d=length(L);L/=d;float s=dot(-L,uDir);
  return vec3(1.,.93,.79)*uTor*3.6*(smoothstep(.9,.985,s)+.13*smoothstep(.55,.95,s))*(.12+.88*max(dot(N,L),0.))/(1.+d*d*.028)*smoothstep(85.,40.,d)*smoothstep(.2,1.6,d)*(.3+.7*smoothstep(1.,8.,d));}
vec3 perto(vec3 w,vec3 N){vec3 r=torch(w,N);
  for(int i=0;i<4;i++){float q=uDyn[i].w;if(q<.01)continue;vec3 L=uDyn[i].xyz-w;float d2=dot(L,L);r+=vec3(1.,.55,.23)*q*(.2+.8*max(dot(N,L)*inversesqrt(d2+.01),0.))/(1.+d2*.22)*smoothstep(900.,100.,d2);}
  if(uFl>.01){vec3 L=cameraPosition-w;float d2=dot(L,L);r+=vec3(1.,.66,.32)*uFl*2.6*(.25+.75*max(dot(N,L)*inversesqrt(d2+.01),0.))/(1.+d2*.09);}
  return r;}
vec3 skyBase(vec3 d){
  float h=max(d.y,0.),s=max(dot(d,uSun),0.); vec3 c=mix(cHor,cTop,1.-exp(-h*3.6));
  float az=dot(normalize(d.xz+1e-4),normalize(uSun.xz+1e-4))*.5+.5; c=mix(c,uGlo.rgb,uGlo.a*exp(-h*6.5)*az*az*az*.72);
  return c+uGlo.rgb*min(uGlo.a*9.,1.)*(pow(s,6.)*.1+pow(s,48.)*.26+pow(s,420.)*.6)*(1.-uNight*.72)*(1.-uCob*.55);
}
// névoa: some na distância e se deita nas baixadas, com a cor do céu daquele lado
vec3 fogged(vec3 c,vec3 wp){
  vec3 v=wp-cameraPosition; float l=length(v); v/=l; c*=1.+uBolt*1.4;
  float f=1.-exp(-pow(l*uFog*uLon/470.,1.75)), k=v.y*.11; k=abs(k)<1e-4?1e-4:k; float ba=exp(-max(cameraPosition.y,0.)*.11)*clamp((1.-exp(-l*k))/k,0.,600.);
  f=1.-(1.-f)*exp(-ba*(.0006+uMist*.012+uPo*.02)); f=min(f,1.);
#ifdef LEVE
  float h2=max(v.y,.02),z2=dot(v.xz,uSun.xz)*inversesqrt(dot(v.xz,v.xz)*dot(uSun.xz,uSun.xz)+1e-4)*.5+.5; vec3 s2=mix(cHor,cTop,1.-exp(-h2*3.6)); return mix(c,mix(s2,uGlo.rgb,uGlo.a*exp(-h2*6.5)*z2*z2*z2*.72),f);
#else
  return mix(c,skyBase(normalize(vec3(v.x,max(v.y,.02),v.z))),f);
#endif
}
// dentro da casa em que você está, o céu só entra pelas janelas e pela porta (uCasa = x, y, z, ligado; uCasB = cos e sen do giro)
float jan(vec3 q,vec3 N,vec3 c,vec3 f,float a){vec3 L=c-q;float d2=dot(L,L);L*=inversesqrt(d2);return a*(.18+.82*max(dot(N,L),0.))*(.2+.8*max(dot(L,f),0.))/(.8+d2);}
float casa(vec3 w,vec3 N){if(uCasa.w<.5)return 1.; vec3 q=w-uCasa.xyz; q=vec3(q.x*uCasB.x-q.z*uCasB.y,q.y,q.x*uCasB.y+q.z*uCasB.x); if(abs(q.x)>3.04||abs(q.z)>2.54||q.y>3.26||q.y<-.1)return 1.; vec3 m=vec3(N.x*uCasB.x-N.z*uCasB.y,N.y,N.x*uCasB.y+N.z*uCasB.x);
  float s=jan(q,m,vec3(0.,1.7,-2.7),vec3(0.,0.,-1.),1.5)+jan(q,m,vec3(3.2,1.7,0.),vec3(1.,0.,0.),1.5)+jan(q,m,vec3(-3.2,1.7,0.),vec3(-1.,0.,0.),1.5)+jan(q,m,vec3(0.,1.3,2.7),vec3(0.,0.,1.),2.7); return mix(1.,.16+s*.95,uCasa.w);}
// anel de pingo na poça
float pingo(vec2 p){vec2 i=floor(p),f=fract(p)-.5;float h=hash(i),t=fract(uT*1.3+h),d=length(f-(vec2(h,fract(h*7.1))-.5)*.4);return sin((d-t*.42)*46.)*smoothstep(.07,0.,abs(d-t*.42))*(1.-t);}
// luz completa. al = cor da peça; sd = sol que chega; oc = céu que chega; ro = aspereza; me = metal; tr = folha que deixa a luz passar; ex = luz extra
vec3 luz(vec3 al,vec3 N,vec3 V,vec3 w,float sd,float oc,float ro,float me,float tr,vec3 ex){
  vec3 a=al*al; float nl=dot(N,uSun),nv=max(dot(N,-V),.02); vec3 lado=normalize(vec3(uSun.x,.25,uSun.z));
  vec3 am=mix(uGC,uAC,smoothstep(-.9,.85,N.y)); am+=(uGlo.rgb*uGlo.rgb*uGlo.a*.16+uSC*.035)*(.5+.5*dot(N,lado))*(1.-uNight*.8);
  oc*=casa(w,N); vec3 so=uSC*sd; vec3 li=am*oc+so*max(nl,0.)+so*tr*(.5*max(-nl,0.)+.12)+perto(w,N)+ex;
#ifdef POBRE
  return sqrt(max(a*li,0.));
#endif
  vec3 c=a*(1.-me)*li, F0=mix(vec3(.04),a,me); float r2=ro*ro;
  vec3 H=normalize(uSun-V); float nh=max(dot(N,H),0.),lh=max(dot(uSun,H),.05),q=nh*nh*(r2*r2-1.)+1.; vec3 F=F0+(1.-F0)*pow(1.-lh,5.);
  c+=so*max(nl,0.)*F*min(r2*r2/(q*q),60.)/(4.*max(lh*lh,.1)*(r2+.5));
  vec3 Fe=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.),R=reflect(V,N);
#ifdef LEVE
  c+=Fe*am*oc;
#else
  c+=Fe*(ro>.6?am:mix(uGC,pow(skyBase(normalize(vec3(R.x,max(R.y,.02),R.z))),vec3(2.)),smoothstep(-.25,.25,R.y)))*oc;
#endif
  return sqrt(max(c,0.));
}`;

// sombras do sol em dois mapas: um nítido em volta do jogador, outro largo e macio
const LUZ_SOMBRA = `uniform highp sampler2D uSh,uS2; uniform mat4 uShM,uM2; uniform float uShO; uniform vec2 uShN;
float pcf(highp sampler2D m,vec2 u,float z,float n){vec2 t=u*n,f=fract(t),b=(floor(t)+.5)/n,e=vec2(1./n,0.); 
#define PQ(o) step(z,texture2DLodEXT(m,b+o,0.).r)
  vec3 w=vec3(1.-f.x,1.,f.x)*.5,A=vec3(PQ(-e.xx),PQ(-e.yx),PQ(vec2(e.x,-e.x))),B=vec3(PQ(-e.xy),PQ(e.yy),PQ(e.xy)),C=vec3(PQ(vec2(-e.x,e.x)),PQ(e.yx),PQ(e.xx)); return dot(vec3(dot(A,w),dot(B,w),dot(C,w)),vec3(1.-f.y,1.,f.y)*.5);}
#ifdef LEVE
float pc4(highp sampler2D m,vec2 u,float z,float n){vec2 t=u*n-.5,f=fract(t),b=(floor(t)+.5)/n,e=vec2(1./n,0.);return mix(mix(PQ(e.yy),PQ(e.xy),f.x),mix(PQ(e.yx),PQ(e.xx),f.x),f.y);}
float shadN(vec3 w,vec3 N){
  if(uShO<.5)return 1.; float g=1.-max(dot(N,uSun),0.); vec3 q=(uShM*vec4(w+N*(.03+.05*g),1.)).xyz; vec2 o=abs(q.xy-.5)*2.; float en=max(o.x,o.y);
#ifdef MINI
  if(en>1.)return 1.; return mix(1.,pc4(uSh,q.xy,q.z-.0005,uShN.x),smoothstep(1.,.85,en));
#else
  if(en<.97)return pc4(uSh,q.xy,q.z-.0004,uShN.x); vec3 p=(uM2*vec4(w+N*(.14+.2*g),1.)).xyz; vec2 e=abs(p.xy-.5)*2.; float ed=max(e.x,e.y); if(ed>1.||p.z>1.)return 1.; return mix(1.,pc4(uS2,p.xy,p.z-.0008,uShN.y),smoothstep(1.,.86,ed));
#endif
}
#else
float shadN(vec3 w,vec3 N){
  if(uShO<.5)return 1.; float g=1.-max(dot(N,uSun),0.),r=1.; vec3 p=(uM2*vec4(w+N*(.1+.16*g),1.)).xyz; vec2 e=abs(p.xy-.5)*2.; float ed=smoothstep(1.,.86,max(e.x,e.y));
  vec3 q=(uShM*vec4(w+N*(.018+.03*g),1.)).xyz; vec2 o=abs(q.xy-.5)*2.; float en=smoothstep(1.,.88,max(o.x,o.y));
  if(en<1.&&ed>0.&&p.z<1.)r=mix(1.,pcf(uS2,p.xy,p.z-.0006,uShN.y),ed); if(en>0.)r=mix(r,pcf(uSh,q.xy,q.z-.0003,uShN.x),en); return r;
}
#endif
float shad(vec3 w){return shadN(w,vec3(0.));}`;

// céu com nuvens de volume, estrelas e lua
const LUZ_CEU = `
varying vec3 d; uniform sampler2D uNz;
float nuv(vec3 p,float lod){float h=(p.y-1.)/.75; vec2 q=p.xz*.085+vec2(uT*.0011,uT*.0004); float g=texture2DLodEXT(uNz,q*.37+.5,0.).r,a=texture2DLodEXT(uNz,q,lod).r*.72+g*.36,cv=mix(.6,.16,uCob),b=smoothstep(cv,cv+.36,a); b-=(1.-smoothstep(0.,.1,h))*.9+smoothstep(.12,1.,h)*(1.-uCob*.35); if(b<=0.)return 0.;
  vec4 f=texture2DLodEXT(uNz,q*3.3+vec2(h*.17,h*.11),lod+.6),e=texture2DLodEXT(uNz,q*9.1-vec2(h*.2,0.),lod+1.8); b-=(1.-f.g)*.3+(1.-e.g)*.2+(1.-e.b)*.09; return clamp(b*2.4,0.,1.);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 estrela(vec3 v){vec3 c=vec3(0.);for(int k=0;k<2;k++){float e=k==0?58.:120.;vec3 a=abs(v);vec2 q=a.x>a.y&&a.x>a.z?v.yz/a.x+vec2(3.*sign(v.x),0.):a.y>a.z?v.xz/a.y+vec2(9.,0.):v.xy/a.z+vec2(17.+3.*sign(v.z),0.);q*=e;vec2 i=floor(q),f=fract(q)-.5;float h=hash(i),g=hash(i+7.7);vec2 o=(vec2(g,hash(i+3.1))-.5)*.7;float l=length(f-o);c+=step(k==0?.93:.88,h)*mix(vec3(1.,.82,.66),vec3(.72,.84,1.),g)*smoothstep(k==0?.085:.11,0.,l)*(k==0?1.5:.55)*(.8+.2*sin(uT*3.*g+h*90.));}return c;}
void main(){
  vec3 v=normalize(d),c=skyBase(v); float s=max(dot(v,uSun),0.);
  if(uNight>.02&&v.y>-.02){float fx=dot(v,normalize(vec3(.55,.45,-.7))),mw=exp(-fx*fx*14.)*(.35+.9*texture2D(uNz,v.xz*.6+v.y*.4).a)*texture2D(uNz,v.zy*1.7).a; c+=uNight*smoothstep(0.,.25,v.y)*(estrela(v)*.9+vec3(.17,.18,.27)*mw);}
  // disco: sol de dia, lua com crateras de noite
  if(uNight<.6){c+=uSC*smoothstep(.99962,.99984,s)*3.*(1.-uCob*.8);}
  else {float R=.033,q=acos(min(s,1.))/R;if(q<1.){vec3 X=normalize(cross(vec3(0.,1.,0.),uSun)),Y=cross(uSun,X);vec2 p=vec2(dot(v,X),dot(v,Y))/R;float z=sqrt(1.-q*q),m=texture2D(uNz,p*.16+.31).a*.75+texture2D(uNz,p*.4+.1).g*.35;c=mix(c,cSun*(1.05*smoothstep(.15,.75,m+.2)+.32)*(.62+.38*z),smoothstep(1.,.95,q));}else c+=cSun*.09*exp(-(q-1.)*.55);}
#ifdef POBRE
  c+=0.;
#elif defined(LEVE)
  if(v.y>.012){float iy=1./(v.y+.055); vec2 q=v.xz*iy*.085*1.35+vec2(uT*.0011,uT*.0004); vec4 A=texture2D(uNz,q),B=texture2D(uNz,q*3.3); float cv=mix(.6,.16,uCob),b=smoothstep(cv,cv+.4,A.r*.72+texture2D(uNz,q*.37+.5).r*.36)-(1.-B.g)*.34-(1.-B.b)*.12,a=clamp(b*1.9,0.,1.);
    float som=clamp(texture2D(uNz,q+uSun.xz*.02).r*1.1-.25,0.,1.); vec3 m=sqrt((uNuv*(1.+pow(s,5.)*1.7))*(1.25-som*.85)+(uAC*.85+cHor*cHor*.32)*.75); m=mix(skyBase(v),m,exp(-iy*.055)); c=mix(c,m,a*smoothstep(.012,.13,v.y)*(1.-uPo*.95));}
#else
  if(v.y>.012){
    float a=0.,tr=1.; vec3 cc=vec3(0.); float iy=1./(v.y+.055); int n=uLeve>.5?6:14; float st=.75/float(n)*iy, t0=1.*iy, j=ign(gl_FragCoord.xy)*st, lod=clamp(log2(iy)*.8-1.,0.,4.);
    vec3 amb=uAC*.85+cHor*cHor*.32, sl=uNuv*(1.+pow(s,5.)*1.7);
    for(int i=0;i<14;i++){if(i>=n||tr<.04)break; vec3 p=vec3(v.x,0.,v.z)*(t0+j+float(i)*st); p.y=1.+(float(i)+j/st)/float(n)*.75; float de=nuv(p,lod); if(de>.004){
      vec3 L=vec3(uSun.x,max(uSun.y,.18),uSun.z)*.16; float sm=nuv(p+L,lod+.5)+(uLeve>.5?0.:nuv(p+L*2.3,lod+1.)*1.3); float be=exp(-sm*2.1)*.86+exp(-sm*.45)*.2, hh=(p.y-1.)/.75; float k=1.-exp(-de*(uLeve>.5?1.6:.75)); cc+=tr*k*(sl*be*(1.-exp(-de*5.)*.35)*2.3+amb*(.48+.62*hh)); tr*=1.-k;}}
    a=(1.-tr)*smoothstep(.012,.13,v.y)*(1.-uPo*.95); if(a>.001){vec3 m=sqrt(cc/max(1.-tr,.001)); m=mix(skyBase(v),m,exp(-iy*.055)); c=mix(c,m,a);}
    // véu alto e fino
    vec2 z=v.xz/(v.y+.12); float ve=texture2D(uNz,z*vec2(.05,.11)+uT*.0006).a*texture2D(uNz,z*vec2(.21,.33)-uT*.0009).a; c=mix(c,sqrt(uNuv*.95+uAC*.5),smoothstep(.24,.62,ve)*.4*(1.-a)*smoothstep(.02,.35,v.y)*(1.-uNight*.6));
  }
#endif
  c*=1.+uBolt*1.1; gl_FragColor=vec4(min(c,vec3(9.)),1.);
}`;

// Imagem final: contato escuro, brilho, raios de sol, foco ao mirar, revelação de filme e cor.
class Post {
  constructor(r) {
    this.r = r; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(this.quad);
    const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', m = (uniforms, fs) => new THREE.ShaderMaterial({ uniforms, vertexShader: vs, fragmentShader: 'precision highp float;varying vec2 u;' + fs, depthTest: false, depthWrite: false });
    this.ex = { value: 1 };
    this.bright = m({ t: { value: null }, ex: this.ex, px: { value: new THREE.Vector2() } }, 'uniform sampler2D t;uniform float ex;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec3 c=texture2D(t,u+(vec2(i<2?-1.:1.,i==1||i==3?-1.:1.))*px).rgb;c=min(c*c*ex,vec3(7.));float l=max(c.r,max(c.g,c.b));s+=c*smoothstep(1.25,3.2,l);}gl_FragColor=vec4(s*.25,1.);}');
    this.blur = m({ t: { value: null }, d: { value: new THREE.Vector2() } }, 'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316;c+=(texture2D(t,u+d*3.23).rgb+texture2D(t,u-d*3.23).rgb)*.07;gl_FragColor=vec4(c,1.);}');
    const DP = 'uniform highp sampler2D td;uniform vec4 k;uniform vec2 px;float z(vec2 p){float d=texture2D(td,p).r;return k.x*k.y/(k.y-d*(k.y-k.x));}vec3 P(vec2 p){float q=z(p);return vec3((p*2.-1.)*k.zw*q,-q);}';
    this.dk = new THREE.Vector4(); this.px = new THREE.Vector2(); const du = () => ({ td: { value: null }, k: { value: this.dk }, px: { value: this.px } });
    // dois raios: o canto miúdo (contato) e o vão grande
    this.aoM = m(du(), DP + `void main(){vec3 p=P(u);if(-p.z>90.){gl_FragColor=vec4(1.);return;}
vec3 a=P(u+vec2(px.x,0.))-p,b=p-P(u-vec2(px.x,0.)),c=P(u+vec2(0.,px.y))-p,d=p-P(u-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
vec2 f=floor(mod(gl_FragCoord.xy,4.));float j=fract(52.98*fract(dot(f,vec2(.0671,.0584))))*6.283,s=0.,W=-p.z<1.2?.12:1.,R=min(1.05*W/(-p.z*k.w*2.),.2);
for(int i=0;i<12;i++){float t=j+float(i)*2.4,q=(float(i)+.6)/12.,r=R*q*sqrt(q)+px.y;vec3 v=P(u+vec2(cos(t)*k.w/k.z,sin(t))*r)-p;float l=dot(v,v)/(W*W);s+=max(dot(v,n)/W+p.z*.004,0.)/(l+.015)*smoothstep(1.5,.15,l);}
gl_FragColor=vec4(vec3(clamp(1.-s*.066,0.,1.)),1.);}`);
    this.aoB = m(Object.assign({ t: { value: null } }, du()), 'uniform sampler2D t;' + DP + `void main(){float c=z(u),s=0.,w=0.;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 q=u+(vec2(float(i),float(j))+.5)*px;float e=exp(-abs(z(q)-c)*8./(1.+c*.1));s+=texture2D(t,q).r*e;w+=e;}gl_FragColor=vec4(vec3(s/w),1.);}`);
    this.fin = m(Object.assign(du(), { px: { value: new THREE.Vector2() }, ao: { value: null }, aoK: { value: 0 }, blood: { value: 0 }, low: { value: 0 }, asp: { value: 1.7 }, sx: { value: new THREE.Vector2() }, t: { value: null }, b: { value: null }, b2: { value: null }, sp: { value: 0 }, st: { value: 0 }, fl: { value: 0 }, sun: { value: V3() }, real: { value: 0 }, bri: { value: 1 }, gr: { value: 1 }, pds: { value: 0 }, mb: { value: 0 }, mz: { value: 1.3 }, MB: { value: new THREE.Matrix4() }, dof: { value: 0 }, sua: { value: 0 }, ex: this.ex, tint: { value: LUZ.tint }, sat: { value: 1 }, T: U.uT, noi: U.uNight, sand: U.cSand, shade: U.cShade, sc: { value: V3(1, 0.9, 0.7) } }), DP + `
uniform sampler2D t,b,b2,ao;uniform float noi,sp,st,fl,T,real,aoK,blood,low,asp,ex,sat,dof,sua,bri,gr,pds,mb,mz;uniform mat4 MB;uniform vec2 sx;uniform vec3 sand,shade,sun,tint,sc;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float lu(vec3 c){return dot(min(c,vec3(1.5)),vec3(.3,.59,.11));}
void main(){vec2 c=u-vec2(.5,.48);float r=dot(c,c);vec3 o=texture2D(t,u).rgb;
#ifndef MINI
if(sp>.01){for(int i=1;i<6;i++)o+=texture2D(t,u-c*r*sp*float(i)*.045).rgb;o/=6.;}
vec3 A=texture2D(t,u+vec2(sx.x,0.)).rgb,B=texture2D(t,u-vec2(sx.x,0.)).rgb,C=texture2D(t,u+vec2(0.,sx.y)).rgb,D=texture2D(t,u-vec2(0.,sx.y)).rgb;
if(sua>.5){float a=lu(A),e=lu(B),f=lu(C),g=lu(D),m=lu(o),hi=max(max(max(a,e),max(f,g)),m),lo=min(min(min(a,e),min(f,g)),m);if(hi-lo>max(.05,hi*.12)){vec2 v=vec2(g-f,a-e);float l=length(v);if(l>.001){v=v/l*sx;o=mix(o,(texture2D(t,u+v*.75).rgb+texture2D(t,u-v*.75).rgb)*.5,.8);}}}
else o=max(o+clamp((o-(A+B+C+D)*.25)*.3,-.05,.05),0.);
#endif
#ifndef LEVE
float zz=z(u); if(real>0.&&zz>1200.){vec3 q=(o+A+B+C+D+texture2D(t,u+sx).rgb+texture2D(t,u-sx).rgb+texture2D(t,u+vec2(sx.x,-sx.y)).rgb+texture2D(t,u+vec2(-sx.x,sx.y)).rgb)/9.;o=mix(q,o,smoothstep(mix(.5,.1,noi),mix(.9,.25,noi),abs(lu(q)-lu(o))));}
// borrão de movimento: de onde este ponto veio no quadro anterior (a arma e o carro ficam nítidos)
if(mb>0.&&zz>mz){vec4 q=MB*vec4(P(u),1.);vec2 v=(u-(q.xy/q.w*.5+.5))*mb;float l=length(v*vec2(asp,1.));if(q.w>0.&&l>.0018){v*=min(1.,.04/l);float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5,w=1.;vec3 s=o;for(int i=0;i<7;i++){vec2 e=u+v*((float(i)+.5+j)/7.-.5);float y=step(mz,z(e));s+=min(texture2D(t,e).rgb,vec3(3.))*y;w+=y;}o=s/w;}}
if(dof>.02){float zf=max(max(z(vec2(.5)),z(vec2(.47,.53))),max(z(vec2(.53,.53)),z(vec2(.5,.56)))),q=1./zz-1./zf,k2=q>0.?min(q*.5,.5):min(-q*9.,1.);k2*=dof;if(k2>.04){vec3 s=o;float w=1.;for(int i=0;i<10;i++){float f=float(i),g=f*2.4,rr=sqrt((f+.5)/10.)*k2*5.5;vec2 e=u+vec2(cos(g),sin(g))*rr*sx;float y=step(zz*.6,z(e));s+=min(texture2D(t,e).rgb,vec3(2.))*y;w+=y;}o=s/w;}}
if(aoK>0.){float a=mix(1.,texture2D(ao,u).r,aoK*smoothstep(95.,30.,zz));o*=mix(vec3(a),vec3(1.),o*.12);}
#endif
vec3 L=o*o*ex;
#ifndef MINI
L+=texture2D(b,u).rgb*.16+texture2D(b2,u).rgb*.15;
#endif
#ifndef LEVE
if(sun.z>0.){float ry=0.;vec2 k=(sun.xy-u)/12.;float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));for(int i=0;i<12;i++){vec2 q=u+k*(float(i)+j)*.92;vec3 g=texture2D(b,clamp(q,.002,.998)).rgb;ry+=min(max(g.r,g.g),2.5)*(1.-float(i)/12.);}L+=sc*ry/12.*sun.z*.2*(1.+.6*smoothstep(.9,.0,length((sun.xy-u)*vec2(asp,1.))));}
#endif
#ifndef POBRE
L*=1.-r*.55;
#endif
L*=bri;
L*=tint; float l=dot(L,vec3(.25,.65,.1)); L=max(mix(vec3(l),L,sat*(1.-low*.7)),0.); L*=mix(vec3(1.),vec3(1.14,.82,.78),blood);
L=mix(L*vec3(.93,1.,1.1),L*vec3(1.035,1.,.95),smoothstep(.02,.55,l));
o=clamp((L*(2.51*L+.03))/(L*(2.43*L+.59)+.14),0.,1.); o=pow(o,vec3(.4545/sqrt(bri)));
#ifndef POBRE
if(gr>0.){float y=dot(o,vec3(.3,.59,.11)),d=max(o.r,max(o.g,o.b))-min(o.r,min(o.g,o.b)),es=(1.-y)*(1.-y); // cor de cinema: sombra azulada, luz dourada, contraste e cor viva só onde falta
vec3 k=mix(o,o*o*(3.-2.*o),.2*(1.-noi)); k=max(mix(vec3(y),k,1.+.13*(1.-d)*(1.-low)),0.); k+=vec3(-.016,.004,.03)*es*smoothstep(0.,.12,y); k*=mix(vec3(1.),vec3(1.03,1.005,.95),smoothstep(.3,.95,y)*(.45+.55*pds)*(1.-noi)); o=mix(o,clamp(k,0.,1.),gr);}
#endif
if(st>.001){float a=n(vec2(u.x*3.+T*.8,u.y*5.-T*2.2))*.6+n(vec2(u.x*9.-T*1.4,u.y*14.-T*5.))*.4,m=clamp(st*2.4*(r*1.9+a*.55)-.32*(1.-st),0.,1.);if(st>.98)m=1.;
o=mix(o,mix(shade*.75,sand*.86,a),m);} o+=fl*vec3(1.,.95,.85)+(h(u*917.+fract(T)*13.)-.5)*.007;
gl_FragColor=vec4(o,1.);}`);
  }
  size(w, h, q) {
    for (const k of ['a', 'b1', 'b2', 'c1', 'c2', 'o1', 'o2']) if (this[k]) { if (this[k].depthTexture) this[k].depthTexture.dispose(); this[k].dispose(); }
    const g2 = this.r.capabilities.isWebGL2, hf = g2 && this.r.extensions.has('EXT_color_buffer_float') ? { type: THREE.HalfFloatType } : {}, R = (x, y, o) => new THREE.WebGLRenderTarget(Math.max(x | 0, 1), Math.max(y | 0, 1), Object.assign({ depthBuffer: false }, o)), F = this.fin.uniforms;
    this.a = g2 && q > 0 ? new THREE.WebGLMultisampleRenderTarget(w, h, hf) : new THREE.WebGLRenderTarget(w, h, hf); if (this.a.samples) this.a.samples = 4;
    this.hi = g2 && q > 0; if (this.hi) this.a.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); F.asp.value = w / h; F.sx.value.set(1 / w, 1 / h); F.sua.value = this.hi ? 0 : 1; this.bright.uniforms.px.value.set(1 / w, 1 / h);
    this.o1 = R(w >> 1, h >> 1); this.o2 = R(w >> 1, h >> 1); this.px.set(1 / this.o1.width, 1 / this.o1.height); this.b1 = R(w >> 2, h >> 2, hf); this.b2 = R(w >> 2, h >> 2, hf); this.c1 = R(w >> 4, h >> 4, hf); this.c2 = R(w >> 4, h >> 4, hf);
  }
  pass(m, to) { this.quad.material = m; this.r.setRenderTarget(to); this.r.render(this.sc, this.cam); }
  borra(a, b, k) { const U1 = this.blur.uniforms; U1.t.value = a.texture; U1.d.value.set(k / a.width, 0); this.pass(this.blur, b); U1.t.value = b.texture; U1.d.value.set(0, k / a.height); this.pass(this.blur, a); }
  render(scene, cam) {
    const F = this.fin.uniforms, on = this.hi && F.real.value > 0; this.ex.value = LUZ.ex; F.sat.value = LUZ.sat * (1 - 0.2 * (LUZ.sol || 0)); const g = LUZ.u.uGlo.value; F.sc.value.set(g.x, g.y, g.z);
    this.r.setRenderTarget(this.a); this.r.render(scene, cam);
    if (GR.n > 0) { this.bright.uniforms.t.value = this.a.texture; this.pass(this.bright, this.b1); this.borra(this.b1, this.b2, 1); this.blur.uniforms.t.value = this.b1.texture; this.blur.uniforms.d.value.set(2 / this.b1.width, 0); this.pass(this.blur, this.c1); this.borra(this.c1, this.c2, 1); this.borra(this.c1, this.c2, 2.2); }
    const e = cam.projectionMatrix.elements; this.dk.set(cam.near, cam.far, 1 / e[0], 1 / e[5]); F.td.value = this.a.depthTexture || null; F.aoK.value = on ? 1 : 0; if (!this.hi) F.dof.value = 0;
    if (on) { this.aoM.uniforms.td.value = this.aoB.uniforms.td.value = this.a.depthTexture; this.pass(this.aoM, this.o1); this.aoB.uniforms.t.value = this.o1.texture; this.pass(this.aoB, this.o2); F.ao.value = this.o2.texture; }
    // quanto a câmera andou desde o quadro anterior, valendo como um obturador de 1/100 s
    F.gr.value = GR.tem('cor') ? 1 : 0; F.pds.value = LUZ.sol || 0; const mw = cam.matrixWorld, ag = performance.now(), gt = ag - (this.mt || 0), A = this.mA = this.mA || new THREE.Matrix4(), pq = this.mP = this.mP || new THREE.Vector3(1e9), at = this.mQ = this.mQ || new THREE.Vector3(); at.setFromMatrixPosition(mw); const vale = on && GR.n > 1 && GR.tem('mov') && gt < 120 && at.distanceTo(pq) < 3; F.mb.value = 0;
    if (vale) { const c = Z.car, x = mw.elements; F.MB.value.multiplyMatrices(cam.projectionMatrix, A).multiply(mw); const y = A.elements, giro = x[8] * y[2] + x[9] * y[6] + x[10] * y[10]; F.mb.value = giro > 0.8 ? Math.min(10 / Math.max(gt, 4), 1) : 0; F.mz.value = c || Z.voa ? 11 : 1.3; } A.copy(cam.matrixWorldInverse); pq.copy(at); this.mt = ag;
    F.t.value = this.a.texture; F.b.value = this.b1.texture; F.b2.value = this.c1.texture; this.pass(this.fin, null);
  }
}