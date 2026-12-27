// Chão e água: materiais por bioma (areia com ondulação, terra rachada, mato, neve, asfalto, calçada, pedra).
// Este arquivo vem antes do shaders.js: só tem o texto GLSL que ele usa. As texturas são feitas em materia.js.
const CHAO = `
uniform sampler2D t_areia,t_terra,t_mato,t_neve,t_asfalto,t_piso,t_pedra;
#ifdef LEVE
vec4 cg(sampler2D t,vec2 u,vec2 dx,vec2 dy){vec4 a=texture2DGradEXT(t,u,dx,dy);return vec4((a.xy-.5)*2.,a.zw);}
#else
vec4 cg(sampler2D t,vec2 u,vec2 dx,vec2 dy){vec4 a=texture2DGradEXT(t,u,dx,dy),b=texture2DGradEXT(t,u*.29+.37,dx*.29,dy*.29);return vec4((a.xy-.5)*1.5+(b.xy-.5)*1.1,a.z*.65+b.z*.35,a.w*.62+b.w*.38);}
#endif
// preenche cor, relevo e brilho do chão; nd = quanto é areia pura (0 a 1)
void chao(vec3 w,vec3 n0,vec3 vb,float dist,out vec3 al,out vec3 N,out float bri,out float nd,out float ao,out float onda){ onda=0.;
  vec2 q=w.xz,dx=dFdx(q),dy=dFdy(q); float m0=noise(q*.021+7.),m1=noise(q*.083+3.),m2=noise(q*.42+11.),m3=noise(q*1.9);
  float eb=(m1*.45+m2*.35+m3*.2)-.5; vec3 W=smoothstep(.3,.7,vb+eb*1.1*smoothstep(0.,.25,vb)*smoothstep(1.,.75,vb));
  float rk=smoothstep(.83,.72,n0.y+eb*.14)*(1.-W.y),mar=(1.-smoothstep(.5,2.4,w.y+eb*1.4)); bri=0.; ao=1.; vec2 g=vec2(0.); al=vec3(0.); float tot=0.;
  float D=1.-max(W.x,max(W.y,W.z)); nd=D;
  if(D>.01){ // deserto: areia, com manchas de terra rachada e um pouco de mato perto da água
    vec4 a=cg(t_areia,q/3.4,dx/3.4,dy/3.4); vec3 c=mix(vec3(.76,.565,.345),vec3(.64,.44,.265),smoothstep(.3,.75,m0*.6+m1*.4))*(.64+.72*a.w); c=mix(c,vec3(.79,.62,.42)*(.7+.6*a.w),smoothstep(.62,.8,m2*.5+m0*.5)*.6); vec2 k=a.xy*mix(.35,1.05,smoothstep(.25,.65,m1))*(1.-mar*.8); float h=a.z;
    float te=smoothstep(.55,.66,m0*.55+m1*.35+m2*.1+a.z*.06)*smoothstep(.93,.985,n0.y)*(1.-mar);
    if(te>.01){vec4 t=cg(t_terra,q/4.6,dx/4.6,dy/4.6); float f=smoothstep(.25,.6,te+(t.z-a.z)*.55*te*(1.-te)*4.); c=mix(c,mix(vec3(.66,.475,.29),vec3(.55,.385,.23),m2)*(.42+1.15*t.w),f); k=mix(k,t.xy*1.15,f); h=mix(h,t.z,f);}
    float gv=smoothstep(.45,.9,mar+eb*.7)*smoothstep(.18,.55,w.y); if(gv>.01){vec4 t=cg(t_mato,q/2.1,dx/2.1,dy/2.1); float f=gv*smoothstep(.2,.55,t.z+eb*.4); c=mix(c,mix(vec3(.27,.27,.13),vec3(.4,.34,.19),m2)*(.72+.5*t.w),f*.85); k=mix(k,t.xy*.45,f);}
#ifndef MINI
    {float px=max(length(dx),length(dy)),li=D*(1.-te)*(1.-gv)*(1.-mar)*smoothstep(.9,.985,n0.y); vec2 wd=vec2(.86,.51);
      float bw=noise(q*vec2(.11,.17)+3.)*9.+m2*2.6, f1=2.35,p1=dot(q,wd)*f1+bw, a1=li*smoothstep(.28,.52,m1*.6+m0*.4)*smoothstep(1.5,.35,px*f1);
      float f2=15.,p2=dot(q,wd)*f2+bw*3.4+m3*1.8, a2=li*smoothstep(.2,.55,m1)*smoothstep(1.7,.4,px*f2);
      float s1=sin(p1-.45*sin(p1)),s2=sin(p2-.4*sin(p2)); k-=wd*(cos(p1)*(1.-.45*cos(p1))*a1*.66+cos(p2)*a2*.36); onda=(s1*a1+s2*a2*.6)*.62; c*=1.+onda*.32; ao-=max(-onda,0.)*.3;}
#endif
    al+=c*D; g+=k*D; ao-=D*(1.-smoothstep(.0,.35,h))*.25;
  }
  if(W.x>.01){ // floresta: capim batido, folha seca e terra
    vec4 a=cg(t_mato,q/1.9,dx/1.9,dy/1.9),t=cg(t_terra,q/3.3,dx/3.3,dy/3.3); float s=smoothstep(.45,.7,m2*.55+m1*.45+(t.z-a.z)*.25),l=smoothstep(.5,.8,noise(q*.31+40.)*.7+m3*.3);
    vec3 c=mix(vec3(.17,.2,.085),vec3(.31,.31,.14),m1*.6+m3*.4)*(.42+1.15*a.w); c=mix(c,mix(vec3(.33,.225,.125),vec3(.42,.27,.13),a.w)*(.45+a.w),l*.75); c=mix(c,vec3(.29,.205,.135)*(.5+t.w),s*.85);
    al+=c*W.x; g+=mix(a.xy*1.1,t.xy*.8,s)*W.x; ao-=W.x*(1.-smoothstep(.05,.45,mix(a.z,t.z,s)))*.35;
  }
  if(W.y>.01){ // cidade: asfalto remendado, faixas gastas, meio-fio e calçada de placas
    vec2 r=abs(fract(q/60.+.5)-.5)*60.; float m=min(r.x,r.y),o=max(r.x,r.y),L=r.x<r.y?q.y:q.x,cr=smoothstep(5.62,5.5,m); vec4 a=cg(t_asfalto,q/2.3,dx/2.3,dy/2.3),p=cg(t_piso,q*.5,dx*.5,dy*.5);
    vec3 as=vec3(.215,.213,.21)*(.35+1.3*a.w)*(.82+.36*m1); as=mix(as,vec3(.12),smoothstep(.55,.6,noise(floor(q/vec2(3.7,5.3))*3.1+.5)*.62+.02*m3)*step(.62,hash(floor(q/vec2(3.7,5.3))))*.4);
    as*=1.-.5*smoothstep(.6,.85,m2*.6+m3*.4)*smoothstep(4.6,3.,abs(m-2.4)+1.6); as*=1.-.16*smoothstep(.5,.1,abs(abs(m-2.6)-.85));
    float de=.42+.58*smoothstep(.25,.55,a.w+m2*.25),fa=step(m,.09)*step(.45,fract(L/5.))*step(9.8,o)*.9; as=mix(as,vec3(.74,.55,.17)*(.7+.5*a.w),fa*de); as=mix(as,vec3(.68)*(.7+.5*a.w),(step(abs(m-4.95),.06)*step(9.8,o)+step(abs(o-7.9),1.25)*step(m,4.7)*step(.5,fract(m*.95+.2)))*de*.85);
    float bu=length(vec2(m-2.5,mod(L,31.)-15.5)); as=mix(as,vec3(.15)*(.8+.5*step(.5,fract((q.x+q.y)*7.))),smoothstep(.45,.42,bu)); as*=1.-.7*smoothstep(.035,.0,abs(bu-.45));
    vec2 pl=q/2.,pf=fract(pl),pe=min(pf,1.-pf); float id=hash(floor(pl)+.5),jo=smoothstep(.006,.016,min(pe.x,pe.y)); vec3 si=mix(vec3(.5,.475,.435),vec3(.4,.375,.345),id*.7+m1*.3)*(.36+1.25*p.w)*mix(.42,1.,jo); si=mix(si,vec3(.2,.2,.12),(1.-jo)*smoothstep(.55,.8,m2+m3*.2)*.8); si*=1.-.35*smoothstep(.62,.8,noise(q*.7+22.))*smoothstep(.3,.7,m3); si*=1.-.45*smoothstep(.55,.0,m-5.8)*smoothstep(.3,.7,m1);
    vec3 me=mix(vec3(.58,.56,.53),vec3(.62,.53,.22),step(.75,hash(floor(q/30.)+3.))*.0)*(.45+p.w); vec3 c=mix(mix(me,si,smoothstep(5.8,5.84,m)),as,cr); c*=1.-.45*smoothstep(.22,.0,abs(m-5.42));
    vec4 t=cg(t_terra,q/4.,dx/4.,dy/4.); float sj=smoothstep(.62,.8,m1*.5+m2*.3+m0*.2+p.z*.08)*.75; c=mix(c,vec3(.42,.345,.26)*(.45+t.w),sj);
    float ax=step(r.x,r.y); vec2 cv=vec2(ax,1.-ax)*sign(fract(q/60.+.5)-.5)*(smoothstep(5.44,5.52,m)-smoothstep(5.56,5.64,m))*-1.2; al+=c*W.y; g+=(mix(p.xy*mix(.6,1.,jo),a.xy,cr)+cv)*W.y; bri+=W.y*cr*.12*(1.-sj); ao-=W.y*(1.-smoothstep(.1,.5,mix(p.z,a.z,cr)))*.2;
  }
  if(W.z>.01){ // neve: ondinha do vento, cavado azulado, terra aparecendo
    vec4 a=cg(t_neve,q/4.2,dx/4.2,dy/4.2); vec3 c=mix(vec3(.78,.84,.93),vec3(.93,.95,.98),smoothstep(.2,.75,a.z+eb*.4))*(.82+.28*a.w); float s=smoothstep(.76,.84,m1*.5+m2*.35+m3*.1+(1.-a.z)*.16); if(s>.01){vec4 t=cg(t_terra,q/3.6,dx/3.6,dy/3.6); c=mix(c,vec3(.46,.37,.27)*(.45+t.w),s*smoothstep(.35,.5,t.z+s*.3)*.75);} al+=c*W.z; g+=a.xy*1.25*W.z; bri+=W.z*.25;
  }
  tot=D+W.x+W.y+W.z; al/=tot; g/=tot;
  if(rk>.01){vec2 u=vec2(w.x+w.z*.6,w.y*1.7)*.21; vec2 ux=vec2(dx.x+dx.y*.6,dFdx(w.y)*1.7)*.21,uy=vec2(dy.x+dy.y*.6,dFdy(w.y)*1.7)*.21; vec4 a=cg(t_pedra,u,ux,uy); float f=smoothstep(.2,mix(.6,1.,smoothstep(80.,300.,dist)),rk+(a.z-.45)*.5*rk*(1.-rk)*4.)*(1.-W.z*.45); al=mix(al,mix(vec3(.56,.42,.31),vec3(.42,.36,.3),max(W.x,W.z))*(.4+1.15*a.w),f); g=mix(g,a.xy*1.7,f); nd*=1.-f;}
  N=normalize(n0+vec3(g.x,0.,g.y)*(.35+.65*exp(-dist/60.)));
}`;

