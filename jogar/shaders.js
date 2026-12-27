// Todos os materiais do jogo dividem as mesmas cores, sol e névoa (objeto U).
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const U = {
  uT: { value: 0 }, uSun: { value: V3(0.32, 0.27, -1).normalize() },
  cTop: { value: V3() }, cHor: { value: V3() }, cSun: { value: V3() }, cSand: { value: V3() },
  cShade: { value: V3() }, cDeep: { value: V3() }, cShal: { value: V3() }, uNight: { value: 0 }, uFl: { value: 0 },
  uLamp: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uWet: { value: 0 }, uFog: { value: 1 }, uLon: { value: 1 }, uMist: { value: 0 }, uBolt: { value: 0 }, uTor: { value: 0 }, uDir: { value: V3(0, 0, -1) }, uTP: { value: V3() }, uSh: { value: null }, uShM: { value: new THREE.Matrix4() }, uShO: { value: 0 },
};
Object.assign(U, LUZ.u);

const COMMON = `
precision highp float;
uniform float uT,uNight,uFl,uWet,uFog,uLon,uMist,uBolt,uTor; uniform vec3 uDir,uTP,uSun,cTop,cHor,cSun,cSand,cShade,cDeep,cShal;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
#ifdef LEVE
uniform sampler2D uRn;
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(uRn,(i+f+.5)/256.).r;}
#else
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
#endif
${LUZ_COMUM}`;

// sombra projetada pelo sol (dois mapas, em luz.js)
const SHAD = LUZ_SOMBRA;
const mat = (vs, fs, o = {}) => new THREE.ShaderMaterial(Object.assign({
  uniforms: U, vertexShader: COMMON + vs, fragmentShader: COMMON + fs, side: THREE.DoubleSide, extensions: { derivatives: true, shaderTextureLOD: true },
}, o));

