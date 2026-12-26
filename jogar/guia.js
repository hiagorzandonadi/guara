// Guia na tela: ensina uma coisa por vez, e só passa quando a pessoa faz. N pula, a pausa traz de volta.
{
  const hud = Z.hud, xbind = Z.xbind, xreset = Z.xreset, inv = Z.inv, K = (...c) => c.map(k => `<kbd>${kn(k)}</kbd>`).join(''), T = t => `<kbd>${t}</kbd>`, cam0 = (a, b) => Z.touch ? b : a;
  const treeAt = () => { const p = Z.p; let m = 1e9; for (const o of Z.obs) if (WOODY[o.e.t]) m = Math.min(m, Math.hypot(o.x - p.x, o.z - p.z) - o.r); return m; };
  // [id, texto com as teclas, já fez?]
  const STEPS = [
    ['andar', () => cam0(`${K('KeyW', 'KeyA', 'KeyS', 'KeyD')} anda e o mouse olha em volta`, 'Arraste o lado esquerdo para andar e o direito para olhar'), g => Math.hypot(Z.p.x - g.x, Z.p.z - g.z) > 5],
    ['correr', () => cam0(`Segure ${K('ShiftLeft')} ou Ctrl junto com ${K('KeyW')} para correr`, 'Empurre o direcional até o fim para correr'), () => Z.p.sprint > 0.6],
    ['deslizar', () => cam0(`Correndo, aperte ${K('KeyC')} para deslizar`, 'Andando, toque em Deslizar'), () => !!Z.sl],
    ['picareta', () => cam0(`${K('KeyF')} pega a picareta`, 'Toque na picareta, na barra de armas'), () => Z.G.id === 'picareta'],
    ['madeira', () => { const m = treeAt(); return `${cam0(`Perto de uma árvore, ${T('Clique')} até ela cair`, 'Encoste numa árvore, a picareta bate sozinha')}${m < 1e8 && m > 2.5 ? `<small>A mais perto está a ${Math.round(m)} m</small>` : '<small>Bata agora, ela dá madeira</small>'}`; }, g => Z.stumps.length > g.st],
    ['construir', () => cam0(`${K('KeyB')} abre a construção`, 'Toque em Construir'), () => Z.build],
    ['girar', () => cam0(`${K('KeyR')} gira a peça. Teste agora`, 'Toque em Girar'), () => Z.brot > 0],
    ['colocar', () => cam0(`Mire no lugar. ${T('Clique')} coloca a parede`, 'Mire e toque em Colocar'), g => Z.builds.length > g.b],
    ['sair', () => cam0(`${K('KeyB')} sai da construção`, 'Toque em Sair da construção'), () => !Z.build],
    ['itens', () => cam0(`${K('Tab')} abre o inventário`, 'Toque em Itens'), g => g.inv],
    ['atirar', () => cam0(`${T('1')} pega a pistola. ${T('Clique')} atira, ${T('Botão direito')} mira`, 'Escolha a pistola na barra e aponte para um zumbi'), g => g.shot],
    ['recarregar', () => cam0(`${K('KeyR')} recarrega`, 'Toque em Pente para recarregar'), () => Z.p.relT > 0],
    ['fim', () => `Siga as bolinhas laranja do radar: são casas com baú${cam0(` que abre com ${K('KeyE')}`, '')}<small>De noite os zumbis vêm. Junte madeira e feche sua base antes</small>`, g => g.t > 14],
  ];
  const need = { girar: () => Z.build, colocar: () => Z.build, sair: () => Z.build || Z.gd.i > 7 }; // sem a construção aberta, volta a mostrar como abrir
  Object.assign(Z, {
    gd: null,
    xreset() { xreset.call(this); this.gd = null; },
    guide(v) { save.tut = v ? 0 : STEPS.length; this.gd = null; store(); },
    hud() {
      hud.call(this); const e = $('zguia'), n = STEPS.length; let i = save.tut || 0; if (this.demo || i >= n || this.naCamp() && !this.guiaP || mode !== 'zplay' || this.car || this.fly || this.G.board) { if (this.gd && mode === 'zinv') this.gd.inv = 1; e.hidden = true; return; }
      const p = this.p, now = performance.now(); let g = this.gd; if (!g || g.i !== i) g = this.gd = { i, x: p.x, z: p.z, b: this.builds.length, st: this.stumps.length, a: p.ammo, w: p.w, t: 0, at: now, inv: g && g.inv, ok: 0 };
      g.t = (now - g.at) / 1000; if (g.w === p.w && p.ammo < g.a && !this.G.melee) g.shot = 1; g.a = p.ammo; g.w = p.w; const [id, txt, done] = STEPS[i];
      if (!g.ok && done(g)) { g.ok = now; if (id !== 'fim') Snd.play('ui'); } if (g.ok && now - g.ok > (id === 'fim' ? 0 : 650)) { save.tut = i + 1; store(); if (save.tut >= n) { e.hidden = true; toast('Agora é com você', 0, 'big'); } return; }
      const back = !g.ok && need[id] && !need[id](), h = `<span>${g.ok ? '✓' : i + 1 + ' de ' + n}</span><p>${back ? STEPS[5][1]() : txt()}</p><button id="zguiax">${this.touch ? 'Pular guia' : '<kbd>N</kbd> Pular guia'}</button>`; e.hidden = false; e.classList.toggle('ok', !!g.ok); e.classList.toggle('cons', this.build); if (this.ui.guia !== h) { this.ui.guia = h; e.innerHTML = h; }
    },
    inv(v) { if (v && this.gd) this.gd.inv = 1; return inv.call(this, v); },
    xbind() {
      xbind.call(this); $('zguia').onclick = e => { if (e.target.closest('button')) this.guide(false); }; $('zguiab').onclick = () => { this.guide(true); this.pause(false); };
      addEventListener('keydown', e => { if (e.code === 'KeyN' && !e.repeat && mode === 'zplay' && !$('zguia').hidden) this.guide(false); });
    },
  });
}
