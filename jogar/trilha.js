// Música da tela de carregamento e do lobby. É uma só, escolhida pelos criadores; dá para desligar e mudar o volume. Entra antes do jogo carregar.
// abertura.mp3 é um pedaço curto que dá a volta sem emenda. No lobby, a música inteira (lobby.mp3) entra por cima no mesmo ponto.
var TRILHA = (function () {
  var CH = 'guara-trilha', INI = 0.2, FIM = 48.21, cfg = { m: 'sim', v: 70 }, ctx = null, vol = null, atual = null, quer = 0, vez = 0, pronta = null, longa = null, trocando = 0, botao = null, painel = null, lobby = 0, prova = 0;
  try { Object.assign(cfg, JSON.parse(localStorage.getItem(CH))); } catch (e) {} if (cfg.m !== 'nada') cfg.m = 'sim'; delete cfg.n;
  var NOTA = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><circle cx="6" cy="18" r="3.2" fill="currentColor"/><circle cx="17" cy="16" r="3.2" fill="currentColor"/><path class="x" d="M3 3l18 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
  var guarda = function () { try { localStorage.setItem(CH, JSON.stringify(cfg)); } catch (e) {} }, alvo = function () { return Math.pow(cfg.v / 100, 1.6) * (lobby ? 0.55 : 0.9); }, nivela = function (t) { if (vol) vol.gain.setTargetAtTime(alvo(), ctx.currentTime, t || 0.03); };
  var liga = function () { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); vol = ctx.createGain(); vol.gain.value = alvo(); vol.connect(ctx.destination); ctx.onstatechange = pinta; } return ctx; };
  var pega = function () { return fetch('abertura.mp3').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { return new Promise(function (ok, no) { liga().decodeAudioData(b, ok, no); }); }); };
  var some = function (a, seg) { var t = ctx.currentTime; a.g.gain.cancelScheduledValues(t); a.g.gain.setValueAtTime(a.g.gain.value, t); a.g.gain.linearRampToValueAtTime(0, t + seg); if (a.el) setTimeout(function () { a.el.pause(); a.n.disconnect(); a.el.removeAttribute('src'); }, seg * 1000 + 80); else a.s.stop(t + seg + 0.05); };
  var cala = function (seg) { vez++; quer = 0; trocando = 0; var a = atual; atual = null; if (a) some(a, seg || 0.15); pinta(); };
  var toca = function () { cala(0.12); quer = 1; var eu = vez; pinta(); liga(); if (ctx.state !== 'running') ctx.resume().catch(function () {}); nivela(); pronta = pronta || pega(); return pronta.then(function (b) { if (eu !== vez) return; var s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; s.loopStart = INI; s.loopEnd = FIM; s.connect(g); g.connect(vol); s.start(); atual = { s: s, g: g, t: ctx.currentTime }; pinta(); }).catch(function () { pronta = null; }); };
  var ponto = function (a) { var p = ctx.currentTime - a.t; return p < FIM ? p : INI + (p - INI) % (FIM - INI); };
  // passa do pedaço curto para a música inteira, no mesmo ponto
  var inteira = async function () {
    if (trocando || !atual || atual.el || ctx.state !== 'running') return; trocando = 1; var eu = vez, a = atual;
    try {
      longa = longa || fetch('lobby.mp3').then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { return URL.createObjectURL(b); }); var url = await longa; if (eu !== vez) return;
      var el = new Audio(url), g = ctx.createGain(), n = ctx.createMediaElementSource(el), d = 0.04; el.loop = true; g.gain.value = 0; n.connect(g); g.connect(vol);
      for (var i = 0; i < 4; i++) { el.currentTime = ponto(a) + d; if (el.paused) await el.play(); await new Promise(function (r) { setTimeout(r, 350); }); if (eu !== vez) { el.pause(); return; } var e = ponto(a) - el.currentTime; if (Math.abs(e) < 0.025) break; d += e; if (Math.abs(d) > 1) d = 0.04; }
      var t = ctx.currentTime; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 0.25); some(a, 0.25); atual = { el: el, n: n, g: g, erro: e };
    } catch (x) { longa = null; if (eu === vez) setTimeout(function () { if (eu === vez) trocando = 0; }, 20000); }
  };
  var parado = function () { return !!quer && !!atual && ctx.state !== 'running'; }, destrava = function () { if (parado()) ctx.resume().then(pinta, function () {}); };
  var alterna = function () { if (parado()) return destrava(); cfg.m = quer ? 'nada' : 'sim'; guarda(); if (quer) cala(0.3); else { if (lobby && save.mute) $('mute').click(); toca(); } pinta(); };
  function pinta() {
    var t = parado() ? 'Toque para ligar a música' : quer ? 'Desligar a música' : 'Ligar a música';
    if (botao) { if (botao.lastChild.textContent !== t) botao.lastChild.textContent = t; botao.setAttribute('aria-label', t); botao.classList.toggle('mudo', !quer); }
    if (painel) { var b = painel.firstChild, r = painel.lastChild; b.setAttribute('aria-label', t); b.title = t; painel.classList.toggle('mudo', !quer); if (+r.value !== cfg.v) r.value = cfg.v; r.style.setProperty('--v', cfg.v + '%'); }
  }
  var A = { ligada: function () { return cfg.m !== 'nada'; }, tocando: function () { return !!atual && !parado(); }, estado: function () { return { inteira: !!(atual && atual.el), erro: atual && atual.erro, lobby: lobby, vol: vol && +vol.gain.value.toFixed(3) }; }, volume: function (v) { if (v === undefined) return cfg.v; cfg.v = v; guarda(); nivela(); pinta(); },
    // nas Configurações: fora do lobby toca um pedaço e para sozinha
    amostra: function (sim) { clearTimeout(A.am); cfg.m = sim ? 'sim' : 'nada'; guarda(); if (!sim) { prova = 0; return cala(0.4); } if (quer) return; toca(); if (mode === 'menu') return; prova = 1; A.am = setTimeout(function () { prova = 0; cala(1.2); }, 14000); },
    chega: function () { clearTimeout(A.am); if (prova) { prova = 0; cala(0.4); } } };
  A.abertura = function (caixa) {
    var mudo = false; try { mudo = JSON.parse(localStorage.getItem('guara-save-1')).mute; } catch (e) {} botao = document.createElement('button'); botao.type = 'button'; botao.id = 'ltri'; botao.innerHTML = NOTA + '<span></span>'; caixa.append(botao); botao.onclick = alterna;
    var g = function (e) { if (!(e.target.closest && e.target.closest('#ltri,#mtri button'))) destrava(); }; addEventListener('pointerdown', g); addEventListener('keydown', g); if (mudo || cfg.m === 'nada') pinta(); else toca();
  };
  // carregou: a música continua no lobby, mais baixa, e some quando a partida começa
  A.fim = function () {
    botao = null; lobby = 1; nivela(0.9); painel = document.createElement('div'); painel.id = 'mtri'; painel.innerHTML = '<button type="button">' + NOTA + '</button><input type="range" min="0" max="100" step="5" aria-label="Volume da música">'; $('menu').append(painel); painel.firstChild.onclick = alterna;
    painel.lastChild.oninput = function () { A.volume(+this.value); if (!quer && cfg.v > 0) { cfg.m = 'sim'; guarda(); if (save.mute) $('mute').click(); toca(); } }; painel.lastChild.onkeydown = function (e) { e.stopPropagation(); }; pinta();
    document.addEventListener('visibilitychange', function () { if (!ctx || !quer) return; if (document.hidden) { ctx.suspend(); if (atual && atual.el) atual.el.pause(); } else { ctx.resume().catch(function () {}); if (atual && atual.el) atual.el.play().catch(function () {}); } });
    setInterval(function () { if (document.hidden) return; var q = mode === 'menu' && !save.mute && cfg.m !== 'nada'; if (q && !quer) toca(); else if (!q && quer && !prova) { cala(mode === 'menu' ? 0.4 : 1.6); if (mode !== 'menu') pronta = null; } if (q && quer) inteira(); Snd.songs = !!save.music && !(q && quer); }, 250);
  };
  return A;
})();
