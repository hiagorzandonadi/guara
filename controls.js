// Comandos personalizáveis. O jogo inteiro continua lendo a tecla padrão; aqui a tecla apertada é traduzida antes de chegar nele.
const ACTS = [
  ['Andar', [['KeyW', 'Frente'], ['KeyS', 'Trás'], ['KeyA', 'Esquerda'], ['KeyD', 'Direita'], ['ControlLeft', 'Disparar'], ['Space', 'Pular'], ['ShiftLeft', 'Correr'], ['KeyC', 'Agachar; correndo, deslizar']]],
  ['Lutar', [['KeyR', 'Recarregar'], ['KeyG', 'Granada'], ['KeyH', 'Kit de vida'], ['KeyT', 'Câmera lenta'], ['Mouse3', 'Deitar a arma para a esquerda'], ['Mouse4', 'Deitar a arma para a direita']]],
  ['Itens', [['KeyE', 'Pegar, abrir e entrar'], ['KeyQ', 'Largar a arma'], ['Tab', 'Inventário'], ['KeyF', 'Picareta'], ['KeyV', 'Karambit'], ['KeyX', 'Jogar ou guardar a prancha']]],
  ['Mundo', [['KeyB', 'Construir'], ['KeyM', 'Mapa'], ['Enter', 'Chamar a noite'], ['KeyJ', 'Mostrar ou esconder os atalhos']]]];
const KDEF = ACTS.flatMap(g => g[1].map(a => a[0])), KNAME = { Space: 'Espaço', ControlLeft: 'Ctrl', ShiftLeft: 'Shift', AltLeft: 'Alt', AltRight: 'Alt Gr', CapsLock: 'Caps Lock', Tab: 'Tab', Enter: 'Enter', Backspace: 'Apagar', Delete: 'Delete', Insert: 'Insert', Home: 'Home', End: 'End', PageUp: 'Page Up', PageDown: 'Page Down', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Mouse1: 'Clique da roda', Mouse3: 'Botão lateral de trás', Mouse4: 'Botão lateral da frente' };
const kphys = c => ({ ControlRight: 'ControlLeft', ShiftRight: 'ShiftLeft', NumpadEnter: 'Enter' }[c] || c);
const kcur = c => (save.keys && save.keys[c] && !/^(Control|Alt)/.test(save.keys[c].c) && save.keys[c]) || (c === 'ControlLeft' ? { c: 'Mouse0', n: 'Clique' } : null) || { c, n: KNAME[c] || c.replace('Key', '') };
const kn = c => kcur(c).n; // nome da tecla que faz a ação hoje
const kcanon = code => { const p = kphys(code), a = KDEF.find(c => kcur(c).c === p); return a || (KDEF.includes(p) ? 'None' : code); };

