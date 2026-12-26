// Objetivo: o que fazer agora, grande, no meio e no alto da tela. A cada passo novo o quadro abre no meio com o porquê e o como; depois encolhe.
{
  const { hud, xbind, xreset } = Z, tq = (a, b) => Z.touch ? b : a, texto = v => typeof v === 'function' ? v(Z) : v || '';
  // por que esta missão existe, em uma frase
  const PORQUE = {
    praia: 'Você acordou sozinho na praia. A Bia, uma piloto, fala com você pelo rádio e ensina o básico.',
    bau: 'Você só tem uma pistola. Toda casa tem um baú com arma, comida e munição.',
    luta: 'Os zumbis já ouviram você. Treine a mira e se defenda.',
    casa: 'De noite eles atacam. Você precisa de um lugar para morar e se proteger.',
    noite1: 'É a primeira noite. Aguente no acampamento até o sol nascer.',
    cercado: 'Um homem está gritando por socorro. É o Tião, mecânico. Salve e leve ele para o seu acampamento.',
    oficina: 'O Tião tem um buggy quebrado. Ache as peças, conserte e o carro é seu.',
    chase: 'Um zumbi caiu no volante da caminhonete do Tião e fugiu com um motor turbo. Pegue o motor de volta.',
    zeca: 'Na cidade tem uma maleta com o código da antena. Com a antena vocês chamam o resgate.',
    kombi: 'A Dona Cida dirige a Kombi e traz a doutora Íris com a vacina. Ela dirige, você limpa o caminho.',
    ninhos: 'Os zumbis nascem em ninhos na floresta. Sem os ninhos, a doutora ganha tempo para a vacina.',
    apagao: 'A Nina, de 12 anos, está presa numa loja de rádio. Religue a luz para ela conseguir sair.',
    areia: 'Tem uma gravação da Bia num caminhão perdido na tempestade de areia. Descubra o que ela esconde.',
    mesa: 'Um soldado está preso em cima de uma pedra. Só dá para chegar voando: conserte o helicóptero.',
    defesa: 'O Coronel zumbi mandou uma tropa atacar sua casa. Se o gerador cair, vocês ficam sem rádio.',
    traidor: 'Alguém abriu o portão por dentro, e o Zeca sumiu. Descubra o que aconteceu.',
    morro: 'Para chamar o resgate é preciso ligar a antena no alto do morro. Lá em cima o frio mata.',
    lua: 'Na lua de sangue eles ficam mais rápidos e mais bravos. Sobreviva até amanhecer.',
    coronel: 'Enquanto o Coronel estiver de pé, o helicóptero da Bia não consegue pousar. Acabe com ele.',
    adeus: 'A Bia está vindo buscar vocês. Segure a antena até ela pousar.',
  };
  // como se faz cada tipo de passo
  const COMO = {
    usa: () => 'Siga a seta, chegue bem perto e ' + tq(`aperte ${kn('KeyE')}.`, 'toque no botão que aparecer.'), conversa: () => 'Chegue perto da pessoa e ' + tq(`aperte ${kn('KeyE')}.`, 'toque em Falar.'), alvos: () => 'Mire e atire em cada alvo.', cerco: () => 'Vá até lá e mate todos os zumbis em volta.',
    resgate: () => 'Ande na frente devagar: a pessoa segue você. Mate quem atacar ela.', pecas: () => 'São 3 lugares. Mate os guardas e pegue a peça em cada um.', conserta: () => tq(`Encoste no veículo e segure ${kn('KeyE')}.`, 'Encoste no veículo e toque em Consertar.'), persegue: () => 'Entre num carro, alcance e bata nele. Atirar também funciona.',
    vai: () => 'Siga a seta até chegar lá.', quieto: () => 'Eles estão dormindo. ' + tq(`Segure ${kn('KeyC')} para andar agachado, sem correr nem atirar.`, 'Ande agachado, sem correr nem atirar.'), escolta: () => 'Vá na frente. O carro só anda sem zumbi por perto e com você junto.', ninho: () => 'Atire na bola vermelha que pulsa no chão.',
    areia: () => 'Siga o apito: quanto mais rápido, mais perto.', defesa: () => 'Construa paredes e torretas antes da onda. Não deixe o gerador cair.', defende: () => 'Fique dentro da área e mate quem subir.', noite: () => 'Fique perto da base e mate todos até amanhecer.', constroi: () => tq(`Aperte ${kn('KeyB')}, mire no chão e clique.`, 'Toque em Construir, mire no chão e toque em Colocar.'),
    nevasca: () => 'Vá de fogueira em fogueira. Pare em cada uma para se esquentar.', desaba: () => 'Corra para longe sem parar.', chefao: () => 'Quebre as duas antenas do escudo dele. Depois atire nas costas.',
  };
  let E, C, chave = null, mi = -1, aber = 0, fim = 0, feita = '', ult = 0; const poe = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  Object.assign(Z, {
    PORQUE, COMO,
    xreset() { chave = null; mi = -1; aber = fim = 0; xreset.call(this); },
    hud() {
      hud.call(this); const V = this.hvis, h = this.hist, M = this.mis && this.mis(), G = this.demo ? null : this.guiaT(), agora = this.t, dt = clamp(agora - ult, 0, 0.2); ult = agora; 
      const on = !this.demo && !!V && !!V.a1 && !this.build, fala = !!(this.fal || this.fala && this.fala.length || this.ft > 0); $('zprox').classList.toggle('some', on); if (!on) { E.hidden = true; return; } const s = this.passo(), camp = s && M && V.v === 0 && /^Miss/.test(V.a0), k = camp ? h.m + '.' + h.s : V.a0 + V.a1.replace(/[\d.,%]+/g, '');
      if (camp && mi >= 0 && h.m === mi + 1 && !fala) { fim = 3; feita = CAMP[mi].t; } if (camp) mi = h.m; if (k !== chave) { chave = k; aber = camp ? 5.5 : 3; } if (fala) { E.hidden = true; if (camp && aber > 0) aber = 5.5; fim = 0; return; } // uma coisa por vez: primeiro a pessoa fala, depois aparece o que fazer
      if (fim > 0) fim -= dt; else aber -= dt; const grande = (fim > 0 || aber > 0) && !this.car, S = E.dataset; if (S.g !== (grande ? '1' : '0')) S.g = grande ? '1' : '0'; if (S.f !== (fim > 0 ? '1' : '0')) S.f = fim > 0 ? '1' : '0'; E.hidden = false;
      const a = V.a, d = a && a[2] > 4 ? Math.round(a[2]) + ' m' : ''; poe(C.cab, fim > 0 ? 'Missão cumprida: ' + feita : camp ? `Missão ${h.m + 1} de ${CAMP.length}: ${M.t}` : V.a0); poe(C.obj, fim > 0 ? 'Próxima: ' + M.t : V.a1.charAt(0).toUpperCase() + V.a1.slice(1));
      const pp = this.coPapel ? this.coPapel() : null, como = camp && COMO[s.k] ? COMO[s.k]() : ''; poe(C.pq, ''); poe(C.como, fim > 0 ? '' : grande ? como || V.a2 || '' : V.tecla || !/^[\d,.]+ k?m\b/.test(V.a2 || '') ? V.a2 || '' : ''); C.como.classList.toggle('tecla', !!V.tecla && fim <= 0);
      poe(C.eu, pp && fim <= 0 ? 'Sua parte: ' + pp[0] : ''); poe(C.el, pp && fim <= 0 ? pp[1] : ''); poe(C.d, d); C.seta.hidden = !d; if (d) { const q = this.rl && G && this.rl[0] || a, p = this.p; C.seta.style.transform = `rotate(${(Math.atan2(q[0] - p.x, p.z - q[1]) + p.yaw).toFixed(2)}rad)`; }
      const b = V.bar >= 0 && fim <= 0; C.bar.hidden = !b; if (b) C.bar.firstChild.style.width = Math.round(clamp(V.bar, 0, 1) * 100) + '%';
    },
    xbind() {
      xbind.call(this); E = document.createElement('div'); E.id = 'zfoco'; E.hidden = true; E.setAttribute('role', 'status'); E.innerHTML = '<small></small><div class="ln"><svg viewBox="0 0 24 24"><path d="M12 2 20 21 12 16.5 4 21z"/></svg><strong></strong><b></b></div><p class="pq"></p><p class="como"></p><p class="eu"></p><p class="el"></p><i><u></u></i>'; $('zhud').append(E);
      const q = s => E.querySelector(s); C = { cab: q('small'), seta: q('svg'), obj: q('strong'), d: q('b'), pq: q('.pq'), como: q('.como'), eu: q('.eu'), el: q('.el'), bar: q('i') }; $('zhud').append($('zradio'));
    },
  });
  const st = document.createElement('style'); st.textContent = `
#zfoco{position:absolute;left:50%;top:92px;transform:translateX(-50%);box-sizing:border-box;width:max-content;max-width:min(600px,46vw);padding:9px 20px 11px;border-radius:12px;background:rgba(14,17,20,.74);color:#fff;text-align:center;pointer-events:none;font-family:"Barlow Semi Condensed",Figtree,sans-serif;transition:top .25s ease-out;z-index:2}
#zfoco[hidden]{display:none}#zfoco small{display:block;font-weight:700;font-size:15px;line-height:1.2;color:#ffb75c}#zfoco .ln{display:flex;align-items:center;justify-content:center;gap:10px}#zfoco svg{flex:none;width:21px;height:21px;fill:#ffb75c}#zfoco svg[hidden]{display:none}#zfoco strong{font-weight:800;font-size:23px;line-height:1.15;text-wrap:balance}#zfoco b{flex:none;font-weight:800;font-size:19px;color:#ffd9a3}#zfoco b:empty{display:none}
#zfoco p{margin:4px 0 0;font-weight:600;font-size:17px;line-height:1.25;text-wrap:balance}#zfoco p:empty{display:none}#zfoco .pq{color:#d9dee3}#zfoco .como.tecla{color:#ffd166;font-weight:800;font-size:19px}#zfoco .eu{color:#8ff0a8;font-weight:800;font-size:18px}#zfoco .el{color:#9fdcff}
#zfoco i{display:block;height:6px;margin-top:8px;border-radius:6px;background:rgba(255,255,255,.2);overflow:hidden}#zfoco i[hidden]{display:none}#zfoco u{display:block;height:100%;background:#ffb75c}
#zfoco[data-g="1"]{top:15%;width:min(620px,88vw);max-width:none;padding:18px 28px 20px;background:rgba(14,17,20,.88)}#zfoco[data-g="1"] small{font-size:19px}#zfoco[data-g="1"] strong{font-size:34px}#zfoco[data-g="1"] .pq{font-size:20px;margin-top:8px}#zfoco[data-g="1"] .como{font-size:20px;color:#ffd166;font-weight:700}#zfoco[data-f="1"] small{color:#8ff0a8}
#zprox.some{display:none!important}
#zhud #zradio{position:absolute!important;left:50%!important;right:auto!important;top:auto!important;bottom:21%!important;transform:translateX(-50%)!important;box-sizing:border-box;width:min(640px,86vw)!important;max-width:none!important;margin:0!important;display:grid;grid-template-columns:86px 1fr;gap:18px;align-items:center;padding:14px 22px 14px 14px!important;border-radius:14px!important;background:rgba(14,17,20,.88)!important;color:#fff;text-align:left;z-index:3}
#zhud #zradio[hidden]{display:none!important}#zhud #zradio img{width:86px!important;height:86px!important;border-radius:10px}#zhud #zradio strong{display:block;font:800 20px/1.2 "Barlow Semi Condensed",Figtree,sans-serif!important;color:#ffb75c}#zhud #zradio p{margin:2px 0 0!important;font:600 23px/1.28 "Barlow Semi Condensed",Figtree,sans-serif!important;text-wrap:pretty}
#zhud:has(#zradio:not([hidden])) #ztip{visibility:hidden}
@media(max-width:860px),(max-height:560px){#zfoco{top:6px;max-width:44vw;padding:4px 12px 6px}#zfoco small{font-size:11px}#zfoco strong{font-size:15px}#zfoco b{font-size:13px}#zfoco svg{width:15px;height:15px}#zfoco p,#zfoco .como.tecla{font-size:13px;margin-top:2px}#zfoco i{height:4px;margin-top:4px}#zfoco[data-g="1"]{top:17%;width:min(400px,52vw);padding:9px 14px 11px}#zfoco[data-g="1"] small{font-size:13px}#zfoco[data-g="1"] strong{font-size:20px}#zfoco[data-g="1"] :is(.pq,.como){font-size:14px;margin-top:4px}#zfoco .eu,#zfoco .el{font-size:14px}#zhud #zradio{width:min(390px,50vw)!important;grid-template-columns:46px 1fr;gap:10px;padding:7px 12px 7px 7px!important;bottom:9%!important}#zhud #zradio img{width:46px!important;height:46px!important}#zhud #zradio strong{font-size:14px!important}#zhud #zradio p{font-size:15px!important;line-height:1.2!important}}
@media(orientation:portrait) and (max-width:860px){#zfoco{top:150px;max-width:88vw}#zfoco[data-g="1"]{top:30%;width:88vw}#zhud #zradio{width:88vw!important;bottom:44%!important}}
@media(prefers-reduced-motion:reduce){#zfoco{transition:none}}`; document.head.append(st);
}