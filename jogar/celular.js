// Jogo no celular: tela cheia, poucos botões grandes, mira que ajuda e itens que se pegam sozinhos.
{
  const O = { hud: Z.hud, barHtml: Z.barHtml, xbind: Z.xbind, step: Z.step, turn: Z.turn, abreTela: Z.abreTela, xreset: Z.xreset };
  const dedo = () => matchMedia('(pointer:coarse)').matches, giro = a => Math.atan2(Math.sin(a), Math.cos(a));
  const svg = (d, c = '%23fff') => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='${c}' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E${d.replace(/</g, '%3C').replace(/>/g, '%3E').replace(/"/g, "'")}%3C/svg%3E")`;
  const IC = {
    zfogo: '<circle cx="12" cy="12" r="6.500"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>', zmirar: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/><circle cx="12" cy="12" r="1.500"/>', zbj: '<path d="M12 20V5M5 12l7-7 7 7"/>', zbc: '<path d="M12 4v13M5 11l7 7 7-7M5 21h14"/>', zbr: '<path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/>',
    zbn: '<circle cx="11" cy="14.500" r="6.500"/><path d="M11 8V4h4M15 4l4 3"/>', zbb: '<path d="M4 21V11l8-7 8 7v10zM10 21v-6h4v6"/>', zmaisb: '<path d="M5 6h14M5 12h14M5 18h14"/>', zcheio: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>', zbi: '<path d="M5 8h14v12H5zM9 8V5h6v3M9 13h6"/>', zmapab: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
    zbo: '<path d="M9 9h6v11H9zM10.500 9V5h3v4M13 5c0-2 2-2 2-3"/>', zbg: '<path d="M12 3v11M7 14a5 5 0 0 0 10 0M9 3h6"/>', zbz: '<path d="M8 3h8v5l-2 3v10h-4V11L8 8z"/>', zpran: '<path d="M4 20C6 10 12 4 20 4c0 8-6 14-16 16z"/>', zfaca: '<path d="M4 20l5-5M9 15C9 8 14 4 20 4c0 7-4 11-11 11z"/>', zlarg: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  };

  Object.assign(Z, {
    alvoT: null, pegaT: 0,
    // só armas, picareta e kit: o resto fica em Mais
    barHtml() {
      if (!this.touch || this.telaPC) return O.barHtml.call(this); const p = this.p, cur = this.guns[p.w];
      return `<button id="tool-0" data-s="6" class="pica ${cur && cur.g.id === TOOLS[0] ? 'on' : ''}" aria-label="${gunBy(TOOLS[0]).n}"><img alt="" src="${ICON[TOOLS[0]]}"></button>` + this.slots.map((s, i) => `<button id="slot-${i}" data-s="${i}" class="arma ${s && s === cur ? 'on' : ''}${s ? ' q' + (s.m && s.m.rar || 0) : ' vaz'}" aria-label="${s ? nameOf(s) : 'Espaço vazio'}">${s ? `<img alt="" src="${iconOf(s)}">` : ''}</button>`).join('') + `<button id="slot-kit" data-s="20" class="${p.kits ? '' : 'vaz'}" aria-label="Kit de vida: ${p.kits}"><img alt="" src="${ICON.kit}"><b>${p.kits}</b></button>`;
    },
    // zumbi mais perto do centro da mira, sem parede na frente
    buscaT() {
      const p = this.p, ey = p.y + this.eh, perto = this.G.melee; let b = null, m = perto ? 0.9 : 0.2; if (this.car || this.fly || this.build || this.aimN) return null;
      for (const q of this.zs) { if (q.dead || q.rise > 0.7) continue; const x = q.x - p.x, z = q.z - p.z, l = Math.hypot(x, z); if (l > (perto ? 4.5 : 50) || l < 0.3) continue; const a = giro(Math.atan2(-x, -z) - p.yaw), v = Math.atan2(q.y - q.rise * 1.8 * q.s + 1.25 * q.s - ey, l) - p.pit, d = Math.hypot(a, v * 0.7); if (d < m + 0.35 / l) { m = d; b = { q, a, v, l }; } }
      if (!b) return null; const y = p.yaw + b.a, t = p.pit + b.v, r = this.ray(p.x, ey, p.z, -Math.sin(y) * Math.cos(t), Math.sin(t), -Math.cos(y) * Math.cos(t), 0.2); return r.hits.length ? b : null;
    },
    turn(dt) {
      if (!this.touch || this.demo || mode !== 'zplay') return O.turn.call(this, dt); const L = this.look, a = this.alvoT = this.buscaT(), ajuda = save.ajuda !== 0, v = Math.hypot(L.x, L.y), k = 1 + clamp((v - 10) / 45, 0, 0.8); L.x *= k; L.y *= k * 0.85; if (a && ajuda) { L.x *= 0.62; L.y *= 0.62; } const mexe = v > 0.2; O.turn.call(this, dt); if (!a || !ajuda) return;
      const p = this.p, f = 1 - Math.exp(-(mexe ? 3 : this.fire || this.aim ? 9 : 5) * dt), lim = (this.fire || this.aim ? 2.6 : 1.5) * dt; p.yaw += clamp(a.a * f, -lim, lim); p.pit = clamp(p.pit + clamp(a.v * f, -lim, lim), -1.35, 1.35);
    },
    step(dt) {
      if (!this.touch || this.demo) return O.step.call(this, dt); const J = this.joy;
      // com zumbi na mira ele anda em vez de correr, para a arma poder atirar
      if (J && this.alvoT && this.alvoT.l < 40 && Math.hypot(J.x, J.y) > 0.96) this.joy = { x: J.x * 0.95, y: J.y * 0.95 }; O.step.call(this, dt); if (J && this.joy) this.joy = J;
      if ((this.pegaT -= dt) < 0 && !this.car && !this.fly && !this.build && mode === 'zplay') { this.pegaT = 0.25; const n = this.near(); if (n && n.k === 'item' && n.o && n.o.ok && !n.o.nc && (n.o.it.k !== 'gun' || this.slots.some(s => !s))) { const i = n.o; if (i.tent) return; i.tent = 1; this.use(); } }
    },
    abreTela(q) { return this.touch || dedo() ? this.telaCel(q) : O.abreTela.call(this); },
    async telaCel(forca) {
      if (save.cheia === 0 && !forca) return; const D = document.documentElement, R = D.requestFullscreen || D.webkitRequestFullscreen, F = document.fullscreenElement || document.webkitFullscreenElement;
      if (forca && F) { this.saiuT = 1; return (document.exitFullscreen || document.webkitExitFullscreen).call(document); } if (F) return;
      if (!R) { if (forca) toast('Este celular não deixa abrir em tela cheia', 0, 'bad'); return; } try { await R.call(D, { navigationUI: 'hide' }); this.saiuT = 0; } catch (e) { if (forca) toast('O navegador não deixou abrir em tela cheia', 0, 'bad'); return; } try { await screen.orientation.lock('landscape'); } catch (e) {}
    },
    xreset() { O.xreset.call(this); this.alvoT = null; this.fire = false; const m = $('zmais'); if (m) m.hidden = true; },
    hud() {
      const H = $('zhud'), t = !!this.touch; if (this.telaCelo !== t) { this.telaCelo = t; this.bv++; H.classList.toggle('cel', t); } O.hud.call(this); if (!t || this.demo) return; const u = this.ui, c = (this.car || this.fly ? 'v' : '') + (this.build ? 'b' : '') + (this.aim ? 'm' : '') + (this.alvoT ? 'a' : '') + (this.p.sprint > 0.5 ? 'c' : '') + (this.G.melee ? 'f' : '');
      if (u.celc !== c) { u.celc = c; H.classList.toggle('dir', c.includes('v')); H.classList.toggle('obr', !!this.build); H.classList.toggle('corr', c.includes('c')); H.classList.toggle('mao', !!this.G.melee); $('zmirar').classList.toggle('on', !!this.aim); $('zcross').classList.toggle('alvo', c.includes('a')); }
      const n = this.near(), s = !n ? '' : this.car || this.fly || n.t.length > 34 ? n.b : n.t[0].toUpperCase() + n.t.slice(1); if (u.celn !== s) { u.celn = s; $('zbe').dataset.t = s; H.classList.toggle('temuso', !!s); } this.set('zgran', this.p.nades); this.set('zbolso', this.p.wood + ' madeira, ' + this.p.metal + ' sucata');
    },
    xbind() {
      O.xbind.call(this); const st = document.createElement('style'); st.textContent = CSS_CEL + Object.keys(IC).map(k => `#zhud.cel #zpads #${k}::before{background-image:${svg(IC[k])}}`).join(''); document.head.append(st);
      const P = $('zpads'), H = $('zhud'), nov = h => { const t = document.createElement('template'); t.innerHTML = h; return t.content.firstChild; }, bt = (id, t, pai = P) => { const b = nov(`<button id="${id}" type="button">${t}</button>`); pai.append(b); return b; };
      P.prepend(nov('<div id="zfixo" aria-hidden="true"><i></i></div>')); const F = bt('zfogo', 'Atirar'), A = bt('zmirar', 'Mirar'), M = bt('zmaisb', 'Mais'), T = bt('zcheio', 'Tela cheia'), G = nov('<div id="zmais" hidden></div>'); P.append(G); $('zbn').after(nov('<b id="zgran" aria-hidden="true"></b>')); G.append($('zbi')); bt('zmapab', 'Mapa', G).onclick = () => this.map(true); G.append($('zbo'), $('zbg'), $('zbz')); bt('zpran', 'Prancha', G).onclick = () => this.slot(8); bt('zfaca', 'Faca', G).onclick = () => this.slot(7); bt('zlarg', 'Largar arma', G).onclick = () => this.dropHeld(); G.append(nov('<p id="zbolso"></p>'));
      M.onclick = () => { G.hidden = !G.hidden; }; G.addEventListener('click', () => { G.hidden = true; }); A.onclick = () => { this.aim = !this.aim; }; T.onclick = () => this.telaCel(1); F.onclick = () => {};
      // atirar: segura o botão e arrasta para mirar com o mesmo dedo
      let f = null; F.addEventListener('pointerdown', e => { if (mode !== 'zplay') return; f = { i: e.pointerId, x: e.clientX, y: e.clientY }; this.fire = true; this.clk = 0.2; F.classList.add('on'); try { F.setPointerCapture(e.pointerId); } catch (_) {} }); F.addEventListener('pointermove', e => { if (!f || f.i !== e.pointerId) return; this.look.x += e.clientX - f.x; this.look.y += e.clientY - f.y; f.x = e.clientX; f.y = e.clientY; }); for (const t of ['pointerup', 'pointercancel']) F.addEventListener(t, e => { if (f && f.i === e.pointerId) { f = null; this.fire = false; F.classList.remove('on'); } });
      const J = $('zbj'); J.onclick = e => { if (!e.isTrusted || e.pointerType !== 'mouse') return; this.keys.Space = 1; setTimeout(() => this.keys.Space = 0, 120); }; J.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; this.keys.Space = 1; J.t0 = performance.now(); }); for (const t of ['pointerup', 'pointercancel']) J.addEventListener(t, e => { if (e.pointerType !== 'mouse') setTimeout(() => this.keys.Space = 0, Math.max(120 - performance.now() + (J.t0 || 0), 0)); });
      // o "clique" do navegador falha com outro dedo na tela: aqui o toque vale na hora
      const SOLTA = 'zpbtn zbi zmapab zradar zmini zcheio zprox'.split(' '), alvo = e => e.target.closest && e.target.closest('button,#zradar,#zmini,#zprox'), ok = e => e.pointerType !== 'mouse' && mode === 'zplay'; let u = null;
      H.addEventListener('touchstart', e => { const b = alvo(e); if (b && b.id !== 'zsolta' && mode === 'zplay' && e.cancelable) e.preventDefault(); }, { passive: false });
      H.addEventListener('pointerdown', e => { const b = alvo(e); if (!b || !ok(e) || b.id === 'zsolta') return; b.classList.add('ap'); setTimeout(() => b.classList.remove('ap'), 140); if (SOLTA.includes(b.id)) u = b; else b.click(); });
      H.addEventListener('pointerup', e => { const b = u; u = null; if (b && ok(e)) b.click(); }); $('view').addEventListener('pointerdown', () => { G.hidden = true; });
      $('view').addEventListener('pointerup', e => { if (e.pointerType !== 'mouse' && mode === 'zplay' && !this.saiuT && !document.fullscreenElement) { this.saiuT = 1; this.telaCel(); } }); document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) this.saiuT = 1; });
      // toque rápido em cima da coisa pega, abre, fala ou entra, igual ao botão amarelo
      let tq = null; $('view').addEventListener('pointerdown', e => { tq = e.pointerType !== 'mouse' && mode === 'zplay' ? { i: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() } : null; }); $('view').addEventListener('pointerup', e => { const q = tq; if (!q || q.i !== e.pointerId) return; tq = null; const fx = e.clientX / innerWidth, fy = e.clientY / innerHeight; if (mode !== 'zplay' || performance.now() - q.t > 300 || Math.hypot(e.clientX - q.x, e.clientY - q.y) > 14 || fx < 0.24 || fx > 0.76 || fy < 0.18 || this.car || this.fly || this.build || this.G.board) return; const n = this.near(); if (n && n.k !== 'nowolf') this.use(); });
      // menu e opções
      if (dedo()) { const m = nov('<button id="mcheia" type="button">Tela cheia</button>'); m.onclick = () => this.telaCel(1); if (document.documentElement.requestFullscreen) $('menu').append(m); const op = nov('<div class="row zjg"><button id="zauto" type="button"></button><button id="zajuda" type="button"></button></div>'), pinta = () => { $('zauto').textContent = 'Atirar sozinho: ' + (save.auto === 0 ? 'não' : 'sim'); $('zajuda').textContent = 'Ajuda na mira: ' + (save.ajuda === 0 ? 'não' : 'sim'); }; $('zpop').prepend(op); pinta(); $('zauto').onclick = () => { save.auto = save.auto === 0 ? 1 : 0; store(); pinta(); }; $('zajuda').onclick = () => { save.ajuda = save.ajuda === 0 ? 1 : 0; store(); pinta(); }; }
    },
  });

  const CSS_CEL = `
#zfixo,#zfogo,#zmirar,#zmaisb,#zcheio,#zgran,#zmais{display:none}#zcross.alvo i{background:#ff4a36}
#mcheia{position:absolute;right:18px;top:14px}
#zhud.cel{--l:max(14px,env(safe-area-inset-left));--r:max(14px,env(safe-area-inset-right));--b:max(12px,env(safe-area-inset-bottom));--t:max(10px,env(safe-area-inset-top));--v:rgba(14,18,22,.5);-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;font-family:"Barlow Semi Condensed",Figtree,system-ui,sans-serif}
#zhud.cel :is(#zscore,#zmult,#zwave,#zmis,#zkeysh,#zgbox,#zfn,#zlv,#zres,#zslow:empty,#zpet){display:none!important}
#zhud.cel #zpads button{position:absolute;display:grid;place-items:center;width:52px;height:52px;min-height:0;margin:0;padding:0;border:0;border-radius:50%;background:var(--v)!important;color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.42);font-size:0!important;transform:none;touch-action:none}
#zhud.cel #zpads button[hidden],#zhud.cel #zmais[hidden]{display:none}
#zhud.cel #zpads button::before{content:"";position:absolute;inset:23%;background:center/contain no-repeat;filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))}
#zhud.cel #zpads button:is(.ap,.on,:active){background:rgba(255,157,46,.78)!important}
#zhud.cel #zpads #zfogo{width:90px;height:90px;right:calc(var(--r) + 14px);bottom:calc(var(--b) + 24px);background:rgba(226,48,28,.58)!important}#zhud.cel #zpads #zfogo:is(.on,.ap){background:rgba(255,74,46,.92)!important}
#zhud.cel #zpads #zbj{width:60px;height:60px;right:calc(var(--r) + 116px);bottom:var(--b)}
#zhud.cel #zpads #zbc{right:calc(var(--r) + 118px);bottom:calc(var(--b) + 70px)}
#zhud.cel #zpads #zmirar{width:56px;height:56px;right:calc(var(--r) + 66px);bottom:calc(var(--b) + 124px)}
#zhud.cel #zpads #zbr{right:var(--r);bottom:calc(var(--b) + 124px)}
#zhud.cel #zpads #zbn{width:48px;height:48px;right:calc(var(--r) + 186px);bottom:var(--b)}
#zhud.cel #zgran{display:block;position:absolute;right:calc(var(--r) + 184px);bottom:calc(var(--b) + 34px);min-width:18px;height:18px;border-radius:9px;background:#f6efe0;color:#22201a;font:800 13px/18px "Barlow Semi Condensed",Figtree,sans-serif;text-align:center;text-shadow:none;pointer-events:none}
#zhud.cel #zpads :is(#zbb,#zmaisb,#zcheio){width:44px;height:44px;border-radius:12px}
#zhud.cel #zpads #zcheio{left:calc(var(--l) + 172px);top:var(--t)}#zhud.cel #zpads #zmaisb{left:var(--l);top:calc(var(--t) + 78px)}#zhud.cel #zpads #zbb{left:calc(var(--l) + 52px);top:calc(var(--t) + 78px)}
#zhud.cel #zmais{position:absolute;left:calc(var(--l) + 106px);top:calc(var(--t) + 62px);display:grid;grid-template-columns:repeat(4,72px);gap:8px;padding:10px;border-radius:16px;background:rgba(14,18,22,.9);z-index:5;pointer-events:auto}
#zhud.cel #zmais button{position:static;width:72px;height:64px;border-radius:12px;box-shadow:none;background:rgba(255,255,255,.13)!important;font:700 14px/1.05 "Barlow Semi Condensed",Figtree,sans-serif!important;align-content:center;gap:4px}#zhud.cel #zpads #zmais button::before{position:static;width:26px;height:26px}#zhud.cel #zmais p{grid-column:1/-1;margin:0;font-size:15px;font-weight:700;text-align:center}
#zhud.cel #zpads #zbe{display:flex;align-items:center;width:auto;height:52px;min-width:96px;max-width:46vw;padding:0 22px;z-index:1;left:50%;right:auto;top:auto;bottom:calc(var(--b) + 76px);transform:translateX(-50%);border-radius:26px;background:#ffb52e!important;color:#22201a;box-shadow:0 3px 12px rgba(0,0,0,.4)}#zhud.cel #zpads #zbe::before{display:none}#zhud.cel #zpads #zbe::after{content:attr(data-t);font:800 18px/1.05 "Barlow Semi Condensed",Figtree,sans-serif}
#zhud.cel #zpads #zbp{width:90px;height:90px;left:auto;top:auto;right:calc(var(--r) + 14px);bottom:calc(var(--b) + 24px);background:#ffb52e!important;color:#22201a;font:800 17px "Barlow Semi Condensed",Figtree,sans-serif!important}#zhud.cel #zpads #zbp::before{display:none}
#zhud.cel.obr :is(#zfogo,#zmirar,#zbr,#zbn,#zgran,#zbc){display:none!important}#zhud.cel.obr #zpads #zbb{background:rgba(226,48,28,.85)!important}
#zhud.cel.mao :is(#zmirar,#zbr){display:none!important}
#zhud.cel.dir #zpads :is(#zbj,#zbc,#zbr)::before{display:none}#zhud.cel.dir #zpads :is(#zbj,#zbc,#zbr){font:800 15px/1 "Barlow Semi Condensed",Figtree,sans-serif!important;width:62px;height:62px}#zhud.cel.dir :is(#zmirar,#zbn,#zgran,#zbb){display:none!important}#zhud.cel.noar :is(#zfogo,#zbr){display:none!important}#zhud.cel.dir #zpads #zbc{bottom:calc(var(--b) + 72px)}
#zhud.cel #zfixo{display:block;position:absolute;left:calc(var(--l) + 18px);bottom:calc(var(--b) + 12px);width:112px;height:112px;border-radius:50%;box-shadow:inset 0 0 0 2px rgba(255,255,255,.32);background:rgba(14,18,22,.22);pointer-events:none}#zfixo i{position:absolute;left:33px;top:33px;width:46px;height:46px;border-radius:50%;background:rgba(255,255,255,.4)}#zhud.cel #zpads:has(#zstick:not([hidden])) #zfixo{display:none}
#zhud.cel #zstick{background:rgba(14,18,22,.32);box-shadow:inset 0 0 0 2px rgba(255,255,255,.5);pointer-events:none}#zhud.cel.corr #zstick{box-shadow:inset 0 0 0 4px #ff9d2e}
#zhud.cel .zbl{left:var(--l);right:auto;top:var(--t);bottom:auto;width:160px;font-size:0;display:grid;grid-template-columns:44px 1fr;align-items:center;gap:5px 8px}#zhud.cel .zbl>*{margin:0}#zhud.cel .zbl>.zb{grid-area:1/2}#zhud.cel .zbl>.zfb{grid-area:2/2}#zhud.cel #zhp{grid-area:1/1/3/2;font:800 27px/1 "Barlow Semi Condensed",Figtree,sans-serif}#zhud.cel .zbl .zb{height:9px;margin:0;border-radius:9px;background:rgba(0,0,0,.5)}#zhud.cel .zbl .zb div{height:100%;background:#ff5a48!important}#zhud.cel .zbl .zfb div{background:#ff9d2e!important}
#zhud.cel :is(#zbk,#zbq){position:fixed;left:calc(var(--l) + 104px);top:calc(var(--t) + 78px);min-height:44px;padding:0 14px;font:800 16px "Barlow Semi Condensed",Figtree,sans-serif;border-radius:12px;background:#ffb52e;color:#22201a}#zhud.cel #zbk:not([hidden])~#zbq{left:calc(var(--l) + 184px)}
#zhud.cel .ztl{left:var(--l);top:calc(var(--t) + 42px);font:700 15px/1.2 "Barlow Semi Condensed",Figtree,sans-serif}#zhud.cel .ztl :is(#zsup,#zmk){font-size:14px}
#zhud.cel .ztr{right:var(--r);top:var(--t);display:flex;flex-direction:row-reverse;gap:8px;align-items:flex-start}#zhud.cel #zpbtn{width:44px;height:44px;min-height:0;border-radius:12px;background:var(--v)}#zhud.cel #zpbtn svg{fill:#fff;width:15px}
#zhud.cel .zbr{left:0;right:0;bottom:calc(var(--b) + 48px);font-size:0;text-align:center}#zhud.cel .zbr>span{display:none}#zhud.cel #zammo{font:800 20px/1 "Barlow Semi Condensed",Figtree,sans-serif}#zhud.cel.temuso #zammo{opacity:0}
#zhud.cel #zslots:not(.bld){display:flex;flex-wrap:nowrap;justify-content:center;gap:5px;left:calc(50% - 26px);right:auto;top:auto;bottom:var(--b);width:max-content;max-width:none;overflow:visible;transform:translateX(-50%)}#zhud.cel #zslots:not(.bld) button{position:relative;flex:none;display:grid;place-items:center;width:58px;height:42px;min-height:0;min-width:0;margin:0;padding:0;border-radius:10px;clip-path:none;background:var(--v);box-shadow:none;opacity:1}#zhud.cel #zslots:not(.bld) :is(.pica,#slot-kit){width:44px}#zhud.cel #zslots:not(.bld) .on{background:#f6efe0}#zhud.cel #zslots:not(.bld) .vaz{opacity:.45}#zhud.cel #zslots:not(.bld) img{width:88%;height:32px;object-fit:contain;filter:drop-shadow(0 0 1px #fff)}#zhud.cel #zslots:not(.bld) .on img{filter:none}#zhud.cel #zslots:not(.bld) b{position:absolute;right:4px;bottom:1px;font:800 14px/1 "Barlow Semi Condensed",Figtree,sans-serif}
#zhud.cel #zslots.bld{top:auto;left:calc(var(--l) + 140px);right:calc(var(--r) + 190px);bottom:var(--b);width:auto;transform:none;display:flex;overflow-x:auto;justify-content:flex-start;pointer-events:auto}#zhud.cel #zslots.bld button{flex:none}
#zhud.cel #ztip{left:50%!important;top:calc(var(--t) + 62px)!important;bottom:auto!important;max-width:min(360px,46vw)!important;padding:6px 14px;font:700 15px/1.25 "Barlow Semi Condensed",Figtree,sans-serif;border-radius:10px;background:rgba(14,18,22,.72);color:#fff}#zhud.cel.temuso #ztip{display:none}
#zhud.cel #zguia{top:calc(var(--t) + 62px);max-width:min(340px,46vw);background:rgba(14,18,22,.8);border-radius:12px}#zhud.cel:has(#zguia:not([hidden])) #ztip{display:none}
#zhud.cel #ztoasts{top:30%}#zhud.cel #ztoasts :is(.toast,div){font:800 18px/1.15 "Barlow Semi Condensed",Figtree,sans-serif}#zhud.cel #ztoasts .toast.big{font-size:26px}
#zhud.cel #zradio{left:50%;right:auto;transform:translateX(-50%);bottom:calc(var(--b) + 76px);width:min(320px,44vw);background:rgba(14,18,22,.8)}#zhud.cel.temuso #zradio{bottom:calc(var(--b) + 138px)}
@media(orientation:landscape) and (max-width:700px){#zhud.cel #zfixo{left:calc(var(--l) - 4px)}#zhud.cel #zslots:not(.bld) .arma{width:46px}#zhud.cel #zslots:not(.bld) :is(.pica,#slot-kit){width:38px}#zhud.cel #zslots:not(.bld){left:calc(50% - 34px);gap:3px}#zhud.cel #zpads #zbn{bottom:calc(var(--b) + 62px);right:calc(var(--r) + 178px)}#zhud.cel #zgran{bottom:calc(var(--b) + 96px);right:calc(var(--r) + 176px)}}
@media(orientation:portrait){#zhud.cel #zslots:not(.bld){left:50%;bottom:calc(var(--b) + 196px)}#zhud.cel .zbr{bottom:calc(var(--b) + 244px)}#zhud.cel #zpads #zbe{bottom:calc(var(--b) + 274px);max-width:80vw}#zhud.cel #zpads #zbn{right:calc(var(--r) + 122px);bottom:calc(var(--b) + 132px)}#zhud.cel #zgran{right:calc(var(--r) + 120px);bottom:calc(var(--b) + 164px)}#zhud.cel #zmais{left:var(--l);top:calc(var(--t) + 130px)}#zhud.cel :is(#ztip,#zguia){top:calc(var(--t) + 190px)!important;max-width:84vw!important}#zhud.cel #zpads #zcheio{left:calc(var(--l) + 104px);top:calc(var(--t) + 78px)}#zhud.cel :is(#zbk,#zbq){top:calc(var(--t) + 130px);left:var(--l)}#zhud.cel #zbk:not([hidden])~#zbq{left:calc(var(--l) + 84px)}#zhud.cel #zslots.bld{left:var(--l);right:var(--r);bottom:calc(var(--b) + 196px)}#zhud.cel #zradio{width:84vw;bottom:calc(var(--b) + 340px)}}

`;
}