const M = {
  sand: mat(`
attribute float sh; attribute vec3 bi; varying vec3 wp,n,vb; varying float vs;
void main(){vs=sh;vb=bi;n=normal;vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`, SHAD + CHAO + `
varying vec3 wp,n,vb; varying float vs;
void main(){
  vec3 V=wp-cameraPosition; float dist=length(V); V/=dist;
  vec3 alb,N,n1=normalize(n); float bri,nd,ao,on2; chao(wp,n1,vb,dist,alb,N,bri,nd,ao,on2); float wild=1.-nd;
  // areia molhada: escura e lisa na beira, e a marca da onda
  float on=.5+.5*sin(uT*.8+noise(wp.xz*.22)*7.),wet=1.-smoothstep(.02,.34+on*.12,wp.y-noise(wp.xz*.6)*.22); alb*=mix(vec3(1.),vec3(.62,.57,.52),wet); N=normalize(mix(N,n1,wet*.75));
  float so=shadN(wp,n1)*(uShO>.5?1.:1.-vs*.85)*cloudS(wp),lit=smoothstep(-.1,.42,dot(N,uSun))*so;
  float ch=uWet*(1.-vb.z)*.9; alb=min(alb*mix(1.,.72,ch),vec3(.96));
  vec3 c=luz(alb,N,V,wp,so,ao,mix(mix(mix(.93+.05*on2,.62,vb.z),.55,clamp(bri*4.,0.,1.)*(1.-vb.z)),.4,max(ch,wet)*(1.-vb.x*.6)),0.,vb.z*.12,vec3(0.));
#ifndef LEVE
  // grãos que brilham, mais na neve
  vec2 g=wp.xz*mix(48.,17.,vb.z); float h=hash(floor(g));
  float gl=step(mix(.986,.965,vb.z),h)*pow(max(sin(h*900.+dot(V,vec3(40.,60.,40.))+uT*.6),0.),8.);
  c+=mix(cSun,vec3(1.),vb.z*.6)*gl*mix(.3,.6,vb.z)*(1.-max(vb.x,vb.y))*exp(-dist/mix(9.,30.,vb.z))*lit*(1.-uNight*.7)*smoothstep(.2,0.,length(fract(g)-.5)-.2);
  // brilho do chão molhado e fundo da lagoa
  {vec3 Rw=reflect(V,normalize(mix(N,vec3(0.,1.,0.),.8))); Rw.y=abs(Rw.y); c=mix(c,skyBase(Rw),wet*(.04+.3*pow(1.-max(-V.y,0.),5.))*step(0.,wp.y));}
#endif
  c*=mix(vec3(1.),vec3(.6,.9,.92),smoothstep(0.,-1.2,wp.y)*.6);
  // chuva: poças que refletem o céu, com anéis de pingo
  if(uWet>.01){float pd=uWet*smoothstep(.5,.64,noise(wp.xz*.33+5.)+vb.y*.09)*smoothstep(.95,.99,n.y)*(1.-vb.z);
    float ri=(noise(wp.xz*7.+uT*3.)-.5)*.35+(pingo(wp.xz*2.6)+pingo(wp.xz*3.7+4.3))*2.2*exp(-dist/13.); vec3 R=reflect(V,normalize(vec3(ri*.1,1.,ri*.08))); R.y=abs(R.y); float fr=.1+.85*pow(1.-max(-V.y,0.),4.); c=mix(c,skyBase(R)*.95,pd*fr); c+=cSun*pow(max(dot(R,uSun),0.),90.)*pd*(1.-uWet*.6);}
  gl_FragColor=vec4(fogged(c,wp),1.);
}`),

  water: mat(AGUA_V, AGUA(SHAD), { transparent: true, depthWrite: false }),

  // personagem, pássaros, palmeiras, penas... cor por vértice, asas batem no shader
  obj: mat(`
attribute vec3 col; attribute float wing; varying vec3 wp,n,vc,lp; varying float vg,vk,vf;
void main(){
  vf=wing<-5.&&wing>-50.?1.:0.; vk=wing<-50.?1.:0.; vc=col; lp=position; vg=wing<0.&&wing>-5.&&normal.y>.9?1.:0.; vec3 q=position; mat4 m=modelMatrix;
  #ifdef USE_INSTANCING
  m=modelMatrix*instanceMatrix;
  #endif
  float ph=m[3].x*.7+m[3].y*.3;
  if(wing>0.)q.y+=wing*wing*.75*sin(uT*9.+ph)+wing*.12;
  if(wing<-5.&&wing>-50.){float s=-wing-10.,w=1.+uWet*1.3,pz=m[3].x*.21+m[3].z*.17; q.x+=s*s*w*(.2*sin(uT*1.15+pz)+.09*sin(uT*2.3+pz*1.7)+.05)+s*w*.035*sin(uT*5.3+position.x*4.+position.y*3.); q.z+=s*s*w*.11*sin(uT*.9+pz*1.3)+s*w*.03*sin(uT*4.6+position.z*4.+position.y*2.);}
  else if(wing<0.&&wing>-50.)q.x+=wing*wing*.35*sin(uT*1.6+m[3].z);
  n=normalize(mat3(m)*normal); vec4 p=m*vec4(q,1.); wp=p.xyz; gl_Position=projectionMatrix*viewMatrix*p;
}`, SHAD + `
uniform vec4 uLamp[2]; varying vec3 wp,n,vc,lp; varying float vg,vk,vf;
void main(){
  vec3 V=normalize(wp-cameraPosition); vec3 N=normalize(n); if(dot(N,V)>0.&&vg<.02)N=-N;
  float sd=shadN(wp,N), pd=length(wp-cameraPosition);
  // desgaste e sujeira presos à peça, luz do céu por cima e rebatida pela areia por baixo
  float s=noise(lp.xy*2.1+lp.z*1.7)*.4+noise(lp.zy*17.+lp.x*13.)*.35+noise(lp.xz*61.+lp.y*47.)*.25;
  if(vk>.5)s=mix(.72,.34,(1.-smoothstep(.3,1.05,lp.y+(noise(lp.xz*3.)-.5)*.5))*.8); // lataria: lisa, com poeira só embaixo
  // relevo de verdade: a textura empurra a luz
#ifndef LEVE
  vec3 px=dFdx(wp),py=dFdy(wp),r1=cross(py,N),r2=cross(N,px); float dt=dot(px,r1),bh=noise(lp.xy*23.+lp.z*19.)*.6+noise(lp.zy*71.+lp.x*53.)*.4;
  vec3 gr=sign(dt)*(dFdx(bh)*r1+dFdy(bh)*r2); vec3 Nb=abs(dt)*N-gr*.0022*(1.-vk)*exp(-pd/9.); if(dot(Nb,Nb)>0.)N=normalize(Nb);
#endif
  vec3 al=min(mix(vc*vc*1.1,vc,.6)*(.8+.4*s)*mix(1.,.82,uWet*.8),vec3(.95));
  float gl=1.-smoothstep(.12,.5,max(vc.r,max(vc.g,vc.b))),fo=vc.g>vc.r*1.04&&(vg>.5||vf>.5)?1.:0.,ro=clamp(mix(.82,.46,gl)-.22*uWet*max(N.y+.4,0.)-.12*(s-.5)*gl,.2,.95); if(vk>.5)ro=mix(.3,.8,smoothstep(.62,.4,s)); if(vg>.5)ro=.93-.25*uWet; /* folha e capim: sem reflexo de céu */
  vec3 ex=vec3(0.); for(int i=0;i<2;i++){vec3 L=uLamp[i].xyz-wp;float d=length(L),k=max(1.-d/10.,0.);ex+=vec3(1.,.7,.4)*uLamp[i].w*k*k*(.16+.84*max(dot(N,L/max(d,.01)),0.))*.8/(.6+d*d*.12);}
  vec3 c=luz(al,N,V,wp,sd*cloudS(wp),1.,ro,0.,fo*.8,ex);
  if(vk>.5){vec3 R=reflect(V,N); float fr=.04+.6*pow(1.-max(dot(N,-V),0.),5.); vec3 rf=mix(sqrt(uGC),skyBase(normalize(vec3(R.x,max(R.y,.02),R.z))),smoothstep(-.1,.1,R.y)); c=mix(c,rf,fr*(1.-smoothstep(.62,.4,s)));}
  if(vc.r>1.2)c=vc;
  gl_FragColor=vec4(fogged(c,wp),1.);
}`),

  sky: mat(`varying vec3 d; void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`, LUZ_CEU, { side: THREE.BackSide, depthWrite: false, depthTest: true }),

  trail: mat(`attribute float a; varying float va; varying vec3 wp; varying float sx; attribute float side;
void main(){va=a;sx=side;wp=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  `varying float va,sx; varying vec3 wp;
void main(){float e=smoothstep(1.,.55,abs(sx));vec3 c=mix(cShade*.92,cSand,smoothstep(.45,.95,abs(sx)));
  gl_FragColor=vec4(fogged(c,wp),va*e*.75);}`, { transparent: true, depthWrite: false }),

  shadow: mat(`varying vec2 u; void main(){u=uv*2.-1.;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,
  `varying vec2 u; uniform float uA; void main(){gl_FragColor=vec4(cShade*.42,uA*smoothstep(1.,.25,length(u)));}`,
  { transparent: true, depthWrite: false }),

  blob: mat(`varying vec2 u; void main(){u=uv*2.-1.;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}`,
  `varying vec2 u; void main(){gl_FragColor=vec4(cShade*.35,.42*smoothstep(1.,.2,length(u)));}`, { transparent: true, depthWrite: false }),

  ghost: mat(`attribute vec3 col; varying vec3 vc,n; void main(){vc=col;n=normal;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}`, `varying vec3 vc,n; uniform float uBad; void main(){
  if(vc.r>2.){gl_FragColor=vec4(mix(vec3(1.),vec3(1.,.82,.8),uBad),1.);return;}
  vec3 c=mix(vec3(.04,.78,.2),vec3(.95,.13,.08),uBad)*(.45+dot(vc,vec3(.42)))*(.8+.25*abs(n.y)+.12*n.x);gl_FragColor=vec4(c,.66+.07*sin(uT*5.));}`, { transparent: true }),

  ring: mat(`varying vec2 u; varying float k; void main(){u=uv*2.-1.;k=length(instanceMatrix[1].xyz);gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}`, `varying vec2 u; varying float k; void main(){float r=length(u);gl_FragColor=vec4(1.,.82,.55,k*.7*smoothstep(.7,.93,r)*smoothstep(1.,.95,r));}`, { transparent: true, depthWrite: false }),

  puff: mat(`attribute vec4 pd; varying float va,k; varying vec3 wp; uniform float uPx;
void main(){va=pd.y;k=pd.z;wp=position;vec4 p=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(pd.x*uPx/max(-p.z,.5),220.);}`,
  `varying float va,k; varying vec3 wp;
void main(){float r=length(gl_PointCoord-.5)*2.; if(r>1.)discard;
  if(k>3.5&&k<4.2){ // sangue: respingo rasgado, não nuvem
    vec2 q=gl_PointCoord*4.+wp.xz*1.7+wp.y; float f=noise(q)*.65+noise(q*2.7)*.35, e=smoothstep(.02,.12,f*1.15-.18-r*.62-(1.-va)*.3); if(e<.02)discard;
    gl_FragColor=vec4(fogged(vec3(.3,.016,.012)*(.4+.75*cSand)*(.7+.6*f),wp),e*min(va*2.,.95)); return; }
  if(k>4.5){ // fogo, fumaça e clarão com borda irregular
    vec2 q=gl_PointCoord*3.2+wp.xz*.35; float f=noise(q+uT*.7)*.6+noise(q*2.3-uT)*.4, e=smoothstep(1.,.25,r+(f-.5)*.9)*smoothstep(1.,.7,r);
    if(k<5.5){float h=clamp(va*1.25-r*.35+(f-.5)*.5,0.,1.);vec3 c=mix(vec3(.3,.045,.015),mix(vec3(1.35,.42,.05),vec3(1.9,1.25,.5),smoothstep(.55,1.,h)),smoothstep(.05,.55,h));gl_FragColor=vec4(c,e*smoothstep(0.,.25,va));}
    else if(k<6.5){vec3 c=mix(vec3(.1,.09,.085),vec3(.34,.31,.29),f);gl_FragColor=vec4(fogged(c*sqrt(uAC+uSC*(.35+.35*(.5-gl_PointCoord.y))+perto(wp,vec3(0.,1.,0.))*.8),wp),va*e*.9);}
    else gl_FragColor=vec4(1.7,1.3,.8,va*pow(1.-r,1.8)*.85);
    return;
  }
  vec3 c=k<.5?mix(cShade,cSand,.85):k<1.5?mix(cShal,vec3(1.),.65):k<2.5?vec3(1.,.27,.2):k<3.5?mix(cSun,vec3(1.),.3):k<4.2?vec3(.36,.02,.015):vec3(.5,.85,.12);
  if(k<.5)c=sqrt(c*c+vec3(.5,.32,.14)*perto(wp,vec3(0.,1.,0.))*.6); gl_FragColor=vec4(fogged(c,wp),va*(1.-r*r)*(1.-.4*r));}`, { transparent: true, depthWrite: false }),
};
// sangue e furo de bala, colados na superfície
const DEC = (fs) => mat(`varying vec2 u; varying vec3 wp; varying float id; void main(){u=uv*2.-1.;id=hash(instanceMatrix[3].xz*.37)*50.;vec4 p=instanceMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`, 'varying vec2 u; varying vec3 wp; varying float id; void main(){float r=length(u);' + fs + '}', { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
M.blood = DEC('float a=atan(u.y,u.x),e=.5+.3*noise(vec2(a*1.6+id,id))+.18*noise(vec2(a*5.+id,2.)),k=smoothstep(e,e-.1,r); k=max(k,step(.86,noise(u*9.+id))*smoothstep(1.,.7,r)); if(k<.02)discard; vec3 c=vec3(.2,.012,.01)*(.35+cSand)*(.7+.6*noise(u*6.+id)); c+=vec3(.2,.02,.02)*torch(wp,vec3(0.,1.,0.)); gl_FragColor=vec4(fogged(c,wp),k*.86);');
M.hole = DEC('if(r>1.)discard; float k=smoothstep(.42,.3,r),h=smoothstep(1.,.35,r+noise(u*5.+id)*.35)*.55; gl_FragColor=vec4(fogged(mix(cSand*.75,vec3(.02),k),wp),max(k,h));');
// chuva e neve: caixas de gotas que acompanham a câmera
M.rain = mat(`attribute vec2 c; uniform float uR,uS; uniform vec4 uRoof; varying float va; varying vec2 vc;
void main(){vc=c; vec3 B=vec3(26.,18.,26.),v=mix(vec3(-3.5,-24.,-1.5),vec3(-.6,-2.,-.3),uS); float sd=fract(position.x*91.7+position.z*37.),s2=fract(position.y*57.3+position.x*13.1);
  vec3 p=position*B+v*uT*(.85+.3*sd); p+=uS*vec3(sin(uT*1.1+sd*20.),0.,cos(uT*.9+sd*31.))*.5; p=mod(p-cameraPosition+B*.5,B)-B*.5+cameraPosition;
  vec3 up=normalize(v),e=p-cameraPosition,sx=normalize(cross(up,e)); vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),U2=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
  vec3 q=uS>.5?p+(R*c.x+U2*c.y)*.035:p+sx*c.x*.009+up*c.y*.42; va=step(s2,uR)*smoothstep(13.,8.,length(e))*smoothstep(.5,1.6,length(e)); if(uRoof.w>.5&&length(p.xz-uRoof.xy)<uRoof.z)va=0.;
  gl_Position=va>0.?projectionMatrix*viewMatrix*vec4(q,1.):vec4(2.,2.,2.,1.);}`, `uniform float uS; varying float va; varying vec2 vc;
void main(){float k=uS>.5?smoothstep(1.,.3,length(vc)):(1.-abs(vc.x))*(1.-abs(vc.y)); gl_FragColor=vec4(mix(cHor,vec3(1.),.45)*(1.-uNight*.35),va*k*mix(.42,.9,uS));}`, { transparent: true, depthWrite: false });
M.rain.uniforms = Object.assign({ uR: { value: 0 }, uS: { value: 0 }, uRoof: { value: new THREE.Vector4() } }, U);
M.ghost.uniforms = Object.assign({ uBad: { value: 0 } }, U);
M.shadow.uniforms = Object.assign({ uA: { value: 0.5 } }, U);
M.puff.uniforms = Object.assign({ uPx: { value: 800 } }, U);

// Horas do dia: a tabela mora em luz.js (LUZ.T).
const rgb = h => V3(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5), 16) / 255);
const KEYS = ['cTop', 'cHor', 'cSun', 'cSand', 'cShade', 'cDeep', 'cShal'];
function setHour(t) { LUZ.hora(t); }

// A imagem final (classe Post) mora em luz.js.