const Keys = {
  wait: null,
  get open() { return !$('zkeys').hidden; },
  show() { this.wait = null; this.msg(''); this.draw(); show('zkeys'); },
  close() { this.wait = null; show(mode === 'zpause' ? 'zpause' : 'menu'); },
  msg(t) { $('zkmsg').textContent = t; },
  draw() {
    $('zklist').innerHTML = ACTS.map(([t, l]) => `<section><h3>${t}</h3>${l.map(([c, n]) => `<div class="kr"><span id="kl-${c}">${n}</span><button data-k="${c}" id="k-${c}" aria-labelledby="kl-${c} k-${c}" class="${this.wait === c ? 'wait' : ''}">${this.wait === c ? 'Aperte a tecla' : kn(c)}</button></div>`).join('')}</section>`).join('');
    $('zkhelp').innerHTML = [['KeyW', 'KeyA', 'KeyS', 'KeyD'].map(kn).join(' ') + ' anda', kn('KeyE') + ' pega e abre', kn('KeyB') + ' constrói', kn('Tab') + ' abre o inventário', kn('KeyM') + ' abre o mapa', kn('KeyR') + ' recarrega', kn('KeyG') + ' joga granada', kn('KeyH') + ' usa kit de vida'].map(s => `<span>${s}</span>`).join('');
  },
  name(a) { return ACTS.flatMap(g => g[1]).find(q => q[0] === a)[1]; },
  put(a, v) { const K = save.keys || (save.keys = {}); if (v.c === a) delete K[a]; else K[a] = v; },
  set(code, name) {
    const a = this.wait, p = kphys(code); if (/^Digit/.test(p)) return this.msg('Os números já escolhem os espaços e as peças. Aperte outra tecla.'); if (/^(Control|Alt)/.test(p)) return this.msg('Ctrl e Alt fecham ou trocam a aba do navegador, por isso ficam fora do jogo. Aperte outra tecla.'); if (/^(Meta|F\d+$)/.test(p) || !p) return this.msg('Essa tecla é do navegador. Aperte outra.');
    const v = { c: p, n: KNAME[p] || (name && name.length === 1 ? name.toUpperCase() : p.replace(/^Key/, '').replace('Numpad', 'Num ')) }, old = kcur(a), o = KDEF.find(c => c !== a && kcur(c).c === p); this.put(a, v); if (o) this.put(o, old);
    this.wait = null; store(); Z.bv++; this.msg(o ? `${this.name(a)} ficou em ${v.n}. ${this.name(o)} passou para ${old.n}.` : `${this.name(a)} ficou em ${v.n}.`); this.draw(); $('k-' + a).focus(); Snd.play('ui');
  },
};
const tilt = c => { if (mode === 'zplay') { const s = c === 'Mouse3' ? -1 : 1; Z.gside = Z.gside === s ? 0 : s; } };
for (const t of ['keydown', 'keyup']) addEventListener(t, e => {
  if (e.canon) return;
  if (Keys.open) { e.stopImmediatePropagation(); if (t === 'keyup') return; if (Keys.wait) { e.preventDefault(); if (e.repeat) return; if (e.code === 'Escape') { Keys.wait = null; Keys.msg(''); Keys.draw(); } else Keys.set(e.code, e.key); } else if (e.code === 'Escape') Keys.close(); return; }
  if (!Z.on || Z.demo || mode[0] !== 'z') return; const c = kcanon(e.code); if (c === e.code) return;
  Object.defineProperty(e, 'code', { value: c }); if (mode === 'zplay') e.preventDefault(); if (/^Mouse/.test(c)) { e.stopImmediatePropagation(); if (t === 'keydown' && !e.repeat) tilt(c); }
}, true);
for (const t of ['mousedown', 'mouseup', 'auxclick']) addEventListener(t, e => {
  const b = e.button; if (b === 0 || b === 2) return; if (Keys.open) { e.preventDefault(); e.stopImmediatePropagation(); if (t === 'mousedown' && Keys.wait) Keys.set('Mouse' + b); return; }
  if (!Z.on || Z.demo || mode[0] !== 'z') return; e.preventDefault(); e.stopImmediatePropagation(); if (t === 'auxclick') return; const c = kcanon('Mouse' + b); if (/^Mouse[34]$/.test(c)) { if (t === 'mousedown') tilt(c); return; } if (c === 'None') return; if (c === 'Mouse1') { if (t === 'mousedown' && mode === 'zplay' && !Z.car && !Z.fly && !Z.climb) Z.empurra(); return; }
  const k = new KeyboardEvent(t === 'mousedown' ? 'keydown' : 'keyup', { code: c, bubbles: true, cancelable: true }); k.canon = true; document.body.dispatchEvent(k);
}, true);
{ const xb = Z.xbind; Z.xbind = function () { xb.call(this);
$('zklist').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; Keys.wait = b.dataset.k; Keys.msg('Aperte a tecla ou o botão do mouse que você quer. Esc cancela.'); Keys.draw(); if (document.activeElement) document.activeElement.blur(); };
$('zkeyb').onclick = $('mkeys').onclick = () => Keys.show(); $('zkx').onclick = () => Keys.close(); $('zkr').onclick = () => { delete save.keys; Keys.wait = null; store(); Z.bv++; Keys.msg('Tudo voltou ao padrão.'); Keys.draw(); };
}; }
{ const pause0 = Z.pause; Z.pause = function (v) { if (v) Keys.draw(); pause0.call(this, v); }; }
