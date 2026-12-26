// Tela do jogo no PC: cinto de vidro escuro embaixo, bússola em cima, mapa quadrado com o terreno.
// No celular fica a disposição antiga, que já é feita em volta dos botões de toque.
{
  const O = { hud: Z.hud, barHtml: Z.barHtml, xbind: Z.xbind }, LAR = 560, PM = 172, G = 180 / Math.PI, ROSA = ['N', 'NE', 'L', 'SE', 'S', 'SO', 'O', 'NO'];
  const cabe = () => !Z.touch && innerWidth >= 1000 && innerHeight >= 561;
  let bus, mapa, tile, tx = 1e9, tz = 1e9, kb = '', cont = '', alvo = null, na = 0;

  // chão em volta do jogador, visto de cima; só é refeito depois de andar um pouco
  const chao = p => {
    const N = 56, L = 168, q = L / N, c = tile || (tile = document.createElement('canvas')); c.width = c.height = N; const x = c.getContext('2d'), I = x.createImageData(N, N), D = I.data; tx = p.x; tz = p.z; let ant = [];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const X = p.x + (i + 0.5 - N / 2) * q, z = p.z + (j + 0.5 - N / 2) * q, h = Terrain.h(-z, X), w = Terrain.bw(-z, X), a = i ? ant.e : h, b = j ? ant[i] : h, s = clamp(1 + (h - a + h - b) * 0.09, 0.72, 1.28), m = 1 - w[0] - w[1] - w[2], k = h < 0 ? [44, 110, 128] : [168 * m + 78 * w[0] + 118 * w[1] + 214 * w[2], 130 * m + 104 * w[0] + 116 * w[1] + 224 * w[2], 86 * m + 60 * w[0] + 112 * w[1] + 232 * w[2]], o = (j * N + i) * 4;
      D[o] = k[0] * s; D[o + 1] = k[1] * s; D[o + 2] = k[2] * s; D[o + 3] = 255; ant.e = h; ant[i] = h;
    }
    x.putImageData(I, 0, 0);
  };
  const pintaMapa = p => {
    if (Math.hypot(p.x - tx, p.z - tz) > 12) chao(p); const x = mapa.getContext('2d'), e = 1.27 * PM / 120; x.setTransform(2, 0, 0, 2, 0, 0); x.fillStyle = '#8a6b48'; x.fillRect(0, 0, PM, PM); x.translate(PM / 2, PM / 2); x.rotate(p.yaw); x.scale(e, e); x.drawImage(tile, tx - p.x - 84, tz - p.z - 84, 168, 168);
    x.fillStyle = '#f0dfb8'; x.strokeStyle = 'rgba(40,26,14,.6)'; x.lineWidth = 0.8; for (const h of Z.hs) { const a = h.x - p.x, b = h.z - p.z; if (Math.abs(a) + Math.abs(b) < 90) { x.fillRect(a - 3, b - 3, 6, 6); x.strokeRect(a - 3, b - 3, 6, 6); } }
  };
  const pintaBus = (yaw, M) => {
    const k = yaw.toFixed(3) + M.map(m => m[0].toFixed(2) + m[1]).join(); if (k === kb) return; kb = k;
    const x = bus.getContext('2d'), c = -yaw * G, px = LAR / 190, dif = a => ((a - c) % 360 + 540) % 360 - 180; x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, LAR, 46); x.textAlign = 'center'; x.shadowColor = 'rgba(0,0,0,.75)'; x.shadowBlur = 5;
    for (let a = 0; a < 360; a += 15) { const d = dif(a); if (Math.abs(d) > 95) continue; x.globalAlpha = clamp((95 - Math.abs(d)) / 38, 0, 1); x.fillStyle = '#fff'; const r = a % 45 === 0; x.font = (r ? '800 25px' : '600 16px') + ' "Barlow Semi Condensed",Figtree,sans-serif'; if (!r) x.globalAlpha *= 0.78; x.fillText(r ? ROSA[a / 45] : a, LAR / 2 + d * px, r ? 26 : 23); }
    x.globalAlpha = 1; x.fillStyle = '#fff'; x.fillRect(LAR / 2 - 1, 33, 2, 8);
    for (const [a, cor, t = 5, g = 1] of M) { const X = LAR / 2 + clamp(dif(a * G), -88, 88) * px; x.save(); x.translate(X, 37); x.rotate(g * Math.PI / 4); x.fillStyle = cor; x.fillRect(-t, -t, t * 2, t * 2); x.restore(); }
  };

  Object.assign(Z, {
    barHtml() {
      if (!this.telaPC) return O.barHtml.call(this);
      const p = this.p, cur = this.guns[p.w], fer = i => `<button id="tool-${i}" data-s="${i + 6}" class="${i ? 'tl' : 'pica'} ${cur && cur.g.id === TOOLS[i] ? 'on' : ''}" aria-label="${gunBy(TOOLS[i]).n}"><small>${kn(['KeyF', 'KeyV', 'KeyX'][i])}</small><img alt="" src="${ICON[TOOLS[i]]}"></button>`;
      const com = p.assada > 0 ? ['assada', p.assada, 'Carne assada'] : p.coco > 0 ? ['coco', p.coco, 'Coco'] : ['crua', p.crua || 0, 'Carne crua'], it = (k, ic, n, nome) => `<div class="it${n ? '' : ' vaz'}" role="img" aria-label="${nome}: ${n}"><small>${kn(k)}</small><img alt="" src="${ICON[ic]}"><b>${n}</b></div>`;
      return fer(0) + this.slots.map((s, i) => `<button id="slot-${i}" data-s="${i}" class="arma ${s && s === cur ? 'on' : ''}${s ? ' q' + (s.m && s.m.rar || 0) : ' vaz'}" aria-label="${s ? nameOf(s) : 'Espaço vazio'}"><small>${i + 1}</small>${s ? `<img alt="" src="${iconOf(s)}">` : ''}</button>`).join('') + fer(1) + fer(2) + it('KeyH', 'kit', p.kits, 'Kit de vida') + it('KeyG', 'nade', p.nades, 'Granada') + it('KeyU', 'mol', p.mol || 0, 'Molotov') + it('KeyK', com[0], com[1], com[2]);
    },
    hud() {
      const p = this.p, pc = cabe(), H = $('zhud'); if (this.telaPC !== pc) { this.telaPC = pc; this.bv++; H.classList.toggle('pc', pc); kb = ''; }
      if (pc) { const c = [p.kits, p.nades, p.mol, p.assada, p.coco, p.crua].join(); if (c !== cont) { cont = c; this.bv++; } }
      O.hud.call(this); if (!pc) return;
      const u = this.ui, hp = Math.max(Math.ceil(p.hp), 0), f = Math.round(p.fome === undefined ? 100 : p.fome), v = hp + '|' + p.max + '|' + f; H.classList.toggle('lado', !!this.build || !!u.ar);
      if (u.pcv !== v) { u.pcv = v; const V = $('zvida').children; V[0].querySelector('b').textContent = hp; V[0].querySelector('i').style.width = clamp(p.hp / p.max, 0, 1) * 100 + '%'; V[0].classList.toggle('mal', p.hp < p.max * 0.35); V[1].querySelector('b').textContent = f; V[1].querySelector('i').style.width = f + '%'; V[1].classList.toggle('mal', f < 30); }
      const l = u.zleft || '', d = (u.zwave || '') + (l ? ', ' + l[0].toLowerCase() + l.slice(1) : ''); this.set('zdia', d); this.set('zpts', (u.zscore || '0') + ' pontos' + (u.zmult ? ' ' + u.zmult : ''));
      const a = this.build ? '' : u.zammo || ''; if (u.pca !== a) { u.pca = a; const q = a.split('/'); $('zam').innerHTML = q.length > 1 ? `${q[0]}<small>${q[1]}</small>` : a.length > 2 ? `<em>${a}</em>` : a; }
      if (na-- <= 0) { na = 6; alvo = this.foco ? this.alvo() : null; const e = $('zobj').children[2], t = alvo ? alvo[2] < 1000 ? Math.round(alvo[2]) + ' m' : (alvo[2] / 1000).toFixed(1).replace('.', ',') + ' km' : ''; if (e.dataset.d !== t) e.dataset.d = t; }
      const rumo = (x, z) => Math.atan2(x - p.x, p.z - z), M = []; if (this.net) for (const P of this.rd.pl.values()) if (P.on) M.push([rumo(P.x, P.z), REDE.cores[P.slot]]); if (this.mark2) M.push([rumo(this.mark2[0], this.mark2[1]), '#5fe0ff']); if (this.sup) M.push([rumo(this.sup.x, this.sup.z), '#ffe27a']); if (this.rl && this.rl.length) { const q = this.rl[this.rl.length - 1]; M.push([rumo(q[0], q[1]), '#ffd23f']); } if (this.hbus && !this.semH) { M.length = 0; for (const q of this.hbus()) M.push([rumo(q[0], q[1]), q[2], q[3], q[4]]); } else if (alvo) M.push([rumo(alvo[0], alvo[1]), '#ff9d2e']);
      pintaBus(p.yaw, M); pintaMapa(p);
    },
    xbind() {
      O.xbind.call(this); const H = $('zhud'), el = (h, q) => { const t = document.createElement('template'); t.innerHTML = h; q(t.content.firstChild); }, st = document.createElement('style'); st.textContent = CSS_TELA; document.head.append(st);
      el(`<canvas id="zbus" width="${LAR * 2}" height="92" aria-hidden="true"></canvas>`, e => H.append(bus = e)); el('<div id="zdia"></div>', e => H.append(e));
      el('<div id="zvida"><div role="img" aria-label="Vida"><svg viewBox="0 0 24 24"><path d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 7.500-10 13z" fill="#ff5a48"/></svg><b></b><s><i></i></s></div><div role="img" aria-label="Fome"><svg viewBox="0 0 24 24"><ellipse cx="14" cy="10" rx="8" ry="7" fill="#ff9d2e" transform="rotate(-35 14 10)"/><path d="M8.500 15 4 19.500" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="3.500" cy="18.500" r="2" fill="#fff"/><circle cx="5.500" cy="20.500" r="2" fill="#fff"/></svg><b></b><s><i></i></s></div></div>', e => H.append(e));
      el('<div id="zam"></div>', e => H.querySelector('.zbr').prepend(e)); el(`<canvas id="zmapq" width="${PM * 2}" height="${PM * 2}" aria-hidden="true"></canvas>`, e => $('zradar').before(mapa = e)); el('<div id="zpts"></div>', e => $('zres').after(e));
      // tela cheia: onde o navegador deixa, o Ctrl+W passa a ser do jogo e não fecha mais a aba
      if (document.fullscreenEnabled && !this.touch && !window.GUARAPC) el('<div class="row"><button id="ztcheia" type="button">Tela cheia</button><span id="ztcn"></span></div>', e => { $('zpop').prepend(e); const b = $('ztcheia'), kb2 = navigator.keyboard, D = document.documentElement; b.onclick = async () => { try { if (document.fullscreenElement) { await document.exitFullscreen(); return; } await D.requestFullscreen(); try { await kb2.lock(['KeyW', 'KeyT', 'KeyN', 'ControlLeft', 'ControlRight']); } catch (x) {} $('ztcn').textContent = 'Em tela cheia o Ctrl+W fica com o jogo'; } catch (x) { $('ztcn').textContent = 'O navegador não deixou abrir em tela cheia'; } }; document.addEventListener('fullscreenchange', () => { const f = !!document.fullscreenElement; b.textContent = f ? 'Sair da tela cheia' : 'Tela cheia'; if (!f) { $('ztcn').textContent = ''; if (kb2 && kb2.unlock) kb2.unlock(); } }); });
      const r = $('zradar'); r.width = r.height = 344; r.getContext('2d').scale(344 / 120, 344 / 120); if (document.fonts) for (const w of [600, 700, 800]) document.fonts.load(w + ' 20px "Barlow Semi Condensed"').then(() => kb = '');
    },
  });

  const CSS_TELA = `
#zbus,#zdia,#zvida,#zam,#zmapq,#zpts{display:none}
#zhud.pc{--v:rgba(18,20,22,.7);--cr:#f6efe0;--lj:#ff9d2e;font:600 18px/1.25 "Barlow Semi Condensed",Figtree,system-ui,sans-serif;text-shadow:0 1px 3px rgba(0,0,0,.65)}
.pc #zbus{display:block;position:absolute;left:50%;top:14px;width:${LAR}px;height:46px;margin-left:-${LAR / 2}px}
.pc #zdia{display:block;position:absolute;left:50%;top:62px;transform:translateX(-50%);white-space:nowrap;font-weight:700}
#zhud.pc .ztl{left:30px;top:26px;width:270px;display:flex;flex-direction:column}#zhud.pc #zobj{order:-1}#zhud.pc #zmk:not(:empty),#zhud.pc #zsup:not(:empty){margin-top:8px}#zhud.pc #zobj[hidden]{display:none}.pc :is(#zscore,#zmult,#zwave,#zleft,#zpbtn,#zgun,#zammo){display:none!important}
#zhud.pc #zobj{position:relative;width:auto;margin:0;padding:0 0 0 44px;background:none;border:0;border-radius:0;box-shadow:none}#zhud.pc #zobj::before{content:"!";position:absolute;left:4px;top:6px;width:22px;height:22px;transform:rotate(45deg);background:var(--lj);border-radius:2px;color:transparent;text-shadow:none}#zhud.pc #zobj::after{content:"!";position:absolute;left:4px;top:4px;width:22px;text-align:center;font-weight:800;font-size:20px;color:#22201a;text-shadow:none}
#zhud.pc #zobj small{font:600 15px/1.2 "Barlow Semi Condensed",Figtree,sans-serif;color:#fff;opacity:.85}#zhud.pc #zobj strong{font:800 23px/1.05 "Barlow Semi Condensed",Figtree,sans-serif;color:#fff}#zhud.pc #zobj p{font-size:18px;line-height:1.25;margin:3px 0 0}#zhud.pc #zobj p::after{content:" " attr(data-d);color:#ffc35c;font-weight:800;white-space:nowrap}#zhud.pc #zobj .zb{height:6px}
#zhud.pc #zmis{width:250px;margin-top:12px}#zhud.pc #zmis li{font-size:16px;font-weight:600;border:0;padding:3px 0}#zhud.pc :is(#zsup,#zmk){font-size:17px;font-weight:700}
#zhud.pc #zkeysh{margin:14px 0 0;background:var(--v);border-radius:10px;font-size:15px}#zhud.pc #zkeysh strong{font:800 17px "Barlow Semi Condensed",Figtree,sans-serif}#zhud.pc kbd{font-family:"Barlow Semi Condensed",Figtree,sans-serif;background:var(--cr);color:#22201a}
#zhud.pc .ztr{right:28px;top:26px;gap:0;justify-items:end;width:${PM}px}.pc #zmapq{display:block;width:${PM}px;height:${PM}px;border-radius:14px;box-shadow:0 0 0 2px rgba(255,255,255,.5),0 3px 12px rgba(0,0,0,.35)}#zhud.pc #zradar{position:absolute;left:0;top:0;width:${PM}px;height:${PM}px}
#zhud.pc #zres{position:static;display:flex;gap:16px;margin-top:9px}#zhud.pc #zres>div{display:flex;gap:6px;min-width:0;padding:0;background:none}#zhud.pc #zres small{display:none}#zhud.pc #zres img{width:27px;height:25px}#zhud.pc #zres b{font:800 21px/1 "Barlow Semi Condensed",Figtree,sans-serif}.pc #zpts{display:block;margin-top:5px;font-weight:700;font-size:17px}
.pc #zvida{display:grid;grid-template-columns:1fr 1fr;gap:16px;position:absolute;left:50%;bottom:97px;transform:translateX(-50%);width:min(840px,calc(100vw - 420px))}#zvida>div{display:flex;align-items:center;gap:9px}#zvida svg{flex:none;width:24px;height:24px;filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))}#zvida b{min-width:36px;font-size:27px;font-weight:800;line-height:1}#zvida s{flex:1;height:9px;border-radius:9px;background:rgba(0,0,0,.48);overflow:hidden}#zvida i{display:block;height:100%;border-radius:9px;background:#ff5a48}#zvida>div+div i{background:var(--lj)}#zvida .mal b{color:#ff8a78}#zvida .mal svg{animation:zmal .8s ease-in-out infinite alternate}@keyframes zmal{to{transform:scale(1.28)}}@media(prefers-reduced-motion:reduce){#zvida .mal svg{animation:none}}
#zhud.pc.lado #zvida{left:30px;bottom:66px;transform:none;width:230px;grid-template-columns:1fr;gap:7px}
#zhud.pc #zslots:not(.bld){bottom:22px;width:min(840px,calc(100vw - 420px));max-width:none;height:66px;flex-wrap:nowrap;gap:0;align-items:stretch;padding:0 4px;border-radius:14px;background:var(--v);box-shadow:0 3px 12px rgba(0,0,0,.25)}
#zhud.pc #zslots:not(.bld)>*{position:relative;flex:1 1 0;display:grid;place-items:center;min-width:0;width:auto;height:auto;min-height:0;margin:0;padding:0;border-radius:0;background:none;color:#fff;opacity:1;font:600 14px "Barlow Semi Condensed",Figtree,sans-serif}
#zhud.pc #zslots:not(.bld)>*+*::before{content:"";position:absolute;left:0;top:15px;bottom:15px;width:1px;background:rgba(255,255,255,.16)}#zhud.pc #zslots:not(.bld)>:is(.pica+*,.on,.on+*)::before{display:none}
#zhud.pc #zslots:not(.bld) .arma{flex-grow:1.4}#zhud.pc #zslots:not(.bld) :is(.tl,.it){flex-grow:.92}
#zhud.pc #zslots:not(.bld) small{position:absolute;left:8px;top:3px;width:auto;font:700 14px/1.2 "Barlow Semi Condensed",Figtree,sans-serif;opacity:.9}#zhud.pc #zslots:not(.bld) b{position:absolute;right:7px;bottom:2px;font:800 17px/1.1 "Barlow Semi Condensed",Figtree,sans-serif}
#zhud.pc #zslots:not(.bld) img{width:auto;height:auto;max-width:84%;max-height:40px;margin-top:8px;object-fit:contain;filter:drop-shadow(0 0 1px #fff) drop-shadow(0 0 1px rgba(255,255,255,.8))}#zhud.pc #zslots:not(.bld) .it.vaz :is(img,b){opacity:.35}
#zhud.pc #zslots:not(.bld)>.on{background:var(--cr);color:#22201a;text-shadow:none;border-radius:12px;margin:-9px 2px;box-shadow:0 3px 10px rgba(0,0,0,.35)}#zhud.pc #zslots:not(.bld)>.arma.on{flex-grow:1.8}#zhud.pc #zslots:not(.bld)>.on img{max-width:92%;max-height:54px;filter:none}
#zhud.pc #zslots:not(.bld)>.q1:not(.on){box-shadow:inset 0 -3px 0 #5fd0ff}#zhud.pc #zslots:not(.bld)>.q2:not(.on){box-shadow:inset 0 -3px 0 #c99aff}#zhud.pc #zslots:not(.bld)>.q3:not(.on){box-shadow:inset 0 -3px 0 #ffb03a}
#zhud.pc #zslots:not(.bld)>.pica{flex:0 0 70px;margin:3px 4px 3px 2px;border-radius:0;background:rgba(255,157,46,.32)}#zhud.pc #zslots:not(.bld)>.pica.on{background:var(--lj);margin:-3px 4px -3px 2px;box-shadow:none}#zhud.pc #zslots:not(.bld)>.pica small{left:22px;top:2px}#zhud.pc #zslots:not(.bld)>.pica img{max-width:44px;max-height:36px}
#zhud.pc .zbr{right:30px;bottom:22px;font-size:0}#zhud.pc.noar .zbr{font-size:18px;font-weight:700}.pc #zam{display:block;font-size:66px;font-weight:800;line-height:.82}#zam small{margin-left:8px;font-size:28px;font-weight:700}#zam em{font-style:normal;font-size:25px;line-height:1}#zhud.pc.noar #zam{display:none}#zhud.pc #zgname{margin-top:8px;font-size:19px;font-weight:700}#zhud.pc #zdica{font:600 15px "Barlow Semi Condensed",Figtree,sans-serif}#zhud.pc.lado:not(.noar) #zgbox{visibility:hidden}
#zhud.pc .zbl{left:30px;bottom:22px;width:150px;font-size:0}#zhud.pc .zbl>:not(#zlv){display:none}#zhud.pc #zlv{margin:0;font-size:17px;font-weight:700}#zhud.pc #zlv b{font-weight:700}#zhud.pc #zpet{left:30px;bottom:68px;font:700 17px "Barlow Semi Condensed",Figtree,sans-serif}#zhud.pc.lado #zpet{bottom:140px}
#zhud.pc :is(#zguia,#zboss,#zaviso){top:94px}#zhud.pc #ztoasts{top:25%}#zhud.pc :is(#zguia,#zradio,#zaviso,#zaer,#zvol,#zcura){background:rgba(18,20,22,.8);border-radius:12px}#zhud.pc #zaviso strong,#zhud.pc #zradio strong,#zhud.pc #zboss strong{font:800 21px/1.1 "Barlow Semi Condensed",Figtree,sans-serif;color:#ffc35c}
#zhud.pc #zradio{bottom:142px}#zhud.pc:has(#zradio:not([hidden])) #ztip{bottom:256px}#zhud.pc #ztip{background:rgba(18,20,22,.82);color:#fff;border-radius:12px;font-weight:700}#zhud.pc.noar #ztip{bottom:116px}#zhud.pc #zfeito strong{font:800 clamp(32px,5vw,54px)/1.1 "Barlow Semi Condensed",Figtree,sans-serif}
#zhud.pc #ztoasts :is(.toast,div,b){font-family:"Barlow Semi Condensed",Figtree,sans-serif;font-weight:800}#zhud.pc #zslots:not(.bld) .arma:not(.on) img{max-width:96%;max-height:46px}
#zinv,#zpause{font-family:"Barlow Semi Condensed",Figtree,system-ui,sans-serif}:is(#zinv,#zpause) :is(h2,h3,strong,b,button,small,kbd){font-family:"Barlow Semi Condensed",Figtree,system-ui,sans-serif!important}:is(#zinv,#zpause) h2{font-weight:800;letter-spacing:0}
#zinv>div{background:rgba(22,24,26,.95);border:1px solid rgba(255,255,255,.14);border-radius:16px}#zinv #mqd,#zinv #mqbau{background:rgba(255,255,255,.05);border-radius:12px}#zinv #zbag .cell{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.16);border-radius:9px}#zinv #zbag .cell.vaz{background:rgba(255,255,255,.04)}#zinv #zbag .cell:hover{background:rgba(255,255,255,.15)}#zinv #zbag .cell.sel{border-color:#ff9d2e;box-shadow:0 0 0 2px #ff9d2e}#zinv .mqf{background:radial-gradient(ellipse at 50% 45%,rgba(255,255,255,.2),rgba(255,255,255,.04));border-radius:10px}
#zinv .go,#zpause .zpl .go{background:#ff9d2e;color:#22201a;box-shadow:none;border-radius:10px;font-weight:800}#zinv button:not(.cell):not(.pica):not(.go){border-radius:10px}
#zpause .zpp{background:rgba(22,24,26,.95);border:1px solid rgba(255,255,255,.14);border-radius:16px}#zpause .zpl{background:rgba(255,255,255,.06)}#zpause .zpl h2{color:#fff}#zpause .zpq button,#zpause #zpop button{background:rgba(255,255,255,.12);color:#fff;border-radius:10px}#zpause #zpabas .on{background:rgba(255,255,255,.14)}#zpr b{font-weight:800!important}#zpause #zpgraf .on{background:#f6efe0;color:#22201a}.zpob{background:rgba(255,255,255,.08);border-radius:10px}.zpb div{background:rgba(255,255,255,.06)}
#zinv #zbag .cell img.lon{filter:drop-shadow(0 0 1px #fff) drop-shadow(0 0 1px rgba(255,255,255,.85))}#zinv #zbag .cell:not(.vaz):not(.sel):has(img){background:rgba(255,255,255,.15)}
#zpause .zpd [data-pag],#zinv *{scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.35) transparent}#zpause input[type=range]{accent-color:#ff9d2e}
#zhud.pc #zsolta{bottom:150px;font-family:"Barlow Semi Condensed",Figtree,sans-serif;border-radius:14px}
#zhud.pc #zlord{order:-1;width:auto;margin:8px 0 0;padding:0 0 0 12px;border-left:3px solid #ffc35c;border-radius:0;background:none}#zhud.pc #zlord small{font-size:15px}#zhud.pc #zlord p{font-size:17px}#zmap{font-family:"Barlow Semi Condensed",Figtree,sans-serif}#zmap :is(h2,h3,b,strong,button,small,p){font-family:"Barlow Semi Condensed",Figtree,sans-serif}`;
}