// Água: três camadas de onda, fundo que some com a profundidade, espuma que chega na margem, céu, nuvem e sol refletidos.
const AGUA_V = `
attribute float dep; varying vec3 wp; varying float d;
void main(){vec4 p=modelMatrix*vec4(position,1.); float k=smoothstep(.15,1.6,dep)*.055; p.y+=k*(sin(p.x*.55+uT*1.3)+sin(p.z*.43-uT*1.05+p.x*.21)+.6*sin((p.x+p.z)*1.1+uT*1.9)); d=dep; wp=p.xyz; gl_Position=projectionMatrix*viewMatrix*p;}`;
const AGUA = SHAD_AGUA => SHAD_AGUA + `
uniform sampler2D t_onda; varying vec3 wp; varying float d;
void main(){
  if(d<-.05)discard;
  vec3 V=wp-cameraPosition; float dist=length(V); V/=dist; vec2 p=wp.xz; float k=exp(-dist/95.);
  vec4 a=texture2D(t_onda,p*.052+uT*vec2(.011,.007)),b=texture2D(t_onda,p.yx*.121+uT*vec2(-.017,.012)),e=texture2D(t_onda,p*.37+uT*vec2(.031,-.026)); float raso=smoothstep(.0,.7,d);
  vec2 g=((a.xy-.5)*.85+(b.xy-.5)*.6*(.3+.7*k)+(e.xy-.5)*.42*k)*(.3+.7*raso)*(1.+uWet*.6);
  vec3 N=normalize(vec3(g.x,1.,g.y)); vec3 R=reflect(V,normalize(mix(vec3(0.,1.,0.),N,.25+.75*k))); R.y=abs(R.y)+.01; R=normalize(R);
  float sd=mix(.45,1.,shad(wp))*cloudS(wp),fr=.025+.93*pow(1.-max(dot(-V,normalize(mix(vec3(0.,1.,0.),N,.55))),0.),4.6); fr=min(fr,.86);
  float dp=d+(a.z-.45)*.35; vec3 lz=mix(cHor,vec3(1.),.35)*mix(.62,1.,sd);
  vec3 ra=cShal*mix(vec3(.5,.62,.56),vec3(1.),uNight*.5),fu=cDeep*mix(vec3(.36,.62,.62),vec3(1.),uNight*.6); vec3 c=mix(ra,fu,1.-exp(-max(dp,0.)*.95))*lz;
  c+=ra*pow(max(b.z*.55+e.z*.45,0.),2.)*.28*exp(-d*.8)*sd; c+=ra*max(dot(N.xz,-uSun.xz),0.)*.5*k*sd;
  float ca=pow(1.-abs(a.w-b.w),18.)*exp(-d*1.3)*smoothstep(.02,.25,d); c+=mix(cSun,vec3(1.),.5)*ca*.2*sd*(1.-uNight*.8)*k;
  vec3 s=skyBase(R); vec2 nq=R.xz/(R.y+.16); s=mix(s,mix(cHor,vec3(1.),.6),smoothstep(.5,.78,noise(nq*1.1+uT*.014)*.65+noise(nq*2.7+uT*.02)*.35)*.45*(1.-uNight*.7)); s=mix(s,cShade*cHor*.5,smoothstep(.1,.02,R.y)*.35);
  c=mix(c,s,fr);
  vec3 H=normalize(uSun-V); c+=mix(cSun,vec3(1.),.35)*(pow(max(dot(N,H),0.),420.)*2.6+pow(max(dot(R,uSun),0.),60.)*.22)*sd*(1.-uNight*.55);
  // espuma: uma franja na beira e duas ondas que chegam e se desfazem
  float ru=e.z*.5+b.z*.5,oc=uT*.42+noise(p*.09)*5.,f=smoothstep(.13,.0,abs(d-.05-.045*sin(oc*2.))+(.62-ru)*.12)*.9;
  for(int i=0;i<2;i++){float q=fract(oc*.32+float(i)*.5),l=mix(.62,.03,q); f=max(f,smoothstep(.085,.0,abs(d-l))*smoothstep(.36,.62,ru+.12*q)*smoothstep(0.,.25,q)*smoothstep(1.,.75,q));}
  float al=1.-exp(-max(d,0.)*2.1); al=max(al*.96,fr*smoothstep(0.,.12,d)); c=mix(c,mix(cHor,vec3(1.),.7)*mix(.55,.97,sd)*mix(1.,.6,uNight),f*.82); al=max(al,f*.85*smoothstep(-.05,.02,d));
  c=sqrt(c*c+vec3(.05,.12,.12)*perto(wp,N)); gl_FragColor=vec4(fogged(c,wp),al);
}`;