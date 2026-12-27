// Música da tela de carregamento. É uma só, escolhida pelos criadores; dá para desligar e mudar o volume. Entra antes do jogo carregar.
var TRILHA = (function () {
  var CH = 'guara-trilha', cfg = { m: 'sim', v: 70 }, ctx = null, vol = null, atual = null, quer = 0, vez = 0, pronta = null, botao = null; try { Object.assign(cfg, JSON.parse(localStorage.getItem(CH))); } catch (e) {} if (cfg.m !== 'nada') cfg.m = 'sim'; delete cfg.n;
  var guarda = function () { try { localStorage.setItem(CH, JSON.stringify(cfg)); } catch (e) {} }, alvo = function () { return Math.pow(cfg.v / 100, 1.6) * 0.9; };
  var liga = function () { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); vol = ctx.createGain(); vol.connect(ctx.destination); ctx.onstatechange = pinta; } return ctx; };
  var pega = function () { return fetch('abertura.mp3').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { return new Promise(function (ok, no) { liga().decodeAudioData(b, ok, no); }); }); };
  var cala = function (seg) { vez++; quer = 0; var a = atual; atual = null; if (!a) return; seg = seg || 0.15; var t = ctx.currentTime; a.g.gain.cancelScheduledValues(t); a.g.gain.setValueAtTime(a.g.gain.value, t); a.g.gain.linearRampToValueAtTime(0, t + seg); a.s.stop(t + seg + 0.05); };
  var toca = function () { cala(0.12); quer = 1; var eu = vez; pinta(); liga(); if (ctx.state !== 'running') ctx.resume().catch(function () {}); vol.gain.value = alvo(); pronta = pronta || pega(); return pronta.then(function (b) { if (eu !== vez) return; var s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; s.loopStart = 0.2; s.loopEnd = 48.21; s.connect(g); g.connect(vol); s.start(); atual = { s: s, g: g }; pinta(); }).catch(function () { pronta = null; }); };
  var parado = function () { return !!quer && !!atual && ctx.state !== 'running'; }, destrava = function () { if (parado()) ctx.resume().then(pinta, function () {}); };
  function pinta() { if (!botao) return; var t = parado() ? 'Toque para ligar a música' : quer ? 'Desligar a música' : 'Ligar a música'; if (botao.lastChild.textContent !== t) botao.lastChild.textContent = t; }
  var A = { ligada: function () { return cfg.m !== 'nada'; }, tocando: function () { return !!atual && !parado(); }, volume: function (v) { if (v === undefined) return cfg.v; cfg.v = v; guarda(); if (vol) vol.gain.value = alvo(); },
    // nas Configurações: toca um pedaço e para sozinha
    amostra: function (sim) { clearTimeout(A.am); cfg.m = sim ? 'sim' : 'nada'; guarda(); if (!sim) return cala(0.4); toca(); A.am = setTimeout(function () { cala(1.2); }, 14000); }, chega: function () { clearTimeout(A.am); cala(0.4); } };
  A.abertura = function (caixa) {
    var mudo = false; try { mudo = JSON.parse(localStorage.getItem('guara-save-1')).mute; } catch (e) {} botao = document.createElement('button'); botao.type = 'button'; botao.id = 'ltri'; botao.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><circle cx="6" cy="18" r="3.2" fill="currentColor"/><circle cx="17" cy="16" r="3.2" fill="currentColor"/></svg><span></span>'; caixa.append(botao);
    botao.onclick = function () { if (parado()) return destrava(); if (quer) { cfg.m = 'nada'; cala(0.3); } else { cfg.m = 'sim'; toca(); } guarda(); pinta(); }; var g = function (e) { if (!botao.contains(e.target)) destrava(); }; addEventListener('pointerdown', g); addEventListener('keydown', g); if (mudo || cfg.m === 'nada') pinta(); else toca();
    A.fim = function () { removeEventListener('pointerdown', g); removeEventListener('keydown', g); botao = null; cala(parado() ? 0.05 : 3.2); };
  };
  return A;
})();
