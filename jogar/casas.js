// Casas, prédios e objetos com matéria de verdade: reboco descascado, tijolo, telha, madeira, ferrugem, vidro que reflete o céu, fiação.
// A planta, as paredes e os vãos são os de sempre: aqui só entra material por cima da malha pronta e peças penduradas por fora.
// Classes (atributo mt): 0 como era, 1 reboco de casa, 2 concreto, 3 madeira deitada, 4 madeira em pé, 5 ferro pintado, 6 vidro, 7 telha, 8 pedra, 9 pano, 10 parede de prédio, 11 porta de aço, 12 tijolo, 13 piso de ladrilho, 14 folha viva, 15 pedra com musgo, 16 letreiro (liso), 17 pedra com neve.
const Casa = {};
{
  const VH = 'attribute float mt; varying float vmt; varying vec3 ln; varying vec4 vi;\n', VM = `vmt=mt;ln=normal;vi=vec4(1.,0.,.5,0.);
#ifdef USE_INSTANCING
{vec3 e=instanceMatrix[0].xyz;float l=max(length(e),.001);vi=vec4(e.x/l,-e.z/l,fract(instanceMatrix[3].x*.1373+instanceMatrix[3].z*.3117),l);}
#endif
`;
  const FH = Mat.decl('reboco', 'tijolo', 'madeira', 'piso', 'pedra') + `varying float vmt; varying vec3 ln; varying vec4 vi;
vec3 tw(vec3 v){return vec3(v.x*vi.x+v.z*vi.y,v.y,-v.x*vi.y+v.z*vi.x);}
vec3 paleta(float h){return h<.17?vec3(.86,.72,.47):h<.34?vec3(.55,.68,.72):h<.5?vec3(.80,.52,.41):h<.66?vec3(.86,.83,.76):h<.83?vec3(.60,.70,.56):vec3(.80,.60,.36);}
void surf(){
  if(vc.r>1.2||vmt<.5||(vmt>15.5&&vmt<16.5))return; vec3 a=abs(ln),T,B; vec2 q; if(a.y>a.x&&a.y>a.z){q=lp.xz;T=vec3(1.,0.,0.);B=vec3(0.,0.,1.);}else if(a.x>a.z){q=lp.zy;T=vec3(0.,0.,1.);B=vec3(0.,1.,0.);}else{q=lp.xy;T=vec3(1.,0.,0.);B=vec3(0.,1.,0.);}
  vec2 dx=dFdx(q),dy=dFdy(q),g=vec2(0.); vec3 c=vcm; float lado=1.-a.y,h=vi.z*61.; vec4 t; float dst=length(wp-cameraPosition);
#define TX(s,k) texture2DGradEXT(s,q*k,dx*k,dy*k)
  if(vmt<1.5){ // reboco de casa
    float fora=step(3.12,abs(lp.x))+step(2.62,abs(lp.z)); fora=min(fora,1.); vec3 p=paleta(vi.z)*clamp(.62+.62*dot(vcm,vec3(.3,.5,.2)),.8,1.12); c=mix(vcm,p,.9); if(fora<.5)c=mix(c,vec3(.86,.82,.74),.45); t=TX(t_reboco,.5); g=(t.xy-.5)*1.1;
    if(fora>.5&&lp.y<.92&&lp.y>0.&&lado>.5)c=mix(c*vec3(.62,.6,.6),vec3(.42,.2,.13),step(.5,fract(h*3.7))*.8); // barrado
    c*=mix(1.05,1.3,1.-fora)*(.72+.6*t.a); float n1=noise(q*1.15+h),n2=noise(q*3.7+h*2.),n3=noise(q*11.+h);
    float ca=min(3.2-abs(lp.x),2.7-abs(lp.z)),des=n1*.62+n2*.24+n3*.12+t.b*.12+.2*smoothstep(1.1,.1,lp.y)*fora+.12*smoothstep(.3,.0,abs(a.x>a.z?2.7-abs(lp.z):3.2-abs(lp.x)))*fora-.1*(1.-fora),m=smoothstep(.72,.745,des)*lado;
    if(m>0.){vec4 b=TX(t_tijolo,1.); vec3 bc=mix(vec3(.55,.27,.16),vec3(.68,.38,.24),b.a)*(.45+b.a*.95); bc=mix(bc,vec3(.52,.47,.41),step(b.b,.3)*.75); float ch=smoothstep(.775,.79,des); c=mix(c,mix(vec3(.55,.49,.42)*(.55+.7*t.a),bc,ch),m); g=mix(g,mix((t.xy-.5)*2.,(b.xy-.5)*1.7,ch),m);} c*=1.-.45*smoothstep(.7,.722,des)*(1.-smoothstep(.728,.76,des))*lado;
    if(fora>.5&&lado>.5){float e=pow(noise(vec2(q.x*7.+h,q.y*.22)),1.6)*smoothstep(.8,3.2,q.y); float js=smoothstep(.82,.6,abs(q.x))*smoothstep(1.12,1.05,q.y)*smoothstep(-.1,1.1,q.y)*smoothstep(.35,.8,noise(vec2(q.x*13.+h,q.y*.4))); if(lp.z>2.62&&a.z>.5)js=0.; c*=1.-.42*max(e*.85,js); c=mix(c,vec3(.5,.36,.235)*(.6+.6*t.a),smoothstep(.62,-.05,q.y-n2*.45)*.72); c*=mix(1.,.62,smoothstep(2.75,3.2,q.y));}
    if(lp.y<-.02&&lado>.5&&fora>.5){vec4 b=TX(t_pedra,.5); c=vec3(.5,.42,.34)*(.4+1.1*b.a); g=(b.xy-.5)*1.6;}
    if(fora<.5){vec3 d=vec3(3.-abs(lp.x),min(lp.y-.1,3.2-lp.y),2.5-abs(lp.z)); vec3 k=mix(vec3(1.),mix(vec3(.68),vec3(1.),smoothstep(vec3(0.),vec3(.5),d)),1.-a); c*=k.x*k.y*k.z;}
  }else if(vmt<2.5){t=TX(t_piso,.45); g=(t.xy-.5)*1.3; c*=.4+1.2*t.a; float e=pow(noise(vec2(q.x*5.+h,q.y*.3)),2.)*lado; c*=1.-.5*e; c=mix(c,vec3(.22,.24,.13),smoothstep(.62,.85,noise(q*1.7+h))*.3*(1.-uNight*.3));
  }else if(vmt<4.5){ if(vmt>3.5){q=q.yx;dx=dx.yx;dy=dy.yx;} q.y+=floor(dot(lp,B+T.yzx)*2.3)*.37; t=TX(t_madeira,.9); g=(t.xy-.5)*1.5; if(vmt>3.5)g=g.yx; c*=.3+1.35*t.a; c=mix(c,vec3(dot(c,vec3(.35)))*1.15,smoothstep(.4,.8,noise(q*.8+h))*.35);
  }else if(vmt<5.5){t=TX(t_piso,.8); float r=noise(q*2.1+h)*.6+noise(q*8.+h)*.28+t.a*.18; float m=smoothstep(.72,.8,r)*smoothstep(1.1,.6,max(c.r,max(c.g,c.b))-.1); c*=.8+.42*t.a; c=mix(c,mix(vec3(.23,.11,.06),vec3(.48,.24,.11),t.a),m*.85); g=(t.xy-.5)*(.35+m*1.6); vgm=max(vgm,m*.8);
  }else if(vmt<6.5){vec2 k=floor(q/vec2(1.4,1.65)+vec2(.5,.0)); float r=hash(k+floor(h)); c=mix(vec3(.05,.075,.09),vec3(.12,.15,.16),r)*(1.+.5*noise(q*.7)); c=mix(c,vec3(.36,.32,.26)*(.75+.25*sin(q.x*38.)),step(.72,r)*step(fract(r*17.),fract(q.y/1.65))*.7); vkm=1.;
  }else if(vmt<7.5){t=TX(t_reboco,1.3); c*=(.45+.95*t.a)*(.8+.4*noise(floor(lp.xz*5.)*.71+h)); c=mix(c,vec3(.2,.21,.14),smoothstep(.55,.8,noise(lp.xz*1.6+h))*.5); g=(t.xy-.5)*1.6;
  }else if(vmt<8.5||vmt>14.5){t=TX(t_pedra,.42); vec4 b=TX(t_pedra,1.7); g=(t.xy-.5)*1.5+(b.xy-.5)*.9; c*=(.3+1.1*t.a)*(.6+.8*b.a); if(vmt>14.5){float m=smoothstep(.1,.55,ln.y+(noise(lp.xz*3.+h)-.5)*.9+(t.a-.5)*.5); c=mix(c,vmt>16.5?vec3(.86,.9,.97):mix(vec3(.2,.25,.09),vec3(.32,.36,.15),b.a),m*.85); g*=1.-m*.4;}
  }else if(vmt<9.5){float w=sin(q.x*210.)*sin(q.y*210.)*exp(-dst*.7); c*=.86+.16*noise(q*7.+h)+.1*w; c*=1.-.14*step(.72,fract(q.y*3.1+.2))*step(.5,fract(h)); g=vec2(noise(q*5.)-.5,noise(q*5.+9.)-.5)*.35; vgm=1.;
  }else if(vmt<10.5){ // parede de prédio
    t=TX(t_reboco,.3); g=(t.xy-.5)*1.; vec3 p=mix(c,paleta(fract(vi.z*7.3))*.82,.42); c=p*(.68+.85*t.a); float n1=noise(q*.31+h),n2=noise(q*1.7+h); c*=1.-.5*pow(noise(vec2(q.x*2.6+h,q.y*.07)),2.)*(.5+.6*n1); c*=1.-.35*smoothstep(3.6,.4,lp.y)*n2-.25*smoothstep(.6,.8,n1);
    float des=n1*.5+noise(q*.9+h*3.)*.32+n2*.2,m=smoothstep(.7,.71,des)*lado; if(m>0.){vec4 b=TX(t_tijolo,1.); c=mix(c,mix(vec3(.5,.25,.15),vec3(.62,.35,.22),b.a)*(.45+b.a*.9),m); g=mix(g,(b.xy-.5)*1.6,m);} c*=1.-.4*smoothstep(.68,.7,des)*(1.-smoothstep(.7,.72,des))*lado; c*=1.-.35*smoothstep(.045,.0,abs(fract((lp.y-3.35)/3.3)-.5)*3.3)*lado;
  }else if(vmt<11.5){float s=q.y*57.; g=vec2(0.,cos(s)*.55*exp(-dst*.03)); t=TX(t_piso,.6); c*=(.65+.5*t.a)*(.86+.14*sin(s)); c=mix(c,vec3(.3,.16,.09),smoothstep(.6,.75,noise(q*1.8+h)+.25*smoothstep(.8,.3,lp.y))*.65); float gf=smoothstep(.06,.03,abs(noise(q*1.4+h)-.5))*step(.45,fract(h*1.9)); c=mix(c,mix(vec3(.12,.12,.14),vec3(.6,.15,.12),step(.5,fract(h*2.7))),gf*.7);
  }else if(vmt<12.5){t=TX(t_tijolo,1.); c=mix(vec3(.55,.27,.16),vec3(.68,.38,.24),t.a)*(.45+t.a*.95); g=(t.xy-.5)*1.7;
  }else if(vmt<13.5){vec2 k=q/.42,f=fract(k),e=min(f,1.-f); float id=hash(floor(k)+3.),j=smoothstep(.012,.03,min(e.x,e.y)); t=TX(t_piso,.7); c=mix(vec3(.5,.24,.16),vec3(.62,.36,.24),id)*(.6+.7*t.a); c=mix(c,mix(c,vec3(.72,.64,.5),.8),step(.5,fract((floor(k.x)+floor(k.y))*.5))*.85); c=mix(vec3(.3,.26,.22),c,j); g=(t.xy-.5)*.5; vec3 d=vec3(3.-abs(lp.x),1.,2.5-abs(lp.z)); vec2 o=mix(vec2(.55),vec2(1.),smoothstep(vec2(0.),vec2(.6),d.xz)); c*=o.x*o.y; c+=.0;
  }else{c*=.75+.5*noise(lp.xz*31.+lp.y*23.); vgm=1.;}
  vcm=c; vec3 l=ln+(T*g.x+B*g.y)*(.3+.7*exp(-dst/50.)); nm=normalize(tw(l))*1.;
#undef TX
}`;
  const FIM = `if(vmt>5.5&&vmt<6.5&&vc.r<1.2){vec3 V=normalize(wp-cameraPosition),N=normalize(n); if(dot(N,V)>0.)N=-N; N=normalize(N+vec3(noise(wp.xy*.8+wp.z)-.5,noise(wp.zy*.8+3.)-.5,noise(wp.xz*.8+7.)-.5)*.05); vec3 R=reflect(V,N); float el=R.y; R.y=max(abs(R.y),.02); R=normalize(R); vec3 s=skyBase(R); float cl=smoothstep(.45,.75,noise(R.xz/(R.y+.2)*1.3+uT*.01)*.65+noise(R.xz/(R.y+.2)*3.1)*.35); s=mix(s,mix(cHor,vec3(1.),.5),cl*.45*(1.-uNight*.7)); float sk=.05+.16*hash(vec2(floor(atan(R.x,R.z)*9.),2.)); s=mix(s,cShade*cHor*.55,step(el,sk)); float f=.16+.74*pow(1.-max(dot(N,-V),0.),2.5); s+=cSun*pow(max(dot(R,uSun),0.),260.)*3.*(1.-uNight*.6); gl_FragColor.rgb=mix(gl_FragColor.rgb,fogged(s,wp),f);}`;
  const cria = () => { if (!M.obra) M.obra = Mat.deriva({ vh: VH, vm: VM, fh: FH, fim: FIM, uni: Mat.usa('reboco', 'tijolo', 'madeira', 'piso', 'pedra') }); return M.obra; };

  // ---------- de que é feita cada cor ----------
  const LST = { 16: '#fff8e6 #fff3dc #f0ead9 #e8c24a #d8402c #f0e6d2 #1f3f5f', 2: '#8d8478 #8d8a84 #8f8a80 #77756f #a89f8d #c2bcae #aeb4b4 #8f9a9e #6f7a80 #6b6963 #7d786c #8f8a7c #a8a294 #6e6358 #575d63 #4b4644 #5f3a30 #8a6f52 #b7a98d #a5967a #d3c8ae #cfc4aa #6f6a62 #9a958a #c4beb0', 5: '#30363d #3b4147 #33383d #20262e #20262b #8b9298 #c9ced6 #59616a #39424d #14181d #4a5058 #2c3036 #1f2226 #6b7f8c #6d5344 #5d4a40 #7b4a30 #1d2125 #4a4f55 #d8281a #7a1a12 #3f6d92', 6: '#33424d #0b0d10 #a9cbd6 #b4d4de #9fc4d0 #22313a #8fc0d0 #3d5666 #14181c #1d2a33', 8: '#7d7468 #6f675d #8a8073 #65604f #a08c70 #94806a #ac9778 #6b645c #5c564f #77706a #8a857c #7b766c #b0563c #96452f #c26a4a', 9: '#8f2f26 #c98f4a #b9b2a4 #46607a #d8d2c4 #cfc7b6 #9a3b2c #eee6d6 #a8783f #d9b26a #4b2a63 #35507a #a8956d #b3a079 #5a6440 #4b5436', 10: '#a08d77 #8a8f92 #7c6a62 #9a5a44 #c9b48c #6d7f92 #dfe3e2 #d8d2c2 #f0ece0 #e4ddca #e9e2d0 #c0392b #7c8068 #efe7d6 #d9d2bd #e9e6dc #8d8268 #f0dcae #ece6d8 #c9c4b8' };
  const K = []; for (const c in LST) for (const h of LST[c].split(' ')) K.push([C3(h), +c]); const memo = new Map();
  const classe = (r, g, b, X) => {
    if (r > 1.2 || g > 1.2 || b > 1.2) return 0; const k = X ? '' : (r * 255 | 0) + ',' + (g * 255 | 0) + ',' + (b * 255 | 0); if (k && memo.has(k)) return memo.get(k); let best = 0, m = 0.012; for (const [c, n] of X ? X.concat(K) : K) { const d = Math.abs(c.x - r) + Math.abs(c.y - g) + Math.abs(c.z - b); if (d < m) { m = d; best = n; } }
    if (!best) { const M = Math.max(r, g, b), n = Math.min(r, g, b), s = M ? (M - n) / M : 0, hu = M === n ? 0 : M === r ? 60 * ((g - b) / (M - n)) : M === g ? 120 + 60 * (b - r) / (M - n) : 240 + 60 * (r - g) / (M - n); best = hu > 8 && hu < 48 && s > 0.24 && M < 0.72 ? 3 : s < 0.13 ? (M < 0.25 ? 5 : 2) : hu > 70 && hu < 160 && M < 0.62 ? 5 : 5; } if (k) memo.set(k, best); return best;
  };
  // tab: cores da própria malha com a classe certa. Tábua: o veio segue o lado maior de cada face.
  Casa.veste = (g, tab, fora) => {
    const P = g.attributes.position, C = g.attributes.col, N = g.attributes.normal, n = P.count, T = new Float32Array(n), X = tab && []; if (tab) for (const h in tab) { const c = C3(h), a = V3(Math.min(c.x * 1.18, 1.1), Math.min(c.y * 1.15, 1.08), Math.min(c.z * 1.1, 1.05)), f = v => V3(Math.min(v.x * 1.12 + 0.05, 1.15), Math.min(v.y * 1.12 + 0.045, 1.12), Math.min(v.z * 1.12 + 0.04, 1.08)); for (const v of [c, a, f(c), f(a)]) X.push([v, tab[h]]); }
    for (let i = 0; i < n; i += 3) { let c = classe(C.getX(i), C.getY(i), C.getZ(i), X); if (fora) c = fora(i, c, P, N); T[i] = T[i + 1] = T[i + 2] = c; }
    for (let i = 0; i + 5 < n; i += 3) if (T[i] === 3) { const x = Math.abs(N.getX(i)), y = Math.abs(N.getY(i)), z = Math.abs(N.getZ(i)), j6 = T[i + 3] === 3 && Math.abs(N.getX(i + 3) - N.getX(i)) + Math.abs(N.getZ(i + 3) - N.getZ(i)) < 0.9 ? 6 : 3, ex = f => { let a = 1e9, b = -1e9; for (let j = 0; j < j6; j++) { const v = f(i + j); a = Math.min(a, v); b = Math.max(b, v); } return b - a; }, X = q => P.getX(q), Y = q => P.getY(q), Zz = q => P.getZ(q), [u, v] = y > x && y > z ? [ex(X), ex(Zz)] : x > z ? [ex(Zz), ex(Y)] : [ex(X), ex(Y)]; if (v > u) for (let j = 0; j < j6; j++) T[i + j] = 4; if (j6 === 6) i += 3; }
    g.setAttribute('mt', new THREE.BufferAttribute(T, 1)); return g;
  };
  // peças: lista de [part, classe]
  const monta = Casa.monta = L => { const g = merge(L.map(q => q[0])), n = g.attributes.position.count, T = new Float32Array(n); let k = 0; for (const [p, c] of L) { const m = p.g.attributes.position.count; T.fill(c, k, k + m); k += m; } g.setAttribute('mt', new THREE.BufferAttribute(T, 1)); return g; };

  // ---------- casa de laje: beiral de telha, calha, venezianas, móveis ----------
  const W = HW, D = HD;
  const beiral = perto => {
    const L = [], TL = ['#a4553a', '#b0613f', '#96492f', '#b86d4a'], ang = 0.42, S = (x, z, r, len) => { // aba: desce de y 3.38 na parede até a ponta
      const c = Math.cos(r), s = Math.sin(r), q = (u, y, v) => [x + u * c + v * s, y, z - u * s + v * c];
      const at = (g, u, y, v, col, cl, rx = 0) => { if (rx) g.rotateX(rx); g.rotateY(r); L.push([part(g, col, { p: q(u, y, v) }), cl]); };
      at(Box(len, 0.035, 0.92), 0, 3.2, 0.42, '#6d4c33', 3, ang); for (let i = 0; i < 7; i++) at(Box(0.07, 0.09, 0.86), -len / 2 + 0.25 + i * (len - 0.5) / 6, 3.14, 0.4, '#5d3f29', 4, ang); at(Box(len, 0.12, 0.03), 0, 3.02, 0.84, '#6d4c33', 3);
      if (!perto) { at(Box(len, 0.06, 0.96), 0, 3.25, 0.44, TL[0], 7, ang); return; }
      const n = Math.round(len / 0.21); for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) at(new THREE.CylinderGeometry(0.098, 0.112, 0.52, 6, 1, true, -1.62, 3.24).rotateX(1.5708), -len / 2 + (i + 0.5) * len / n, 3.375 - j * 0.205, 0.2 + j * 0.46, TL[(i * 7 + j * 3 + (i * i % 5)) % 4], 7, ang);
      at(new THREE.CylinderGeometry(0.07, 0.07, len, 7, 1, true, 1.57, 3.1416).rotateZ(1.5708), 0, 2.99, 0.93, '#8b9298', 5);
    }; S(0, D + 0.12, 0, W * 2 + 1.7); S(0, -D - 0.12, Math.PI, W * 2 + 1.7); S(W + 0.12, 0, Math.PI / 2, D * 2 + 1.7); S(-W - 0.12, 0, -Math.PI / 2, D * 2 + 1.7);
    if (perto) for (const [x, z] of [[W + 0.14, -D - 0.14], [-W - 0.14, -D - 0.14]]) L.push([part(Cyl(0.045, 0.045, 3.7, 8), '#8b9298', { p: [x, 1.15, z] }), 5], [part(Cyl(0.045, 0.045, 1.05, 8), '#8b9298', { p: [x + Math.sign(x) * 0.33, 2.98, z - 0.36], r: [0.75, 0, Math.sign(x) * -0.95] }), 5]); return L;
  };
  const veneziana = (d, perto) => { // folhas abertas, encostadas na parede de fora
    const L = []; for (const [ax, s] of [[0, -1], [1, 1], [1, -1]]) for (const q of [1, -1]) { const a = q * 1.0, o = 0.145, P = (u, y, v) => ax ? [s * (W + v), y, u] : [u, y, s * (D + v)], bx = (w, h, t) => ax ? Box(t, h, w) : Box(w, h, t); L.push([part(bx(0.58, 1.12, 0.025), d, { p: P(a, 1.65, o) }), 3]); if (!perto) continue; for (const e of [-0.27, 0.27]) L.push([part(bx(0.06, 1.12, 0.05), d, { p: P(a + e, 1.65, o + 0.015) }), 4]); for (const y of [1.12, 1.65, 2.18]) L.push([part(bx(0.58, 0.06, 0.05), d, { p: P(a, y, o + 0.015) }), 3]); for (let i = 0; i < 14; i++) { const y = 1.19 + i * 0.07; if (Math.abs(y - 1.65) < 0.04) continue; const g = bx(0.5, 0.055, 0.012); ax ? g.rotateZ(s * 0.6) : g.rotateX(-s * 0.6); L.push([part(g, d, { p: P(a, y, o + 0.025) }), 3]); } } return L;
  };
  const recheio = d => {
    const L = [], a = (g, c, p, k, r, s) => L.push([part(g, c, { p, r: r || [0, 0, 0], s: s || 1 }), k]), F = '#5d3e25';
    // laje: ferros de espera, tijolos, parabólica, tubo da caixa d'água
    for (const x of [1, -1]) for (const z of [1, -1]) { a(Box(0.3, 0.42, 0.3), '#8d8478', [x * 3.05, 3.68, z * 2.55], 2); for (const i of [-0.09, 0.09]) for (const j of [-0.09, 0.09]) a(Cyl(0.011, 0.011, 0.75, 5), '#6d4630', [x * 3.05 + i, 4.15, z * 2.55 + j], 5, [i * 0.7, 0, j * 0.9]); }
    for (let i = 0; i < 11; i++) a(Box(0.29, 0.14, 0.19), '#b0613f', [-1.1 + i % 4 * 0.31 + (i >> 2) * 0.1, 3.56 + (i >> 2) * 0.145, 1.9], 12, [0, i % 3 * 0.05, 0]); a(new THREE.SphereGeometry(0.62, 18, 7, 0, 6.2832, 0, 0.85), '#b9bec2', [-2, 4.05, -1.2], 5, [2.1, 0.6, 0]); a(Cyl(0.03, 0.03, 0.8, 6), '#59616a', [-2, 3.8, -1.3], 5); a(Cyl(0.03, 0.03, 0.9, 6), '#8fb0c4', [1.8, 3.6, -2.05], 5, [0.5, 0, 0]); a(Cyl(0.6, 0.6, 0.06, 16), '#2f5f86', [1.8, 4.37, -1.3], 5); for (let i = 0; i < 3; i++) a(new THREE.TorusGeometry(0.575 + i * 0.008, 0.014, 5, 22), '#37658a', [1.8, 3.62 + i * 0.27, -1.3], 5, [1.5708, 0, 0]);
    // frente: medidor de luz, eletroduto, lâmpada e número
    a(Box(0.34, 0.46, 0.14), '#a3a89f', [2.45, 1.5, D + 0.16], 5); a(Box(0.2, 0.16, 0.02), '#22313a', [2.45, 1.58, D + 0.24], 6); a(Cyl(0.022, 0.022, 1.45, 6), '#59616a', [2.45, 2.45, D + 0.13], 5); a(Cyl(0.05, 0.07, 0.09, 9), '#33383d', [1.2, 2.62, D + 0.16], 5); L.push([glowPart(Sph(0.055, 8, 6), GLOW(2.1, 1.6, 0.8), { p: [1.2, 2.54, D + 0.17] }), 0]); a(Box(0.24, 0.16, 0.02), '#2a4f8a', [1.35, 2, D + 0.11], 5);
    // batente mais grosso e soleira
    a(Box(1.95, 0.07, 0.34), '#a89f8d', [0, 0.06, D + 0.02], 2); for (const [x, s] of [[0, -1], [1, 1], [1, -1]]) a(x ? Box(0.34, 0.06, 1.55) : Box(1.55, 0.06, 0.34), '#a89f8d', x ? [s * (W + 0.03), 1.06, 0] : [0, 1.06, s * (D + 0.03)], 2);
    // cortinas
    for (const [x, s, c] of [[0, -1, '#b98a4a'], [1, 1, '#8c5a52'], [1, -1, '#8c5a52']]) { a(x ? Cyl(0.012, 0.012, 1.9, 6).rotateX(1.5708) : Cyl(0.012, 0.012, 1.9, 6).rotateZ(1.5708), '#8b9298', x ? [s * (W - 0.17), 2.38, 0] : [0, 2.38, s * (D - 0.17)], 5); for (const q of [1, -1]) for (let i = 0; i < 5; i++) { const u = q * (0.52 + i * 0.085), v = 0.17 + (i % 2) * 0.035; a(x ? Box(0.03, 1.45, 0.088) : Box(0.088, 1.45, 0.03), c, x ? [s * (W - v), 1.66, u] : [u, 1.66, s * (D - v)], 9, x ? [0, (i % 2 ? 0.5 : -0.5), 0] : [0, (i % 2 ? 0.5 : -0.5), 0]); } }
    // cama com travesseiro e manta caída, geladeira, prateleira, cadeira, quadro, relógio, abajur de teto
    a(Sph(0.24, 12, 8), '#e4ddcb', [2.35, 0.78, 0.17], 9, [0, 0, 0], [1.5, 0.42, 0.8]); a(Box(1.16, 0.3, 1.1), '#7a4038', [2.33, 0.5, 1.33], 9); a(Box(1.12, 0.05, 0.22), '#d8d2c4', [2.33, 0.655, 0.72], 9); a(Box(0.08, 0.75, 1.1), F, [2.95, 0.6, 0.0], 3, [0, 1.5708, 0]);
    a(Box(0.64, 1.62, 0.6), '#d6d9d4', [-2.68, 0.92, 0.42], 5); a(Box(0.02, 0.02, 0.58), '#6f7a80', [-2.355, 1.22, 0.42], 5); for (const y of [1.0, 1.42]) a(Box(0.04, 0.26, 0.03), '#8b9298', [-2.34, y, 0.2], 5); for (let i = 0; i < 4; i++) a(Box(0.01, 0.07, 0.07), ['#d8503a', '#e8b13a', '#4f9a56', '#3f7fae'][i], [-2.352, 1.5 + (i % 2) * 0.09, 0.45 + i * 0.06], 0);
    for (const y of [0.55, 1.95]) a(Box(0.02, 0.06, 0.16), '#d9a441', [-2.565, y + 0.2, 1.5], 5); a(Box(0.02, 1.7, 0.02), '#3f2a1a', [-2.57, 1.05, 1.5], 0);
    a(Box(0.24, 0.04, 1), F, [2.87, 2.35, -1.65], 3); for (let i = 0; i < 10; i++) a(Box(0.16, 0.2 + i * 7 % 4 * 0.025, 0.045), ['#7a3b30', '#3f5f7a', '#a8854a', '#4f6b45'][i % 4], [2.88, 2.48, -2.05 + i * 0.055], 9); a(Cyl(0.07, 0.05, 0.13, 9), '#a8653f', [2.87, 2.44, -1.3], 8);
    for (const x of [-0.17, 0.17]) for (const z of [-0.17, 0.17]) a(Box(0.04, z < 0 ? 0.45 : 0.95, 0.04), F, [1.45 + x, z < 0 ? 0.33 : 0.58, -1.25 + z], 4, [0, 0.0, 0]); a(Box(0.42, 0.04, 0.42), '#7a5230', [1.45, 0.56, -1.25], 3); for (let i = 0; i < 3; i++) a(Box(0.36, 0.07, 0.025), '#7a5230', [1.45, 0.72 + i * 0.13, -1.07], 3);
    a(Cyl(0.11, 0.09, 0.03, 14), '#e4ddcb', [1.05, 0.9, -1.85], 2); a(Cyl(0.04, 0.035, 0.09, 10), '#c8d0cc', [2.15, 0.93, -1.8], 5); a(Box(0.62, 0.46, 0.03), '#4a3222', [-1.3, 1.85, -D + 0.12], 3); a(Box(0.52, 0.36, 0.035), '#5f8a7a', [-1.3, 1.85, -D + 0.125], 9); a(Box(0.52, 0.13, 0.037), '#c99a55', [-1.3, 1.74, -D + 0.126], 9); a(Sph(0.045, 10, 8), '#e8c24a', [-1.16, 1.95, -D + 0.14], 0, [0, 0, 0], [1, 1, 0.2]);
    a(Cyl(0.17, 0.17, 0.03, 20).rotateX(1.5708), '#e9e2d0', [1.9, 2.55, -D + 0.12], 0); a(new THREE.TorusGeometry(0.17, 0.018, 6, 22), '#33383d', [1.9, 2.55, -D + 0.13], 5); a(Box(0.012, 0.12, 0.01), '#20262e', [1.9, 2.6, -D + 0.142], 0); a(Box(0.08, 0.012, 0.01), '#20262e', [1.94, 2.55, -D + 0.142], 0); a(new THREE.CylinderGeometry(0.05, 0.24, 0.16, 16, 1, true), '#3f6b56', [0, 2.72, 0], 5);
    return L;
  };
  // ---------- prédios: condensadores, canos, toldos, topo ----------
  const predio = (H, seed) => {
    const L = [], R = mulberry(seed * 13 + 1), TO = ['#8a3a2e', '#3f6b56', '#b08a3f', '#3f5f7a']; const lado = s => (g, c, p, k, r = [0, 0, 0]) => { const a = s * 1.5708, m = new THREE.Object3D(); g.rotateX(r[0]); g.rotateY(r[1] + a); L.push([part(g, c, { p: [Math.cos(a) * p[0] + Math.sin(a) * p[2], p[1], -Math.sin(a) * p[0] + Math.cos(a) * p[2]] }), k]); };
    for (let s = 0; s < 4; s++) { const a = lado(s);
      for (let y = 5; y < H - 2; y += 3.3) for (let i = 0; i < 5; i++) { const u = -5.6 + i * 2.8, r = R(); if (r < 0.2) { a(Box(0.85, 0.55, 0.42), '#c9cbc4', [u + 0.15, y - 1.42, 7.82], 5); a(Cyl(0.2, 0.2, 0.03, 12).rotateX(1.5708), '#33383d', [u + 0.02, y - 1.42, 8.04], 5); a(Box(0.03, 1.1, 0.03), '#59616a', [u + 0.5, y - 2, 7.56], 5); } else if (r < 0.27) { a(Box(1.7, 0.03, 0.03), '#59616a', [u, y - 0.85, 8.3], 5); for (let j = 0; j < 4; j++) a(Box(0.3, 0.42 + j % 2 * 0.12, 0.02), ['#d8d2c4', '#7a4038', '#46607a', '#c9a45a'][(j + i) % 4], [u - 0.6 + j * 0.4, y - 1.1, 8.3], 9); for (const e of [-0.85, 0.85]) a(Box(0.03, 0.03, 0.8), '#59616a', [u + e, y - 0.85, 7.9], 5); } a(Box(1.95, 0.1, 0.22), '#8f8a80', [u, y - 1.04, 7.62], 2); }
      a(Cyl(0.06, 0.06, H, 7), '#6f7a80', [-7.2 + R() * 0.4, H / 2, 7.6], 5); a(Cyl(0.035, 0.035, H * 0.8, 6), '#8b9298', [7, H * 0.4, 7.56], 5); for (let i = 0; i < 3; i++) if (R() < 0.75) { const c = TO[R() * 4 | 0]; for (let j = 0; j < 6; j++) a(Box(0.57, 0.04, 1.15), j % 2 ? '#d8d0bc' : c, [-4.6 + i * 4.6 - 1.42 + j * 0.57, 2.98, 8.2], 9, [0.36, 0, 0]); } a(Box(15.6, 0.85, 0.16), '#8f8a80', [0, H + 0.75, 7.7], 2);
    }
    for (let i = 0; i < 3; i++) { const x = -5 + i * 1.5, z = -5 + R() * 2; L.push([part(Cyl(0.6, 0.65, 1.2, 14), '#3f6d92', { p: [x, H + 1, z] }), 5]); } for (let i = 0; i < 4; i++) { const x = 4 + R() * 3 - 1, z = 3 + R() * 3; L.push([part(Cyl(0.02, 0.03, 2.6, 5), '#59616a', { p: [x, H + 1.6, z] }), 5]); for (let j = 0; j < 4; j++) L.push([part(Box(0.8 - j * 0.13, 0.02, 0.02), '#8b9298', { p: [x, H + 2.8 - j * 0.16, z] }), 5]); } L.push([part(Box(2.2, 1.1, 1.4), '#a3a89f', { p: [-4, H + 0.9, 4.6] }), 5], [part(Cyl(0.45, 0.45, 0.05, 16), '#33383d', { p: [-4, H + 1.47, 4.6] }), 5]); return monta(L);
  };
  // ---------- fiação da rua: vão de 44 m entre os postes de luz, com barriga ----------
  Models.ufio = () => { const L = [], fio = (a, b, x, y, q) => { const n = 7; for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, f = t => [x, y - q * 4 * t * (1 - t), lerp(a, b, t)]; L.push([log(f(t0), f(t1), 0.016, '#14181d'), 0]); } }; for (const [a, b] of [[22, 0], [0, -22]]) for (const [x, y, q] of [[-0.35, 6.55, 0.5], [0, 6.62, 0.42], [0.35, 6.55, 0.55], [0.05, 5.6, 0.75], [0.12, 5.5, 0.62]]) fio(a, b, x, y, q); for (const z of [22, 0, -22]) { L.push([part(Box(0.95, 0.09, 0.09), '#6b4a30', { p: [0, 6.42, z] }), 3]); for (const x of [-0.35, 0, 0.35]) L.push([part(Cyl(0.035, 0.05, 0.13, 7), '#7d8a86', { p: [x, 6.5, z] }), 2]); L.push([part(Cyl(0.05, 0.06, 0.7, 7), '#3b4147', { p: [0, 6.2, z] }), 5]); } L.push([part(Cyl(0.24, 0.24, 0.7, 12), '#8b9298', { p: [0.3, 5.75, 0] }), 5], [part(Box(0.4, 0.5, 0.2), '#a3a89f', { p: [0, 2, 0.14] }), 5]); return monta(L); };
  RUA.ufio = [Models.ufio, 0, 0]; const cell = World.cell;
  World.cell = function (ci, cj) { const out = cell.call(this, ci, cj); if (this.oseed === undefined) return out; const p = [-22, 0, 22].map(a => out.find(e => e.t === 'lamp' && Math.abs(e.d - ci * 60 - 30 - a) < 0.1)); if (p.every(Boolean) && out.some(e => e.t === 'usem')) out.push({ t: 'ufio', d: p[1].d, x: p[1].x, y: p[1].y, r: 0, s: 1 }); return out; };
  // vaso da calçada com folhas de verdade
  Models.uvaso = RUA.uvaso[0] = () => {
    const L = [[part(Box(1.5, 0.7, 1.5), '#a89f8d', { p: [0, 0.4, 0] }), 2], [part(Box(1.62, 0.1, 1.62), '#b7ad9a', { p: [0, 0.74, 0] }), 2], [part(Box(1.3, 0.04, 1.3), '#5a4030', { p: [0, 0.78, 0] }), 8], [part(Cyl(0.07, 0.12, 2.2, 8), '#6a5542', { p: [0, 1.7, 0] }), 4]], R = mulberry(8), g = new THREE.BufferGeometry(), P = [], N = [], C = []; for (let i = 0; i < 5; i++) L.push([log([0, 2.1 + i * 0.12, 0], [Math.cos(i * 1.26) * 0.6, 3 + i % 2 * 0.3, Math.sin(i * 1.26) * 0.6], 0.03, '#6a5542'), 4]);
    for (let i = 0; i < 620; i++) { const baixo = i > 520, a = R() * 6.283, u = R() * 2 - 1, q = Math.sqrt(1 - u * u), r = baixo ? 0.62 : 0.72 + R() * 0.4, c = [Math.cos(a) * q * r, baixo ? 0.85 + R() * 0.3 : 3.15 + u * r * 0.85, Math.sin(a) * q * r], d = V3(R() - 0.5, R() - 0.35, R() - 0.5).normalize(), e = V3(R() - 0.5, R() - 0.5, R() - 0.5).cross(d).normalize(), l = 0.13 + R() * 0.07, w = 0.045, n = V3(c[0], baixo ? 1 : c[1] - 2.9, c[2]).normalize(), k = C3(['#4a5f2c', '#587033', '#3d5126', '#6a7d3c'][i % 4]).multiplyScalar(0.7 + 0.45 * (u * 0.5 + 0.5)), at = (s, t) => [c[0] + d.x * s + e.x * t, c[1] + d.y * s + e.y * t, c[2] + d.z * s + e.z * t]; for (const p of [at(-l, 0), at(0, w), at(0, -w), at(l, 0), at(0, -w), at(0, w)]) { P.push(...p); N.push(n.x, n.y, n.z); C.push(k.x, k.y, k.z); } }
    const n = P.length / 3; for (const [k, a, s] of [['position', P, 3], ['normal', N, 3], ['col', C, 3], ['mt', new Array(n).fill(14), 1]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); return Mat.une(monta(L), g);
  };

  // ---------- veste tudo na abertura ----------
  const init = World.init, draw = World.draw, FOLHA = /^(tree|palm|pine|spine|bird|feather|kite)/;
  World.init = function (sc) {
    init.call(this, sc); const mat = cria(), HC = { house: ['#c9a86a', '#3f6f8f'], house2: ['#b5735c', '#4d6b52'] };
    for (const k in HC) { const m = this.inst[k], [c, d] = HC[k], tab = { [c]: 1, [d]: 3, '#8a6f56': 13, '#7d5f45': 2, '#6b4a30': 3, '#7a5230': 3, '#5d3e25': 3 }, B = Casa.veste(m.geometry, tab, (i, q, P) => q === 1 && P.getY(i) > 3.26 ? 10 : q), G0 = Mat.une(B, monta([...beiral(1), ...veneziana(d, 1), ...recheio(d)])), G1 = Mat.une(B, monta([...beiral(0), ...veneziana(d, 0)])); m.geometry = G1; m.material = mat; const n = new THREE.InstancedMesh(G0, mat, 44); n.frustumCulled = false; n.count = 0; n.max = 44; this.inst[k + '0'] = n; sc.add(n); }
    for (const k in this.inst) { const m = this.inst[k]; if (FOLHA.test(k) || m.material !== M.obj) continue; if (!m.geometry.attributes.mt) Casa.veste(m.geometry, /^bld/.test(k) ? { '#4b5a60': 11, '#6f3b30': 11, '#39424a': 11 } : /^h/.test(k) ? { '#a9cbd6': 6, '#a5835f': 3 } : k === 'cabana' ? { '#a9743f': 3, '#956233': 3, '#b98249': 3 } : null); m.material = mat; }
    [['bld1', 7], ['bld2', 21], ['bld3', 33], ['bld4', 91], ['bld6', 57]].forEach(([k, s]) => { const m = this.inst[k]; m.geometry = Mat.une(m.geometry, predio(BLD[k], s)); });
  };
  World.draw = function (F, T) { const X = cam.position.x, Zc = cam.position.z, k = Z.touch || GR.n < 2 ? 22 : 42; for (const e of this.ents) if (e.t === 'house' || e.t === 'house2') e.l = Math.hypot(e.x - X, -e.d - Zc) < k ? e.t + '0' : e.t; draw.call(this, F, T); };
  const si = Sh.init; Sh.init = function () { si.call(this); scene.traverse(o => { if (o.material === M.obra && o.isMesh && !o.semsol) o.layers.enable(1); }); World.inst.ufio.layers.set(0); };
}
