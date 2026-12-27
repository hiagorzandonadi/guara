// Matéria do cenário: texturas feitas na placa de vídeo na abertura (nada baixado) e materiais que herdam a luz do M.obj.
// Mat.tex[nome]: rg = relevo (normal), b = altura, a = tom. Todas se repetem sem emenda.
const Mat = { tex: {}, uni: {}, pronto: false };
{
  const PRE = `precision highp float; varying vec2 u;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030)+.013);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y*7.13+p.x*3.7);}
vec2 h2(vec2 p){return vec2(h1(p),h1(p+57.3));}
float tn(vec2 p,vec2 P){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 a=mod(i,P),b=mod(i+1.,P);return mix(mix(h1(a),h1(vec2(b.x,a.y)),f.x),mix(h1(vec2(a.x,b.y)),h1(b),f.x),f.y);}
float tf(vec2 q,vec2 P){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*tn(q*P+float(i)*17.,P);P*=2.;a*=.5;}return s;}
float tf(vec2 q,float P){return tf(q,vec2(P));}
// células: x = distância ao centro, y = distância à borda, z = número da célula
vec3 vor(vec2 q,vec2 P,float J){vec2 p=q*P,i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),c=mod(i+g,P),o=.5+(h2(c)-.5)*J;float d=length(g+o-f);if(d<a){b=a;a=d;id=h1(c+3.1);}else if(d<b)b=d;}return vec3(a,b-a,id);}
`, POS = `
void main(){float e=1./RES;vec2 a=S(u),b=S(u+vec2(e,0.)),c=S(u+vec2(0.,e));vec2 g=(a.x-vec2(b.x,c.x))*FOR;vec3 n=normalize(vec3(g,1.));gl_FragColor=vec4(n.xy*.5+.5,clamp(a.x,0.,1.),clamp(a.y,0.,1.));}`;
  // S devolve (altura, tom); o número é a força do relevo
  const R = {
    areia: [26, `vec2 S(vec2 q){float w=tf(q+.3,3.)*1.5+tf(q,8.)*.35,p=(q.y*17.+w*2.1+sin(q.x*6.2832)*.35)*6.2832;float r=.5+.5*sin(p+.55*sin(p));r=mix(r,.5,smoothstep(.42,.7,tf(q+.7,4.))*.75);float g=tn(q*256.,vec2(256.)),h=tn(q*128.+9.,vec2(128.));float s=smoothstep(.93,1.,tn(q*90.+4.,vec2(90.)));
      return vec2(r*.42+g*.05+h*.035+s*.14+tf(q,5.)*.12,.5+(r-.5)*.2+(g-.5)*.28+(h-.5)*.18-s*.3);}`],
    terra: [20, `vec2 S(vec2 q){vec2 w=q+(vec2(tf(q,6.),tf(q+.4,6.))-.5)*.07;vec3 v=vor(w,vec2(7.),.9),k=vor(w+.31,vec2(17.),.9),p=vor(q,vec2(38.),1.);float c=smoothstep(.0,.075,v.y),d=smoothstep(.0,.12,k.y);float pe=step(.72,p.z)*smoothstep(.42,.12,p.x);float f=tf(q,12.),g=tn(q*200.,vec2(200.));
      return vec2(.34*c+.1*d+f*.26+pe*.22+g*.03,.42*mix(.45,1.,c)*mix(.85,1.,d)+(f-.5)*.45+(v.z-.5)*.12+pe*(.12+p.z*.1)+(g-.5)*.12);}`],
    mato: [22, `vec2 S(vec2 q){float h=0.,t=.5;for(int i=0;i<7;i++){float a=float(i)*.9+.35,c=cos(a),s=sin(a);vec2 P=vec2(26.+float(i)*2.,26.+float(i)*2.);vec2 p=q*P+float(i)*3.7,id=floor(p),f=fract(p)-.5;vec2 cc=mod(id,P);float r=h1(cc+float(i)*7.);float A=a+r*6.28;vec2 o=vec2(f.x*cos(A)+f.y*sin(A),-f.x*sin(A)+f.y*cos(A));float l=smoothstep(.11,.02,abs(o.y+o.x*o.x*.5))*smoothstep(.48,.34,abs(o.x));if(l>.05){h=max(h,l*(.35+.09*float(i)));t=mix(t,.25+r*.7,l);}}
      float f=tf(q,9.),b=tf(q+.2,30.);return vec2(h*.6+f*.35,t*.62+f*.34+(b-.5)*.3);}`],
    neve: [15, `vec2 S(vec2 q){float a=tf(q,4.),w=sin((q.y*9.+tf(q+.5,5.)*2.4)*6.2832)*.5+.5,c=tf(q*1.,40.);float g=tn(q*256.,vec2(256.));return vec2(a*.55+w*.11*smoothstep(.4,.6,tf(q+.2,3.))+c*.14+g*.03,.62+(a-.5)*.35+(g-.5)*.2+(c-.5)*.2);}`],
    asfalto: [3, `vec2 S(vec2 q){vec3 v=vor(q,vec2(110.),.95),z=vor(q+(vec2(tf(q,7.),tf(q+.5,7.))-.5)*.16,vec2(4.),1.);float g=tf(q,24.),m=tf(q+.6,3.);float cr=smoothstep(.022,.0,z.y+max(0.,m-.42)*.35);vec2 b=abs(fract(q*2.+.13)-.5);float pt=step(.93,h1(mod(floor(q*2.+.13),2.)+9.));
      return vec2(smoothstep(.62,.1,v.x)*.33+g*.16+.35-cr*.5,.38+v.z*.26*smoothstep(.6,.3,v.x)+(g-.5)*.34+(m-.5)*.42-cr*.38-step(.88,v.z)*-.22);}`],
    piso: [9, `vec2 S(vec2 q){float f=tf(q,10.),g=tn(q*200.,vec2(200.)),p=smoothstep(.72,.95,tn(q*70.,vec2(70.))),m=tf(q+.3,3.);vec3 z=vor(q+(vec2(tf(q,9.),tf(q+.5,9.))-.5)*.14,vec2(3.),1.);float cr=smoothstep(.016,.0,z.y+max(0.,m-.45)*.4);
      return vec2(.5+f*.2-p*.16+g*.03-cr*.4,.5+(f-.5)*.4+(m-.5)*.5+(g-.5)*.13-p*.12-cr*.35);}`],
    pedra: [30, `vec2 S(vec2 q){float a=tf(q,5.),r=1.-abs(tf(q+.3,8.)*2.-1.),l=tf(vec2(q.x*.5+q.y*0.,q.y)+a*.05,vec2(4.,22.));vec3 v=vor(q+a*.08,vec2(6.),1.);float c=smoothstep(.0,.05,v.y);return vec2(a*.4+r*.2+l*.16+c*.12+v.z*.1,.3+(a-.5)*.4+l*.35*c+(v.z-.5)*.14+(r-.5)*.15);}`],
    reboco: [8, `vec2 S(vec2 q){float f=tf(q,12.),t=tf(q,vec2(9.,30.)),g=tn(q*220.,vec2(220.)),m=tf(q+.4,3.);vec3 z=vor(q+(vec2(tf(q,8.),tf(q+.5,8.))-.5)*.2,vec2(3.),1.);float cr=smoothstep(.012,.0,z.y+max(0.,m-.5)*.6);return vec2(.4+f*.2+t*.14+g*.06-cr*.35,.5+(f-.5)*.3+(m-.5)*.5+(g-.5)*.12-cr*.3);}`],
    // uma repetição = 1 m: 5 blocos por 10 fiadas
    tijolo: [12, `vec2 S(vec2 q){vec2 p=q*vec2(4.,10.);p.x+=mod(floor(p.y),2.)*.5;p+=(vec2(tf(q,20.),tf(q+.5,20.))-.5)*.09;vec2 i=vec2(mod(floor(p.x),4.),mod(floor(p.y),10.)),f=fract(p);float r=h1(i+2.);vec2 e=min(f,1.-f)*vec2(.25,.1);float d=min(e.x,e.y),m=smoothstep(.004,.012,d);float g=tf(q,40.);return vec2(m*(.55+r*.1)+g*.16,m*(.28+r*.32)+(g-.5)*.3+(1.-m)*.72);}`],
    // tábua: fibras ao longo do x, uma repetição = 1 m
    madeira: [9, `vec2 S(vec2 q){float w=tf(q,vec2(2.,7.)),l=tf(q+vec2(0.,w*.05),vec2(3.,60.)),r=.5+.5*sin((q.y*14.+w*5.)*6.2832);vec3 v=vor(q,vec2(2.,3.),1.);float k=smoothstep(.1,.03,length((v.x)*vec2(1.)))*step(.6,v.z);float c=smoothstep(.75,.9,tf(q+.6,vec2(2.,48.)));return vec2(.4+l*.35+r*.08-c*.3-k*.12,.42+(l-.5)*.75+(r-.5)*.16+(w-.5)*.3-c*.3-k*.3);}`],
    telha: [16, `vec2 S(vec2 q){vec2 p=q*vec2(6.,3.);float r=h1(vec2(mod(floor(p.x),6.),mod(floor(p.y),3.))+4.);vec2 f=fract(p);float a=sqrt(max(1.-pow(abs(f.x*2.-1.),2.),0.)),g=tf(q,30.),m=tf(q+.2,4.);return vec2(a*.62+(1.-f.y)*.2+g*.1,.28+r*.3+(g-.5)*.4+(m-.5)*.45-smoothstep(.12,.0,f.y)*.3-smoothstep(.55,.0,a)*.25);}`],
    casca: [18, `vec2 S(vec2 q){float w=tf(q,vec2(5.,4.)),l=tf(q+vec2(w*.09,0.),vec2(16.,4.)),r=1.-abs(tf(q+vec2(w*.12,.3),vec2(12.,3.))*2.-1.),g=tf(q,40.);return vec2(l*.5+r*.35+g*.14,.2+l*.45+(r-.5)*.3+(g-.5)*.25);}`],
    onda: [13, `vec2 S(vec2 q){float a=tf(q,6.),b=1.-abs(tf(q+vec2(.3,.1),9.)*2.-1.),c=tf(q+.6,20.);return vec2(a*.5+b*.3+c*.14,b);}`],
  };
  const tam = (k, N) => /areia|mato|terra|asfalto/.test(k) ? N : Math.min(N, 512);
  let feito = null; Mat.prepara = r => {
    if (feito) return feito; const lite = Mat.leve = matchMedia('(pointer:coarse)').matches, N = lite ? 512 : 1024, sc = new THREE.Scene(), c = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); q.frustumCulled = false; sc.add(q);
    // todos os desenhos vão para a placa juntos; só depois cada textura é pintada
    const mats = {}, jun = new THREE.Scene(), chk = r.debug.checkShaderErrors; r.debug.checkShaderErrors = false; for (const k in R) { const n = tam(k, N), f = R[k][0] * n / 512, m = mats[k] = new THREE.ShaderMaterial({ defines: { RES: n + '.', FOR: f + (f % 1 ? '' : '.') }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: PRE + R[k][1] + POS, depthTest: false, depthWrite: false, blending: THREE.NoBlending }); jun.add(new THREE.Mesh(q.geometry, m)); } PLACA.seco(r, jun, c); r.debug.checkShaderErrors = chk; return feito = { lite, N, sc, c, q, mats };
  };
  Mat.assar = r => {
    if (Mat.pronto) return; Mat.pronto = true; const { lite, N, sc, c, q, mats } = Mat.prepara(r), chk = r.debug.checkShaderErrors; r.debug.checkShaderErrors = false;
    const an = Math.min(r.capabilities.getMaxAnisotropy(), lite ? 2 : 8), old = r.getRenderTarget();
    for (const k in R) {
      const n = tam(k, N), t = new THREE.WebGLRenderTarget(n, n, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false, stencilBuffer: false, anisotropy: an });
      q.material = mats[k];
      r.setRenderTarget(t); r.render(sc, c); q.material.dispose(); Mat.tex[k] = t.texture; Mat.uni['t_' + k] = { value: t.texture };
    } r.setRenderTarget(old); r.debug.checkShaderErrors = chk; q.geometry.dispose();
  };
  Mat.usa = (...L) => { const o = {}; for (const k of L) o['t_' + k] = Mat.uni['t_' + k] || (Mat.uni['t_' + k] = { value: Mat.tex[k] || null }); return o; };
  Mat.decl = (...L) => 'uniform sampler2D ' + L.map(k => 't_' + k).join(',') + ';\n';

  // material novo em cima do M.obj: a luz, a sombra e a névoa continuam sendo as dele.
  // vc (cor), n (normal), vg e vk viram globais que surf() preenche antes da conta de luz.
  Mat.deriva = (o) => {
    const B = M.obj, i = B.vertexShader.lastIndexOf('void main(){'), j = B.fragmentShader.lastIndexOf('void main(){');
    const vs = B.vertexShader.slice(0, i) + (o.vh || '') + 'void main(){' + (o.vm || '') + B.vertexShader.slice(i + 12);
    const fs = B.fragmentShader.slice(0, j) + 'vec3 vcm,nm; float vgm,vkm;\n' + o.fh + '\n#define vc vcm\n#define n nm\n#define vg vgm\n#define vk vkm\nvoid mainObj(){' + (o.liso ? B.fragmentShader.slice(j + 12).replace('gr*.0022', 'gr*0.') : B.fragmentShader.slice(j + 12)) + '\n#undef vc\n#undef n\n#undef vg\n#undef vk\nvoid main(){vcm=vc;nm=n;vgm=vg;vkm=vk;surf();mainObj();' + (o.fim || '') + '}';
    const m = new THREE.ShaderMaterial(Object.assign({ uniforms: Object.assign({}, B.uniforms, o.uni), vertexShader: vs, fragmentShader: fs, side: B.side, extensions: { derivatives: true, shaderTextureLOD: true } }, o.op || {})); m.defaultAttributeValues = {}; return m;
  };
  // junta malhas guardando todos os atributos do cenário
  Mat.une = (...L) => {
    const o = new THREE.BufferGeometry(), n = L.reduce((a, g) => a + g.attributes.position.count, 0);
    for (const [k, s] of [['position', 3], ['normal', 3], ['col', 3], ['wing', 1], ['mt', 1], ['uvf', 2]]) { const f = new Float32Array(n * s); let i = 0; for (const g of L) { const A = g.attributes[k], c = g.attributes.position.count * s; if (A) f.set(A.array.subarray(0, c), i); i += c; } o.setAttribute(k, new THREE.BufferAttribute(f, s)); } return o;
  };
}
